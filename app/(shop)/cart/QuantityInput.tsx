"use client";

import { useState } from "react";
import { MAX_QUANTITY } from "./CartContext";

export default function QuantityInput({
  value,
  onChange,
}: {
  value: number;
  onChange: (quantity: number) => void;
}) {
  const [draft, setDraft] = useState(String(value));

  const commit = () => {
    const n = Math.min(MAX_QUANTITY, Math.max(1, Number(draft) || 1));
    setDraft(String(n));
    if (n !== value) onChange(n);
  };

  return (
    <input
      value={draft}
      onChange={(e) => setDraft(e.target.value.replace(/\D/g, ""))}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.currentTarget.blur();
      }}
      inputMode="numeric"
      maxLength={3}
      aria-label="수량"
      className="w-12 bg-transparent text-center outline-none"
    />
  );
}
