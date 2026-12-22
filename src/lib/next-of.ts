/**
 * 목록에서 `current` 다음에 오는 n개 (끝나면 처음으로 돌아온다, 자기 자신 제외).
 * 상세 페이지의 "다른 ○○" 묶음용 (#228) — `slice(0, 4)`로 고르면 모든 페이지가 같은 네 곳만 가리켜
 * 나머지 페이지는 내부 링크를 받지 못한다. 순서가 고정이라 빌드마다 결과가 같다.
 * `current`가 목록에 없으면 앞에서부터 n개.
 */
export function nextOf<T>(list: readonly T[], current: T, n: number): T[] {
  const at = list.indexOf(current);
  return [...list.slice(at + 1), ...list.slice(0, Math.max(at, 0))].slice(0, n);
}
