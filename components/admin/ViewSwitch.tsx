// 나누기·합치기 스위치
// merged : 지금 합치기 상태인지, onChange : 버튼을 눌렀을 때 실행할 함수
export default function ViewSwitch({
  merged,
  onChange,
}: {
  merged: boolean;
  onChange: (merged: boolean) => void;
}) {
  return (
    <div className="relative grid grid-cols-2 overflow-hidden rounded-md border border-gray-300 bg-white text-xl">
      {/* 선택된 쪽으로 미끄러지는 빨간 배경 */}
      <span
        className={`absolute inset-y-0 left-0 w-1/2 bg-[#8D262F] transition-transform duration-300 motion-reduce:transition-none ${
          merged ? "translate-x-full" : "translate-x-0"
        }`}
      />

      <button
        type="button"
        aria-pressed={!merged}
        onClick={() => onChange(false)}
        className={`relative cursor-pointer px-4 py-0.5 transition-colors duration-300 ${
          merged ? "text-gray-700" : "font-bold text-white"
        }`}
      >
        나누기
      </button>
      <button
        type="button"
        aria-pressed={merged}
        onClick={() => onChange(true)}
        className={`relative cursor-pointer px-4 py-0.5 transition-colors duration-300 ${
          merged ? "font-bold text-white" : "text-gray-700"
        }`}
      >
        합치기
      </button>
    </div>
  );
}
