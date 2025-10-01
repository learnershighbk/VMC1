# 004. 홈 & 체험단 목록 탐색

## Primary Actor
- 인증된 사용자 (인플루언서 또는 광고주)
- 비인증 사용자 (방문자, 읽기 전용)

## Precondition
- 사용자가 서비스 홈페이지에 접속
- 체험단 데이터가 데이터베이스에 존재

## Trigger
- 사용자가 홈 URL 접속
- 사용자가 내비게이션에서 "홈" 또는 "체험단 목록" 메뉴 클릭

## Main Scenario

1. 사용자가 홈 페이지 접속
2. 시스템이 모집 중인 체험단 목록을 데이터베이스에서 조회
3. 시스템이 배너/프로모션 정보 조회
4. 시스템이 홈 화면 렌더링
   - 배너 영역 표시
   - 모집 중인 체험단 카드 목록 표시
5. 사용자가 필터 옵션 선택 (선택 사항)
   - 카테고리 (음식점, 카페, 뷰티 등)
   - 지역
   - 혜택 유형
6. 사용자가 정렬 옵션 선택 (선택 사항)
   - 최신순
   - 마감임박순
   - 인기순
7. 시스템이 필터/정렬 조건에 맞는 체험단 목록 재조회
8. 시스템이 페이징 처리된 목록 표시
9. 사용자가 "더 보기" 버튼 클릭 또는 스크롤 (무한 스크롤)
10. 시스템이 다음 페이지 데이터 로드 및 추가 표시
11. 사용자가 관심 있는 체험단 카드 클릭
12. 시스템이 해당 체험단 상세 페이지로 이동

## Edge Cases

### 체험단 없음
- **조건**: 모집 중인 체험단이 하나도 없음
- **처리**: "현재 모집 중인 체험단이 없습니다" 메시지 표시

### 필터 결과 없음
- **조건**: 선택한 필터 조건에 맞는 체험단이 없음
- **처리**: "검색 결과가 없습니다. 다른 조건으로 시도해보세요" 메시지 표시

### 네트워크 오류
- **조건**: API 요청 중 네트워크 연결 끊김
- **처리**: 에러 메시지 표시, "다시 시도" 버튼 제공

### 느린 로딩
- **조건**: 데이터 로딩 지연
- **처리**: 스켈레톤 UI 표시, 로딩 인디케이터 표시

### 마감된 체험단
- **조건**: 사용자가 목록을 보는 중 체험단 모집이 종료됨
- **처리**: 실시간 업데이트 또는 상세 페이지 진입 시 "모집 종료" 표시

### 페이지 끝 도달
- **조건**: 무한 스크롤에서 마지막 페이지 도달
- **처리**: "모든 체험단을 확인했습니다" 메시지 표시

### 캐시 데이터 불일치
- **조건**: 캐시된 데이터가 실제 데이터와 불일치
- **처리**: 일정 주기로 자동 갱신, Pull-to-Refresh 제공

## Business Rules

### BR-027: 표시 체험단 조건
- 상태가 "모집중"인 체험단만 표시
- 모집 시작일 ≤ 현재 시각 ≤ 모집 종료일

### BR-028: 기본 정렬
- 기본 정렬: 최신 등록순 (created_at DESC)
- 사용자가 선택 가능한 정렬: 최신순, 마감임박순, 인기순

### BR-029: 페이징
- 한 페이지당 12개 체험단 표시
- 무한 스크롤 또는 "더 보기" 버튼 방식

### BR-030: 필터 옵션
- 카테고리: 음식점, 카페, 뷰티/미용, 헬스/피트니스, 레저/액티비티, 기타
- 지역: 서울, 경기, 인천, 부산, 대구, 광주, 대전, 울산, 세종, 강원, 충북, 충남, 전북, 전남, 경북, 경남, 제주
- 혜택 유형: 무료 체험, 할인, 제품 제공

### BR-031: 체험단 카드 정보
각 카드에 표시되는 정보:
- 체험단 썸네일 이미지
- 업체명
- 체험단 제목
- 카테고리
- 지역
- 혜택 요약
- 모집 인원 (예: 10명 모집)
- 모집 기간 (D-3, D-7 등)
- 지원자 수 (선택)

### BR-032: 권한별 표시
- 비인증 사용자: 목록 조회 가능, 상세 조회 시 로그인 유도
- 인플루언서: 모든 체험단 조회 및 지원 가능
- 광고주: 조회 가능, 지원 불가

### BR-033: 캐시 정책
- 체험단 목록 캐시: 5분
- 배너 정보 캐시: 30분

### BR-034: 성능 최적화
- 이미지 Lazy Loading 적용
- 무한 스크롤 시 Intersection Observer 사용
- 필터/정렬 변경 시 디바운싱 적용 (300ms)

## Sequence Diagram

```plantuml
@startuml
actor User
participant FE
participant BE
database Database

User -> FE: 홈 페이지 접속
FE -> BE: GET /api/campaigns?status=recruiting&page=1&limit=12
BE -> Database: SELECT FROM campaigns\nWHERE status = 'recruiting'\nAND start_date <= NOW()\nAND end_date >= NOW()\nORDER BY created_at DESC\nLIMIT 12 OFFSET 0
Database -> BE: 체험단 목록 반환 (12개)

BE -> BE: 각 체험단의 지원자 수 계산 (선택)
BE -> FE: 200 OK\n{campaigns: [{id, title, ...}], total_count, has_more}

FE -> BE: GET /api/banners
BE -> Database: SELECT FROM banners\nWHERE is_active = true\nAND start_date <= NOW()\nAND end_date >= NOW()
Database -> BE: 배너 목록 반환
BE -> FE: 200 OK {banners: [...]}

FE -> User: 홈 화면 렌더링\n(배너 + 체험단 카드 목록)

alt 사용자가 필터 선택
    User -> FE: 카테고리/지역 필터 선택
    FE -> FE: 300ms 디바운싱
    FE -> BE: GET /api/campaigns?status=recruiting\n&category={category}&region={region}\n&page=1&limit=12
    BE -> Database: SELECT FROM campaigns\nWHERE status = 'recruiting'\nAND category = ?\nAND region = ?\nORDER BY created_at DESC\nLIMIT 12
    Database -> BE: 필터링된 목록 반환
    
    alt 결과 없음
        BE -> FE: 200 OK {campaigns: [], total_count: 0}
        FE -> User: "검색 결과가 없습니다" 메시지 표시
    else 결과 있음
        BE -> FE: 200 OK {campaigns: [...], total_count, has_more}
        FE -> User: 필터링된 목록 표시
    end
end

alt 사용자가 정렬 변경
    User -> FE: 정렬 옵션 선택 (마감임박순)
    FE -> BE: GET /api/campaigns?status=recruiting\n&sort=deadline&page=1&limit=12
    BE -> Database: SELECT FROM campaigns\nWHERE status = 'recruiting'\nORDER BY end_date ASC\nLIMIT 12
    Database -> BE: 정렬된 목록 반환
    BE -> FE: 200 OK {campaigns: [...]}
    FE -> User: 재정렬된 목록 표시
end

alt 사용자가 스크롤 (무한 스크롤)
    User -> FE: 페이지 하단 스크롤
    FE -> FE: Intersection Observer 감지
    FE -> BE: GET /api/campaigns?status=recruiting\n&page=2&limit=12
    BE -> Database: SELECT FROM campaigns\nWHERE status = 'recruiting'\nLIMIT 12 OFFSET 12
    Database -> BE: 다음 페이지 데이터 반환
    
    alt 더 이상 데이터 없음
        BE -> FE: 200 OK {campaigns: [], has_more: false}
        FE -> User: "모든 체험단을 확인했습니다" 표시
    else 데이터 있음
        BE -> FE: 200 OK {campaigns: [...], has_more: true}
        FE -> User: 기존 목록에 추가 렌더링
    end
end

User -> FE: 체험단 카드 클릭
FE -> FE: Navigate to /campaigns/{id}

@enduml
```
