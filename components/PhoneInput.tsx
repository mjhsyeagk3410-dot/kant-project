const onlyDigits = (e: React.FormEvent<HTMLInputElement>) => {
  e.currentTarget.value = e.currentTarget.value.replace(/\D/g, "");
};

export default function PhoneInput({
  defaultValue,
  required,
}: {
  defaultValue?: string | null;
  required?: boolean;
}) {
  const digits = (defaultValue ?? "").replace(/\D/g, "");
  const first = digits.slice(0, 3) || "010";
  const middle = digits.length > 7 ? digits.slice(3, -4) : "";
  const last = digits.length > 7 ? digits.slice(-4) : "";

  return (
    <div className="flex items-center gap-2">
      <input
        name="phone1"
        defaultValue={first}
        inputMode="numeric"
        maxLength={3}
        onInput={onlyDigits}
        className="basic w-full min-w-0 px-3 text-center"
        required={required}
      />
      <span>-</span>
      <input
        name="phone2"
        defaultValue={middle}
        inputMode="numeric"
        maxLength={4}
        onInput={onlyDigits}
        className="basic w-full min-w-0 px-3 text-center"
        required={required}
      />
      <span>-</span>
      <input
        name="phone3"
        defaultValue={last}
        inputMode="numeric"
        maxLength={4}
        onInput={onlyDigits}
        className="basic w-full min-w-0 px-3 text-center"
        required={required}
      />
    </div>
  );
}
