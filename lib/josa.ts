// 단어 뒤에 "로" 또는 "으로" 붙이기
// 예) 품절 → 품절로, 배송중 → 배송중으로
export function addRo(word: string): string {
  // 한글 한 글자의 번호를 28로 나눈 나머지 = 받침 번호 (0 = 받침 없음, 8 = ㄹ)
  const last = (word.charCodeAt(word.length - 1) - 0xac00) % 28;
  return last === 0 || last === 8 ? `${word}로` : `${word}으로`;
}
