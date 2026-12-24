"use client";

import { useEffect, useState } from "react";

type BannerSlide = {
  src: string;
  alt: string;
};

const BANNERS: BannerSlide[] = [
  {
    src: "/banner/main-banner.png",
    alt: "햄버거 ALL 커스텀 배너 1",
  },
  {
    src: "/banner/main-banner-2.png", // 실제 파일명으로 교체
    alt: "햄버거 커스텀 배너 2",
  },
];

export default function HeroBanner() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const total = BANNERS.length;

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % total);
  };

  useEffect(() => {
    console.log("banner timer", { isPaused, total, activeIndex });
    if (isPaused || total <= 1) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total);
    }, 4500);

    return () => window.clearInterval(timer);
  }, [isPaused, total, activeIndex]);

  const formattedCurrent = String(activeIndex + 1).padStart(2, "0");
  const formattedTotal = String(total).padStart(2, "0");

  return (
    <section
      aria-label="메인 프로모션 배너"
      className="relative mx-auto w-full max-w-7xl overflow-hidden rounded-2xl shadow-[6px_8px_0_rgba(0,0,0,0.08)]"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* 슬라이드 트랙 */}
      <div
        className="flex transition-transform duration-500 ease-out"
        style={{ transform: `translateX(-${activeIndex * 100}%)` }}
      >
        {BANNERS.map((banner, idx) => (
          <div key={banner.src} className="w-full shrink-0">
            <img
              src={banner.src}
              alt={banner.alt}
              className="block h-auto w-full object-cover"
              loading={idx === 0 ? "eager" : "lazy"}
            />
          </div>
        ))}
      </div>

      {/* 좌/우 이동 버튼 */}
      {total > 1 && (
        <>
          <button
            type="button"
            onClick={goPrev}
            aria-label="이전 배너"
            className="absolute left-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-full bg-black/40 px-3 py-1.5 text-sm text-white transition hover:bg-black/65"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="다음 배너"
            className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-full bg-black/40 px-3 py-1.5 text-sm text-white transition hover:bg-black/65"
          >
            ›
          </button>
        </>
      )}

      {/* 우측 하단 01/02 카운터 + 인디케이터 */}
      <div className="absolute bottom-3 right-4 flex items-center gap-2 rounded-full bg-black/55 px-3 py-1 text-xs font-medium text-white">
        <span>
          {formattedCurrent} / {formattedTotal}
        </span>
        <div className="flex items-center gap-1">
          {BANNERS.map((banner, idx) => (
            <button
              key={banner.src}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`${idx + 1}번 배너로 이동`}
              className={`h-2 cursor-pointer rounded-full transition-all ${
                idx === activeIndex ? "w-4 bg-white" : "w-2 bg-white/50"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
