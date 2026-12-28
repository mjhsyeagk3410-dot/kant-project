import ShopHeader from "@/components/layout/ShopHeader";

// 로그인·회원가입 공통 틀 : 쇼핑몰 헤더를 그대로 보여줌
export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <ShopHeader />
      <main className="flex-1 pt-6 sm:pt-8">{children}</main>
    </>
  );
}
