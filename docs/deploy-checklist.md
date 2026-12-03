# 배포 체크리스트

> CLAUDE.md "Deploy Checklist"에서 옮겨 온 내용 (#203). nginx·bun-api·watchdog·환경변수처럼 **자동 배포가 안 닿는 것**을 건드릴 때 읽는다.

배포 전 반드시 확인:
1. **프론트엔드**: `main`/`beta` push → GitHub Actions가 자동 빌드+배포 (수동: `scripts/deploy-frontend.sh main|beta`)
2. **bun-api**: `bun-api/` 변경 시 push하면 GitHub Actions가 자동 재시작 (main만, beta는 무시)
3. **Nginx 설정**: `bun-api/infra/nginx-*.conf` 변경 시 Mac Mini에서 수동 `nginx -s reload` 필요
   - `ads.txt`는 `public/ads.txt` 정적 파일 (#134). Ezoic 시절의 `/ads.txt` 301은 conf에서 지웠고 **실서버 적용은 2026-11-19 이후** (그 전엔 §2 위반)
   - apex `dstcraft.com`은 nginx가 www로 308 (#125). apex 응답에 `x-vercel-id`가 보이면 failover 상태라는 뜻
   - **Drift 주의**: 실서버 `/usr/local/etc/nginx/snippets/dstcraft-common.conf` ↔ 레포 `bun-api/infra/nginx-dstcraft-common.conf`. 실서버를 직접 편집했으면 반드시 레포에도 동일하게 반영해 단일 진실 공급원 유지 (안 그러면 다음 push 때 롤백됨)
4. **watchdog Worker**: `watchdog/` 변경 시 자동 배포 없음 — `cd watchdog && npx wrangler deploy` 수동 실행 필요
5. **환경변수**: `.env.local`에 새 `NEXT_PUBLIC_*` 변수 추가 시 Mac Mini의 빌드 환경에도 반영 확인
6. **Cloudflare 캐시**: 배포 스크립트가 자동 purge (`~/.cf-env` 필요). 수동 purge 필요 시 CF 대시보드
7. **Google Cloud Console**: 새 도메인 추가 시 승인된 JavaScript 원본에 등록 확인
8. **릴리즈 노트 + 버전**: 아래 Release Notes Rules 참고
