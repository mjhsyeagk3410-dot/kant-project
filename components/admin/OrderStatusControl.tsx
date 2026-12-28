"use client";

import { useState, useTransition } from "react";
import { changeOrderStatus } from "@/app/admin/(console)/orders/actions";
import ConfirmModal from "@/components/admin/ConfirmModal";
import { useToast } from "@/components/admin/Toast";
import { ORDER_STATUSES } from "@/constants/admin";
import { addRo } from "@/lib/josa";

const CANCELED = "취소";

// 주문 상태 변경 + 주문 취소 (어느 상태로든 바꿀 수 있음)
export default function OrderStatusControl({
  orderId,
  status,
  totalPrice,
}: {
  orderId: number;
  status: string;
  totalPrice: number;
}) {
  const [selected, setSelected] = useState(status); // 고르기 상자에서 고른 상태
  const [open, setOpen] = useState(false); // 취소 확인창이 열려 있는지
  const [pending, startTransition] = useTransition(); // 저장 중인지
  const showToast = useToast();

  const save = (to: string) =>
    startTransition(async () => {
      const result = await changeOrderStatus(orderId, status, to);
      setOpen(false);
      if (!result.ok) showToast(result.error, "error");
      else if (to === CANCELED) showToast(`#${orderId} 주문이 취소되었어요`);
      else showToast(`#${orderId} 주문이 ${addRo(to)} 변경되었어요`);
    });

  // 취소는 확인창을 한 번 더 띄움
  const change = () => (selected === CANCELED ? setOpen(true) : save(selected));

  return (
    <div>
      <label htmlFor="orderStatus" className="text-base text-gray-600">
        상태 변경
      </label>
      <div className="mt-2 flex gap-3">
        <select
          id="orderStatus"
          value={selected}
          onChange={(event) => setSelected(event.target.value)}
          className="h-12 w-48 cursor-pointer rounded-md border border-gray-300 bg-white px-3 text-base"
        >
          {ORDER_STATUSES.map((name) => (
            <option key={name} value={name}>
              {name === status ? `${name} (현재)` : name}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={change}
          disabled={pending || selected === status}
          className="h-12 cursor-pointer rounded-lg bg-[#8D262F] px-8 text-base font-bold text-white disabled:cursor-default disabled:opacity-60"
        >
          변경
        </button>
        {status !== CANCELED && (
          <button
            type="button"
            onClick={() => setOpen(true)}
            disabled={pending}
            className="h-12 cursor-pointer rounded-lg border border-[#D93838] px-6 text-base text-[#D93838] disabled:cursor-default disabled:opacity-60"
          >
            주문 취소
          </button>
        )}
      </div>

      <ConfirmModal
        open={open}
        title="주문을 취소할까요?"
        confirmLabel="주문 취소"
        cancelLabel="닫기"
        pending={pending}
        onConfirm={() => save(CANCELED)}
        onClose={() => setOpen(false)}
      >
        #{orderId} · {totalPrice.toLocaleString("ko-KR")}원 주문이 취소되고,
        대시보드 매출·주문 수에서 빠져요.
      </ConfirmModal>
    </div>
  );
}
