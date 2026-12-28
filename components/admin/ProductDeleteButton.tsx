"use client";

import { useState, useTransition } from "react";
import { deleteProduct } from "@/app/admin/(console)/products/actions";
import ConfirmModal from "@/components/admin/ConfirmModal";
import { useToast } from "@/components/admin/Toast";

// 삭제 버튼 → 확인창 → 삭제
export default function ProductDeleteButton({
  menuId,
  name,
}: {
  menuId: number;
  name: string;
}) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const showToast = useToast();

  const remove = () =>
    startTransition(async () => {
      const result = await deleteProduct(menuId);
      setOpen(false);
      if (result.ok) showToast(`'${name}' 상품이 삭제되었어요`);
      else showToast(result.error, "error");
    });

  return (
    <>
      <button
        type="button"
        aria-label={`${name} 삭제`}
        onClick={() => setOpen(true)}
        className="cursor-pointer rounded-md border border-[#D93838] px-4 py-1.5 text-sm text-[#D93838]"
      >
        삭제
      </button>

      <ConfirmModal
        open={open}
        title="상품을 삭제할까요?"
        confirmLabel="삭제"
        pending={pending}
        onConfirm={remove}
        onClose={() => setOpen(false)}
      >
        <p>&apos;{name}&apos; 상품을 삭제하면 되돌릴 수 없어요.</p>
        <p>지난 주문 내역과 대시보드 통계는 그대로 남아요.</p>
      </ConfirmModal>
    </>
  );
}
