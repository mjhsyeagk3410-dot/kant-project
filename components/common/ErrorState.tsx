"use client";

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  retryLabel?: string;
}

export default function ErrorState({
  title = "문제가 발생했습니다.",
  message = "잠시 후 다시 시도해 주세요.",
  onRetry,
  retryLabel = "다시 시도",
}: ErrorStateProps) {
  return (
    <div
      className="flex flex-col items-center justify-center gap-3 rounded-md border border-neutral-200 bg-neutral-50 px-6 py-12 text-center"
      role="alert"
    >
      <p className="text-base font-bold text-neutral-900">{title}</p>
      <p className="text-sm text-neutral-600">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-2 rounded-md bg-[#7c1d1d] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#651717]"
        >
          {retryLabel}
        </button>
      )}
    </div>
  );
}
