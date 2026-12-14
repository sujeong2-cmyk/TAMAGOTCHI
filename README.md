# TAMAGOTCHI

Figma 디자인을 그대로 옮긴 다마고치 소개 웹사이트입니다. 빌드 과정 없는 정적 사이트(HTML/CSS/JS)라서 GitHub Pages에 바로 배포됩니다.

| 페이지 | 파일 | 주요 인터랙션 |
| --- | --- | --- |
| 홈 | `index.html` | 알 버튼 hover 시 부화 모양으로 변경, 상단 바 캐릭터 마키(좌측, 10초 주기) |
| 다마고치 알아보기 | `about.html` | 스크롤 등장 애니메이션, 디자인 특징 카드 가로 드래그 스크롤 |
| 플레이 가이드 | `guide.html` | 돋보기 확대, 글자 입력 4단계 넘기기, 시스템 카드 흐름 + hover 뒤집기 |
| 나와 맞는 다마고치 | `test.html` | 4문항 단일 선택 → 점수 계산 → 알 깨기(클릭 5단계) → 결과 그래프 채우기 |
| 다마고치의 진화 | `evolution.html` | 스크롤에 따라 선이 그려지고, 다마고치가 나타나면 상세(1~10)를 순서대로 보여줌 |

## 수정할 때
- 문항·점수 규칙: `assets/js/test.js` 상단의 `QUESTIONS`, `PRIORITY`
- 진화 연표 내용: `assets/js/evolution.js` 상단의 `ITEMS`
- 상단 바 캐릭터 속도: `assets/css/home.css`의 `status-marquee 10s`
- 디자인 기준 폭은 1512px이며, `assets/js/common.js`가 화면 폭에 맞춰 비율로 확대·축소합니다.
- 폰트(DungGeunMo, BoldDungGeunMo)는 자주 쓰는 한글 2,350자 + 사이트 글자로 줄여서 넣었습니다. 드물게 쓰는 글자를 새로 넣으면 원본 폰트로 다시 만들어야 할 수 있어요.

## 배포
`main` 브랜치에 push하면 `.github/workflows/pages.yml`(GitHub Actions)이 자동으로 배포합니다.
저장소 Settings → Pages → Source가 **GitHub Actions**로 되어 있어야 합니다.
