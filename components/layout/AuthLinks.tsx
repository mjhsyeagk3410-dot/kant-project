import Link from "next/link";
import { getSession } from "@/lib/session";
import { logout } from "@/app/(auth)/actions";
import { getUserProfile } from "@/lib/auth";

export default async function AuthLinks() {
  const session = await getSession();

  if (!session) {
    return (
      <>
        <Link href="/login">로그인</Link>
      </>
    );
  }

  const profile = await getUserProfile(session.userId);

  return (
    <form action={logout} className="flex items-center gap-4">
      {profile && <span>반갑습니다. {profile.name} 님</span>}
      <button className="cursor-pointer"> 로그아웃 </button>
      <Link href="/mypage">마이페이지</Link>
    </form>
  );
}
