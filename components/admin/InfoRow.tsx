// 상세 화면의 "이름 : 값" 한 줄
export default function InfoRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex py-2.5 text-base">
      <dt className="w-32 shrink-0 text-gray-600">{label}</dt>
      <dd className="min-w-0 break-words">{children}</dd>
    </div>
  );
}
