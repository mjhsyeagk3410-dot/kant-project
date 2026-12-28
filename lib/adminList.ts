// 목록 화면(상품·주문·회원)에서 주소창 값을 다루는 함수 모음
// 예) /admin/orders?status=배송중&page=2

// 페이지가 받는 searchParams 의 모양
export type SearchParams = Record<string, string | string[] | undefined>;

// 값이 없으면 "", 같은 이름이 여러 개면 첫 번째 값만 사용
export function getParam(params: SearchParams, key: string): string {
  const value = params[key];
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
}

// 페이지 번호 : 1 이상의 정수가 아니면 1
export function getPage(params: SearchParams, key = "page"): number {
  const page = Number(getParam(params, key));
  return Number.isInteger(page) && page > 0 && page < 100000 ? page : 1;
}

// 날짜 : "2026-12-28" 처럼 진짜 있는 날짜일 때만 사용, 아니면 ""
export function getDateParam(params: SearchParams, key: string): string {
  const value = getParam(params, key);
  if (!/^20\d{2}-\d{2}-\d{2}$/.test(value)) return "";
  const date = new Date(`${value}T00:00:00Z`);
  // 2026-02-31 같은 날짜는 3월로 넘어가서 원래 글자와 달라짐
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10) === value ? value : "";
}

// 지금 주소창 값에서 일부만 바꾼 주소 만들기 (값이 "" 이면 뺌)
// 예) makeHref("/admin/orders", { q: "김" }, { page: "2" }) → /admin/orders?q=김&page=2
export function makeHref(
  path: string,
  params: SearchParams,
  changes: Record<string, string> = {},
): string {
  const query = new URLSearchParams();
  for (const key of Object.keys({ ...params, ...changes })) {
    const value = key in changes ? changes[key] : getParam(params, key);
    if (value) query.set(key, value);
  }
  return query.size > 0 ? `${path}?${query}` : path;
}
