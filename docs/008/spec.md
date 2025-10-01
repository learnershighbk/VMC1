# 008. 광고주 체험단 관리

## Primary Actor
- 광고주 역할의 인증된 사용자

## Precondition
- 사용자가 광고주로 로그인
- 광고주 프로필 등록 완료 및 사업자번호 검증 완료

## Trigger
- 사용자가 메뉴에서 "체험단 관리" 선택
- 또는 광고주 대시보드에서 "체험단 관리" 카드 클릭

## Main Scenario

1. 사용자가 "체험단 관리" 메뉴 클릭
2. 시스템이 체험단 관리 페이지로 이동
3. 시스템이 해당 광고주가 등록한 모든 체험단 목록 조회
4. 시스템이 체험단 목록을 상태별로 렌더링
   - 모집중
   - 모집종료
   - 선정완료
   - 체험진행중
   - 종료
5. 시스템이 "신규 체험단 등록" 버튼 표시
6. 사용자가 "신규 체험단 등록" 버튼 클릭
7. 시스템이 체험단 등록 다이얼로그(모달) 표시
8. 사용자가 체험단 정보 입력
   - 체험단 제목
   - 상세 설명
   - 카테고리
   - 지역
   - 모집 인원
   - 모집 기간 (시작일, 종료일)
   - 체험 기간 (시작일, 종료일)
   - 제공 혜택
   - 리뷰 미션 (플랫폼, 최소 글자 수, 사진 개수)
   - 썸네일 이미지 업로드
9. 사용자가 "등록" 버튼 클릭
10. 시스템이 입력값 유효성 검사
11. 시스템이 `campaigns` 테이블에 체험단 저장 (status='recruiting')
12. 시스템이 등록 성공 메시지 표시
13. 시스템이 체험단 목록 갱신하여 새 체험단 표시

## Edge Cases

### 사업자번호 미검증
- **조건**: 광고주 프로필의 사업자번호가 검증되지 않음
- **처리**: "사업자번호 검증 완료 후 체험단 등록이 가능합니다" 메시지, 등록 차단

### 필수 필드 누락
- **조건**: 제목, 설명, 카테고리 등 필수 항목 미입력
- **처리**: 해당 필드에 "필수 항목입니다" 메시지 표시

### 날짜 범위 오류
- **조건**: 모집 종료일이 시작일보다 빠름, 체험 시작일이 모집 종료일보다 빠름
- **처리**: "올바른 날짜 범위를 입력해주세요" 메시지 표시

### 이미지 업로드 실패
- **조건**: 파일 크기 초과, 지원하지 않는 형식
- **처리**: "이미지는 5MB 이하, JPG/PNG 형식만 가능합니다" 메시지 표시

### 체험단 없음
- **조건**: 아직 등록한 체험단이 하나도 없음
- **처리**: "등록한 체험단이 없습니다" 메시지, "신규 등록" 버튼 강조

### 네트워크 오류
- **조건**: 등록 중 네트워크 연결 끊김
- **처리**: 에러 메시지 표시, "다시 시도" 버튼, 입력 데이터 로컬 보존

### 동시 편집
- **조건**: 여러 탭에서 동일 체험단 수정 시도
- **처리**: 낙관적 락(Optimistic Locking) 또는 최종 저장 우선

### 파일 저장소 오류
- **조건**: 이미지 업로드 중 스토리지 서비스 장애
- **처리**: 임시 저장 후 재시도, 사용자에게 안내

## Business Rules

### BR-058: 등록 권한
- 광고주 프로필 등록 완료 및 `verification_status='verified'`인 사용자만 등록 가능

### BR-059: 필수 입력 항목
- 제목, 상세 설명, 카테고리, 지역, 모집 인원, 모집 기간, 체험 기간, 제공 혜택, 썸네일 이미지

### BR-060: 제목 길이
- 최소: 5자
- 최대: 100자

### BR-061: 상세 설명 길이
- 최소: 20자
- 최대: 5000자

### BR-062: 모집 인원
- 최소: 1명
- 최대: 100명

### BR-063: 날짜 범위 정책
- 모집 시작일 ≥ 오늘
- 모집 종료일 > 모집 시작일
- 체험 시작일 ≥ 모집 종료일
- 체험 종료일 > 체험 시작일

### BR-064: 이미지 정책
- 형식: JPG, PNG, WebP
- 최대 크기: 5MB
- 권장 비율: 16:9 또는 4:3
- 최소 1개, 최대 5개 (썸네일 1개 필수, 추가 이미지 선택)

### BR-065: 체험단 상태
- `recruiting`: 모집 중
- `closed`: 모집 종료 (광고주가 수동 종료)
- `selection_complete`: 선정 완료
- `in_progress`: 체험 진행 중
- `completed`: 종료

### BR-066: 상태 자동 전환
- 모집 종료일 도달 시 `recruiting` → `closed` (자동)
- 체험 시작일 도달 시 `selection_complete` → `in_progress` (자동)
- 체험 종료일 도달 시 `in_progress` → `completed` (자동)

### BR-067: 체험단 수정
- `recruiting` 상태에서만 전체 수정 가능
- 그 외 상태에서는 제한적 수정만 허용 (설명, 이미지 등)
- 모집 인원은 지원자 수 이상으로만 변경 가능

### BR-068: 체험단 삭제
- 지원자가 없을 때만 삭제 가능
- 지원자가 있을 경우 소프트 삭제(논리 삭제)로 처리

## Sequence Diagram

```plantuml
@startuml
actor User
participant FE
participant BE
database Database

User -> FE: "체험단 관리" 메뉴 클릭
FE -> FE: Navigate to /advertiser/campaigns

FE -> BE: GET /api/advertiser/campaigns
BE -> BE: 사용자 인증 확인
BE -> BE: 광고주 역할 확인

alt 광고주 아님
    BE -> FE: 403 Forbidden
    FE -> User: "광고주만 접근 가능합니다"
else 광고주
    BE -> Database: SELECT FROM advertiser_profiles\nWHERE user_id = ?
    Database -> BE: 광고주 프로필
    
    alt 사업자번호 미검증
        BE -> FE: 200 OK {verified: false, campaigns: []}
        FE -> User: "사업자번호 검증 완료 후\n체험단 등록이 가능합니다" 표시
    else 검증 완료
        BE -> Database: SELECT * FROM campaigns\nWHERE advertiser_id = ?\nORDER BY created_at DESC
        Database -> BE: 체험단 목록
        
        BE -> BE: 각 체험단의 지원자 수 계산
        
        alt 체험단 없음
            BE -> FE: 200 OK {verified: true, campaigns: []}
            FE -> User: "등록한 체험단이 없습니다"\n"신규 체험단 등록" 버튼 강조
        else 체험단 있음
            BE -> FE: 200 OK {verified: true, campaigns: [...]}
            FE -> User: 체험단 목록 렌더링\n(상태별 탭, 신규 등록 버튼)
        end
    end
end

User -> FE: "신규 체험단 등록" 버튼 클릭
FE -> User: 체험단 등록 다이얼로그 표시

User -> FE: 체험단 정보 입력\n(제목, 설명, 카테고리, 지역, 인원, 기간, 혜택, 미션)
User -> FE: 썸네일 이미지 업로드
FE -> BE: POST /api/storage/upload (이미지)
BE -> BE: 이미지 검증 (크기, 형식)

alt 이미지 검증 실패
    BE -> FE: 400 Bad Request
    FE -> User: "이미지는 5MB 이하, JPG/PNG만 가능"
else 검증 통과
    BE -> BE: 스토리지에 이미지 저장
    BE -> FE: 200 OK {image_url}
    FE -> FE: 업로드된 이미지 URL 저장
end

User -> FE: "등록" 버튼 클릭
FE -> FE: 클라이언트 유효성 검사\n(필수 필드, 날짜 범위, 글자 수)

alt 유효성 검사 실패
    FE -> User: 에러 메시지 표시
else 유효성 검사 통과
    FE -> BE: POST /api/advertiser/campaigns\n{title, description, category, region,\nmax_participants, recruitment_start,\nrecruitment_end, experience_start,\nexperience_end, benefits, mission,\nthumbnail_url}
    
    BE -> BE: 서버 유효성 검사
    BE -> Database: SELECT FROM advertiser_profiles\nWHERE user_id = ?
    Database -> BE: 광고주 정보
    
    alt 사업자번호 미검증
        BE -> FE: 403 Forbidden\n{error: 'not_verified'}
        FE -> User: "사업자번호 검증 완료 후 등록 가능"
    else 검증 완료
        BE -> Database: INSERT INTO campaigns\n(advertiser_id, title, description,\ncategory, region, max_participants,\nrecruitment_start_date, recruitment_end_date,\nexperience_start_date, experience_end_date,\nbenefits, mission, thumbnail_url,\nstatus='recruiting', created_at)
        Database -> BE: campaign_id 반환
        
        BE -> Database: INSERT INTO audit_logs\n(user_id, action='create_campaign',\nresource_id=campaign_id)
        Database -> BE: 로그 저장 완료
        
        BE -> FE: 201 Created {campaign_id, campaign: {...}}
        FE -> User: "체험단이 등록되었습니다!" 메시지
        FE -> FE: 다이얼로그 닫기
        FE -> FE: 체험단 목록 새로고침
    end
end

@enduml
```
