"use client";

interface EmptyStateProps {
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export default function EmptyState({
  title = "표시할 항목이 없습니다.",
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
      <p className="text-base font-bold text-neutral-800">{title}</p>
      {description && <p className="text-sm text-neutral-500">{description}</p>}
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-2 rounded-md bg-[#7c1d1d] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#651717]"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
