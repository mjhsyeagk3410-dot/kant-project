import { MEMBER_STATUS_COLORS } from "@/constants/admin";

// 회원 상태 배지 (활성 · 비활성 · 탈퇴)
export default function MemberStatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-block rounded-full px-4 py-1 text-xs font-bold ${
        MEMBER_STATUS_COLORS[status] ?? "bg-gray-100 text-gray-500"
      }`}
    >
      {status}
    </span>
  );
}
