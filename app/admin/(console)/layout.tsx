import AdminHeader from "@/components/layout/AdminHeader";
import AdminTabs from "@/components/layout/AdminTabs";

// 관리자 화면 공통 틀 : (console) 폴더 안의 모든 관리자 페이지에 적용
export default function AdminConsoleLayout({
  children,
}: LayoutProps<"/admin">) {
  return (
    <div className="mx-auto max-w-[1280px] px-4">
      <AdminHeader />
      <AdminTabs />
      <main className="py-8">{children}</main>
    </div>
  );
}
