import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { getUserProfile } from "@/lib/auth";
import ProfileForm from "./ProfileForm";

export default function MyPage() {
  return (
    <>
      <h1>마이페이지</h1>
      <Suspense fallback={<p>불러오는 중...</p>}>
        <Profile />
      </Suspense>
    </>
  );
}

async function Profile() {
  const session = await getSession();
  if (!session) redirect("/login");

  const profile = await getUserProfile(session.userId);
  if (!profile) redirect("/login");

  return <ProfileForm profile={profile} />;
}
