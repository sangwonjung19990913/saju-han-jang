# 사주 한 장

달 아래, 당신의 여덟 글자를 펼칩니다 — **무료 테마 사주 모음 사이트** (조선풍 3D 히어로 + 두루마리 결과 카드).

- 라이브: https://sangwonjung19990913.github.io/saju-han-jang/
- 홈: `index.html` — 3D 히어로 + 무료 테마 카드 6개 (건물주 · 코인 · 인연 · 퇴사 · 건강 · 파이어족)
- 테마/결과: `saju.html?t=<테마id>` — 생년월일시 입력 → 네 기둥 · 오행 · 테마 전용 풀이 · 카드 이미지 저장
- 정책: `terms.html` (이용약관) · `privacy.html` (개인정보처리방침) · `feedback.html` (의견 보내기 — Google Forms)

## 특징

- **무료 · 로그인 없음 · 광고 없음 · 추적 없음.** 서버·데이터베이스·분석 도구가 없어요.
- 모든 계산은 브라우저 안에서만 실행돼요. 입력값은 서버로 전송·저장되지 않고, 공유·새로고침을 위해 URL 물음표 뒤에만 붙어요.
- 빌드 도구 없이 정적 HTML + CSS + vanilla JS.
- 조선풍 3D 히어로: Three.js r160을 `vendor/three.min.js`로 로컬 번들(보름달 · 겹겹이 산 · 한옥 기와 처마 · 팔괘·오행 원반 · 꽃잎). WebGL을 못 쓰거나 `prefers-reduced-motion`이면 CSS/SVG 폴백·정지 화면.
- **조선 아가씨 마스코트**: 일러스트 3프레임(`img/mascot/base|closed|blink.webp`, PNG 폴백)을 겹쳐 두고 `mascot.js`가 말하는 동안 입을 여닫고(립싱크) 가끔 눈을 깜빡여요. 홈 히어로 오른쪽 아래에 서서 말풍선으로 말을 걸고, 테마 페이지에서는 채팅의 매 단계 말풍선 옆에 크게 서서 그 말을 하고(첫 인사는 주인공처럼 크게 등장), 결과 두루마리에도 작게 남아 한마디를 해요. `prefers-reduced-motion`이면 정지 프레임.
- **테마 페이지 대화형 입력**: 말풍선이 “오늘의 운세를 한번 보시겠소?” → 성함·성별 → 태어난 날 → 시각 순으로 한 단계씩 묻고, 답한 내용이 채팅처럼 쌓여요. 이전/건너뛰기 가능, 자바스크립트가 없으면 일반 폼 그대로 동작해요.
- 결과는 한지 두루마리가 펼쳐지는 전환으로 보여주고, 1080×1350 카드 이미지를 순수 canvas로 그려 저장/공유(Web Share API 지원 터치 기기, 그 외에는 다운로드)해요.
- **테마 카드**: 테마별 조선풍 일러스트(`img/theme-*.jpg`, 720×960)를 풀블리드로 깔고, 아래쪽 그라데이션 위에 주홍 강조 제목·한 줄 훅·“무료” 배지를 올렸어요. 모바일 2열 · 데스크톱 3열.
- **풍악 BGM**: `audio/pungnyu.mp3`(느리고 긴장감 도는 조선 풍악 78초 — 드문 장구·북, 낮은 거문고 드론, 느린 가야금 트레몰로, 대금, 먼 징; 모노 96kbps). 기본 켜짐이고, iOS Safari 자동재생 제한 때문에 첫 탭·터치·키 입력 안에서 곧바로 `HTMLAudioElement.play()`로 시작해요(페이드·음량은 `audio.volume`, 연출음만 WebAudio). 우하단 “풍악 끄기/켜기” 버튼(상태 localStorage 저장), 말풍선 등장·두루마리 펼침 때 가야금 느낌의 짧은 연출음.
- 정책 페이지: `terms.html`(이용약관) · `privacy.html`(개인정보처리방침) · `feedback.html`(의견 보내기 — Google Forms로 익명 응답), 모든 페이지 푸터에 링크.

## 로컬에서 실행

```bash
# 저장소 루트에서
python3 -m http.server 8000
# 브라우저에서 http://localhost:8000/ 열기
```

## 파일 구성

| 파일 | 설명 |
| --- | --- |
| `index.html` | 홈 (3D 히어로, 테마 카드 6개, 이용 방법) |
| `saju.html` | 테마 페이지 + 입력 폼 + 두루마리 결과 |
| `terms.html` / `privacy.html` | 이용약관 / 개인정보처리방침 |
| `feedback.html` / `feedback.css` / `feedback.js` | 의견 보내기 (Google Forms 링크·주소 복사) |
| `styles.css` | 전체 스타일 (쪽빛·한지·단청 팔레트, 반응형, 모션 최소화 대응) |
| `themes.js` | 테마 6종 정의 + 일간(10종)×테마별 풀이 문장 + 테마별 '열쇠' 문장 규칙 |
| `app.js` | 사주 계산(lunar-javascript) · 결과 렌더 · 대화형 입력 · 말풍선 타이핑 · URL 공유 · 카드 이미지 canvas 렌더 |
| `scene.js` | Three.js 조선풍 3D 씬 (달·산·한옥·팔괘 원반·꽃잎, WebGL 폴백) |
| `mascot.js` | 조선 아가씨 마스코트(그림 3프레임 립싱크·눈 깜빡임·인사 모션) |
| `img/theme-*.jpg` | 테마 카드·테마 헤더 배경 일러스트 6장 (720×960 JPEG) |
| `img/mascot/*.webp\|png` | 아가씨 3프레임 (520×805, 투명 배경, WebP + PNG 폴백) |
| `audio/pungnyu.mp3` | 풍악 BGM (78초 루프, 모노 96kbps) |
| `vendor/lunar.js` | [lunar-javascript](https://github.com/6tail/lunar-javascript) v1.7.9 (MIT) |
| `vendor/three.min.js` | [three.js](https://threejs.org/) r160 (MIT, classic build) |

## URL 쿼리

`saju.html?t=<테마id>&b=YYYY-MM-DD&h=0..23&g=m|f&c=lunar&l=1&n=이름`

| 키 | 뜻 |
| --- | --- |
| `t` | 테마 id: `building` · `coin` · `inyeon` · `quit` · `health` · `fire` |
| `b` | 생년월일 (`c=lunar`면 음력 날짜) |
| `h` | 태어난 시(0~23). 없으면 '시간 모름' → 시주 제외(6글자) |
| `g` | 성별 `m`(남) / `f`(여). 없으면 선택 안 함 |
| `c` | `lunar`면 음력, 아니면 양력 |
| `l` | `1`이면 윤달 |
| `n` | 이름(선택, 화면 표시용) |

## 정확성 메모

- 양력: `Solar.fromYmdHms(y, m, d, h, 0, 0).getLunar().getEightChar()`
- 음력: `Lunar.fromYmdHms(y, leap ? -m : m, d, h, 0, 0).getEightChar()`
- 시간을 모르면 정오(12:00) 기준으로 연·월·일주를 계산하고 시주를 비워요. 23시 이후(자시)나 절입 경계에서는 실제 시각에 따라 일주·월주가 달라질 수 있어요.
- 띠는 연주의 지지(입춘 기준)를 따라요.

## 크레딧 · 라이선스

- 사주/음양력 계산: **lunar-javascript** v1.7.9 © 6tail, MIT — `vendor/lunar-LICENSE.txt`
- 3D: **three.js** r160 © three.js authors, MIT — `vendor/three-LICENSE.txt`
- 그 밖의 문구·디자인·코드: 「사주 한 장」

이 사이트의 모든 풀이는 **오락·참고용**이며 의료·법률·투자 같은 중요한 결정의 근거가 아니에요.
