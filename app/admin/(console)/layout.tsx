import AdminHeader from "@/components/layout/AdminHeader";
import AdminTabs from "@/components/layout/AdminTabs";

// 관리자 화면 공통 틀 : (console) 폴더 안의 모든 관리자 페이지에 적용
export default function AdminConsoleLayout({
  children,
}: LayoutProps<"/admin">) {
  return (
    <div className="mx-auto max-w-5xl px-14">
      {/* 맨 위 : 로고 / 관리자 배지·이름 / 로그아웃 */}
      <AdminHeader />

      {/* 그 아래 : 관리자페이지 / 매출 대시보드 탭 */}
      <AdminTabs />

      {/* 맨 아래 : 지금 열린 관리자 페이지 내용 */}
      <main className="py-6">{children}</main>
    </div>
  );
}
