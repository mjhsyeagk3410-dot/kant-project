export default function Home() {
  return (
    <>
      <div className="flex items-center justify-between border-b pb-*">
        <div className="flex items-center gap-10">
          <button>전체</button>
          <button>치킨버거</button>
          <button>소고기버거</button>
          <button>돼지버거</button>
          <button>씨푸드버거</button>
        </div>
        <p className="text-sm text-gray-400">총 000개</p>
      </div>

      <section className="mt-6 grid grid-cols-4 gap-4">
        <article className="border border-gray-200 rounded p-4 flex flex-col">
          <div className="flex justify-end">
            <span>태그</span>
          </div>
          <div className="w-full aspect-square overflow-hidden bg-gray-200"></div>
          <h2>메뉴명</h2>
          <p>3,000원</p>
          <p>메뉴 설명 입니다.</p>
        </article>
        <article className="border border-gray-200 rounded p-4 flex flex-col">
          <div className="flex justify-end">
            <span>태그</span>
          </div>
          <div className="w-full aspect-square overflow-hidden bg-gray-200"></div>
          <h2>메뉴명</h2>
          <p>3,000원</p>
          <p>메뉴 설명 입니다.</p>
        </article>
        <article className="border border-gray-200 rounded p-4 flex flex-col">
          <div className="flex justify-end">
            <span>태그</span>
          </div>
          <div className="w-full aspect-square overflow-hidden bg-gray-200"></div>
          <h2>메뉴명</h2>
          <p>3,000원</p>
          <p>메뉴 설명 입니다.</p>
        </article>
        <article className="border border-gray-200 rounded p-4 flex flex-col">
          <div className="flex justify-end">
            <span>태그</span>
          </div>
          <div className="w-full aspect-square overflow-hidden bg-gray-200"></div>
          <h2>메뉴명</h2>
          <p>3,000원</p>
          <p>메뉴 설명 입니다.</p>
        </article>
      </section>
    </>
  );
}
