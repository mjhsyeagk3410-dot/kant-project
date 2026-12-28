// 막대 순위별 색 : 1위(대표색) → 2위(연하게) → 3위(더 연하게)
const RANK_COLORS = ["#8D262F", "#C0666D", "#E2AEB2"];

// 4위부터의 막대 색 (회색)
const BASE_COLOR = "#D9D9D9";

// 숫자 배열을 받아 막대마다 칠할 색 배열을 돌려줌 (값이 같으면 순위도 같음)
// 예) [5, 9, 3, 5] → [2위 색, 1위 색, 3위 색, 2위 색]
export function getRankColors(values: number[]): string[] {
  // 0 과 중복을 빼고 큰 순서로 정렬 : [9, 5, 3]
  const ranking = [...new Set(values)]
    .filter((value) => value > 0)
    .sort((a, b) => b - a);

  // indexOf : 몇 번째에 있는지 (9 → 0, 5 → 1, 3 → 2)
  return values.map(
    (value) => RANK_COLORS[ranking.indexOf(value)] ?? BASE_COLOR,
  );
}
