import { Suspense } from "react";
import PaymentForm from "./PaymentForm";
import { getMember } from "./getMember";

// 서버에서 회원 정보를 꺼내기
async function PaymentContent() {
  const member = await getMember();
  return <PaymentForm member={member} />;
}

export default function PaymentPage() {
  return (
    <Suspense fallback={null}>
      <PaymentContent />
    </Suspense>
  );
}
