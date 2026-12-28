export function joinPhone(formData: FormData): string | null | false {
  const p1 = String(formData.get("phone1") ?? "").trim();
  const p2 = String(formData.get("phone2") ?? "").trim();
  const p3 = String(formData.get("phone3") ?? "").trim();

  if (!p2 && !p3) return null;

  const phone = `${p1}-${p2}-${p3}`;
  return /^\d{3}-\d{3,4}-\d{4}$/.test(phone) ? phone : false;
}
