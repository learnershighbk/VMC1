# 005. 체험단 상세

## Primary Actor
- 인증된 사용자 (인플루언서 또는 광고주)
- 비인증 사용자 (방문자, 읽기 전용)

## Precondition
- 사용자가 홈 또는 체험단 목록에서 특정 체험단 선택
- 해당 체험단이 데이터베이스에 존재

## Trigger
- 사용자가 체험단 카드 클릭
- 또는 사용자가 체험단 상세 URL 직접 접속

## Main Scenario

1. 사용자가 체험단 카드 클릭
2. 시스템이 체험단 상세 페이지로 이동
3. 시스템이 체험단 정보를 데이터베이스에서 조회
   - 기본 정보 (제목, 설명, 카테고리, 지역)
   - 모집 정보 (모집 인원, 모집 기간, 현재 지원자 수)
   - 혜택 정보 (제공 혜택, 체험 내용)
   - 미션 정보 (리뷰 작성 요구사항)
   - 매장 정보 (업체명, 주소, 연락처)
4. 시스템이 사용자 권한 확인
   - 인플루언서 여부
   - 인플루언서 프로필 완료 여부
   - 이미 지원했는지 여부
5. 시스템이 체험단 상세 정보 렌더링
6. 시스템이 지원 가능 여부에 따라 버튼 표시
   - 지원 가능: "지원하기" 버튼 활성화
   - 지원 완료: "지원 완료" 버튼 비활성화
   - 모집 종료: "모집 종료" 표시
   - 비인증/광고주: "인플루언서만 지원 가능" 안내
7. 사용자가 "지원하기" 버튼 클릭
8. 시스템이 체험단 지원 페이지로 이동

## Edge Cases

### 체험단 존재하지 않음
- **조건**: 유효하지 않은 체험단 ID로 접근
- **처리**: 404 페이지 표시, "존재하지 않는 체험단입니다" 메시지

### 모집 종료된 체험단
- **조건**: 모집 기간이 지났거나 상태가 "모집종료"
- **처리**: 상세 정보는 표시하되 "지원하기" 버튼 대신 "모집 종료" 배지 표시

### 인플루언서 미등록
- **조건**: 로그인했으나 인플루언서 정보 미등록
- **처리**: "인플루언서 정보를 먼저 등록해주세요" 메시지, 등록 페이지 링크 제공

### 이미 지원한 체험단
- **조건**: 동일 사용자가 이미 지원한 체험단 재접근
- **처리**: "지원 완료" 버튼 비활성화, 지원 일시 및 상태 표시

### 광고주 계정 접근
- **조건**: 광고주 역할로 로그인한 사용자가 접근
- **처리**: 상세 조회는 가능, "광고주는 지원할 수 없습니다" 안내

### 비인증 사용자
- **조건**: 로그인하지 않은 사용자가 접근
- **처리**: 상세 조회 가능, "지원하기" 버튼 클릭 시 로그인 페이지로 리다이렉트

### 채널 검증 미완료 인플루언서
- **조건**: 인플루언서이나 SNS 채널 검증이 완료되지 않음
- **처리**: "SNS 채널 검증 완료 후 지원 가능합니다" 메시지 표시

### 모집 인원 마감
- **조건**: 지원자 수가 모집 인원을 초과
- **처리**: "모집 인원이 마감되었습니다" 표시, 지원 차단

## Business Rules

### BR-035: 상세 정보 표시 항목
체험단 상세 페이지에 표시되는 정보:
- 체험단 제목
- 상세 설명
- 대표 이미지 및 추가 이미지
- 카테고리
- 지역
- 모집 인원 및 현재 지원자 수
- 모집 기간 (시작일 ~ 종료일)
- 제공 혜택
- 체험 내용
- 리뷰 미션 (작성 플랫폼, 최소 글자 수, 사진 개수 등)
- 매장 정보 (업체명, 주소, 연락처, 운영시간)
- 주의사항

### BR-036: 지원 가능 조건
다음 조건을 모두 만족해야 지원 가능:
- 사용자가 인플루언서 역할
- 인플루언서 프로필 등록 완료
- 최소 1개 이상의 SNS 채널 검증 완료
- 체험단 상태가 "모집중"
- 현재 시각이 모집 기간 내
- 해당 체험단에 아직 지원하지 않음
- 모집 인원 미달

### BR-037: 접근 권한
- 비인증 사용자: 상세 조회 가능, 지원 불가
- 인플루언서: 조건 충족 시 지원 가능
- 광고주: 상세 조회 가능, 지원 불가

### BR-038: 지원 현황 표시
- 실시간 지원자 수 표시
- "10명 모집 중 7명 지원" 형식으로 표시
- 모집 인원의 80% 이상 지원 시 "마감 임박" 배지 표시

### BR-039: 공유 기능
- 체험단 URL 복사 기능 제공
- SNS 공유 기능 제공 (선택)

### BR-040: 관련 체험단 추천
- 동일 카테고리 또는 지역의 다른 체험단 추천 (선택)

## Sequence Diagram

```plantuml
@startuml
actor User
participant FE
participant BE
database Database

User -> FE: 체험단 카드 클릭
FE -> FE: Navigate to /campaigns/{campaign_id}

FE -> BE: GET /api/campaigns/{campaign_id}
BE -> Database: SELECT FROM campaigns\nWHERE id = ?\nAND deleted_at IS NULL
Database -> BE: 체험단 데이터 반환

alt 체험단 존재하지 않음
    BE -> FE: 404 Not Found
    FE -> User: "존재하지 않는 체험단입니다" 페이지 표시
else 체험단 존재
    BE -> Database: SELECT COUNT(*) FROM applications\nWHERE campaign_id = ?
    Database -> BE: 지원자 수 반환
    
    BE -> Database: SELECT * FROM advertiser_profiles\nJOIN users ON users.id = advertiser_profiles.user_id\nWHERE advertiser_profiles.id = ?
    Database -> BE: 업체 정보 반환
    
    BE -> FE: 200 OK\n{campaign: {...}, applicant_count, advertiser: {...}}
    FE -> User: 체험단 상세 정보 렌더링
end

alt 사용자가 로그인 상태
    FE -> BE: GET /api/campaigns/{campaign_id}/eligibility
    BE -> BE: 사용자 인증 확인
    
    alt 인플루언서 역할
        BE -> Database: SELECT FROM influencer_profiles\nWHERE user_id = ?
        Database -> BE: 인플루언서 프로필 반환
        
        alt 프로필 미등록
            BE -> FE: 200 OK {eligible: false, reason: 'profile_incomplete'}
            FE -> User: "인플루언서 정보를 먼저 등록해주세요" 메시지
        else 프로필 등록됨
            BE -> Database: SELECT FROM influencer_channels\nWHERE profile_id = ?\nAND verification_status = 'verified'
            Database -> BE: 검증된 채널 목록
            
            alt 검증된 채널 없음
                BE -> FE: 200 OK {eligible: false, reason: 'channel_not_verified'}
                FE -> User: "SNS 채널 검증 완료 후 지원 가능" 메시지
            else 검증된 채널 있음
                BE -> Database: SELECT FROM applications\nWHERE campaign_id = ?\nAND user_id = ?
                Database -> BE: 지원 이력 조회
                
                alt 이미 지원함
                    BE -> FE: 200 OK {eligible: false, reason: 'already_applied', application: {...}}
                    FE -> User: "지원 완료" 버튼 비활성화\n지원 상태 표시
                else 지원 안 함
                    BE -> BE: 모집 기간 및 인원 체크
                    
                    alt 모집 종료 또는 인원 마감
                        BE -> FE: 200 OK {eligible: false, reason: 'closed'}
                        FE -> User: "모집 종료" 표시
                    else 지원 가능
                        BE -> FE: 200 OK {eligible: true}
                        FE -> User: "지원하기" 버튼 활성화
                    end
                end
            end
        end
    else 광고주 역할
        BE -> FE: 200 OK {eligible: false, reason: 'role_not_allowed'}
        FE -> User: "광고주는 지원할 수 없습니다" 메시지
    end
else 비인증 사용자
    FE -> User: "지원하기" 버튼 표시\n(클릭 시 로그인 유도)
end

User -> FE: "지원하기" 버튼 클릭

alt 로그인 상태 & 지원 가능
    FE -> FE: Navigate to /campaigns/{campaign_id}/apply
else 비인증
    FE -> FE: Navigate to /login?redirect=/campaigns/{campaign_id}
else 지원 불가
    FE -> User: 불가 사유 메시지 표시
end

@enduml
```
