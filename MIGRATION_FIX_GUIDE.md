# 데이터베이스 마이그레이션 오류 해결 가이드

## 🔴 발생한 오류

```
ERROR: 42703: column "role" does not exist
```

---

## 📊 원인 진단

### 문제의 근본 원인

`0002_create_blog_review_saas_schema.sql` 마이그레이션 파일을 실행할 때:

1. ✅ `CREATE TABLE IF NOT EXISTS profiles (...)` 실행
   - **문제**: `profiles` 테이블이 이미 존재하면 CREATE 문이 스킵됨
   - 기존 테이블에 `role` 컬럼이 없는 상태

2. ❌ `CREATE INDEX IF NOT EXISTS idx_profiles_role ON profiles(role)` 실행 시도
   - **에러 발생**: `role` 컬럼이 존재하지 않아 인덱스 생성 실패

### 왜 이런 일이 발생했나요?

- 이전에 `profiles` 테이블이 다른 스키마로 생성되었을 가능성
- 마이그레이션이 부분적으로 실행되었을 가능성
- `IF NOT EXISTS` 구문이 기존 테이블 구조를 변경하지 못함

---

## ✅ 해결 방법

### 옵션 1: 새 마이그레이션 파일 실행 (권장) ⭐

기존 테이블을 모두 삭제하고 올바른 스키마로 재생성하는 마이그레이션 파일을 준비했습니다.

**경고**: ⚠️ 이 작업은 모든 데이터를 삭제합니다! 개발 초기 단계에서만 사용하세요.

#### 실행 방법:

1. **Supabase 대시보드** 접속
2. **SQL Editor** 클릭
3. `supabase/migrations/0003_fix_profiles_table.sql` 파일 열기
4. **전체 내용** 복사
5. SQL Editor에 붙여넣기
6. **Run** 버튼 클릭 (Cmd/Ctrl + Enter)

#### 예상 결과:

```
데이터베이스 스키마 재생성 완료
모든 테이블이 올바른 스키마로 재생성되었습니다
```

---

### 옵션 2: 수동으로 테이블 삭제 후 재생성

Supabase SQL Editor에서 다음 SQL을 실행:

```sql
-- 모든 관련 테이블 삭제
DROP TABLE IF EXISTS applications CASCADE;
DROP TABLE IF EXISTS campaigns CASCADE;
DROP TABLE IF EXISTS advertiser_profiles CASCADE;
DROP TABLE IF EXISTS influencer_channels CASCADE;
DROP TABLE IF EXISTS influencer_profiles CASCADE;
DROP TABLE IF EXISTS terms_agreements CASCADE;
DROP TABLE IF EXISTS profiles CASCADE;
```

그 다음 `0002_create_blog_review_saas_schema.sql` 파일을 다시 실행하세요.

---

## 🧪 확인 방법

마이그레이션 실행 후:

### 1. Table Editor에서 확인

**Table Editor** > **public** 스키마에서 다음 테이블들이 있는지 확인:

- ✅ profiles (7개 컬럼: id, name, phone, email, **role**, created_at, updated_at)
- ✅ terms_agreements
- ✅ influencer_profiles
- ✅ influencer_channels
- ✅ advertiser_profiles
- ✅ campaigns
- ✅ applications

### 2. profiles 테이블 스키마 확인

`profiles` 테이블을 클릭하고 다음 컬럼들이 있는지 확인:

| 컬럼명 | 타입 | 제약조건 |
|--------|------|----------|
| id | uuid | PRIMARY KEY |
| name | varchar(100) | NOT NULL |
| phone | varchar(20) | NOT NULL, UNIQUE |
| email | varchar(255) | NOT NULL, UNIQUE |
| **role** | varchar(20) | NOT NULL, CHECK |
| created_at | timestamptz | NOT NULL, DEFAULT NOW() |
| updated_at | timestamptz | NOT NULL, DEFAULT NOW() |

### 3. 인덱스 확인

다음 인덱스들이 생성되었는지 확인:

- ✅ idx_profiles_role
- ✅ idx_profiles_email

---

## 🚀 다음 단계

마이그레이션이 성공적으로 완료되면:

1. **개발 서버 재시작**
   ```bash
   npm run dev
   ```

2. **회원가입 테스트**
   - [http://localhost:3000/signup](http://localhost:3000/signup) 접속
   - 회원가입 폼 작성 및 제출
   - 성공 시 온보딩 페이지로 이동

---

## 🔍 여전히 문제가 발생하나요?

### 에러: "relation ... already exists"

→ `0003_fix_profiles_table.sql` 대신 **옵션 2**를 사용하여 수동으로 삭제 후 재시도

### 에러: "cannot drop table ... because other objects depend on it"

→ `CASCADE` 옵션이 있는 DROP 문을 사용하세요 (이미 포함되어 있음)

### 에러: "permission denied"

→ Supabase 대시보드에서 실행하고 있는지 확인 (로컬이 아닌)

---

## 📝 향후 마이그레이션 가이드

앞으로 스키마를 변경할 때:

### ✅ DO (권장)

- 새로운 마이그레이션 파일 생성 (예: `0004_add_column.sql`)
- `ALTER TABLE` 사용하여 컬럼 추가/수정
- 트랜잭션으로 감싸기 (`BEGIN; ... COMMIT;`)

예시:
```sql
BEGIN;

ALTER TABLE profiles 
  ADD COLUMN IF NOT EXISTS new_column VARCHAR(100);

COMMIT;
```

### ❌ DON'T (피하기)

- 기존 마이그레이션 파일 수정
- `IF NOT EXISTS` 만으로 스키마 변경 시도
- 프로덕션에서 DROP TABLE 사용

---

## 💡 마이그레이션 파일 설명

### 0001_create_example_table.sql
- 예제 테이블 (현재 사용 안 함)

### 0002_create_blog_review_saas_schema.sql
- 전체 스키마 초기 생성
- **문제**: `IF NOT EXISTS` 때문에 기존 테이블 수정 불가

### 0003_fix_profiles_table.sql (새로 생성) ⭐
- 모든 테이블 삭제 후 재생성
- 트랜잭션으로 감싸서 안전성 보장
- 개발 초기에만 사용 권장

---

## 📚 참고 자료

- [Supabase 마이그레이션 문서](https://supabase.com/docs/guides/database/migrations)
- [PostgreSQL ALTER TABLE](https://www.postgresql.org/docs/current/sql-altertable.html)
- [PostgreSQL 제약조건](https://www.postgresql.org/docs/current/ddl-constraints.html)
