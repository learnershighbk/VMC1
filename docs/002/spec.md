# 002. 인플루언서 정보 등록

## Primary Actor
- 인플루언서 역할로 가입한 사용자

## Precondition
- 사용자가 회원가입 완료 및 이메일 인증 완료
- 사용자가 역할로 "인플루언서" 선택
- 인플루언서 정보가 아직 등록되지 않은 상태

## Trigger
- 회원가입 완료 후 자동으로 인플루언서 정보 입력 페이지로 리다이렉트
- 또는 사용자가 프로필 설정에서 "인플루언서 정보 등록" 메뉴 선택

## Main Scenario

1. 시스템이 인플루언서 정보 입력 폼 표시
2. 사용자가 생년월일 입력
3. 사용자가 SNS 채널 정보 입력
   - 채널 유형 선택 (Instagram, YouTube, Blog, TikTok 등)
   - 채널명 입력
   - 채널 URL 입력
4. 사용자가 "채널 추가" 버튼 클릭하여 여러 채널 등록 가능
5. 사용자가 등록된 채널 편집 또는 삭제 가능
6. 사용자가 "제출" 또는 "임시저장" 버튼 클릭
7. 시스템이 입력값 유효성 검사
   - 생년월일 형식 및 나이 정책 검증
   - 채널 URL 형식 검증
8. 시스템이 `influencer_profiles` 테이블에 프로필 저장
9. 시스템이 각 채널을 `influencer_channels` 테이블에 저장
10. 시스템이 채널 검증 상태를 "검증대기"로 설정
11. 시스템이 비동기 채널 검증 잡을 큐에 추가
12. 시스템이 저장 완료 메시지 표시
13. 시스템이 대시보드 또는 홈으로 리다이렉트

## Edge Cases

### 생년월일 유효성 오류
- **조건**: 미래 날짜 입력, 만 14세 미만
- **처리**: "유효한 생년월일을 입력해주세요" 또는 "만 14세 이상만 가입 가능합니다" 메시지 표시

### 채널 URL 형식 오류
- **조건**: 잘못된 URL 형식, 선택한 채널 유형과 URL 불일치
- **처리**: "올바른 [채널유형] URL을 입력해주세요" 메시지 표시

### 채널 미등록
- **조건**: 최소 1개의 채널도 등록하지 않고 제출
- **처리**: "최소 1개의 SNS 채널을 등록해주세요" 메시지 표시

### 중복 채널 등록
- **조건**: 동일한 채널 URL을 여러 번 등록 시도
- **처리**: "이미 등록된 채널입니다" 메시지 표시, 중복 등록 차단

### 채널 검증 실패
- **조건**: 비동기 검증 시 채널이 존재하지 않거나 접근 불가
- **처리**: 채널 상태를 "검증실패"로 업데이트, 사용자에게 알림 발송

### 임시저장
- **조건**: 사용자가 "임시저장" 선택
- **처리**: 검증 없이 입력 데이터 저장, 나중에 이어서 작성 가능

### 네트워크 오류
- **조건**: 제출 중 네트워크 연결 끊김
- **처리**: 로컬 스토리지에 임시 저장, 재시도 버튼 제공

## Business Rules

### BR-010: 최소 나이 제한
- 인플루언서는 만 14세 이상이어야 함

### BR-011: 채널 최소 개수
- 최소 1개 이상의 SNS 채널을 등록해야 함

### BR-012: 채널 최대 개수
- 최대 10개까지 채널 등록 가능

### BR-013: 채널 URL 검증
- 각 채널 유형별 URL 패턴 검증
  - Instagram: `https://www.instagram.com/{username}`
  - YouTube: `https://www.youtube.com/@{channel}` 또는 `/channel/{id}`
  - Blog: 유효한 URL 형식
  - TikTok: `https://www.tiktok.com/@{username}`

### BR-014: 채널 검증 프로세스
- 제출 즉시 "검증대기" 상태로 저장
- 비동기 잡에서 채널 실제 존재 여부 확인
- 검증 완료 시 "검증성공" 또는 "검증실패" 상태 업데이트

### BR-015: 체험단 지원 가능 조건
- 최소 1개 이상의 채널이 "검증성공" 상태여야 체험단 지원 가능

### BR-016: 임시저장 정책
- 임시저장된 데이터는 30일간 보관
- 임시저장 상태에서는 체험단 지원 불가

### BR-017: 채널 정보 수정
- 등록 후에도 채널 추가/수정/삭제 가능
- 수정 시 해당 채널 재검증 필요

## Sequence Diagram

```plantuml
@startuml
actor User
participant FE
participant BE
database Database

User -> FE: 인플루언서 정보 입력 페이지 접속
FE -> BE: GET /api/influencer/profile
BE -> Database: SELECT FROM influencer_profiles\nWHERE user_id = ?
Database -> BE: 기존 데이터 반환 (없으면 null)
BE -> FE: 200 OK (기존 데이터 또는 빈 폼)
FE -> User: 정보 입력 폼 표시

User -> FE: 생년월일 입력
User -> FE: SNS 채널 정보 입력\n(유형, 채널명, URL)
User -> FE: "채널 추가" 클릭
FE -> FE: 채널 목록에 추가
User -> FE: 추가 채널 입력 (선택)
User -> FE: "제출" 버튼 클릭

FE -> FE: 클라이언트 유효성 검사\n(날짜 형식, URL 형식, 최소 채널 개수)

alt 유효성 검사 실패
    FE -> User: 에러 메시지 표시
else 유효성 검사 통과
    FE -> BE: POST /api/influencer/profile\n{birth_date, channels: [{type, name, url}]}
    
    BE -> BE: 서버 유효성 검사\n(날짜, URL 패턴, 나이 정책)
    
    alt 검사 실패
        BE -> FE: 400 Bad Request
        FE -> User: 에러 메시지 표시
    else 검사 통과
        BE -> Database: BEGIN TRANSACTION
        
        BE -> Database: INSERT INTO influencer_profiles\n(user_id, birth_date)\nON CONFLICT UPDATE
        Database -> BE: profile_id 반환
        
        BE -> Database: DELETE FROM influencer_channels\nWHERE profile_id = ? (기존 채널 삭제)
        
        loop 각 채널
            BE -> Database: INSERT INTO influencer_channels\n(profile_id, type, name, url, status='pending')
            Database -> BE: channel_id 반환
        end
        
        BE -> Database: COMMIT TRANSACTION
        Database -> BE: 커밋 완료
        
        loop 각 채널
            BE -> BE: 채널 검증 잡 큐에 추가\n(비동기 처리)
        end
        
        BE -> FE: 201 Created\n{profile_id, channels: [{id, status}]}
        FE -> User: "등록이 완료되었습니다.\n채널 검증 중입니다." 메시지
        FE -> FE: 대시보드로 리다이렉트
    end
end

note over BE: 비동기 처리
BE -> BE: 채널 검증 잡 실행
BE -> BE: 채널 URL 접근 및 존재 확인
alt 채널 검증 성공
    BE -> Database: UPDATE influencer_channels\nSET status='verified'
else 채널 검증 실패
    BE -> Database: UPDATE influencer_channels\nSET status='failed'
end
Database -> BE: 업데이트 완료
BE -> BE: 사용자에게 알림 발송 (선택)

@enduml
```
