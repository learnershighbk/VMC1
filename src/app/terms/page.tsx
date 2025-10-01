import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function TermsPage() {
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
          <CardTitle className="text-2xl font-bold">이용약관</CardTitle>
          <p className="text-sm text-muted-foreground">
            최종 업데이트: 2025년 9월 30일
          </p>
        </CardHeader>
        <CardContent className="prose prose-sm max-w-none">
          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4">제1조 (목적)</h2>
            <p className="mb-4">
              본 약관은 블로그 체험단 매칭 플랫폼 서비스(이하 &ldquo;서비스&rdquo;)의 이용과 관련하여 
              회사와 이용자 간의 권리, 의무 및 책임 사항, 기타 필요한 사항을 규정함을 목적으로 합니다.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4">제2조 (용어의 정의)</h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>
                <strong>&ldquo;서비스&rdquo;</strong>란 광고주와 인플루언서를 매칭하여 체험단 활동을 중개하는 
                플랫폼 서비스를 의미합니다.
              </li>
              <li>
                <strong>&ldquo;광고주&rdquo;</strong>란 체험단을 모집하기 위해 본 서비스를 이용하는 사업자를 의미합니다.
              </li>
              <li>
                <strong>&ldquo;인플루언서&rdquo;</strong>란 체험단에 지원하여 리뷰 활동을 수행하는 
                블로그, SNS 운영자를 의미합니다.
              </li>
              <li>
                <strong>&ldquo;회원&rdquo;</strong>이란 본 약관에 동의하고 서비스에 가입한 광고주 및 인플루언서를 의미합니다.
              </li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4">제3조 (약관의 효력 및 변경)</h2>
            <ol className="list-decimal pl-6 space-y-2">
              <li>
                본 약관은 서비스 화면에 게시하거나 기타의 방법으로 공지함으로써 효력이 발생합니다.
              </li>
              <li>
                회사는 필요한 경우 관련 법령을 위배하지 않는 범위에서 본 약관을 변경할 수 있으며, 
                약관이 변경되는 경우 변경 사항을 시행일자 7일 전부터 공지합니다.
              </li>
              <li>
                회원이 변경된 약관에 동의하지 않는 경우 서비스 이용을 중단하고 탈퇴할 수 있습니다.
              </li>
            </ol>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4">제4조 (회원가입)</h2>
            <ol className="list-decimal pl-6 space-y-2">
              <li>
                회원가입은 이용자가 본 약관에 동의하고 회사가 정한 가입 양식에 따라 
                회원 정보를 기입한 후 가입 신청을 완료함으로써 이루어집니다.
              </li>
              <li>
                회사는 다음 각 호에 해당하는 경우 회원가입을 거부하거나 사후에 회원자격을 상실시킬 수 있습니다.
                <ul className="list-disc pl-6 mt-2 space-y-1">
                  <li>타인의 명의를 도용한 경우</li>
                  <li>허위 정보를 기재한 경우</li>
                  <li>부정한 용도로 서비스를 이용하고자 하는 경우</li>
                  <li>관련 법령 또는 본 약관을 위반한 경우</li>
                </ul>
              </li>
            </ol>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4">제5조 (서비스 제공 및 변경)</h2>
            <ol className="list-decimal pl-6 space-y-2">
              <li>
                회사는 다음과 같은 서비스를 제공합니다:
                <ul className="list-disc pl-6 mt-2 space-y-1">
                  <li>광고주: 체험단 캠페인 등록, 인플루언서 선정, 활동 관리</li>
                  <li>인플루언서: 체험단 지원, 리뷰 작성, 활동 이력 관리</li>
                </ul>
              </li>
              <li>
                회사는 필요한 경우 서비스의 내용을 변경할 수 있으며, 
                중요한 변경 사항은 사전에 공지합니다.
              </li>
            </ol>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4">제6조 (회원의 의무)</h2>
            <ol className="list-decimal pl-6 space-y-2">
              <li>
                회원은 다음 행위를 하여서는 안 됩니다:
                <ul className="list-disc pl-6 mt-2 space-y-1">
                  <li>허위 정보 제공 또는 타인의 정보 도용</li>
                  <li>회사의 서비스 운영을 방해하는 행위</li>
                  <li>다른 회원의 개인정보를 수집, 저장, 공개하는 행위</li>
                  <li>음란, 폭력적, 불법적인 내용을 게시하는 행위</li>
                  <li>법령 또는 본 약관을 위반하는 행위</li>
                </ul>
              </li>
              <li>
                인플루언서는 체험단 활동 시 솔직하고 정직한 리뷰를 작성해야 하며, 
                광고임을 명확히 표시해야 합니다.
              </li>
            </ol>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4">제7조 (책임의 제한)</h2>
            <ol className="list-decimal pl-6 space-y-2">
              <li>
                회사는 천재지변, 전쟁, 기간통신사업자의 서비스 중지 등 불가항력적인 사유로 
                서비스를 제공할 수 없는 경우 책임이 면제됩니다.
              </li>
              <li>
                회사는 회원 간의 거래 및 분쟁에 대하여 중개자로서의 역할만을 수행하며, 
                거래 당사자 간의 문제에 대해서는 책임을 지지 않습니다.
              </li>
              <li>
                회사는 회원이 게시한 정보, 자료, 사실의 신뢰도, 정확성 등에 대해서는 
                책임을 지지 않습니다.
              </li>
            </ol>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4">제8조 (개인정보보호)</h2>
            <p className="mb-4">
              회사는 관련 법령이 정하는 바에 따라 회원의 개인정보를 보호하기 위해 노력합니다. 
              개인정보의 보호 및 이용에 대해서는 관련 법령 및 회사의 개인정보처리방침이 적용됩니다.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4">제9조 (분쟁 해결)</h2>
            <ol className="list-decimal pl-6 space-y-2">
              <li>
                본 약관과 관련된 분쟁은 대한민국 법률을 준거법으로 합니다.
              </li>
              <li>
                서비스 이용과 관련하여 발생한 분쟁에 대해 소송이 필요한 경우, 
                회사의 본사 소재지를 관할하는 법원을 전속 관할 법원으로 합니다.
              </li>
            </ol>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4">제10조 (부칙)</h2>
            <p className="mb-4">
              본 약관은 2025년 9월 30일부터 시행됩니다.
            </p>
          </section>

          <div className="mt-8 p-4 bg-muted rounded-lg">
            <p className="text-sm text-muted-foreground">
              본 약관에 대한 문의사항이 있으시면 고객센터를 통해 문의해 주시기 바랍니다.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
