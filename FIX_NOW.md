# ⚡ 즉시 수정 가이드 - 회원가입 500 에러

## 🚨 진단 결과
트리거가 회원가입을 막고 있습니다!

## ✅ 해결 방법 (2분 소요)

### 1️⃣ Supabase에서 트리거 제거

1. **Supabase 대시보드 열기**: https://supabase.com/dashboard
2. **프로젝트 선택**: vwjakmyfeyxuzkaekulo
3. **SQL Editor 클릭** (왼쪽 메뉴)
4. **아래 SQL 복사 & 붙여넣기**:

```sql
BEGIN;
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS handle_new_user();
COMMIT;
```

5. **Run 버튼 클릭** (Ctrl+Enter)
6. ✅ "Success" 메시지 확인

### 2️⃣ 서버 재시작

```bash
# Ctrl + C로 서버 중지
npm run dev
```

### 3️⃣ 회원가입 테스트

http://localhost:3001/signup 에서 회원가입 → 성공! 🎉

---

## 📝 확인

트리거가 제거되었는지 확인:
```bash
node check-trigger.js
```

정상이면: `✅ SIGNUP WORKS!` 메시지 표시

---

## 💡 왜 이런 일이?

- 데이터베이스에 있던 자동 프로필 생성 트리거가 오작동
- 트리거가 null 값을 NOT NULL 필드에 삽입하려고 시도
- 백엔드 코드를 수동 생성 방식으로 변경 (이미 완료✅)
- 이제 트리거만 제거하면 모든 게 작동합니다!

---

더 자세한 내용: `SIGNUP_FIX_2025.md` 참고
