// 상품 관리 : 상품 수정

import { notFound } from "next/navigation";
import ProductForm from "@/components/admin/ProductForm";
import { getProductValues } from "@/lib/api/adminProducts";

export default async function AdminProductEditPage({
  params,
}: PageProps<"/admin/products/[menuId]/edit">) {
  const { menuId } = await params;
  if (!/^\d{1,9}$/.test(menuId)) notFound(); // 숫자가 아니면 없는 상품

  const product = await getProductValues(Number(menuId));
  if (!product) notFound();

  // key : 저장된 값이 바뀌면 폼을 새 값으로 다시 만듦
  return (
    <ProductForm
      key={JSON.stringify(product)}
      menuId={Number(menuId)}
      initial={product}
    />
  );
}
