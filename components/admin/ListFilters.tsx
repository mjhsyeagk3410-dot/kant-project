"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

// 주소창 값을 바꾸는 함수를 돌려줌 (바꾸면 서버가 목록을 다시 조회함)
function useChangeParams() {
  const router = useRouter();
  const pathname = usePathname();

  return (changes: Record<string, string>) => {
    const query = new URLSearchParams(window.location.search);
    for (const [key, value] of Object.entries(changes)) {
      if (value) query.set(key, value);
      else query.delete(key);
    }
    query.delete("page"); // 조건이 바뀌면 1페이지부터
    router.replace(query.size > 0 ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
  };
}

const INPUT = "h-11 rounded-md border border-gray-300 bg-white px-3 text-base";

// 검색창 : 입력을 멈추고 0.3초 뒤에 자동 검색 (디바운스)
export function SearchInput({ placeholder }: { placeholder: string }) {
  const changeParams = useChangeParams();
  const q = useSearchParams().get("q") ?? "";
  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  // 탭 이동·뒤로 가기로 검색어가 바뀌면 입력칸도 맞춤 (입력 중일 때는 건드리지 않음)
  useEffect(() => {
    const input = inputRef.current;
    if (input && document.activeElement !== input) input.value = q;
  }, [q]);

  const search = (value: string, wait: number) => {
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(
      () => changeParams({ q: value.trim() }),
      wait,
    );
  };

  return (
    <form
      role="search"
      className="relative"
      onSubmit={(event) => {
        event.preventDefault(); // 새로고침 막기
        search(inputRef.current?.value ?? "", 0); // Enter 는 바로 검색
      }}
    >
      <input
        ref={inputRef}
        type="search"
        defaultValue={q}
        placeholder={placeholder}
        aria-label={placeholder}
        maxLength={50}
        onChange={(event) => search(event.target.value, 300)}
        className={`${INPUT} w-80 pr-11`}
      />
      <button
        type="submit"
        aria-label="검색"
        className="absolute inset-y-0 right-0 flex w-11 cursor-pointer items-center justify-center"
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="M16.5 16.5L21 21" />
        </svg>
      </button>
    </form>
  );
}

// 고르기 상자 : 고르면 주소창의 name 값이 바뀜
export function SelectFilter({
  name,
  label,
  options,
}: {
  name: string; // 주소창 이름 (예 : "sort")
  label: string; // 화면 낭독기용 이름
  options: { value: string; label: string }[]; // 첫 번째가 기본값
}) {
  const changeParams = useChangeParams();
  const value = useSearchParams().get(name) ?? options[0].value;

  return (
    <select
      aria-label={label}
      value={value}
      onChange={(event) => {
        const next = event.target.value;
        // 기본값을 고르면 주소창에서 뺌
        changeParams({ [name]: next === options[0].value ? "" : next });
      }}
      className={`${INPUT} cursor-pointer`}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

// 날짜 두 칸 (시작일 ~ 종료일)
export function DateRangeFilter({ label }: { label: string }) {
  const changeParams = useChangeParams();
  const searchParams = useSearchParams();
  const from = searchParams.get("from") ?? "";
  const to = searchParams.get("to") ?? "";

  // 연도를 입력하는 중(예 : 0002년)에는 조회하지 않음
  const change = (key: string, value: string) => {
    if (value === "" || value.startsWith("20")) changeParams({ [key]: value });
  };

  return (
    <div className="flex items-center gap-2">
      <span className="mr-2 text-base text-gray-600">{label}</span>
      {/* key : 버튼으로 날짜가 바뀌면 입력칸도 새 값으로 다시 그림 */}
      <input
        key={`from-${from}`}
        type="date"
        aria-label={`${label} 시작일`}
        defaultValue={from}
        max={to || undefined}
        onChange={(event) => change("from", event.target.value)}
        className={INPUT}
      />
      <span className="text-gray-500">~</span>
      <input
        key={`to-${to}`}
        type="date"
        aria-label={`${label} 종료일`}
        defaultValue={to}
        min={from || undefined}
        onChange={(event) => change("to", event.target.value)}
        className={INPUT}
      />
    </div>
  );
}
