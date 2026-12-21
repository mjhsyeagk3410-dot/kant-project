// 데이터가 없을 때 차트·표 대신 보여줄 화면
// message 를 안 넣으면 기본 문구가 나옴
export default function EmptyState({
  message = "아직 주문 데이터가 없어요",
}: {
  message?: string;
}) {
  return (
    <div className="mt-3 flex h-48 items-center justify-center rounded bg-gray-50 text-sm text-gray-500">
      {message}
    </div>
  );
}
