import ShopHeader from "@/components/layout/ShopHeader";

// 쇼핑몰 공통 틀 : (shop) 폴더 안의 페이지에만 적용 (메인, 메뉴, 장바구니, 결제 등)
export default function ShopLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <ShopHeader />
      <main className="flex-1 pt-6 sm:pt-8">{children}</main>
    </>
  );
}
