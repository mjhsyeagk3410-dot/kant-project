import Image from "next/image";
import Link from "next/link";

// 관리자 화면 맨 위 : 로고 / 관리자님
export default function AdminHeader() {
  return (
    <header className="flex items-center justify-between border-b border-gray-200 py-4">
      {/* 로고 : 누르면 메인 홈으로 */}
      <Link href="/">
        <Image
          src="/burgerlab-logo.png"
          alt="버거랩"
          width={105}
          height={40}
          priority
        />
      </Link>

      {/* 관리자 이름 (서브 텍스트 16) */}
      <span className="text-base">관리자님</span>
    </header>
  );
}
