# 003. 광고주 정보 등록

## Primary Actor
- 광고주 역할로 가입한 사용자

## Precondition
- 사용자가 회원가입 완료 및 이메일 인증 완료
- 사용자가 역할로 "광고주" 선택
- 광고주 정보가 아직 등록되지 않은 상태

## Trigger
- 회원가입 완료 후 자동으로 광고주 정보 입력 페이지로 리다이렉트
- 또는 사용자가 프로필 설정에서 "광고주 정보 등록" 메뉴 선택

## Main Scenario

1. 시스템이 광고주 정보 입력 폼 표시
2. 사용자가 업체명 입력
3. 사용자가 업체 위치 입력 (주소)
4. 사용자가 업체 카테고리 선택 (음식점, 카페, 뷰티, 헬스 등)
5. 사용자가 사업자등록번호 입력
6. 사용자가 "제출" 또는 "임시저장" 버튼 클릭
7. 시스템이 입력값 유효성 검사
   - 필수 필드 입력 여부 확인
   - 사업자등록번호 형식 검증
8. 시스템이 사업자등록번호 중복 확인
9. 시스템이 `advertiser_profiles` 테이블에 프로필 저장
10. 시스템이 검증 상태를 "검증대기"로 설정
11. 시스템이 비동기 사업자번호 검증 잡을 큐에 추가
12. 시스템이 저장 완료 메시지 표시
13. 시스템이 대시보드 또는 체험단 관리 페이지로 리다이렉트

## Edge Cases

### 필수 필드 누락
- **조건**: 업체명, 위치, 카테고리, 사업자등록번호 중 하나라도 미입력
- **처리**: 해당 필드에 "필수 항목입니다" 메시지 표시

### 사업자등록번호 형식 오류
- **조건**: 10자리 숫자가 아니거나 체크섬 불일치
- **처리**: "올바른 사업자등록번호를 입력해주세요" 메시지 표시

### 사업자등록번호 중복
- **조건**: 이미 등록된 사업자등록번호로 재등록 시도
- **처리**: "이미 등록된 사업자등록번호입니다" 메시지 표시, 등록 차단

### 사업자번호 검증 실패
- **조건**: 비동기 검증 시 국세청 API에서 유효하지 않은 번호로 응답
- **처리**: 검증 상태를 "검증실패"로 업데이트, 사용자에게 알림, 체험단 등록 권한 제한

### 임시저장
- **조건**: 사용자가 "임시저장" 선택
- **처리**: 검증 없이 입력 데이터 저장, 나중에 이어서 작성 가능

### 외부 API 장애
- **조건**: 사업자번호 검증 API 응답 없음
- **처리**: 일시적으로 "검증대기" 상태 유지, 재시도 스케줄링

### 레이트 리밋 초과
- **조건**: 동일 IP에서 짧은 시간 내 다수 등록 시도
- **처리**: "잠시 후 다시 시도해주세요" 메시지 표시

## Business Rules

### BR-018: 필수 입력 항목
- 업체명, 위치, 카테고리, 사업자등록번호는 필수 입력

### BR-019: 사업자등록번호 형식
- 10자리 숫자, 하이픈(-) 제거 후 검증
- 체크섬 알고리즘 적용하여 형식 검증

### BR-020: 사업자등록번호 중복 금지
- 동일한 사업자등록번호로 여러 계정 등록 불가
- 1개의 사업자등록번호는 1개의 광고주 계정에만 연결

### BR-021: 사업자번호 검증 프로세스
- 제출 즉시 "검증대기" 상태로 저장
- 비동기 잡에서 국세청 또는 외부 API를 통해 실제 사업자번호 확인
- 검증 완료 시 "검증성공" 또는 "검증실패" 상태 업데이트

### BR-022: 체험단 등록 가능 조건
- 광고주 프로필이 "검증성공" 상태여야 체험단 등록 가능

### BR-023: 임시저장 정책
- 임시저장된 데이터는 30일간 보관
- 임시저장 상태에서는 체험단 등록 불가

### BR-024: 레이트 리밋
- 동일 IP: 1시간 당 최대 10회 등록 시도
- 동일 사용자: 24시간 당 최대 3회 제출 시도

### BR-025: 업체 정보 수정
- 등록 후에도 업체명, 위치, 카테고리 수정 가능
- 사업자등록번호 변경 시 재검증 필요, 관리자 승인 필요

### BR-026: 카테고리 제한
- 사전 정의된 카테고리 목록에서만 선택 가능
- 카테고리: 음식점, 카페, 뷰티/미용, 헬스/피트니스, 레저/액티비티, 기타

## Sequence Diagram

```plantuml
@startuml
actor User
participant FE
participant BE
database Database

User -> FE: 광고주 정보 입력 페이지 접속
FE -> BE: GET /api/advertiser/profile
BE -> Database: SELECT FROM advertiser_profiles\nWHERE user_id = ?
Database -> BE: 기존 데이터 반환 (없으면 null)
BE -> FE: 200 OK (기존 데이터 또는 빈 폼)
FE -> User: 정보 입력 폼 표시

User -> FE: 업체 정보 입력\n(업체명, 위치, 카테고리, 사업자등록번호)
User -> FE: "제출" 버튼 클릭

FE -> FE: 클라이언트 유효성 검사\n(필수 필드, 사업자번호 형식)

alt 유효성 검사 실패
    FE -> User: 에러 메시지 표시
else 유효성 검사 통과
    FE -> BE: POST /api/advertiser/profile\n{business_name, location, category, business_number}
    
    BE -> BE: 서버 유효성 검사\n(필드 정규화, 사업자번호 체크섬)
    BE -> BE: 레이트 리밋 체크
    
    alt 검사 실패
        BE -> FE: 400 Bad Request
        FE -> User: 에러 메시지 표시
    else 검사 통과
        BE -> Database: SELECT FROM advertiser_profiles\nWHERE business_number = ?
        
        alt 사업자번호 중복
            Database -> BE: 중복 존재
            BE -> FE: 409 Conflict
            FE -> User: "이미 등록된 사업자등록번호입니다" 표시
        else 중복 없음
            Database -> BE: 중복 없음
            
            BE -> Database: INSERT INTO advertiser_profiles\n(user_id, business_name, location, category,\nbusiness_number, verification_status='pending')\nON CONFLICT UPDATE
            Database -> BE: profile_id 반환
            
            BE -> BE: 사업자번호 검증 잡 큐에 추가\n(비동기 처리)
            
            BE -> FE: 201 Created\n{profile_id, verification_status='pending'}
            FE -> User: "등록이 완료되었습니다.\n사업자번호 검증 중입니다." 메시지
            FE -> FE: 대시보드로 리다이렉트
        end
    end
end

note over BE: 비동기 처리
BE -> BE: 사업자번호 검증 잡 실행
BE -> BE: 국세청 API 호출\n(사업자등록번호 확인)

alt API 성공 & 유효한 번호
    BE -> BE: 검증 성공
    BE -> Database: UPDATE advertiser_profiles\nSET verification_status='verified'
    Database -> BE: 업데이트 완료
    BE -> BE: 사용자에게 성공 알림 발송
else API 성공 & 무효한 번호
    BE -> BE: 검증 실패
    BE -> Database: UPDATE advertiser_profiles\nSET verification_status='failed'
    Database -> BE: 업데이트 완료
    BE -> BE: 사용자에게 실패 알림 발송
else API 실패
    BE -> BE: 재시도 스케줄링
end

@enduml
```
