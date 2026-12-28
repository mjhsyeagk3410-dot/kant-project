import { Suspense } from "react";
import AdminHeader from "@/components/layout/AdminHeader";
import AdminTabs from "@/components/layout/AdminTabs";
import ToastProvider from "@/components/admin/Toast";

// 관리자 화면 공통 틀 : (console) 폴더 안의 모든 관리자 페이지에 적용
export default function AdminConsoleLayout({
  children,
}: LayoutProps<"/admin">) {
  return (
    <div className="mx-auto w-full max-w-7xl px-4">
      <AdminHeader />
      {/* 상세 화면은 주소에 번호가 들어가서 어느 탭인지 접속한 뒤에 알 수 있음
          → Suspense 로 감싸고, 그동안 같은 높이의 빈 줄을 보여줌 */}
      <Suspense
        fallback={<div className="mt-4 h-[46px] border-b-2 border-[#8D262F]" />}
      >
        <AdminTabs />
      </Suspense>
      {/* ToastProvider : 저장·변경 알림을 화면 아래에 띄움 */}
      <ToastProvider>
        <main className="py-8">{children}</main>
      </ToastProvider>
    </div>
  );
}
