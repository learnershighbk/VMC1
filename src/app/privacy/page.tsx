import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function PrivacyPage() {
  return (
    <div className="container mx-auto max-w-4xl py-8 px-4">
      <div className="mb-6">
        <Link href="/signup">
          <Button variant="outline" size="sm">
            ← 돌아가기
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-bold">개인정보처리방침</CardTitle>
          <p className="text-sm text-muted-foreground">
            최종 업데이트: 2025년 9월 30일
          </p>
        </CardHeader>
        <CardContent className="prose prose-sm max-w-none">
          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4">1. 개인정보의 수집 및 이용 목적</h2>
            <p className="mb-4">
              회사는 다음의 목적을 위하여 개인정보를 처리합니다. 
              처리하고 있는 개인정보는 다음의 목적 이외의 용도로는 이용되지 않으며, 
              이용 목적이 변경되는 경우에는 별도의 동의를 받는 등 필요한 조치를 이행할 예정입니다.
            </p>
            
            <h3 className="text-lg font-semibold mb-2 mt-4">가. 회원 가입 및 관리</h3>
            <ul className="list-disc pl-6 space-y-1">
              <li>회원 가입 의사 확인</li>
              <li>회원제 서비스 제공에 따른 본인 식별·인증</li>
              <li>회원자격 유지·관리</li>
              <li>서비스 부정이용 방지</li>
              <li>각종 고지·통지</li>
            </ul>

            <h3 className="text-lg font-semibold mb-2 mt-4">나. 서비스 제공</h3>
            <ul className="list-disc pl-6 space-y-1">
              <li>체험단 매칭 서비스 제공</li>
              <li>광고주-인플루언서 간 연결</li>
              <li>캠페인 관리 및 모니터링</li>
              <li>본인인증 및 계정 보안</li>
            </ul>

            <h3 className="text-lg font-semibold mb-2 mt-4">다. 마케팅 및 광고 활용</h3>
            <ul className="list-disc pl-6 space-y-1">
              <li>신규 서비스 개발 및 맞춤 서비스 제공</li>
              <li>이벤트 및 광고성 정보 제공</li>
              <li>서비스 이용에 대한 통계</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4">2. 수집하는 개인정보 항목</h2>
            
            <h3 className="text-lg font-semibold mb-2">가. 필수 수집 항목</h3>
            <div className="mb-4">
              <p className="font-medium mb-2">공통:</p>
              <ul className="list-disc pl-6 space-y-1">
                <li>이름, 이메일, 휴대전화번호, 비밀번호</li>
              </ul>
            </div>

            <div className="mb-4">
              <p className="font-medium mb-2">인플루언서:</p>
              <ul className="list-disc pl-6 space-y-1">
                <li>생년월일</li>
                <li>SNS 채널 정보 (블로그, 인스타그램, 유튜브 등)</li>
              </ul>
            </div>

            <div className="mb-4">
              <p className="font-medium mb-2">광고주:</p>
              <ul className="list-disc pl-6 space-y-1">
                <li>사업자등록번호</li>
                <li>상호명, 업종, 사업장 위치</li>
              </ul>
            </div>

            <h3 className="text-lg font-semibold mb-2 mt-4">나. 자동 수집 항목</h3>
            <ul className="list-disc pl-6 space-y-1">
              <li>IP 주소, 쿠키, 서비스 이용 기록</li>
              <li>기기 정보 (OS, 브라우저 정보 등)</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4">3. 개인정보의 처리 및 보유 기간</h2>
            <ol className="list-decimal pl-6 space-y-2">
              <li>
                회사는 법령에 따른 개인정보 보유·이용기간 또는 정보주체로부터 개인정보를 
                수집 시에 동의받은 개인정보 보유·이용기간 내에서 개인정보를 처리·보유합니다.
              </li>
              <li>
                각각의 개인정보 처리 및 보유 기간은 다음과 같습니다:
                <ul className="list-disc pl-6 mt-2 space-y-1">
                  <li>
                    <strong>회원 정보:</strong> 회원 탈퇴 시까지 (단, 관련 법령에 따라 일부 정보는 보관)
                  </li>
                  <li>
                    <strong>서비스 이용 기록:</strong> 3년 (통신비밀보호법)
                  </li>
                  <li>
                    <strong>전자상거래 기록:</strong> 5년 (전자상거래법)
                  </li>
                </ul>
              </li>
            </ol>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4">4. 개인정보의 제3자 제공</h2>
            <ol className="list-decimal pl-6 space-y-2">
              <li>
                회사는 정보주체의 개인정보를 제1조(개인정보의 처리 목적)에서 명시한 범위 내에서만 
                처리하며, 정보주체의 동의, 법률의 특별한 규정 등이 있는 경우에만 개인정보를 제3자에게 제공합니다.
              </li>
              <li>
                체험단 매칭 서비스 특성상 다음과 같이 개인정보가 공유됩니다:
                <ul className="list-disc pl-6 mt-2 space-y-1">
                  <li>인플루언서가 체험단 지원 시: 광고주에게 이름, SNS 채널 정보 제공</li>
                  <li>광고주가 인플루언서 선정 시: 상호 연락처 정보 제공</li>
                </ul>
              </li>
            </ol>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4">5. 개인정보 처리의 위탁</h2>
            <p className="mb-4">
              회사는 원활한 서비스 제공을 위해 다음과 같이 개인정보 처리 업무를 외부에 위탁하고 있습니다:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>
                <strong>클라우드 서비스 제공:</strong> Supabase (데이터 저장 및 관리)
              </li>
              <li>
                <strong>SMS 발송:</strong> (향후 서비스 제공 업체 추가 시 공지)
              </li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4">6. 정보주체의 권리·의무 및 행사방법</h2>
            <ol className="list-decimal pl-6 space-y-2">
              <li>
                정보주체는 회사에 대해 언제든지 다음 각 호의 개인정보 보호 관련 권리를 행사할 수 있습니다:
                <ul className="list-disc pl-6 mt-2 space-y-1">
                  <li>개인정보 열람 요구</li>
                  <li>오류 등이 있을 경우 정정 요구</li>
                  <li>삭제 요구</li>
                  <li>처리정지 요구</li>
                </ul>
              </li>
              <li>
                권리 행사는 회사에 대해 서면, 전화, 전자우편 등을 통하여 하실 수 있으며, 
                회사는 이에 대해 지체 없이 조치하겠습니다.
              </li>
            </ol>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4">7. 개인정보의 파기</h2>
            <ol className="list-decimal pl-6 space-y-2">
              <li>
                회사는 개인정보 보유기간의 경과, 처리목적 달성 등 개인정보가 불필요하게 되었을 때에는 
                지체 없이 해당 개인정보를 파기합니다.
              </li>
              <li>
                파기 절차 및 방법은 다음과 같습니다:
                <ul className="list-disc pl-6 mt-2 space-y-1">
                  <li>
                    <strong>파기절차:</strong> 이용자가 입력한 정보는 목적 달성 후 별도의 DB에 옮겨져 
                    내부 방침 및 기타 관련 법령에 따라 일정기간 저장된 후 파기됩니다.
                  </li>
                  <li>
                    <strong>파기방법:</strong> 전자적 파일 형태는 복구 불가능한 방법으로 영구 삭제하며, 
                    종이 문서는 분쇄기로 분쇄하거나 소각합니다.
                  </li>
                </ul>
              </li>
            </ol>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4">8. 개인정보 보호책임자</h2>
            <p className="mb-4">
              회사는 개인정보 처리에 관한 업무를 총괄해서 책임지고, 
              개인정보 처리와 관련한 정보주체의 불만처리 및 피해구제 등을 위하여 
              아래와 같이 개인정보 보호책임자를 지정하고 있습니다.
            </p>
            <div className="p-4 bg-muted rounded-lg">
              <p className="font-medium mb-2">개인정보 보호책임자</p>
              <ul className="space-y-1 text-sm">
                <li>성명: [책임자 이름]</li>
                <li>직책: [직책]</li>
                <li>연락처: [이메일 주소]</li>
              </ul>
            </div>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4">9. 개인정보의 안전성 확보 조치</h2>
            <p className="mb-4">
              회사는 개인정보의 안전성 확보를 위해 다음과 같은 조치를 취하고 있습니다:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>관리적 조치: 내부관리계획 수립·시행, 정기적 직원 교육 등</li>
              <li>기술적 조치: 개인정보처리시스템 등의 접근권한 관리, 접근통제시스템 설치, 
                고유식별정보 등의 암호화, 보안프로그램 설치</li>
              <li>물리적 조치: 전산실, 자료보관실 등의 접근통제</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4">10. 개인정보 자동 수집 장치의 설치·운영 및 거부</h2>
            <ol className="list-decimal pl-6 space-y-2">
              <li>
                회사는 이용자에게 개별적인 맞춤 서비스를 제공하기 위해 이용정보를 저장하고 
                수시로 불러오는 &lsquo;쿠키(cookie)&rsquo;를 사용합니다.
              </li>
              <li>
                쿠키는 웹사이트를 운영하는데 이용되는 서버(http)가 이용자의 컴퓨터 브라우저에게 
                보내는 소량의 정보이며, 이용자의 PC 컴퓨터 내의 하드디스크에 저장되기도 합니다.
              </li>
              <li>
                쿠키 설정 거부 방법:
                <ul className="list-disc pl-6 mt-2 space-y-1">
                  <li>웹 브라우저 설정을 통해 쿠키 허용/차단 가능</li>
                  <li>단, 쿠키 저장을 거부할 경우 맞춤형 서비스 이용에 어려움이 발생할 수 있습니다.</li>
                </ul>
              </li>
            </ol>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4">11. 개인정보처리방침의 변경</h2>
            <ol className="list-decimal pl-6 space-y-2">
              <li>
                이 개인정보처리방침은 2025년 9월 30일부터 적용됩니다.
              </li>
              <li>
                이전의 개인정보처리방침은 아래에서 확인하실 수 있습니다.
              </li>
            </ol>
          </section>

          <div className="mt-8 p-4 bg-muted rounded-lg">
            <p className="text-sm text-muted-foreground">
              개인정보 처리방침에 대한 문의사항이 있으시면 개인정보 보호책임자에게 문의해 주시기 바랍니다.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
