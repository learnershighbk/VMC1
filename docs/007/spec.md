# 007. 내 지원 목록 (인플루언서 전용)

## Primary Actor
- 인플루언서 역할의 인증된 사용자

## Precondition
- 사용자가 인플루언서로 로그인
- 사용자가 최소 1개 이상의 체험단에 지원한 이력 존재 (선택)

## Trigger
- 사용자가 메뉴에서 "내 지원 목록" 선택
- 또는 체험단 지원 완료 후 자동 리다이렉트

## Main Scenario

1. 사용자가 "내 지원 목록" 메뉴 클릭
2. 시스템이 내 지원 목록 페이지로 이동
3. 시스템이 사용자의 모든 지원 목록을 데이터베이스에서 조회
4. 시스템이 상태 필터 탭 표시
   - 전체
   - 신청완료 (pending)
   - 선정 (selected)
   - 반려 (rejected)
5. 시스템이 지원 목록을 최신순으로 렌더링
   - 체험단 정보 (제목, 업체명, 카테고리)
   - 지원 일시
   - 지원 상태
   - 방문 예정일자
6. 사용자가 상태 필터 탭 클릭 (선택)
7. 시스템이 선택한 상태의 지원 목록만 필터링하여 표시
8. 사용자가 특정 지원 항목 클릭
9. 시스템이 해당 체험단 상세 페이지 또는 지원 상세 모달 표시

## Edge Cases

### 지원 이력 없음
- **조건**: 아직 지원한 체험단이 하나도 없음
- **처리**: "아직 지원한 체험단이 없습니다" 메시지 표시, "체험단 둘러보기" 버튼 제공

### 필터 결과 없음
- **조건**: 선택한 상태에 해당하는 지원이 없음 (예: 선정된 지원이 없음)
- **처리**: "해당 상태의 지원 내역이 없습니다" 메시지 표시

### 네트워크 오류
- **조건**: API 요청 중 네트워크 연결 끊김
- **처리**: 에러 메시지 표시, "다시 시도" 버튼 제공

### 느린 로딩
- **조건**: 데이터 로딩 지연
- **처리**: 스켈레톤 UI 표시

### 체험단 삭제됨
- **조건**: 지원한 체험단이 광고주에 의해 삭제됨
- **처리**: 지원 이력은 유지하되 "삭제된 체험단" 표시, 상세 보기 불가

### 상태 변경 알림
- **조건**: 광고주가 선정/반려 처리
- **처리**: 실시간 또는 새로고침 시 상태 업데이트, 배지로 "NEW" 표시

### 지원 취소 (정책에 따라)
- **조건**: 사용자가 지원 취소 요청
- **처리**: 신청완료 상태에서만 취소 가능, 확인 모달 후 취소 처리

## Business Rules

### BR-049: 조회 범위
- 본인이 지원한 체험단만 조회 가능
- 다른 사용자의 지원 내역은 조회 불가

### BR-050: 정렬
- 기본 정렬: 지원 일시 최신순 (applications.created_at DESC)
- 사용자 선택 정렬: 최신순, 오래된순, 상태별 (선택)

### BR-051: 지원 상태
- `pending`: 신청 완료 (광고주 검토 대기)
- `selected`: 선정 (체험 확정)
- `rejected`: 반려 (미선정)
- `cancelled`: 취소 (사용자가 지원 취소, 정책에 따라)

### BR-052: 표시 정보
각 지원 항목에 표시되는 정보:
- 체험단 썸네일 이미지
- 체험단 제목
- 업체명
- 카테고리
- 지원 일시
- 지원 상태 (배지)
- 방문 예정일자
- 각오 한마디 (요약)

### BR-053: 상태별 배지 색상
- `pending`: 파란색 (Blue)
- `selected`: 초록색 (Green)
- `rejected`: 회색 (Gray)
- `cancelled`: 빨간색 (Red)

### BR-054: 페이징
- 한 페이지당 20개 지원 표시
- 무한 스크롤 또는 페이지네이션

### BR-055: 상세 보기
지원 항목 클릭 시 표시되는 정보:
- 체험단 전체 정보
- 지원 시 작성한 각오 한마디
- 방문 예정일자
- 지원 일시
- 현재 상태
- 상태 변경 이력 (선택)
- 선정 시 추가 안내사항 (선택)

### BR-056: 알림
- 상태가 변경되면 사용자에게 푸시/이메일 알림 발송 (선택)

### BR-057: 지원 취소 정책
- `pending` 상태에서만 취소 가능
- 취소 시 재지원 불가 (정책에 따라)

## Sequence Diagram

```plantuml
@startuml
actor User
participant FE
participant BE
database Database

User -> FE: "내 지원 목록" 메뉴 클릭
FE -> FE: Navigate to /my-applications

FE -> BE: GET /api/my-applications?status=all&page=1&limit=20
BE -> BE: 사용자 인증 확인
BE -> BE: 사용자 역할 확인 (인플루언서만)

alt 인플루언서 아님
    BE -> FE: 403 Forbidden
    FE -> User: "인플루언서만 접근 가능합니다"
else 인플루언서
    BE -> Database: SELECT applications.*, campaigns.*\nFROM applications\nJOIN campaigns ON campaigns.id = applications.campaign_id\nWHERE applications.user_id = ?\nORDER BY applications.created_at DESC\nLIMIT 20 OFFSET 0
    Database -> BE: 지원 목록 반환
    
    alt 지원 이력 없음
        BE -> FE: 200 OK {applications: [], total_count: 0}
        FE -> User: "아직 지원한 체험단이 없습니다"\n"체험단 둘러보기" 버튼 표시
    else 지원 이력 있음
        BE -> FE: 200 OK {applications: [...], total_count, has_more}
        FE -> User: 지원 목록 렌더링\n(전체/신청완료/선정/반려 탭)
    end
end

alt 사용자가 상태 필터 선택
    User -> FE: "선정" 탭 클릭
    FE -> BE: GET /api/my-applications?status=selected&page=1&limit=20
    BE -> Database: SELECT applications.*, campaigns.*\nFROM applications\nJOIN campaigns ON campaigns.id = applications.campaign_id\nWHERE applications.user_id = ?\nAND applications.status = 'selected'\nORDER BY applications.created_at DESC\nLIMIT 20
    Database -> BE: 필터링된 목록 반환
    
    alt 결과 없음
        BE -> FE: 200 OK {applications: [], total_count: 0}
        FE -> User: "선정된 지원 내역이 없습니다"
    else 결과 있음
        BE -> FE: 200 OK {applications: [...], total_count}
        FE -> User: 선정된 지원 목록 표시
    end
end

alt 사용자가 스크롤 (무한 스크롤)
    User -> FE: 페이지 하단 스크롤
    FE -> BE: GET /api/my-applications?status=all&page=2&limit=20
    BE -> Database: SELECT applications.*, campaigns.*\nFROM applications\nJOIN campaigns ON campaigns.id = applications.campaign_id\nWHERE applications.user_id = ?\nLIMIT 20 OFFSET 20
    Database -> BE: 다음 페이지 데이터
    
    alt 더 이상 데이터 없음
        BE -> FE: 200 OK {applications: [], has_more: false}
        FE -> User: "모든 지원 내역을 확인했습니다"
    else 데이터 있음
        BE -> FE: 200 OK {applications: [...], has_more: true}
        FE -> User: 기존 목록에 추가 렌더링
    end
end

alt 사용자가 지원 항목 클릭
    User -> FE: 지원 항목 클릭
    FE -> BE: GET /api/my-applications/{application_id}
    BE -> Database: SELECT applications.*, campaigns.*\nFROM applications\nJOIN campaigns ON campaigns.id = applications.campaign_id\nWHERE applications.id = ?\nAND applications.user_id = ?
    Database -> BE: 지원 상세 정보
    
    BE -> FE: 200 OK {application: {...}, campaign: {...}}
    FE -> User: 지원 상세 모달 또는 페이지 표시
end

alt 사용자가 지원 취소 (정책에 따라)
    User -> FE: "지원 취소" 버튼 클릭
    FE -> User: 확인 모달 표시\n"정말 지원을 취소하시겠습니까?"
    User -> FE: 확인
    
    FE -> BE: DELETE /api/my-applications/{application_id}\n또는 PATCH (status='cancelled')
    BE -> Database: SELECT FROM applications\nWHERE id = ? AND user_id = ?
    Database -> BE: 지원 정보
    
    alt 취소 불가 상태
        BE -> FE: 400 Bad Request\n{error: 'cannot_cancel'}
        FE -> User: "이미 선정되어 취소할 수 없습니다"
    else 취소 가능
        BE -> Database: UPDATE applications\nSET status = 'cancelled'\nWHERE id = ?
        Database -> BE: 업데이트 완료
        BE -> FE: 200 OK
        FE -> User: "지원이 취소되었습니다"
        FE -> FE: 목록 새로고침
    end
end

@enduml
```
