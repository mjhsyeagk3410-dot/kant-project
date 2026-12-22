import Link from "next/link";
import { getSession } from "@/lib/session";
import { logout } from "@/app/(auth)/actions";

export default async function AuthLinks() {
  const session = await getSession();

  if (!session) {
    return (
      <>
        <Link href="/login">로그인</Link>
      </>
    );
  }

  return (
    <form action={logout} style={{ display: "inline" }}>
      <button>로그아웃</button>
      {" | "}
      <Link href="/mypage">마이페이지</Link>
    </form>
  );
}
