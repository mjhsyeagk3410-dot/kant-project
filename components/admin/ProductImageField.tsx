"use client";

import { useRef, useState } from "react";
import ProductThumb from "@/components/admin/ProductThumb";
import { IMAGE_MAX_SIZE, IMAGE_TYPES } from "@/constants/admin";

// 고른 이미지 파일과 미리보기 주소
export type PickedImage = { file: File; previewUrl: string };

type ProductImageFieldProps = {
  imageUrl: string; // 입력한 이미지 주소
  picked: PickedImage | null; // 고른 파일
  error?: string;
  onUrlChange: (url: string) => void;
  onPick: (image: PickedImage | null) => void;
  onError: (message: string) => void;
};

// 상품 이미지 : 파일을 올리거나 주소를 입력 (둘 중 하나)
export default function ProductImageField({
  imageUrl,
  picked,
  error,
  onUrlChange,
  onPick,
  onError,
}: ProductImageFieldProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false); // 파일을 끌고 올라와 있는지

  // 파일 종류·크기 확인 후 미리보기 주소 만들기
  const pick = (file: File | undefined) => {
    if (!file) return;
    if (!IMAGE_TYPES[file.type]) {
      onError("JPG, PNG, WEBP 파일만 올릴 수 있어요.");
      return;
    }
    if (file.size > IMAGE_MAX_SIZE) {
      onError("이미지는 5MB까지 올릴 수 있어요.");
      return;
    }
    onPick({ file, previewUrl: URL.createObjectURL(file) });
  };

  const preview = picked?.previewUrl ?? imageUrl.trim();

  return (
    <div>
      {/* 끌어다 놓기 · 파일 선택 */}
      <div
        onDragOver={(event) => {
          event.preventDefault(); // 막지 않으면 브라우저가 파일을 새 창으로 엶
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          pick(event.dataTransfer.files[0]);
        }}
        className={`flex h-64 flex-col items-center justify-center rounded-lg border-2 border-dashed text-center ${
          dragging
            ? "border-[#8D262F] bg-[#F7E8EA]"
            : "border-gray-300 bg-gray-50"
        }`}
      >
        <span
          aria-hidden="true"
          className="flex h-14 w-14 items-center justify-center rounded-full bg-gray-200 text-2xl"
        >
          ↑
        </span>
        <p className="mt-4 text-base">
          이미지를 끌어다 놓거나 파일을 선택하세요
        </p>
        <p className="mt-1 text-sm text-gray-500">
          JPG · PNG · WEBP / 최대 5MB / 정사각형 권장
        </p>
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="mt-4 h-11 cursor-pointer rounded-lg border border-gray-900 bg-white px-8 text-sm"
        >
          파일 선택
        </button>
        <input
          ref={fileRef}
          type="file"
          accept={Object.keys(IMAGE_TYPES).join(",")}
          aria-label="이미지 파일"
          className="hidden"
          onChange={(event) => {
            pick(event.target.files?.[0]);
            event.target.value = ""; // 같은 파일을 다시 골라도 동작하게 비움
          }}
        />
      </div>

      {/* 이미지 주소 */}
      <label htmlFor="imageUrl" className="mt-6 block text-base">
        또는 이미지 URL 입력
      </label>
      <input
        id="imageUrl"
        type="url"
        value={imageUrl}
        maxLength={1000}
        placeholder="https://img.example.com/burger.png"
        aria-invalid={Boolean(error)}
        onChange={(event) => onUrlChange(event.target.value)}
        className={`mt-2 h-12 w-full rounded-md border px-4 text-base ${
          error ? "border-[#D93838]" : "border-gray-300"
        }`}
      />
      {error && <p className="mt-1.5 text-sm text-[#D93838]">{error}</p>}

      {/* 미리보기 */}
      <p className="mt-6 text-base">미리보기</p>
      <div className="mt-2 flex items-center gap-4">
        <ProductThumb src={preview || null} className="h-30 w-30" />
        {preview && (
          <div className="min-w-0 text-sm">
            <p className="truncate text-base">
              {picked ? picked.file.name : "이미지 URL"}
            </p>
            {picked && (
              <p className="mt-1 text-gray-500">
                {picked.file.size < 1024 * 1024
                  ? `${Math.ceil(picked.file.size / 1024)}KB`
                  : `${(picked.file.size / 1024 / 1024).toFixed(1)}MB`}
              </p>
            )}
            <button
              type="button"
              onClick={() => (picked ? onPick(null) : onUrlChange(""))}
              className="mt-2 cursor-pointer text-[#D93838]"
            >
              이미지 지우기
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
