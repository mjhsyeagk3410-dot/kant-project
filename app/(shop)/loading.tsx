export default function ShopLoading() {
  return (
    <main className="mx-auto flex w-full max-w-content flex-1 flex-col items-center justify-center gap-4 py-20">
      <div className="size-10 animate-spin rounded-full border-4 border-gray-200 border-t-[#922731]" />
      <p className="text-sm text-gray-500">불러오는 중...</p>
    </main>
  );
}
