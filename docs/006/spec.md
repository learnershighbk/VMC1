# 006. 체험단 지원

## Primary Actor
- 인플루언서 역할의 인증된 사용자

## Precondition
- 사용자가 인플루언서로 로그인
- 인플루언서 프로필 등록 완료
- 최소 1개 이상의 SNS 채널 검증 완료
- 체험단 상세 페이지에서 "지원하기" 버튼 클릭
- 체험단 상태가 "모집중"
- 해당 체험단에 아직 지원하지 않음

## Trigger
- 사용자가 체험단 상세 페이지에서 "지원하기" 버튼 클릭

## Main Scenario

1. 시스템이 체험단 지원 폼 표시
2. 시스템이 사용자의 검증된 SNS 채널 목록 자동 표시
3. 사용자가 각오 한마디 입력 (텍스트 영역)
4. 사용자가 방문 예정일자 선택 (날짜 선택기)
5. 사용자가 약관 동의 체크
6. 사용자가 "제출" 버튼 클릭
7. 시스템이 입력값 유효성 검사
   - 각오 한마디 최소/최대 글자 수 확인
   - 방문 예정일자가 유효한 범위인지 확인
8. 시스템이 중복 지원 방지 체크
9. 시스템이 모집 기간 내 여부 확인
10. 시스템이 모집 인원 초과 여부 확인
11. 시스템이 `applications` 테이블에 지원 정보 저장
    - campaign_id, user_id, message, visit_date, status='pending'
12. 시스템이 감사 로그 기록
13. 시스템이 지원 성공 메시지 표시
14. 시스템이 "내 지원 목록" 페이지로 리다이렉트

## Edge Cases

### 각오 한마디 미입력 또는 글자 수 초과
- **조건**: 빈 문자열 또는 최소 10자 미만, 최대 500자 초과
- **처리**: "각오 한마디는 10자 이상 500자 이하로 입력해주세요" 메시지 표시

### 방문 예정일자 미선택
- **조건**: 날짜를 선택하지 않음
- **처리**: "방문 예정일자를 선택해주세요" 메시지 표시

### 방문 예정일자 과거 날짜
- **조건**: 오늘 이전의 날짜 선택
- **처리**: "방문 예정일자는 오늘 이후여야 합니다" 메시지 표시

### 약관 미동의
- **조건**: 약관 동의 체크박스 미선택
- **처리**: "약관에 동의해주세요" 메시지 표시, 제출 차단

### 중복 지원
- **조건**: 이미 해당 체험단에 지원한 이력 존재
- **처리**: "이미 지원한 체험단입니다" 메시지 표시, 제출 차단

### 모집 기간 종료
- **조건**: 폼 작성 중 모집 기간이 종료됨
- **처리**: "모집 기간이 종료되었습니다" 메시지 표시, 제출 차단

### 모집 인원 마감
- **조건**: 폼 작성 중 다른 사용자들의 지원으로 인원 마감
- **처리**: "모집 인원이 마감되었습니다" 메시지 표시, 제출 차단

### 채널 검증 상태 변경
- **조건**: 지원 시도 시 모든 채널이 검증 실패 상태로 변경됨
- **처리**: "검증된 SNS 채널이 없습니다" 메시지 표시, 제출 차단

### 네트워크 오류
- **조건**: 제출 중 네트워크 연결 끊김
- **처리**: 에러 메시지 표시, "다시 시도" 버튼 제공, 입력 데이터 로컬 보존

### 동시 지원 경합
- **조건**: 여러 사용자가 동시에 마지막 자리에 지원
- **처리**: 트랜잭션 및 락으로 제어, 먼저 커밋된 요청만 성공

## Business Rules

### BR-041: 각오 한마디 글자 수
- 최소: 10자
- 최대: 500자
- 공백 포함 계산

### BR-042: 방문 예정일자 범위
- 최소: 오늘 날짜
- 최대: 체험단 체험 종료일 (campaign.experience_end_date)
- 주말/공휴일도 선택 가능 (업체 운영 시간에 따라 다름)

### BR-043: 중복 지원 방지
- 동일 사용자는 동일 체험단에 1회만 지원 가능
- 반려된 경우에도 재지원 불가 (정책에 따라 변경 가능)

### BR-044: 모집 인원 체크
- 지원 시점에 `COUNT(applications WHERE campaign_id = ?)` < `campaign.max_participants` 확인
- 동시성 제어를 위한 데이터베이스 락 사용

### BR-045: 지원 상태
- 초기 상태: `pending` (신청 완료)
- 이후 광고주가 선정 프로세스에서 `selected` 또는 `rejected`로 변경

### BR-046: 감사 로그
다음 정보 기록:
- 지원자 ID
- 체험단 ID
- 지원 일시
- IP 주소
- User Agent

### BR-047: 알림
- 지원 성공 시 사용자에게 알림 발송 (선택)
- 광고주에게 새 지원자 알림 발송 (선택)

### BR-048: 지원 취소
- 모집 중 상태에서만 지원 취소 가능 (정책에 따라)
- 선정 후에는 취소 불가

## Sequence Diagram

```plantuml
@startuml
actor User
participant FE
participant BE
database Database

User -> FE: 체험단 상세에서 "지원하기" 클릭
FE -> FE: Navigate to /campaigns/{campaign_id}/apply

FE -> BE: GET /api/campaigns/{campaign_id}/apply-info
BE -> BE: 사용자 인증 확인
BE -> Database: SELECT FROM campaigns WHERE id = ?
Database -> BE: 체험단 정보 반환

BE -> Database: SELECT FROM influencer_channels\nWHERE user_id = ?\nAND verification_status = 'verified'
Database -> BE: 검증된 채널 목록

BE -> FE: 200 OK {campaign: {...}, channels: [...]}
FE -> User: 지원 폼 표시\n(각오 한마디, 방문 예정일자, 약관)

User -> FE: 각오 한마디 입력
User -> FE: 방문 예정일자 선택
User -> FE: 약관 동의 체크
User -> FE: "제출" 버튼 클릭

FE -> FE: 클라이언트 유효성 검사\n(글자 수, 날짜 범위, 약관 동의)

alt 유효성 검사 실패
    FE -> User: 에러 메시지 표시
else 유효성 검사 통과
    FE -> BE: POST /api/campaigns/{campaign_id}/apply\n{message, visit_date, terms_agreed}
    
    BE -> BE: 서버 유효성 검사
    BE -> Database: BEGIN TRANSACTION
    
    BE -> Database: SELECT FROM campaigns\nWHERE id = ?\nFOR UPDATE
    Database -> BE: 체험단 정보 (락 획득)
    
    alt 모집 종료 또는 기간 초과
        BE -> Database: ROLLBACK
        BE -> FE: 400 Bad Request\n{error: 'campaign_closed'}
        FE -> User: "모집 기간이 종료되었습니다"
    else 모집 중
        BE -> Database: SELECT COUNT(*) FROM applications\nWHERE campaign_id = ?
        Database -> BE: 현재 지원자 수
        
        alt 모집 인원 마감
            BE -> Database: ROLLBACK
            BE -> FE: 400 Bad Request\n{error: 'capacity_full'}
            FE -> User: "모집 인원이 마감되었습니다"
        else 인원 여유 있음
            BE -> Database: SELECT FROM applications\nWHERE campaign_id = ?\nAND user_id = ?
            Database -> BE: 중복 지원 확인
            
            alt 이미 지원함
                BE -> Database: ROLLBACK
                BE -> FE: 409 Conflict\n{error: 'already_applied'}
                FE -> User: "이미 지원한 체험단입니다"
            else 중복 없음
                BE -> Database: SELECT FROM influencer_channels\nWHERE user_id = ?\nAND verification_status = 'verified'
                Database -> BE: 검증된 채널 확인
                
                alt 검증된 채널 없음
                    BE -> Database: ROLLBACK
                    BE -> FE: 400 Bad Request\n{error: 'no_verified_channel'}
                    FE -> User: "검증된 SNS 채널이 없습니다"
                else 검증된 채널 있음
                    BE -> Database: INSERT INTO applications\n(campaign_id, user_id, message,\nvisit_date, status, created_at)
                    Database -> BE: application_id 반환
                    
                    BE -> Database: INSERT INTO audit_logs\n(user_id, action, resource_type,\nresource_id, ip_address, user_agent)
                    Database -> BE: 로그 저장 완료
                    
                    BE -> Database: COMMIT TRANSACTION
                    Database -> BE: 커밋 완료
                    
                    BE -> BE: 알림 발송 잡 큐에 추가\n(사용자 & 광고주)
                    
                    BE -> FE: 201 Created\n{application_id, status: 'pending'}
                    FE -> User: "지원이 완료되었습니다!" 메시지
                    FE -> FE: Navigate to /my-applications
                end
            end
        end
    end
end

note over BE: 비동기 처리
BE -> BE: 알림 잡 실행
BE -> BE: 사용자에게 지원 완료 알림 발송
BE -> BE: 광고주에게 신규 지원자 알림 발송

@enduml
```
