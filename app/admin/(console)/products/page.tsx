// 상품 관리 : 상품 목록

import Link from "next/link";
import EmptyState from "@/components/admin/EmptyState";
import FilterTabs from "@/components/admin/FilterTabs";
import { SearchInput, SelectFilter } from "@/components/admin/ListFilters";
import Pagination from "@/components/admin/Pagination";
import ProductDeleteButton from "@/components/admin/ProductDeleteButton";
import ProductThumb from "@/components/admin/ProductThumb";
import SaleStatusSelect from "@/components/admin/SaleStatusSelect";
import { PRODUCT_TYPES, SALE_STATUSES } from "@/constants/admin";
import { getPage, getParam, makeHref } from "@/lib/adminList";
import { getProducts } from "@/lib/api/adminProducts";
import dayjs, { SEOUL } from "@/lib/dayjs";

const PATH = "/admin/products";

// 판매 상태 고르기 (value "" = 조건 없음)
const SALE_OPTIONS = [{ value: "", label: "전체" }, ...SALE_STATUSES];

export default async function AdminProductsPage({
  searchParams,
}: PageProps<"/admin/products">) {
  const params = await searchParams;
  const type = getParam(params, "type");

  const { products, counts, allCount, total, page, totalPages } =
    await getProducts({
      type,
      saleStatus: getParam(params, "saleStatus"),
      q: getParam(params, "q"),
      page: getPage(params),
    });

  // 탭 : 전체 · 버거 · 음료 · 사이드 · 빵 · 토핑
  const tabs = [
    {
      label: "전체",
      count: allCount,
      href: makeHref(PATH, params, { type: "", page: "" }),
      active: !PRODUCT_TYPES.some((item) => item.value === type),
    },
    ...PRODUCT_TYPES.map((item) => ({
      label: item.label,
      count: counts[item.value] ?? 0,
      href: makeHref(PATH, params, { type: item.value, page: "" }),
      active: type === item.value,
    })),
  ];

  // DB 값 → 화면 글자 (예 : burger → 버거)
  const typeLabel = (value: string) =>
    PRODUCT_TYPES.find((item) => item.value === value)?.label ?? "-";

  return (
    <div>
      <h1 className="text-2xl font-bold">상품 관리</h1>
      <FilterTabs tabs={tabs} />

      {/* 판매 상태 · 검색 · 상품 등록 */}
      <div className="mt-6 flex items-center gap-4">
        <span className="text-base text-gray-600">판매 상태</span>
        <SelectFilter
          name="saleStatus"
          label="판매 상태"
          options={SALE_OPTIONS}
        />
        <SearchInput placeholder="상품명으로 검색" />
        <p className="text-base text-gray-600">
          총 {total.toLocaleString("ko-KR")}개
        </p>
        <Link
          href="/admin/products/new"
          className="ml-auto flex h-11 items-center rounded-lg bg-[#8D262F] px-8 text-base font-bold text-white"
        >
          + 상품 등록
        </Link>
      </div>

      {products.length === 0 ? (
        <EmptyState
          title="조건에 맞는 상품이 없어요"
          description="검색어나 판매 상태를 확인해 주세요."
        />
      ) : (
        <table className="mt-6 w-full text-base">
          <thead>
            <tr className="border-t border-gray-900 bg-[#EDEDED]">
              <th className="w-28 py-3">이미지</th>
              <th className="py-3 text-left">상품명</th>
              <th className="py-3">카테고리</th>
              <th className="py-3 text-right">가격</th>
              <th className="py-3">판매 상태</th>
              <th className="py-3">등록일</th>
              <th className="py-3">관리</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr
                key={product.id}
                className="border-b border-gray-200 text-center"
              >
                <td className="py-2.5">
                  <ProductThumb
                    src={product.imageUrl}
                    className="mx-auto h-14 w-14"
                  />
                </td>
                <td className="text-left">{product.name}</td>
                <td>{typeLabel(product.type)}</td>
                <td className="text-right">
                  {product.price.toLocaleString("ko-KR")}원
                </td>
                <td>
                  <SaleStatusSelect
                    menuId={product.id}
                    name={product.name}
                    status={product.status}
                  />
                </td>
                <td>
                  {product.createdAt
                    ? dayjs(product.createdAt).tz(SEOUL).format("YYYY-MM-DD")
                    : "-"}
                </td>
                <td>
                  <div className="flex justify-center gap-2">
                    <Link
                      href={makeHref(`${PATH}/${product.id}/edit`, params)}
                      aria-label={`${product.name} 수정`}
                      className="rounded-md border border-gray-300 px-4 py-1.5 text-sm"
                    >
                      수정
                    </Link>
                    <ProductDeleteButton
                      menuId={product.id}
                      name={product.name}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <Pagination
        path={PATH}
        params={params}
        page={page}
        totalPages={totalPages}
      />
    </div>
  );
}
