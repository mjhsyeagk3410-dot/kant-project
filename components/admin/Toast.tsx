"use client";

import { createContext, useContext, useEffect, useState } from "react";

type ToastType = "success" | "error";
type ShowToast = (message: string, type?: ToastType) => void;

// 어느 컴포넌트에서든 토스트를 띄울 수 있게 함수를 나눠 주는 통로
const ToastContext = createContext<ShowToast>(() => {});

// 사용법 : const showToast = useToast(); showToast("저장되었어요");
export const useToast = () => useContext(ToastContext);

// 화면 아래 가운데에 3초 동안 나오는 알림
export default function ToastProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [toast, setToast] = useState<{
    message: string;
    type: ToastType;
  } | null>(null);

  // 3초 뒤에 지우기 (그 전에 새 토스트가 뜨면 시간을 다시 셈)
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <ToastContext.Provider
      value={(message, type = "success") => setToast({ message, type })}
    >
      {children}

      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-10 z-50 flex justify-center"
      >
        {toast && (
          <p className="flex items-center gap-3 rounded-full bg-[#222] px-6 py-3.5 text-base text-white shadow-lg">
            <span
              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                toast.type === "success" ? "bg-[#1E9E4A]" : "bg-[#D93838]"
              }`}
            >
              {toast.type === "success" ? "✓" : "!"}
            </span>
            {toast.message}
          </p>
        )}
      </div>
    </ToastContext.Provider>
  );
}
