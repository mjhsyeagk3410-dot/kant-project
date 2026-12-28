"use server";

import { randomUUID } from "node:crypto";
import { refresh } from "next/cache";
import {
  DELETED_STATUS,
  IMAGE_MAX_SIZE,
  IMAGE_TYPES,
  isSaleStatus,
} from "@/constants/admin";
import {
  type ActionResult,
  fail,
  getAdminId,
  NOT_ADMIN,
  SAVE_FAILED,
} from "@/lib/adminAuth";
import {
  isProductNameTaken,
  saveProductRow,
  updateProductStatus,
} from "@/lib/api/adminProducts";
import {
  type ProductErrors,
  type ProductValues,
  validateProduct,
} from "@/lib/productForm";
import { getImageBucket } from "@/lib/supabaseStorage";

const NOT_FOUND = "상품을 찾을 수 없어요. 새로고침해 주세요.";

// 판매 상태 바로 변경 (목록의 드롭다운)
export async function changeSaleStatus(
  menuId: number,
  status: string,
): Promise<ActionResult> {
  if (!(await getAdminId())) return fail(NOT_ADMIN);
  if (!Number.isInteger(menuId) || !isSaleStatus(status)) {
    return fail("판매 상태가 올바르지 않아요.");
  }

  try {
    if (!(await updateProductStatus(menuId, status))) return fail(NOT_FOUND);
  } catch (error) {
    console.error("판매 상태 변경 실패:", error);
    return fail(SAVE_FAILED);
  }

  refresh();
  return { ok: true };
}

// 상품 삭제 : status 만 deleted 로 바꿔서 지난 주문과 대시보드 통계는 그대로 남음
export async function deleteProduct(menuId: number): Promise<ActionResult> {
  if (!(await getAdminId())) return fail(NOT_ADMIN);
  if (!Number.isInteger(menuId)) return fail(NOT_FOUND);

  try {
    if (!(await updateProductStatus(menuId, DELETED_STATUS)))
      return fail(NOT_FOUND);
  } catch (error) {
    console.error("상품 삭제 실패:", error);
    return fail(SAVE_FAILED);
  }

  refresh();
  return { ok: true };
}

// 상품 등록(menuId = null) · 수정
// 칸별 문제가 있으면 errors 에 담아서 돌려줌
export async function saveProduct(
  menuId: number | null,
  values: ProductValues,
): Promise<ActionResult & { errors?: ProductErrors }> {
  if (!(await getAdminId())) return fail(NOT_ADMIN);
  if (menuId !== null && !Number.isInteger(menuId)) return fail(NOT_FOUND);

  // 화면에서 확인했어도 서버에서 한 번 더 확인 (화면을 거치지 않고 부를 수 있어서)
  const errors = validateProduct(values);
  if (Object.keys(errors).length > 0) {
    return { ...fail("입력한 내용을 확인해 주세요."), errors };
  }

  try {
    if (await isProductNameTaken(values.name.trim(), menuId)) {
      return {
        ...fail("입력한 내용을 확인해 주세요."),
        errors: { name: "이미 있는 상품명이에요." },
      };
    }
    if (!(await saveProductRow(menuId, values))) return fail(NOT_FOUND);
  } catch (error) {
    console.error("상품 저장 실패:", error);
    return fail(SAVE_FAILED);
  }

  refresh();
  return { ok: true };
}

// 이미지 업로드 준비 : 브라우저가 Supabase Storage 로 바로 올릴 수 있는
// 한 번만 쓰는 주소(uploadUrl)와, 올린 뒤에 보일 주소(publicUrl)를 만들어 줌
export async function createImageUpload(
  type: string,
  size: number,
): Promise<
  | { ok: true; uploadUrl: string; publicUrl: string }
  | { ok: false; error: string }
> {
  if (!(await getAdminId())) return fail(NOT_ADMIN);
  const extension = IMAGE_TYPES[type];
  if (!extension) return fail("JPG, PNG, WEBP 파일만 올릴 수 있어요.");
  if (!(size > 0 && size <= IMAGE_MAX_SIZE)) {
    return fail("이미지는 5MB까지 올릴 수 있어요.");
  }

  const bucket = getImageBucket();
  if (!bucket) {
    return fail(
      "이미지 업로드 설정이 아직 없어요. 이미지 URL로 입력해 주세요.",
    );
  }

  // 파일 이름이 겹치지 않게 무작위 이름을 붙임
  const path = `${randomUUID()}.${extension}`;
  const { data, error } = await bucket.createSignedUploadUrl(path);
  if (error) {
    console.error("이미지 업로드 주소 만들기 실패:", error.message);
    return fail("이미지를 올리지 못했어요. 잠시 후 다시 시도해 주세요.");
  }

  return {
    ok: true,
    uploadUrl: data.signedUrl,
    publicUrl: bucket.getPublicUrl(path).data.publicUrl,
  };
}
