# Runtime review — 2026-12-03

사용자가 제공한 FINDING/CODE/CONTRACT/EVIDENCE는 자리표시자이며 특정 외부 지적은 제공되지 않았다. 따라서 저장소의 기준 커밋997b191을 대상으로 다음 후보를 독립적으로 평가했다. 주석이나 과거 완료 보고를 실행 증거로 사용하지 않았다. 검증 대상은 로컬 production build이며 Vercel 런타임은 검증하지 않았다.

## F1 — ABOUT 복귀 시 진행 위치와 답안이 불일치한다
- **정확한 주장:** 진행 중 /test → 공통 ABOUT → 브라우저 뒤로가기를 수행하면 동일 run의 답안은 유지되지만 화면 문항 위치는0으로 초기화된다.
- **전제·호출부:** 두 번째 이후 문항, 동일 SPA 세션, 새로고침/재시작 없음. components/site-header.tsx:10의 /about Link와 app/layout.tsx:15–19의 유지되는 provider가 실제 경로를 제공한다. 기존 level-test.tsx:14는 로컬 useState(0)이고 quiz-session.tsx의 run/answers는 루트에 남는다. 명시적 새로고침·새 시도 초기화와 달리 이 이동은 세션을 clear하지 않는다. 이 조건에서만 진행 상태 일관성 문제로 판정한다.
- **지지 근거:** 수정 전997b191의 production build를 Chromium에서 직접 실행: 두 번째 문항 id almeng-078 → ABOUT/뒤로가기 후 almeng-069, retained:false. 코드의 상태 수명 차이와 일치한다. 랜덤 순서이므로 ID 자체가 고정 fixture는 아니다.
- **반대 근거·한계:** 처음 문항에서는 드러나지 않는다. 새로고침/새 시도에서 초기화는 의도된 계약이며 이 지적에 포함하지 않는다. 미제출 draft나 펼친 해설의 복원까지 기존 계약에 있다고 주장하지 않는다.
- **최소 테스트:** 두 모드에서 한 문항 제출/다음 이동 → 현재 id 저장 → ABOUT/뒤로가기 → id 및 제출 수 유지. 이어서7문항 완료, 재시도0답안, reload시 세션 소멸. tests/browser/quiz-navigation.mjs:6–22로 실행했고 PASS.
- **상태:** confirmed
- **수정:** 문항 위치를 루트 세션에 보관하고 start/clear에서0으로 초기화한다. components/quiz-session.tsx:7–22, components/level-test.tsx:13,42–47. 점수/제출 방식/저장 매체는 변경하지 않았다.

## F2 — 타이머 갱신이 동일 영문 문항을 반복 구성한다
- **정확한 주장:** 수정 전 Time Attack의250ms now 갱신 렌더마다 변경 없는 questionId/language에 대해 questionById를 호출하여 같은 내용의 영문 객체·options 배열을 새로 만든다. '사용자가 느끼는 지연을 일으킨다'는 별도 주장은 포함하지 않는다.
- **전제·호출부:** /test의 활성 timed run, 영어. 수정 전 level-test.tsx:22의 setInterval과:28의 렌더 내 questionById 호출; lib/quiz-bank.ts:40–44의 find/spread/map. 한국어 반환은 원본 객체이므로 새 영문 객체 주장에는 해당하지 않는다.
- **지지 근거:** 순수 함수 실행 결과 sameContent:true, sameQuestionObject:false, sameOptionsArray:false. 같은 입력이 같은 콘텐츠라는 계약은 로드 후 변경되지 않는 정적 문항 DB와 언어 매핑으로 성립한다. 실제 timed flow의 타이머 진행은 browser suite에서 검증했다.
- **반대 근거·한계:** DB70문항과 최대3선지라 비용이 작을 수 있다. CPU/FPS/배터리 병목이나 체감 개선은 측정하지 않았다. 타이머 자체 리렌더를 없애야 한다는 근거도 없다.
- **최소 테스트:** 동일 영어 ID 두 번 조회의 내용 동등성/참조 비동등성 직접 확인. 수정 후 전체6폭 퀴즈 suite로 문항/언어 전환·타이머·채점 검증 PASS.
- **상태:** confirmed (반복 구성 주장만)
- **수정:** level-test.tsx:16–17에서 questionId/language에만 의존하는 useMemo로 lookup/영문 구성 재사용. 객체는 수정하지 않으며 메모는 정확성이나 세션 저장 수단으로 쓰지 않는다. 성능 개선 비율은 보고하지 않는다.

## F3 — Time Attack 최종 답안이 결과에서 빠진다
- **정확한 주장:** 마지막 제출에서 setRun 비동기성 때문에 결과가 갱신 전 run으로 만들어져 최종 답안이 누락된다.
- **전제·호출부:** 정상적인 UI의 submitTimed 호출, deadline 이전 마지막 문항. level-test.tsx:39–43은 반환 결과에 따라 이동한다.
- **지지 근거:** setRun 직후 과거 run을 읽으면 문제가 생길 수 있다는 일반론은 성립한다. 그러나 실제 코드가 그 경로를 사용하는 증거는 아니다.
- **반대 근거:** quiz-session.tsx:15–16은 지역 변수 updated를 makeReport에 직접 전달한다. tests/quiz-session.test.tsx:16–25에서7개 정답 모두 제출하여7점/미응답0을 검증한다. 이번 npm test와 browser level-test 전체 suite 모두 PASS.
- **최소 테스트:** 위7/7 테스트와 마지막 제출의 report.correct/unanswered 확인. 이미 실행했다.
- **상태:** rejected
- **수정 제안:** 없음.

## F4 — 네 객체의 CSS 눈 모션이 모바일에서 성능 병목이다
- **정확한 주장:** 현재 눈 모션이 실제 모바일의 프레임 저하/배터리 문제를 유발한다.
- **전제·호출부:** 실제 대상 기기에서 객체가 렌더되고 움직여야 한다. 모바일767px 이하 세 객체는 숨겨지고 메인 알맹이만 남는다.
- **지지 근거:** 애니메이션과 observer/visibility listener가 존재하므로 비용0이라고 단정할 수 없다.
- **반대 근거:** CSS transform이고 offscreen/reduced-motion 중지 경로가 있으며 모바일 보조 객체는 display:none이다. 이는 병목이 없다는 측정 증거도 아니다.
- **최소 테스트·누락 문맥:** 실제 저사양 기기/브라우저, 프레임 trace, animation-on/off 대조, JS/paint/composite 비용과 측정 시나리오가 필요하다. 해당 데이터나 이번 모바일 CPU/배터리 측정은 없다.
- **상태:** unresolved
- **수정 제안:** 없음. observer 통합/전역 상태 재설계/라이브러리 교체를 추측으로 추가하지 않았다.

## 실행 기록
- 수정 전 npm run build: PASS. 로컬 production Chromium 재현: F1 retained:false.
- 수정 후 npm run build: PASS.
- npm test:8 test files PASS (Node runner 집계 기준; 내부 assertion 수를 테스트 개수로 부풀리지 않음).
- tests/browser/quiz-navigation.mjs: Standard/Time Attack ABOUT 복귀·완료·재시작·reload PASS.
- tests/browser/level-test.mjs:6폭,15/15/7문항, bilingual, 즉시 채점/인라인 해설, timed 제출/최종답/timeout, retry/reload/404/redirect/200%/reduced motion PASS.
- 새 회귀 테스트 첫 실행은 URL 변경 직후 리포트 DOM을 기다리지 않아 count0으로 실패했다. 렌더 완료를 기다린 뒤 재실행하여 PASS. 이것을 제품의 리포트 누락 결함으로 분류하지 않았다.
