import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import type { AppEnv, AppContext } from '@/backend/hono/context';
import { signupSchema, loginSchema } from '../schemas';
import { successResponse, errorResponse } from '@/backend/http/response';

export const registerAuthRoutes = (app: Hono<AppEnv>) => {
  const auth = new Hono<AppEnv>();

  // Signup
  auth.post('/signup', zValidator('json', signupSchema, (result, c) => {
    if (!result.success) {
      const firstError = (result as any).error.errors[0];
      const message = firstError?.message || '입력값을 확인해주세요';
      return errorResponse(c as AppContext, message, 400);
    }
  }), async (c) => {
    const supabase = c.get('supabase');
    const adminSupabase = c.get('adminSupabase');
    const data = c.req.valid('json');

    try {
      // Supabase 연결 확인 (플레이스홀더 값인 경우 처리)
      if (!supabase || !adminSupabase) {
        console.error('Supabase client is not initialized');
        return errorResponse(
          c,
          'Supabase 연결이 설정되지 않았습니다. 환경 변수(.env.local)를 확인해주세요.',
          500
        );
      }

      // 플레이스홀더 값 확인 (임시 디버깅용)
      const config = c.get('config');
      if (config?.supabase?.url?.includes('placeholder')) {
        console.warn('플레이스홀더 Supabase 설정이 감지되었습니다. 실제 값으로 교체하세요.');
        return errorResponse(
          c,
          'Supabase가 플레이스홀더 값으로 설정되어 있습니다. 실제 환경변수를 설정해주세요.',
          500
        );
      }

      // 1. 이메일 중복 체크
      const { data: existingEmailUser, error: emailCheckError } = await supabase
        .from('profiles')
        .select('id')
        .eq('email', data.email)
        .maybeSingle();

      if (emailCheckError && emailCheckError.code !== 'PGRST116') {
        // PGRST116 = 데이터 없음 (정상), 다른 에러는 처리
        console.error('Email check error:', emailCheckError);
        return errorResponse(c, '이메일 중복 확인 중 오류가 발생했습니다', 500);
      }

      if (existingEmailUser) {
        console.log('이미 존재하는 이메일:', data.email);
        return errorResponse(c, '이미 사용 중인 이메일입니다', 409);
      }

      // 2. 전화번호 중복 체크
      const { data: existingPhoneUser, error: phoneCheckError } = await supabase
        .from('profiles')
        .select('id')
        .eq('phone', data.phone)
        .maybeSingle();

      if (phoneCheckError && phoneCheckError.code !== 'PGRST116') {
        console.error('Phone check error:', phoneCheckError);
        return errorResponse(c, '전화번호 중복 확인 중 오류가 발생했습니다', 500);
      }

      if (existingPhoneUser) {
        console.log('이미 존재하는 전화번호:', data.phone);
        return errorResponse(c, '이미 사용 중인 전화번호입니다', 409);
      }

      console.log('Email and phone are available, proceeding with signup...');

      // 3. Create auth user using admin API (service role)
      // Using admin.createUser ensures the user is immediately committed to the database
      const { data: authData, error: authError } = await adminSupabase.auth.admin.createUser({
        email: data.email,
        password: data.password,
        email_confirm: true, // Auto-confirm email for smoother UX
        user_metadata: {
          name: data.name,
          phone: data.phone,
          role: data.role,
        },
      });

      if (authError) {
        console.error('Auth user creation error:', authError);
        return errorResponse(c, authError.message, 400);
      }

      if (!authData.user) {
        console.error('No user returned from admin.createUser');
        return errorResponse(c, '회원가입에 실패했습니다', 500);
      }

      console.log('User created:', authData.user.id);

      // 4. Create profile (trigger should handle this, but we do it explicitly for reliability)
      const { data: createdProfile, error: profileError } = await supabase
        .from('profiles')
        .insert({
          id: authData.user.id,
          name: data.name,
          phone: data.phone,
          email: data.email,
          role: data.role,
        })
        .select()
        .single();

      if (profileError) {
        console.error('Profile creation error:', profileError);

        // Check if profile already exists (created by trigger)
        if (profileError.code === '23505' || profileError.message.includes('duplicate key')) {
          console.log('Profile already exists (created by trigger), continuing...');
        } else {
          // Rollback: delete auth user
          try {
            await adminSupabase.auth.admin.deleteUser(authData.user.id);
            console.log('Rolled back auth user for:', authData.user.id);
          } catch (rollbackError) {
            console.error('Failed to rollback auth user:', rollbackError);
          }
          return errorResponse(
            c,
            `프로필 생성 실패: ${profileError.message}`,
            500
          );
        }
      } else {
        console.log('Profile created successfully for user:', authData.user.id);
      }

      // Create terms agreement
      const { error: termsError } = await supabase
        .from('terms_agreements')
        .insert({
          user_id: authData.user.id,
          terms_type: 'service',
          agreed: true,
        });

      if (termsError) {
        console.error('Terms agreement error:', termsError);

        // 롤백: 생성된 프로필과 Auth 사용자 삭제
        try {
          await supabase.from('profiles').delete().eq('id', authData.user.id);
          await adminSupabase.auth.admin.deleteUser(authData.user.id);
          console.log('Rolled back profile and user for:', authData.user.id);
        } catch (rollbackError) {
          console.error('Failed to rollback:', rollbackError);
        }

        return errorResponse(c, `약관 동의 저장 실패: ${termsError.message}`, 500);
      }

      console.log('Signup completed for user:', authData.user.id);

      return successResponse(c, {
        user: authData.user,
        role: data.role,
        message: '회원가입이 완료되었습니다.',
      }, 201);
    } catch (error) {
      console.error('Unexpected signup error:', error);
      const errorMessage = error instanceof Error ? error.message : '알 수 없는 오류';
      return errorResponse(c, `회원가입 처리 중 오류가 발생했습니다: ${errorMessage}`, 500);
    }
  });

  // Login
  auth.post('/login', zValidator('json', loginSchema, (result, c) => {
    if (!result.success) {
      const firstError = (result as any).error.errors[0];
      const message = firstError?.message || '입력값을 확인해주세요';
      return errorResponse(c as AppContext, message, 400);
    }
  }), async (c) => {
    const supabase = c.get('supabase');
    const data = c.req.valid('json');

    console.log('로그인 시도:', data.email);

    const { data: authData, error } = await supabase.auth.signInWithPassword({
      email: data.email,
      password: data.password,
    });

    if (error) {
      console.error('Supabase 로그인 에러:', error);
      console.error('에러 코드:', error.message);
      console.error('에러 상태:', error.status);

      // 더 구체적인 오류 메시지 제공
      if (error.message.includes('Invalid login credentials')) {
        return errorResponse(c, '이메일 또는 비밀번호가 올바르지 않습니다', 401);
      } else if (error.message.includes('Email not confirmed')) {
        return errorResponse(c, '이메일 인증이 필요합니다', 401);
      } else if (error.message.includes('Too many requests')) {
        return errorResponse(c, '너무 많은 로그인 시도가 있었습니다. 잠시 후 다시 시도해주세요', 429);
      } else {
        return errorResponse(c, `로그인 실패: ${error.message}`, 401);
      }
    }

    console.log('로그인 성공:', authData.user.id);

    // Get user profile to return role
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('role, name')
      .eq('id', authData.user.id)
      .maybeSingle();

    if (profileError) {
      console.error('프로필 조회 에러:', profileError);
      // 프로필이 없으면 기본값 설정
      console.log('프로필이 없으므로 기본값으로 설정');
    }

    console.log('사용자 프로필:', profile);

    return successResponse(c, {
      user: authData.user,
      role: profile?.role || null,
    });
  });

  // Logout
  auth.post('/logout', async (c) => {
    const supabase = c.get('supabase');
    await supabase.auth.signOut();
    return successResponse(c, { message: '로그아웃되었습니다' });
  });

  // Get current user
  auth.get('/me', async (c) => {
    const supabase = c.get('supabase');
    
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return errorResponse(c, '인증이 필요합니다', 401);
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    return successResponse(c, { user, profile });
  });

  // Forgot password
  auth.post('/forgot-password', async (c) => {
    const supabase = c.get('supabase');
    const adminSupabase = c.get('adminSupabase');
    const { email } = await c.req.json();

    // 입력값 검증
    if (!email) {
      return errorResponse(c, '이메일 주소를 입력해주세요', 400);
    }

    if (!email.includes('@') || !email.includes('.')) {
      return errorResponse(c, '올바른 이메일 주소를 입력해주세요', 400);
    }

    // 이메일 길이 검증
    if (email.length > 254) {
      return errorResponse(c, '이메일 주소가 너무 깁니다', 400);
    }

    console.log('비밀번호 재설정 요청:', email);

    try {
      // 먼저 profiles 테이블에서 이메일이 존재하는지 확인
      const { data: existingUser, error: userCheckError } = await supabase
        .from('profiles')
        .select('id, email')
        .eq('email', email)
        .maybeSingle();

      if (userCheckError && userCheckError.code !== 'PGRST116') {
        console.error('사용자 확인 오류:', userCheckError);
        return errorResponse(c, '사용자 확인 중 오류가 발생했습니다', 500);
      }

      if (!existingUser) {
        console.log('존재하지 않는 이메일로 비밀번호 재설정 요청:', email);
        // 존재하지 않는 이메일의 경우 일반적인 성공 메시지 반환 (보안상)
        return successResponse(c, {
          message: '입력하신 이메일 주소로 비밀번호 재설정 링크를 보내드렸습니다. 이메일을 확인해주세요.',
        });
      }

      console.log('존재하는 사용자 확인:', existingUser.email);

      // Supabase에서 비밀번호 재설정 이메일 보내기
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/reset-password`,
      });

      if (error) {
        console.error('비밀번호 재설정 이메일 발송 오류:', error);
        console.error('오류 코드:', error.code);
        console.error('오류 메시지:', error.message);
        console.error('오류 상태:', error.status);

        // 이메일 주소 유효성 오류인 경우
        if (error.message.includes('Email address') && error.message.includes('invalid')) {
          console.log('이메일 주소 유효성 검사 실패, 대안으로 일반 메시지 반환');
          return successResponse(c, {
            message: '비밀번호 재설정 링크를 이메일로 보내드렸습니다. 이메일을 확인해주세요.',
          });
        }

        // 사용자가 존재하지 않는 경우도 일반적인 메시지로 응답
        if (error.message.includes('User not found')) {
          return successResponse(c, {
            message: '비밀번호 재설정 링크를 이메일로 보내드렸습니다. 이메일을 확인해주세요.',
          });
        }

        return errorResponse(c, '비밀번호 재설정 이메일 발송에 실패했습니다. 잠시 후 다시 시도해주세요.', 500);
      }

      console.log('비밀번호 재설정 이메일 발송 성공:', email);

      return successResponse(c, {
        message: '비밀번호 재설정 링크를 이메일로 보내드렸습니다. 이메일을 확인해주세요.',
      });
    } catch (error) {
      console.error('비밀번호 재설정 처리 중 예상치 못한 오류:', error);
      return errorResponse(c, '비밀번호 재설정 처리 중 오류가 발생했습니다. 관리자에게 문의해주세요.', 500);
    }
  });

  // Reset password
  auth.post('/reset-password', async (c) => {
    const supabase = c.get('supabase');
    const { password, access_token } = await c.req.json();

    if (!password || password.length < 8) {
      return errorResponse(c, '비밀번호는 최소 8자 이상이어야 합니다', 400);
    }

    if (!access_token) {
      return errorResponse(c, '유효하지 않은 접근 토큰입니다', 400);
    }

    console.log('비밀번호 재설정 시도');

    try {
      // 먼저 access_token으로 세션을 설정
      const { error: sessionError } = await supabase.auth.setSession({
        access_token: access_token,
        refresh_token: '', // refresh_token은 필요하지 않음
      });

      if (sessionError) {
        console.error('세션 설정 오류:', sessionError);
        return errorResponse(c, '유효하지 않은 재설정 토큰입니다', 400);
      }

      // 이제 비밀번호 업데이트
      const { data, error } = await supabase.auth.updateUser({
        password: password
      });

      if (error) {
        console.error('비밀번호 재설정 오류:', error);
        return errorResponse(c, '비밀번호 재설정에 실패했습니다', 400);
      }

      console.log('비밀번호 재설정 성공:', data.user.id);

      return successResponse(c, {
        message: '비밀번호가 성공적으로 변경되었습니다. 새 비밀번호로 로그인해주세요.',
      });
    } catch (error) {
      console.error('비밀번호 재설정 처리 중 오류:', error);
      return errorResponse(c, '비밀번호 재설정 처리 중 오류가 발생했습니다', 500);
    }
  });

  // Admin password reset (임시 관리자 기능)
  auth.post('/admin-reset-password', async (c) => {
    const supabase = c.get('supabase');
    const adminSupabase = c.get('adminSupabase');
    const { email, newPassword } = await c.req.json();

    // 입력값 검증
    if (!email || !newPassword) {
      return errorResponse(c, '이메일과 새 비밀번호를 입력해주세요', 400);
    }

    if (newPassword.length < 8) {
      return errorResponse(c, '비밀번호는 최소 8자 이상이어야 합니다', 400);
    }

    console.log('관리자 비밀번호 재설정 요청:', email);

    try {
      // 먼저 profiles 테이블에서 사용자가 실제로 존재하는지 확인
      const { data: existingUser, error: userCheckError } = await supabase
        .from('profiles')
        .select('id, email')
        .eq('email', email)
        .maybeSingle();

      if (userCheckError && userCheckError.code !== 'PGRST116') {
        console.error('사용자 확인 오류:', userCheckError);
        return errorResponse(c, '사용자 확인 중 오류가 발생했습니다', 500);
      }

      if (!existingUser) {
        return errorResponse(c, '존재하지 않는 사용자입니다', 404);
      }

      console.log('사용자 확인됨, 비밀번호 재설정:', existingUser.email);

      // 관리자 권한으로 비밀번호 업데이트
      const { data, error } = await adminSupabase.auth.admin.updateUserById(existingUser.id, {
        password: newPassword,
        email_confirm: true, // 이메일 재확인
      });

      if (error) {
        console.error('비밀번호 업데이트 오류:', error);
        return errorResponse(c, '비밀번호 재설정에 실패했습니다', 500);
      }

      console.log('비밀번호 재설정 성공:', data.user.id);

      return successResponse(c, {
        message: `비밀번호가 성공적으로 재설정되었습니다. 새 비밀번호: ${newPassword}`,
      });
    } catch (error) {
      console.error('비밀번호 재설정 처리 중 오류:', error);
      return errorResponse(c, '비밀번호 재설정 처리 중 오류가 발생했습니다', 500);
    }
  });

  app.route('/auth', auth);
};
