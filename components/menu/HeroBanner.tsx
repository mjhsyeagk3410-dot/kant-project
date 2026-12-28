"use client";

import Link from "next/link";
import { useRef, useState } from "react";

type BannerSlide = {
  src: string;
  alt: string;
  href?: string;
};

const BANNERS: BannerSlide[] = [
  {
    src: "/banner/main-banner.png",
    alt: "BURGERLAB 랜덤커스텀메뉴 이벤트 배너",
    href: "/menu/custom",
  },
  {
    src: "/banner/main-banner-2.png",
    alt: "햄버거 커스텀 배너 2",
    // href 없음 → 클릭해도 이동하지 않음
  },
];

export default function HeroBanner() {
  const [activeIndex, setActiveIndex] = useState(0);
  const startXRef = useRef<number | null>(null);
  const dragMovedRef = useRef(false);

  const total = BANNERS.length;

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % total);
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLElement>) => {
    startXRef.current = e.clientX;
    dragMovedRef.current = false;
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (startXRef.current === null) return;
    if (Math.abs(e.clientX - startXRef.current) > 8) {
      dragMovedRef.current = true;
    }
  };

  const handleMouseUp = (e: React.MouseEvent<HTMLElement>) => {
    if (startXRef.current === null || total <= 1) return;
    const diff = e.clientX - startXRef.current;

    if (diff > 50) {
      goPrev();
    } else if (diff < -50) {
      goNext();
    }

    startXRef.current = null;
    window.setTimeout(() => {
      dragMovedRef.current = false;
    }, 0);
  };

  const handleMouseLeave = () => {
    startXRef.current = null;
    dragMovedRef.current = false;
  };

  const handleSlideClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (dragMovedRef.current) {
      e.preventDefault();
    }
  };

  const formattedCurrent = String(activeIndex + 1).padStart(2, "0");
  const formattedTotal = String(total).padStart(2, "0");

  return (
    <section
      aria-label="메인 프로모션 배너"
      className="relative mx-auto w-full max-w-7xl cursor-grab select-none overflow-hidden rounded-2xl shadow-[6px_8px_0_rgba(0,0,0,0.08)] active:cursor-grabbing"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseLeave}
    >
      {/* 슬라이드 트랙 */}
      <div
        className="flex transition-transform duration-500 ease-out"
        style={{ transform: `translateX(-${activeIndex * 100}%)` }}
      >
        {BANNERS.map((banner) => {
          const slideImage = (
            <img
              src={banner.src}
              alt={banner.alt}
              draggable={false}
              loading="eager"
              className="block h-auto w-full object-cover"
            />
          );

          if (banner.href) {
            return (
              <Link
                key={banner.src}
                href={banner.href}
                onClick={handleSlideClick}
                draggable={false}
                aria-label={banner.alt}
                className="block w-full shrink-0 transition hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8D262F]"
              >
                {slideImage}
              </Link>
            );
          }

          return (
            <div key={banner.src} className="w-full shrink-0">
              {slideImage}
            </div>
          );
        })}
      </div>

      {/* 좌/우 이동 버튼 */}
      {total > 1 && (
        <>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              goPrev();
            }}
            onMouseDown={(e) => e.stopPropagation()}
            aria-label="이전 배너"
            className="absolute left-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-full bg-black/40 px-3 py-1.5 text-sm text-white transition hover:bg-black/65"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              goNext();
            }}
            onMouseDown={(e) => e.stopPropagation()}
            aria-label="다음 배너"
            className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-full bg-black/40 px-3 py-1.5 text-sm text-white transition hover:bg-black/65"
          >
            ›
          </button>
        </>
      )}

      {/* 우측 하단 01/02 카운터 + 인디케이터 */}
      <div
        className="absolute bottom-3 right-4 flex items-center gap-2 rounded-full bg-black/55 px-3 py-1 text-xs font-medium text-white"
        onMouseDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
      >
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
