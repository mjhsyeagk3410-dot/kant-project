# 폴더 구조 (IA 기준)

`IA.md` 사이트맵을 Next.js App Router 폴더로 옮긴 구조입니다. 지금은 빈 폴더만 있습니다. Git은 빈 폴더를 올리지 않으므로, 팀원은 이 문서를 보고 폴더를 만들거나 각 폴더에 첫 파일을 만들 때 함께 올립니다.

괄호로 감싼 폴더 `(shop)`, `(auth)`, `(console)`은 URL에 나타나지 않습니다. 레이아웃을 나누는 용도입니다.

담당: [최] 최진웅 · [서] 서재홍 · [박] 박정은 · [곽] 곽태은 · [공통] 함께 관리

```
kant-project/
├─ app/
│  ├─ (shop)/                         사용자 사이트 (헤더 + 푸터)          [공통]¹
│  │  ├─ menu/                        메뉴 목록        /menu              [서]
│  │  │  └─ [menuId]/                 메뉴 상세        /menu/:menuId      [서]²
│  │  ├─ search/                      검색 결과        /search?q=         [서]
│  │  ├─ cart/                        장바구니         /cart              [박]
│  │  ├─ payment/                     결제             /payment           [박]
│  │  │  └─ complete/[orderId]/       주문 완료        /order/complete/:id [박]
│  │  ├─ orders/                      주문 내역        /orders            [최]
│  │  │  └─ [orderId]/                주문 상세        /orders/:id        [최]
│  │  └─ mypage/                      마이페이지       /mypage            [최]
│  │     └─ edit/                     회원정보 수정    /mypage/edit       [최]
│  │
│  ├─ (auth)/                         로그인·회원가입 (기존 폴더)
│  │  ├─ login/                       로그인           /login             [최]
│  │  └─ signup/                      회원가입         /signup            [최]
│  │
│  └─ admin/                          관리자 사이트
│     ├─ login/                       관리자 로그인    /admin/login       [최]
│     └─ (console)/                   사이드바 + 상단바 레이아웃           [곽]³
│        ├─ products/                 상품 관리        /admin/products    [서]
│        │  ├─ new/                   상품 등록                           [서]
│        │  └─ [menuId]/edit/         상품 수정                           [서]
│        ├─ orders/                   주문 관리        /admin/orders      [박]
│        │  └─ [orderId]/             주문 상세·상태 변경                 [박]
│        └─ members/                  회원 관리        /admin/members     [곽]
│           └─ [memberId]/            회원 상세                           [곽]
│
├─ components/
│  ├─ layout/                         헤더 [최] · 푸터 [서] · 관리자 사이드바·상단바 [곽]
│  ├─ common/                         로딩 · 에러 · 결과 없음 · 페이지네이션 · 확인 모달   [서]
│  ├─ menu/                           메뉴 카드 · 필터 · 정렬 · 수량 선택 · 담기/바로 결제 버튼   [서]
│  ├─ cart/                           장바구니 항목 · 합계                                 [박]
│  ├─ order/                          배송지 입력 · 주문 요약                              [박]
│  └─ admin/                          요약 카드 · 차트 [곽] · 상품 폼 [서] · 주문 상태 변경 [박]
│
├─ constants/                         경로 상수, 권한별 경로 목록          [공통]⁴
├─ lib/
│  └─ api/                            도메인별 데이터 함수 (auth [최] · menu [서] · cart·order [박] · admin [곽])
└─ types/                             타입 (auth·user [최] · menu [서] · cart·order [박])
```

## 각주

1. `(shop)` 레이아웃 파일은 함께 관리합니다. 안에 들어가는 헤더는 최진웅, 푸터는 서재홍 담당입니다. 지금 메인 화면은 `app/page.tsx`(create-next-app 기본 화면)에 그대로 있습니다. 메인을 만들 때 `app/(shop)/page.tsx`로 옮겨야 헤더·푸터가 붙습니다 (서재홍).
2. 메뉴 상세의 [장바구니 담기] 동작은 박정은이 맡습니다. [바로 결제]는 주문서(`/order`)로 이동합니다.
3. 관리자 공통 레이아웃은 대시보드 담당인 곽태은이 맡습니다. 대시보드 화면은 `app/admin/(console)/` 바로 아래(`/admin`)에 둡니다.
4. 경로를 바꾸면 팀에 공유합니다. 로그인·관리자 확인은 프로젝트 맨 위 `proxy.ts` 파일에 둡니다 (최진웅). Next.js 16부터 `middleware.ts` 대신 `proxy.ts`를 씁니다.

## 기존 파일

- `app/(auth)/login.tsx`, `signup.tsx`, `action.tsx`, `lib/auth.ts`, `types/auth.ts`: 이미 있던 파일이라 그대로 두었습니다. 페이지로 쓰려면 `login/page.tsx`처럼 폴더 안 `page.tsx`가 되어야 합니다.
