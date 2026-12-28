"use client";

import { useEffect, useRef } from "react";

type ConfirmModalProps = {
  open: boolean; // 열려 있는지
  title: string;
  children: React.ReactNode; // 설명
  confirmLabel: string; // 실행 버튼 글자
  cancelLabel?: string; // 닫기 버튼 글자
  pending?: boolean; // 저장 중인지 (버튼 두 번 누르기 방지)
  onConfirm: () => void;
  onClose: () => void;
};

// 확인창 : 바깥을 누르거나 ESC 를 누르면 닫힘
export default function ConfirmModal({
  open,
  title,
  children,
  confirmLabel,
  cancelLabel = "취소",
  pending = false,
  onConfirm,
  onClose,
}: ConfirmModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  // <dialog> 는 showModal() 로 열어야 뒤 화면이 어두워지고 ESC 로 닫힘
  useEffect(() => {
    const dialog = dialogRef.current;
    if (open && !dialog?.open) dialog?.showModal();
    if (!open && dialog?.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-label={title}
      onClose={onClose}
      onClick={(event) => {
        // 어두운 바깥 부분을 누르면 dialog 자신이 눌린 것으로 나옴
        if (event.target === event.currentTarget) onClose();
      }}
      className="m-auto w-[420px] rounded-2xl bg-white p-0 text-left backdrop:bg-black/45"
    >
      <div className="p-7">
        <h2 className="text-xl font-bold">{title}</h2>
        <div className="mt-3 text-base text-gray-600">{children}</div>

        <div className="mt-7 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onClose}
            className="h-12 cursor-pointer rounded-lg border border-gray-900 text-base"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={pending}
            className="h-12 cursor-pointer rounded-lg bg-[#8D262F] text-base font-bold text-white disabled:cursor-default disabled:opacity-60"
          >
            {pending ? "처리 중…" : confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}
