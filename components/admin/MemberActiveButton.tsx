"use client";

import { useState, useTransition } from "react";
import { setMemberActive } from "@/app/admin/(console)/members/actions";
import ConfirmModal from "@/components/admin/ConfirmModal";
import { useToast } from "@/components/admin/Toast";

// 회원 비활성화 ↔ 다시 활성화 버튼
export default function MemberActiveButton({
  memberId,
  name,
  status,
}: {
  memberId: number;
  name: string;
  status: string;
}) {
  const [open, setOpen] = useState(false); // 확인창이 열려 있는지
  const [pending, startTransition] = useTransition(); // 저장 중인지
  const showToast = useToast();

  const change = (active: boolean) => {
    startTransition(async () => {
      const result = await setMemberActive(memberId, active);
      setOpen(false);
      if (!result.ok) showToast(result.error, "error");
      else if (active) showToast(`${name} 회원이 다시 활성화되었어요`);
      else showToast(`${name} 회원이 비활성화되었어요`);
    });
  };

  // 탈퇴한 회원은 바꿀 수 없음
  if (status === "탈퇴") return null;

  if (status === "비활성") {
    return (
      <button
        type="button"
        disabled={pending}
        onClick={() => change(true)}
        className="h-12 cursor-pointer rounded-lg border border-[#2F6FEB] px-8 text-base text-[#2F6FEB] disabled:opacity-60"
      >
        {pending ? "처리 중…" : "다시 활성화"}
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="h-12 cursor-pointer rounded-lg border border-[#D93838] px-8 text-base text-[#D93838]"
      >
        회원 비활성화
      </button>

      <ConfirmModal
        open={open}
        title={`${name} 회원을 비활성화할까요?`}
        confirmLabel="비활성화"
        pending={pending}
        onConfirm={() => change(false)}
        onClose={() => setOpen(false)}
      >
        <p>비활성화하면 아래처럼 바뀌어요.</p>
        <ul className="mt-3 list-disc space-y-1 rounded-lg bg-gray-100 py-4 pr-4 pl-9 text-sm text-gray-800">
          <li>로그인할 수 없어요</li>
          <li>진행 중인 주문은 그대로 처리돼요</li>
          <li>주문 내역과 회원 정보는 보관돼요</li>
          <li>언제든 다시 활성화할 수 있어요</li>
        </ul>
      </ConfirmModal>
    </>
  );
}
