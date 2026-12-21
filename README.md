# 오토머니노트 (AutoMoneyNote) — 공식 홈페이지

> 광고·뻔한 추천 대신, **직접 써보고 남기는 찐 후기**만 모아요.

- 🌐 라이브: **https://mindplus2.github.io/automoneynote/**
- 💬 정보·AI·코드 공유실: https://github.com/mindplus2/automoneynote/discussions
- 🧵 스레드(Threads): https://www.threads.com/@automoney.note
- 📮 문의: mindplus2@gmail.com

## 구성

| 섹션 | 내용 |
| --- | --- |
| 무료 앱 | **가림쏙(GarimSsok)** · **쿠폰쏙(CouponSsok)** — 원스토어 링크, 사용법 영상, 스크린샷 |
| 크몽 · 꿀템 | 크몽 전문가 `오토머니노트` 판매중 대표 상품 8종, 꿀템 모음 페이지, 유튜브 `@automoneyhoney`, 티스토리 `따스한 살림노트` |
| 정보 · AI · 코드 공유실 | **24개 카테고리 (4그룹 × 6)** — AI·코드·툴 / 일·수익·콘텐츠 / 생활·금융·정보 / 취미·일상·배움 |
| 찐 후기 · 방명록 | Giscus 댓글 (GitHub Discussions `찐 후기 · 별점` 카테고리) |

## 커뮤니티 구조

- **GitHub Discussions 대분류 8개**: 📣 공지 · 사이트 소식 / 🤖 AI · 코드 · 툴 / 💰 일 · 수익 · 콘텐츠 / 🏠 생활 · 금융 · 정보 / 🎨 취미 · 일상 · 배움 / 💬 자유 정보 공유 / 🙏 앱 건의 · Q&A / ⭐ 찐 후기 · 별점
- **24개 주제 카테고리**는 Discussions **라벨**로 연결됩니다. (예: `ai-prompt`, `python-script`, `indie-launch`, `tax`, `app-feedback` …)
  - 카테고리 카드 → `discussions?discussions_q=label:<slug>`
  - 글쓰기 → 해당 대분류의 `discussions/new?category=<slug>` (제목·본문에 별점 템플릿 자동 채움)
- 홈페이지는 GitHub REST API(`/repos/mindplus2/automoneynote/discussions`)로 **실시간 글 수 · 평균 별점 · 👍❤️🚀 반응 수**를 집계합니다.
  API를 못 부를 때는 `assets/data/fallback.json` 스냅샷을 사용합니다.
- ⭐ 별점은 글 본문의 `⭐ 별점: ★★★★☆` 형식에서 읽습니다.
- 댓글은 **Giscus** (저장소 `mindplus2/automoneynote`, 카테고리 `찐 후기 · 별점`, mapping `specific`). 카테고리별 term: `<emoji> <카테고리명> — 한줄 후기·댓글`, 방명록 term: `⭐ 오토머니노트 찐 후기 · 한줄 방명록`.

## 디렉터리

```
index.html                 메인 페이지 (단일 페이지)
assets/css/style.css       코랄/크림 테마, 모바일 우선 반응형
assets/js/app.js           카테고리 렌더링 · Discussions 집계 · Giscus · 별점 후기 폼
assets/img/apps/           앱 아이콘 · 스토어 스크린샷
assets/data/fallback.json  Discussions 스냅샷 (API 실패 시 폴백)
seeds/                     초기 시드 글 원문 + manifest.json
scripts/seed_discussions.py 시드 글 생성 스크립트 (GitHub Actions workflow_dispatch)
.github/workflows/seed-discussions.yml
```

## 시드 글 다시 올리기

`seeds/manifest.json`에 항목을 추가하고 `seeds/`에 본문을 넣은 뒤, GitHub **Actions → Seed discussions → Run workflow**를 실행합니다. 이미 같은 제목의 글이 있으면 건너뜁니다.

## 익명성 · 비용

- 운영자 개인정보(본명·전화번호)는 넣지 않습니다. 문의는 `mindplus2@gmail.com`만 사용합니다.
- 유료 도메인·DB 없이 **GitHub Pages 무료 호스팅** + 무료 애드온(Giscus, Google Fonts)만 사용합니다.
