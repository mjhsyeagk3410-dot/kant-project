import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { getUserProfile } from "@/lib/auth";
import ProfileForm from "./ProfileForm";
import PasswordForm from "./PasswordForm";
import WithdrawForm from "./WithdrawForm";

export default function MyPage() {
  return (
    // 장바구니 페이지와 같은 배치 : 콘텐츠 폭 가운데, 위아래 여백
    <main className="mx-auto w-full max-w-content py-10">
      <h1 className="text-3xl">마이페이지</h1>
      <Suspense fallback={<p>불러오는 중...</p>}>
        <Profile />
      </Suspense>
    </main>
  );
}

async function Profile() {
  const session = await getSession();
  if (!session) redirect("/login");

  const profile = await getUserProfile(session.userId);
  if (!profile) redirect("/login");

  return (
    <div className="mt-8 flex flex-col gap-16">
      <ProfileForm profile={profile} />
      <PasswordForm />
      <WithdrawForm />
    </div>
  );
}
