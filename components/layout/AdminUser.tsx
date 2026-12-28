import { logout } from "@/app/(auth)/actions";
import { getUserProfile } from "@/lib/auth";
import { getSession } from "@/lib/session";

// 관리자 헤더 오른쪽 : ADMIN 배지 + 이름 + 로그아웃
export default async function AdminUser() {
  const session = await getSession();
  if (!session) return null;

  const profile = await getUserProfile(session.userId);

  return (
    <div className="flex items-center gap-3">
      <span className="rounded-full bg-[#8D262F] px-3 py-0.5 text-xs font-bold text-white">
        ADMIN
      </span>
      <span className="text-base">{profile?.name ?? "관리자"}님</span>

      <form action={logout}>
        <button
          type="submit"
          aria-label="로그아웃"
          className="block cursor-pointer text-gray-600"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <path d="M16 17l5-5-5-5" />
            <path d="M21 12H9" />
          </svg>
        </button>
      </form>
    </div>
  );
}
