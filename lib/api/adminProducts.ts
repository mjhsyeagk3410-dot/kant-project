import "server-only";
import { connection } from "next/server";
import { pool } from "@/lib/db";
import { isSaleStatus, PAGE_SIZE, PRODUCT_TYPES } from "@/constants/admin";
import type { ProductValues } from "@/lib/productForm";

// 상품 목록 한 줄
export type AdminProduct = {
  id: number;
  name: string;
  type: string; // burger · drink · side · bread · topping
  price: number;
  status: string; // on_sale · sold_out · hidden
  imageUrl: string | null;
  createdAt: Date | null; // 등록일 (칸을 만들기 전에 넣은 상품은 null)
};

// 상품 목록 조건 ("" = 조건 없음)
export type ProductFilter = {
  type: string;
  saleStatus: string;
  q: string; // 상품명
  page: number;
};

export type ProductList = {
  products: AdminProduct[];
  counts: Record<string, number>; // 종류별 개수 (예 : { burger: 25, drink: 4 })
  allCount: number;
  total: number;
  page: number;
  totalPages: number;
};

const TYPE_VALUES = PRODUCT_TYPES.map((type) => type.value);

// 종류를 뺀 나머지 조건 : 삭제한 상품과 추가 패티(patty)는 항상 제외
const PRODUCT_WHERE = `
  FROM public.menus m
 WHERE m.menu_type = ANY($1::text[])
   AND m.status <> 'deleted'
   AND ($2::text = '' OR strpos(lower(m.name), lower($2::text)) > 0)
   AND ($3::text = '' OR m.status = $3::text)`;

// 상품 목록 조회
export async function getProducts(filter: ProductFilter): Promise<ProductList> {
  await connection();
  const saleStatus = isSaleStatus(filter.saleStatus) ? filter.saleStatus : "";
  const params = [TYPE_VALUES, filter.q, saleStatus];

  // 1. 종류별 개수
  const countResult = await pool.query<{ type: string; count: number }>(
    `SELECT m.menu_type AS type, COUNT(*)::int AS count
       ${PRODUCT_WHERE}
      GROUP BY m.menu_type`,
    params,
  );
  const counts: Record<string, number> = {};
  for (const row of countResult.rows) counts[row.type] = row.count;
  const allCount = countResult.rows.reduce((sum, row) => sum + row.count, 0);

  // 2. 페이지 계산
  const type = TYPE_VALUES.includes(filter.type) ? filter.type : "";
  const total = type ? (counts[type] ?? 0) : allCount;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(filter.page, totalPages);

  // 3. 그 페이지의 상품 10개 (새로 등록한 상품이 맨 위, 등록일이 없으면 원래 순서)
  const { rows } = await pool.query<AdminProduct>(
    `SELECT m.id,
            m.name,
            m.menu_type        AS type,
            m.price,
            m.status,
            m.image_url AS "imageUrl",
            m.created_at AS "createdAt"
       ${PRODUCT_WHERE}
        AND ($4::text = '' OR m.menu_type = $4::text)
      ORDER BY m.created_at DESC NULLS LAST, m.id
      LIMIT ${PAGE_SIZE} OFFSET $5`,
    [...params, type, (page - 1) * PAGE_SIZE],
  );

  return { products: rows, counts, allCount, total, page, totalPages };
}

// 수정 화면에 채울 상품 1개 조회 (없거나 삭제했으면 null)
export async function getProductValues(
  menuId: number,
): Promise<ProductValues | null> {
  await connection();
  const { rows } = await pool.query<ProductValues>(
    `SELECT m.menu_type                 AS type,
            m.name,
            m.price::text               AS price,
            m.status,
            COALESCE(m.category, '')    AS patty,
            COALESCE(m.description, '') AS description,
            COALESCE(m.image_url, '')   AS "imageUrl"
       FROM public.menus m
      WHERE m.id = $1
        AND m.menu_type = ANY($2::text[])
        AND m.status <> 'deleted'`,
    [menuId, TYPE_VALUES],
  );
  return rows[0] ?? null;
}

// 같은 이름의 상품이 있는지 (자기 자신과 삭제한 상품은 빼고 확인)
// 이름이 같으면 대시보드 판매 수가 하나로 합쳐져서 막음
export async function isProductNameTaken(
  name: string,
  menuId: number | null,
): Promise<boolean> {
  const { rowCount } = await pool.query(
    `SELECT 1
       FROM public.menus
      WHERE name = $1
        AND menu_type = ANY($3::text[])
        AND status <> 'deleted'
        AND ($2::int IS NULL OR id <> $2::int)
      LIMIT 1`,
    [name, menuId, TYPE_VALUES],
  );
  return rowCount !== 0;
}

// 상품 저장 : menuId 가 null 이면 새로 등록, 있으면 수정
export async function saveProductRow(
  menuId: number | null,
  values: ProductValues,
): Promise<boolean> {
  const isBurger = values.type === "burger";
  const row = [
    values.name.trim(),
    Number(values.price),
    values.type,
    isBurger ? values.patty : null, // 버거가 아니면 패티·설명은 비움
    isBurger ? values.description.trim() : null,
    values.imageUrl.trim(),
    values.status,
  ];

  const { rowCount } =
    menuId === null
      ? await pool.query(
          `INSERT INTO public.menus
                  (name, price, menu_type, category, description, image_url, status)
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          row,
        )
      : await pool.query(
          `UPDATE public.menus
              SET name = $1, price = $2, menu_type = $3, category = $4,
                  description = $5, image_url = $6, status = $7
            WHERE id = $8
              AND menu_type = ANY($9::text[])
              AND status <> 'deleted'`,
          [...row, menuId, TYPE_VALUES],
        );
  return rowCount === 1;
}

// 판매 상태만 바꾸기. status 에 'deleted' 를 넣으면 목록에서 안 보임
// (줄은 남아 있어서 지난 주문과 대시보드 통계가 그대로 유지됨)
export async function updateProductStatus(
  menuId: number,
  status: string,
): Promise<boolean> {
  const { rowCount } = await pool.query(
    `UPDATE public.menus
        SET status = $2
      WHERE id = $1
        AND menu_type = ANY($3::text[])
        AND status <> 'deleted'`,
    [menuId, status, TYPE_VALUES],
  );
  return rowCount === 1;
}
