"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  createImageUpload,
  saveProduct,
} from "@/app/admin/(console)/products/actions";
import ConfirmModal from "@/components/admin/ConfirmModal";
import ProductImageField, {
  type PickedImage,
} from "@/components/admin/ProductImageField";
import { useToast } from "@/components/admin/Toast";
import { PATTY_NAMES, PRODUCT_TYPES, SALE_STATUSES } from "@/constants/admin";
import {
  DESCRIPTION_MAX,
  NAME_MAX,
  type ProductErrors,
  type ProductValues,
  validateProduct,
} from "@/lib/productForm";

// 등록 화면의 처음 값
const EMPTY_VALUES: ProductValues = {
  type: "burger",
  name: "",
  price: "",
  status: "on_sale",
  patty: "",
  description: "",
  imageUrl: "",
};

// 입력 한 줄 : 이름 + 입력칸 + 빨간 안내
function Field({
  label,
  error,
  hint,
  children,
}: {
  label: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid grid-cols-[140px_1fr] py-3">
      <span className="pt-2.5 text-base">
        {label} <span className="text-[#D93838]">*</span>
      </span>
      <div>
        {children}
        {error && <p className="mt-1.5 text-sm text-[#D93838]">{error}</p>}
        {hint && <p className="mt-1.5 text-sm text-gray-500">{hint}</p>}
      </div>
    </div>
  );
}

// 하나만 고르는 동그라미 버튼 묶음
function RadioGroup({
  name,
  label,
  value,
  options,
  onChange,
}: {
  name: string;
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="flex min-h-11 flex-wrap items-center gap-x-7 gap-y-2"
    >
      {options.map((option) => (
        <label
          key={option.value}
          className="flex cursor-pointer items-center gap-2 text-base"
        >
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={value === option.value}
            onChange={() => onChange(option.value)}
            className="h-5 w-5 accent-[#8D262F]"
          />
          {option.label}
        </label>
      ))}
    </div>
  );
}

const toOptions = (names: string[]) =>
  names.map((name) => ({ value: name, label: name }));

const inputClass = (error?: string) =>
  `h-12 w-full rounded-md border px-4 text-base ${
    error ? "border-[#D93838]" : "border-gray-300"
  }`;

// 상품 등록·수정 폼 (menuId 가 없으면 등록)
export default function ProductForm({
  menuId = null,
  initial = EMPTY_VALUES,
}: {
  menuId?: number | null;
  initial?: ProductValues;
}) {
  const [values, setValues] = useState(initial);
  const [picked, setPicked] = useState<PickedImage | null>(null); // 고른 이미지 파일
  const [errors, setErrors] = useState<ProductErrors>({});
  const [leaveOpen, setLeaveOpen] = useState(false); // 나가기 확인창
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const searchParams = useSearchParams();
  const showToast = useToast();

  // 목록에서 보던 조건(탭·검색·페이지) 그대로 돌아갈 주소
  const listHref =
    searchParams.size > 0
      ? `/admin/products?${searchParams}`
      : "/admin/products";

  // 다른 화면으로 나갈 때 입력하던 내용 지우기
  // (Next.js 가 나간 화면을 잠시 보관해서, 안 지우면 다시 들어왔을 때 남아 있음)
  useEffect(() => {
    return () => {
      setValues(initial);
      setPicked(null);
      setErrors({});
      setLeaveOpen(false);
    };
  }, [initial]);

  const isBurger = values.type === "burger";

  // 처음 값에서 바뀐 게 있는지
  const isChanged =
    picked !== null ||
    (Object.keys(initial) as (keyof ProductValues)[]).some(
      (key) => values[key] !== initial[key],
    );

  // 칸 하나 바꾸기 + 그 칸의 빨간 안내 지우기
  const change = (key: keyof ProductValues, value: string) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const pickImage = (image: PickedImage | null) => {
    if (picked) URL.revokeObjectURL(picked.previewUrl); // 안 쓰는 미리보기 정리
    setPicked(image);
    if (image) change("imageUrl", ""); // 파일을 고르면 주소는 비움
  };

  // 고른 파일을 Supabase Storage 에 올리고 이미지 주소를 돌려줌 (실패하면 null)
  const uploadImage = async (file: File): Promise<string | null> => {
    const upload = await createImageUpload(file.type, file.size);
    if (!upload.ok) {
      setErrors({ imageUrl: upload.error });
      return null;
    }

    const body = new FormData();
    body.append("cacheControl", "3600");
    body.append("", file);
    const response = await fetch(upload.uploadUrl, {
      method: "PUT",
      body,
    }).catch(() => null); // 인터넷이 끊기면 null
    if (!response?.ok) {
      setErrors({ imageUrl: "이미지를 올리지 못했어요. 다시 시도해 주세요." });
      return null;
    }
    return upload.publicUrl;
  };

  const save = () => {
    // 1. 입력 확인
    const found = validateProduct(values, picked !== null);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      showToast("입력한 내용을 확인해 주세요.", "error");
      return;
    }

    startTransition(async () => {
      // 2. 파일을 골랐으면 먼저 올리고 주소 받기
      let imageUrl = values.imageUrl;
      if (picked) {
        const uploadedUrl = await uploadImage(picked.file);
        if (!uploadedUrl) return;
        imageUrl = uploadedUrl;
      }

      // 3. 상품 저장
      const result = await saveProduct(menuId, { ...values, imageUrl });
      if (!result.ok) {
        setErrors(result.errors ?? {});
        showToast(result.error, "error");
        return;
      }

      // 4. 목록으로 이동 + 알림
      showToast("저장되었어요");
      router.push(listHref);
    });
  };

  const leave = () => {
    if (isChanged) setLeaveOpen(true);
    else router.push(listHref);
  };

  return (
    <form
      noValidate // 브라우저 기본 말풍선 대신 빨간 안내를 씀
      onSubmit={(event) => {
        event.preventDefault();
        save();
      }}
    >
      <button
        type="button"
        onClick={leave}
        className="cursor-pointer text-base text-gray-600"
      >
        ← 상품 목록
      </button>
      <h1 className="mt-2 text-2xl font-bold">
        {menuId === null ? "상품 등록" : "상품 수정"}
      </h1>

      <div className="mt-6 grid grid-cols-[5fr_4fr] gap-12">
        {/* 기본 정보 */}
        <section>
          <h2 className="mb-3 border-b border-gray-900 pb-3 text-xl font-bold">
            기본 정보
          </h2>

          <Field label="카테고리" error={errors.type}>
            <RadioGroup
              name="type"
              label="카테고리"
              value={values.type}
              options={PRODUCT_TYPES}
              onChange={(value) => change("type", value)}
            />
          </Field>

          <Field label="상품명" error={errors.name}>
            <input
              aria-label="상품명"
              value={values.name}
              maxLength={NAME_MAX}
              onChange={(event) => change("name", event.target.value)}
              className={inputClass(errors.name)}
            />
            <p className="mt-1 text-right text-sm text-gray-500">
              {values.name.length} / {NAME_MAX}
            </p>
          </Field>

          <Field label="가격" error={errors.price}>
            <div className="relative w-56">
              <input
                aria-label="가격"
                inputMode="numeric"
                value={values.price}
                maxLength={7}
                // 숫자가 아닌 글자는 지움
                onChange={(event) =>
                  change("price", event.target.value.replace(/\D/g, ""))
                }
                className={`${inputClass(errors.price)} pr-10`}
              />
              <span className="absolute inset-y-0 right-4 flex items-center text-gray-600">
                원
              </span>
            </div>
          </Field>

          <Field
            label="판매 상태"
            error={errors.status}
            hint="품절: 메뉴에 보이지만 담기 불가 · 숨김: 메뉴에서 보이지 않음"
          >
            <RadioGroup
              name="status"
              label="판매 상태"
              value={values.status}
              options={SALE_STATUSES}
              onChange={(value) => change("status", value)}
            />
          </Field>

          {/* 버거일 때만 패티·설명 */}
          {isBurger && (
            <>
              <Field label="패티" error={errors.patty}>
                <RadioGroup
                  name="patty"
                  label="패티"
                  value={values.patty}
                  options={toOptions(PATTY_NAMES)}
                  onChange={(value) => change("patty", value)}
                />
              </Field>

              <Field label="상품 설명" error={errors.description}>
                <textarea
                  aria-label="상품 설명"
                  rows={4}
                  value={values.description}
                  maxLength={DESCRIPTION_MAX}
                  onChange={(event) =>
                    change("description", event.target.value)
                  }
                  className={`w-full resize-none rounded-md border px-4 py-3 text-base ${
                    errors.description ? "border-[#D93838]" : "border-gray-300"
                  }`}
                />
                <p className="text-right text-sm text-gray-500">
                  {values.description.length} / {DESCRIPTION_MAX}
                </p>
              </Field>
            </>
          )}
        </section>

        {/* 상품 이미지 */}
        <section>
          <h2 className="mb-6 border-b border-gray-900 pb-3 text-xl font-bold">
            상품 이미지 <span className="text-base text-[#D93838]">*</span>
          </h2>
          <ProductImageField
            imageUrl={values.imageUrl}
            picked={picked}
            error={errors.imageUrl}
            onUrlChange={(url) => {
              if (picked) pickImage(null); // 주소를 입력하면 파일은 뺌
              change("imageUrl", url);
            }}
            onPick={pickImage}
            onError={(message) =>
              setErrors((prev) => ({ ...prev, imageUrl: message }))
            }
          />
        </section>
      </div>

      {/* 취소 · 저장 */}
      <div className="mt-10 flex items-center justify-between border-t border-gray-300 pt-8">
        <p className="text-sm text-[#8D262F]">* 필수 입력 항목</p>
        <div className="flex gap-4">
          <button
            type="button"
            onClick={leave}
            className="h-13 w-40 cursor-pointer rounded-lg border border-gray-900 text-base"
          >
            취소
          </button>
          <button
            type="submit"
            disabled={pending}
            className="h-13 w-40 cursor-pointer rounded-lg bg-[#8D262F] text-base font-bold text-white disabled:cursor-default disabled:opacity-60"
          >
            {pending ? "저장 중…" : "저장하기"}
          </button>
        </div>
      </div>

      <ConfirmModal
        open={leaveOpen}
        title="저장하지 않고 나갈까요?"
        confirmLabel="나가기"
        cancelLabel="계속 입력"
        onConfirm={() => router.push(listHref)}
        onClose={() => setLeaveOpen(false)}
      >
        나가면 입력한 내용이 저장되지 않아요.
      </ConfirmModal>
    </form>
  );
}
