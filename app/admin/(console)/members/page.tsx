// 회원 관리 : 회원 목록

import Link from "next/link";
import EmptyState from "@/components/admin/EmptyState";
import FilterTabs from "@/components/admin/FilterTabs";
import {
  DateRangeFilter,
  SearchInput,
  SelectFilter,
} from "@/components/admin/ListFilters";
import MemberStatusBadge from "@/components/admin/MemberStatusBadge";
import Pagination from "@/components/admin/Pagination";
import { MEMBER_SORTS, MEMBER_STATUSES } from "@/constants/admin";
import { getDateParam, getPage, getParam, makeHref } from "@/lib/adminList";
import { getMembers } from "@/lib/api/adminMembers";
import dayjs, { SEOUL } from "@/lib/dayjs";

const PATH = "/admin/members";

export default async function AdminMembersPage({
  searchParams,
}: PageProps<"/admin/members">) {
  const params = await searchParams;
  const status = getParam(params, "status");

  const { members, counts, allCount, total, page, totalPages } =
    await getMembers({
      status,
      q: getParam(params, "q"),
      from: getDateParam(params, "from"),
      to: getDateParam(params, "to"),
      sort: getParam(params, "sort"),
      page: getPage(params),
    });

  // 탭 : 전체 · 활성 · 비활성 · 탈퇴
  const tabs = [
    {
      label: "전체",
      count: allCount,
      href: makeHref(PATH, params, { status: "", page: "" }),
      active: !MEMBER_STATUSES.includes(status),
    },
    ...MEMBER_STATUSES.map((name) => ({
      label: name,
      count: counts[name] ?? 0,
      href: makeHref(PATH, params, { status: name, page: "" }),
      active: status === name,
    })),
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold">회원 관리</h1>
      <FilterTabs tabs={tabs} />

      {/* 가입일 · 검색 */}
      <div className="mt-6 flex items-center justify-between">
        <DateRangeFilter label="가입일" />
        <SearchInput placeholder="이름 또는 연락처로 검색" />
      </div>

      {/* 총 인원 · 정렬 */}
      <div className="mt-6 flex items-center justify-between">
        <p className="text-base text-gray-600">
          총 {total.toLocaleString("ko-KR")}명
        </p>
        <SelectFilter name="sort" label="정렬" options={MEMBER_SORTS} />
      </div>

      {members.length === 0 ? (
        <EmptyState
          title="조건에 맞는 회원이 없어요"
          description="검색어나 가입일을 확인해 주세요."
        />
      ) : (
        <table className="mt-3 w-full text-base">
          <thead>
            <tr className="border-t border-gray-900 bg-[#EDEDED]">
              <th className="py-3">회원번호</th>
              <th className="py-3">이름</th>
              <th className="py-3 text-left">아이디</th>
              <th className="py-3">연락처</th>
              <th className="py-3">가입일</th>
              <th className="py-3 text-right">주문 수</th>
              <th className="py-3 text-right">총 결제액</th>
              <th className="py-3">상태</th>
              <th className="py-3">관리</th>
            </tr>
          </thead>
          <tbody>
            {members.map((member) => (
              <tr
                key={member.id}
                className="border-b border-gray-200 text-center"
              >
                <td className="py-4">M-{String(member.id).padStart(4, "0")}</td>
                <td>{member.name}</td>
                <td className="text-left">{member.userId}</td>
                <td>{member.phone ?? "-"}</td>
                <td>
                  {member.joinedAt
                    ? dayjs(member.joinedAt).tz(SEOUL).format("YYYY-MM-DD")
                    : "-"}
                </td>
                <td className="text-right">
                  {member.orderCount.toLocaleString("ko-KR")}건
                </td>
                <td className="text-right">
                  {member.totalSpent.toLocaleString("ko-KR")}원
                </td>
                <td>
                  <MemberStatusBadge status={member.status} />
                </td>
                <td>
                  <Link
                    href={makeHref(`${PATH}/${member.id}`, params)}
                    aria-label={`${member.name} 상세`}
                    className="inline-block rounded-md border border-gray-300 bg-white px-5 py-1.5 text-sm hover:bg-gray-50"
                  >
                    상세
                  </Link>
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
