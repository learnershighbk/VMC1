import { z } from 'zod';

// Signup schema
export const signupSchema = z.object({
  name: z.string().min(1, '이름을 입력해주세요').max(100, '이름은 100자 이하여야 합니다'),
  phone: z.string()
    .min(1, '휴대폰번호를 입력해주세요')
    .regex(/^01[0-9]-?[0-9]{3,4}-?[0-9]{4}$/, '올바른 휴대폰번호를 입력해주세요'),
  email: z.string().email('올바른 이메일 주소를 입력해주세요'),
  password: z.string()
    .min(8, '비밀번호는 최소 8자 이상이어야 합니다')
    .regex(/^(?=.*[A-Za-z])(?=.*\d)|(?=.*[A-Za-z])(?=.*[@$!%*#?&])|(?=.*\d)(?=.*[@$!%*#?&])/, 
      '영문/숫자/특수문자 중 2가지 이상 조합해주세요'),
  role: z.enum(['influencer', 'advertiser'], {
    required_error: '역할을 선택해주세요',
    invalid_type_error: '역할을 선택해주세요',
  }),
  termsAgreed: z.boolean().refine(val => val === true, {
    message: '필수 약관에 동의해주세요',
  }),
});

export type SignupInput = z.infer<typeof signupSchema>;

// Login schema
export const loginSchema = z.object({
  email: z.string().email('올바른 이메일 주소를 입력해주세요'),
  password: z.string().min(1, '비밀번호를 입력해주세요'),
});

export type LoginInput = z.infer<typeof loginSchema>;
