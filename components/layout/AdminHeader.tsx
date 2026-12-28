import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import AdminUser from "@/components/layout/AdminUser";

// 관리자 화면 맨 위 : 로고 / ADMIN 배지 + 관리자 이름 + 로그아웃
export default function AdminHeader() {
  return (
    <header className="flex h-18 items-center justify-between border-b border-gray-200">
      {/* 로고 : 누르면 쇼핑몰 홈으로 */}
      <Link href="/">
        <Image
          src="/burgerlab-logo.png"
          alt="버거랩 홈"
          width={105}
          height={40}
          priority
        />
      </Link>

      <Suspense fallback={null}>
        <AdminUser />
      </Suspense>
    </header>
  );
}
