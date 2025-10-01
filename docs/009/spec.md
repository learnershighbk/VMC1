# 009. 광고주 체험단 상세 & 모집 관리

## Primary Actor
- 광고주 역할의 인증된 사용자 (체험단 소유자)

## Precondition
- 사용자가 광고주로 로그인
- 사용자가 등록한 체험단이 최소 1개 이상 존재
- 체험단 관리 페이지에서 특정 체험단 선택

## Trigger
- 사용자가 체험단 관리 목록에서 특정 체험단 카드 클릭
- 또는 체험단 상세 URL 직접 접속

## Main Scenario

### 1. 체험단 상세 조회
1. 사용자가 체험단 카드 클릭
2. 시스템이 체험단 상세 페이지로 이동
3. 시스템이 체험단 정보 및 지원자 목록 조회
4. 시스템이 체험단 상세 정보 렌더링
   - 체험단 기본 정보
   - 모집 현황 (지원자 수 / 모집 인원)
   - 지원자 리스트 (테이블)
5. 시스템이 현재 상태에 따라 액션 버튼 표시

### 2. 모집 종료
1. 사용자가 "모집 종료" 버튼 클릭
2. 시스템이 확인 모달 표시
3. 사용자가 확인
4. 시스템이 체험단 상태를 `recruiting` → `closed`로 변경
5. 시스템이 성공 메시지 표시

### 3. 체험단 선정
1. 사용자가 "체험단 선정" 버튼 클릭
2. 시스템이 선정 다이얼로그 표시
3. 시스템이 지원자 목록을 테이블로 표시
   - 인플루언서명, 채널 정보, 지원일, 각오 한마디, 선택 체크박스
4. 사용자가 선정할 인플루언서 체크박스 선택
5. 사용자가 선정 인원 확인 (예: 10명 중 8명 선정)
6. 사용자가 "선정 완료" 버튼 클릭
7. 시스템이 선정된 지원자의 상태를 `selected`로 변경
8. 시스템이 미선정된 지원자의 상태를 `rejected`로 변경
9. 시스템이 체험단 상태를 `closed` → `selection_complete`로 변경
10. 시스템이 선정/반려 알림 발송
11. 시스템이 선정 완료 메시지 표시

## Edge Cases

### 권한 없는 접근
- **조건**: 다른 광고주의 체험단에 접근 시도
- **처리**: 403 Forbidden, "접근 권한이 없습니다" 메시지

### 체험단 존재하지 않음
- **조건**: 유효하지 않은 체험단 ID로 접근
- **처리**: 404 Not Found, "존재하지 않는 체험단입니다" 메시지

### 지원자 없음
- **조건**: 아직 지원한 인플루언서가 없음
- **처리**: "아직 지원한 인플루언서가 없습니다" 메시지, 지원자 테이블 빈 상태

### 모집 종료 불가 상태
- **조건**: 이미 `closed` 또는 그 이후 상태
- **처리**: "모집 종료" 버튼 비활성화 또는 숨김

### 선정 불가 상태
- **조건**: 상태가 `recruiting`이거나 이미 `selection_complete`
- **처리**: "먼저 모집을 종료해주세요" 또는 "이미 선정이 완료되었습니다" 메시지

### 선정 인원 초과
- **조건**: 모집 인원보다 많은 인플루언서 선택
- **처리**: "모집 인원(10명)을 초과할 수 없습니다" 메시지, 제출 차단

### 선정 인원 0명
- **조건**: 아무도 선택하지 않고 선정 시도
- **처리**: "최소 1명 이상 선정해주세요" 메시지, 제출 차단

### 네트워크 오류
- **조건**: 선정 처리 중 네트워크 연결 끊김
- **처리**: 에러 메시지 표시, "다시 시도" 버튼, 트랜잭션 롤백

### 동시 선정 시도
- **조건**: 여러 탭에서 동일 체험단 선정 시도
- **처리**: 트랜잭션 및 상태 체크로 중복 방지

### 알림 발송 실패
- **조건**: 선정 완료 후 알림 발송 중 오류
- **처리**: 선정은 완료되되 알림은 재시도 큐에 추가

## Business Rules

### BR-069: 접근 권한
- 체험단을 등록한 광고주만 해당 체험단 상세 및 관리 가능
- 다른 광고주는 접근 불가

### BR-070: 지원자 정보 표시
각 지원자 행에 표시되는 정보:
- 인플루언서 이름
- SNS 채널 (유형, 채널명, URL)
- 팔로워/구독자 수 (메트릭이 있는 경우)
- 지원 일시
- 방문 예정일자
- 각오 한마디
- 현재 상태 (pending/selected/rejected)

### BR-071: 모집 종료 조건
- 체험단 상태가 `recruiting`일 때만 가능
- 모집 종료 후 상태: `closed`

### BR-072: 선정 가능 조건
- 체험단 상태가 `closed`일 때만 가능
- 지원자가 최소 1명 이상 존재해야 함

### BR-073: 선정 인원 제약
- 최소: 1명
- 최대: 모집 인원 (campaign.max_participants)
- 지원자 수보다 많을 수 없음

### BR-074: 선정 프로세스
1. 선택된 지원자: `status='selected'`로 변경
2. 미선택된 지원자: `status='rejected'`로 변경
3. 체험단 상태: `closed` → `selection_complete`
4. 선정/반려 알림 발송
5. 감사 로그 기록

### BR-075: 상태 전환 규칙
- `recruiting` → `closed`: 모집 종료 버튼 또는 모집 종료일 도달
- `closed` → `selection_complete`: 선정 프로세스 완료
- `selection_complete` → `in_progress`: 체험 시작일 도달 (자동)
- `in_progress` → `completed`: 체험 종료일 도달 (자동)

### BR-076: 선정 후 수정 불가
- 선정 완료 후에는 선정 결과 변경 불가
- 예외적인 경우 관리자 또는 고객센터를 통해 처리

### BR-077: 지원자 정렬
- 기본: 지원 일시 오름차순 (선착순)
- 선택 가능: 지원일 최신순, 팔로워 수 많은 순 (메트릭 있는 경우)

### BR-078: 필터링
- 상태별 필터 (전체/대기/선정/반려)
- 채널 유형별 필터 (Instagram/YouTube/Blog/TikTok)

## Sequence Diagram

```plantuml
@startuml
actor User
participant FE
participant BE
database Database

User -> FE: 체험단 관리에서 체험단 클릭
FE -> FE: Navigate to /advertiser/campaigns/{campaign_id}

FE -> BE: GET /api/advertiser/campaigns/{campaign_id}
BE -> BE: 사용자 인증 확인
BE -> Database: SELECT FROM campaigns\nWHERE id = ?
Database -> BE: 체험단 정보

alt 체험단 소유자 아님
    BE -> FE: 403 Forbidden
    FE -> User: "접근 권한이 없습니다"
else 소유자
    BE -> Database: SELECT applications.*, users.name,\ninfluencer_profiles.*, influencer_channels.*\nFROM applications\nJOIN users ON users.id = applications.user_id\nJOIN influencer_profiles ON influencer_profiles.user_id = users.id\nLEFT JOIN influencer_channels ON influencer_channels.profile_id = influencer_profiles.id\nWHERE applications.campaign_id = ?\nORDER BY applications.created_at ASC
    Database -> BE: 지원자 목록 반환
    
    BE -> FE: 200 OK {campaign: {...}, applications: [...]}
    FE -> User: 체험단 상세 렌더링\n(기본 정보 + 지원자 테이블)
end

alt 사용자가 모집 종료
    User -> FE: "모집 종료" 버튼 클릭
    FE -> User: 확인 모달\n"모집을 종료하시겠습니까?"
    User -> FE: 확인
    
    FE -> BE: PATCH /api/advertiser/campaigns/{campaign_id}/close
    BE -> Database: SELECT FROM campaigns\nWHERE id = ? AND advertiser_id = ?
    Database -> BE: 체험단 정보
    
    alt 상태가 recruiting 아님
        BE -> FE: 400 Bad Request\n{error: 'invalid_status'}
        FE -> User: "이미 모집이 종료되었습니다"
    else recruiting 상태
        BE -> Database: UPDATE campaigns\nSET status = 'closed'\nWHERE id = ?
        Database -> BE: 업데이트 완료
        BE -> FE: 200 OK {campaign: {...}}
        FE -> User: "모집이 종료되었습니다"
        FE -> FE: 페이지 새로고침
    end
end

alt 사용자가 체험단 선정
    User -> FE: "체험단 선정" 버튼 클릭
    FE -> User: 선정 다이얼로그 표시\n(지원자 목록 + 체크박스)
    
    User -> FE: 선정할 인플루언서 체크박스 선택
    FE -> FE: 선정 인원 카운트 표시\n(예: 10명 중 8명 선택)
    
    User -> FE: "선정 완료" 버튼 클릭
    
    alt 선정 인원 초과
        FE -> User: "모집 인원을 초과할 수 없습니다"
    else 선정 인원 0명
        FE -> User: "최소 1명 이상 선정해주세요"
    else 유효한 인원
        FE -> BE: POST /api/advertiser/campaigns/{campaign_id}/select\n{selected_application_ids: [1, 3, 5, 8]}
        BE -> Database: SELECT FROM campaigns\nWHERE id = ? AND advertiser_id = ?
        Database -> BE: 체험단 정보
        
        alt 상태가 closed 아님
            BE -> FE: 400 Bad Request\n{error: 'invalid_status'}
            FE -> User: "먼저 모집을 종료해주세요"
        else closed 상태
            BE -> Database: BEGIN TRANSACTION
            
            BE -> Database: UPDATE applications\nSET status = 'selected'\nWHERE id IN (1, 3, 5, 8)
            Database -> BE: 선정 업데이트 완료
            
            BE -> Database: UPDATE applications\nSET status = 'rejected'\nWHERE campaign_id = ?\nAND id NOT IN (1, 3, 5, 8)\nAND status = 'pending'
            Database -> BE: 반려 업데이트 완료
            
            BE -> Database: UPDATE campaigns\nSET status = 'selection_complete'\nWHERE id = ?
            Database -> BE: 체험단 상태 업데이트 완료
            
            BE -> Database: INSERT INTO audit_logs\n(user_id, action='select_participants',\nresource_id=campaign_id)
            Database -> BE: 로그 저장 완료
            
            BE -> Database: COMMIT TRANSACTION
            Database -> BE: 커밋 완료
            
            BE -> BE: 알림 발송 잡 큐에 추가\n(선정자 & 반려자)
            
            BE -> FE: 200 OK {selected_count: 4, rejected_count: 6}
            FE -> User: "체험단 선정이 완료되었습니다.\n4명 선정, 6명 반려"
            FE -> FE: 다이얼로그 닫기
            FE -> FE: 페이지 새로고침
        end
    end
end

note over BE: 비동기 처리
BE -> BE: 알림 잡 실행
loop 선정된 인플루언서
    BE -> BE: 선정 축하 알림 발송\n(이메일/푸시)
end
loop 반려된 인플루언서
    BE -> BE: 반려 안내 알림 발송
end

@enduml
```
