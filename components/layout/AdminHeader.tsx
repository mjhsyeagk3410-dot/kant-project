import Link from "next/link";

// 관리자 화면 맨 위 헤더 : 로고 / 관리자 배지 + 이름 / 로그아웃
export default function AdminHeader() {
  return (
    // 가로 배치, 세로 가운데 정렬, 양 끝으로 벌리기(왼쪽 로고 / 오른쪽 관리자 정보)
    <header className="flex items-center justify-between border-b py-5">
      {/* 왼쪽 : 로고 자리 → 누르면 메인(/)으로, 로고 이미지가 정해지면 교체 */}
      <Link href="/" className="font-bold tracking-widest text-gray-500">
        LOGO
      </Link>

      {/* 오른쪽 : 관리자 배지, 이름, 로그아웃 */}
      <div className="flex items-center gap-4 text-sm">
        {/* 관리자 배지 */}
        <span className="rounded-full bg-purple-100 px-2 py-0.5 text-xs text-purple-700">
          관리자
        </span>

        {/* 관리자 이름 자리 : 로그인 기능이 생기면 실제 이름으로 교체 */}
        <span>관리자님</span>

        {/* 로그아웃 버튼 자리 : 실제 로그아웃 동작은 나중에 연결 */}
        <button type="button" aria-label="로그아웃">
          <svg
            width="16"
            height="16"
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
      </div>
    </header>
  );
}
