"use client";

import { useState } from "react";

// 상품 이미지 (주소가 없거나 불러오지 못하면 회색 그림)
export default function ProductThumb({
  src,
  className,
}: {
  src: string | null;
  className: string; // 크기
}) {
  const [brokenSrc, setBrokenSrc] = useState<string | null>(null);

  if (!src || src === brokenSrc) {
    return (
      <div
        className={`flex items-center justify-center rounded-lg bg-gray-200 ${className}`}
      >
        <svg width="40%" viewBox="0 0 24 14" fill="#BDBDBD" aria-hidden="true">
          <path d="M0 14L8 2l5 7 3-3 8 8z" />
        </svg>
      </div>
    );
  }

  return (
    // 이미지 주소의 사이트를 미리 정할 수 없어서 next/image 대신 img 사용
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      // 화면이 준비되기 전에 이미 실패한 이미지는 onError 가 안 불려서 한 번 더 확인
      ref={(img) => {
        if (img?.complete && img.naturalWidth === 0) setBrokenSrc(src);
      }}
      onError={() => setBrokenSrc(src)}
      className={`rounded-lg bg-gray-100 object-cover ${className}`}
    />
  );
}
