interface LoadingStateProps {
  message?: string;
}

export default function LoadingState({
  message = "불러오는 중...",
}: LoadingStateProps) {
  return (
    <div
      className="flex flex-col items-center justify-center gap-3 py-16 text-center"
      role="status"
      aria-live="polite"
    >
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-neutral-200 border-t-[#7c1d1d]" />
      <p className="text-sm font-medium text-neutral-600">{message}</p>
    </div>
  );
}
