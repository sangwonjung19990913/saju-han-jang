/* 사주 한 장 — 조선 타로 한 장 (tarot.html)
   * 메이저 아르카나 22장을 조선풍 이름·문양(인라인 SVG)·풀이로 재창작했다.
   * 질문 갈래(오늘 전체 · 연애/인연 · 일/공부 · 재물)를 고르고,
   * 뒤집힌 세 장 중 한 장을 눌러 CSS 3D 뒤집기(rotateY)로 정/역방향 카드를 본다.
   * 세 장은 '오늘 날짜(서울) + 갈래 + 다시 뽑기 횟수'의 결정론적 씨앗으로 섞인다.
   * 서버 전송·쿠키·추적 없음. 주소 쿼리에는 갈래(q)·카드 번호(c)·역방향(r)만 담긴다.
   * 풀이 문장은 모두 창작한 오락·참고용이며 미래를 단정하지 않는다. */
(function () {
  'use strict';

  var F = window.Fortune;
  var esc = F.esc, pick = F.pick;

  /* ============================================================
     질문 갈래 · 한자 숫자
     ============================================================ */
  var CATS = [
    { id: 'today', label: '오늘 전체', hanja: '今' },
    { id: 'love', label: '연애·인연', hanja: '緣' },
    { id: 'work', label: '일·공부', hanja: '業' },
    { id: 'money', label: '재물', hanja: '財' }
  ];
  var CAT_BY_ID = {};
  for (var ci = 0; ci < CATS.length; ci++) CAT_BY_ID[CATS[ci].id] = CATS[ci];
  var NUM_HANJA = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十', '二十一'];

  /* ============================================================
     조선 타로 스물두 장 — 메이저 아르카나
     0 나그네 · 1 도사 · 2 달의 무녀 · 3 왕비 · 4 임금 · 5 스승 · 6 연인 · 7 가마
     8 호랑이 · 9 은둔 선비 · 10 물레 · 11 저울 · 12 매달린 등 · 13 탈바꿈 · 14 조화
     15 족쇄 · 16 벼락 · 17 별 · 18 보름달 · 19 해 · 20 나팔 · 21 태극
     ============================================================ */
  var CARDS = [
    {
      no: 0, name: '나그네', hanja: '旅人',
      art: '<path d="M24 52 Q60 22 96 52 Q60 60 24 52 Z" fill="#d8b15f" stroke="none"/><circle cx="60" cy="60" r="8" fill="#f5eedc" stroke="none"/><path d="M60 68 V92 M60 76 L80 64 M46 92 H74"/>',
      keyUp: ['새 출발', '가벼운 짐', '첫걸음'], keyRev: ['망설임', '발이 묶임', '미룸'],
      up: {
        today: '새 길 앞에 선 나그네요. 작은 짐만 챙겨 첫발을 떼면 길이 열리오.',
        love: '낯선 설렘이 시작되는 기운이오. 먼저 가볍게 인사 한 번 건네 보시오.',
        work: '새 일거리와 새 시도에 문이 열리오. 완벽을 기다리지 말고 첫걸음을 떼시오.',
        money: '작은 씨앗 돈이 새 길을 만드오. 큰 욕심 없이 가볍게 시작하시오.'
      },
      rev: {
        today: '발이 묶여 망설이는 나그네요. 미룬 일 하나만 정해 오늘 안에 시작하시오.',
        love: '다가갈까 말까 망설이는 중이오. 상대의 속을 너무 재지 말고 한 마디 건네시오.',
        work: '길을 잃어 우물쭈물하기 쉬우니, 할 일을 셋으로 줄여 순서부터 정하시오.',
        money: '준비 없는 지출과 투자에 발이 묶이오. 지갑을 닫고 내일 다시 보시오.'
      },
      sayUp: '새 길은 짐이 가벼워야 잘 열리오. 오늘 첫발 한 걸음이면 족하오.',
      sayRev: '서두르지도, 그렇다고 멈춰 있지도 마시오. 한 가지 일만 골라 발을 떼시오.'
    },
    {
      no: 1, name: '도사', hanja: '道師',
      art: '<rect x="53" y="26" width="14" height="11" rx="3" fill="#f5eedc" stroke="none"/><circle cx="60" cy="50" r="12" fill="#b93a2b" stroke="none"/><circle cx="60" cy="78" r="19" fill="#d8b15f" stroke="none"/><path d="M88 22 q8 -8 15 0 q8 8 0 16" stroke="#f5eedc"/>',
      keyUp: ['지혜', '안내', '한 수'], keyRev: ['현혹', '빈말', '흩어짐'],
      up: {
        today: '길을 아는 도사가 곁에 있어요. 한 수 물어보면 막힌 곳이 풀리오.',
        love: '말로 마음을 두드리기보다 진심을 보이시오. 지혜로운 한 마디가 통하오.',
        work: '경험 많은 사람의 조언이 귀한 날이오. 혼자 풀지 말고 물어보시오.',
        money: '큰 요행보다 아는 만큼 버는 날이오. 현혹하는 말은 걸러 들으시오.'
      },
      rev: {
        today: '그럴듯한 말에 현혹되기 쉬운 날이오. 중요한 결정은 하룻밤 묵혀 두시오.',
        love: '말만 번지르르한 사람을 조심하시오. 행동을 한 번 더 살펴보시오.',
        work: '빈말이나 과장된 제안에 속지 마시오. 숫자와 증거를 확인하시오.',
        money: '제법 그럴듯한 유혹이 따르오. 원금부터 잃지 않는 것이 먼저요.'
      },
      sayUp: '물어볼 줄 아는 사람이 결국 빨리 풀리오. 오늘은 한 수 배워 가시오.',
      sayRev: '그럴듯한 말일수록 종이에 적어 식혀 보시오. 빈말은 식으면 사라지오.'
    },
    {
      no: 2, name: '달의 무녀', hanja: '月巫',
      art: '<path d="M76 22 A36 36 0 1 0 76 98 A28 28 0 1 1 76 22 Z" fill="#f5eedc" stroke="none"/><path d="M86 36 l4 10 11 4 -11 4 -4 10 -4 -10 -11 -4 11 -4 z" fill="#d8b15f" stroke="none"/>',
      keyUp: ['직관', '달빛', '비밀'], keyRev: ['불안', '오해', '가려짐'],
      up: {
        today: '달빛 아래 직관이 밝아지는 날이오. 마음이 끌리는 쪽을 믿어 보시오.',
        love: '말로 다 하지 못한 마음을 눈치로 읽는 날이오. 조용히 곁을 지켜 주시오.',
        work: '남들이 못 보는 결을 눈치채오. 그 직관을 초안에 적어 두시오.',
        money: '보이지 않는 지출을 살펴보기 좋은 날이오. 영수증을 한 번 소리 내어 읽어 보시오.'
      },
      rev: {
        today: '달이 구름에 가려 마음이 어두우니, 큰 결정은 미루고 일찍 쉬시오.',
        love: '혼자 지어낸 오해가 마음을 갉아 먹기 쉬우오. 직접 물어보시오.',
        work: '느낌만 믿고 서두르면 길을 잃기 쉬우니, 사실을 한 번 확인하시오.',
        money: '보이지 않는 새는 돈이 있소. 작은 구독과 결제부터 점검하시오.'
      },
      sayUp: '달빛이 밝은 밤엔 마음의 소리가 잘 들리오. 그 소리를 한 번 믿어 보시오.',
      sayRev: '어둠 속에선 혼자 재지 말고 등불을 하나 켜시오. 물어보면 달이 다시 보오.'
    },
    {
      no: 3, name: '왕비', hanja: '王妃',
      art: '<circle cx="60" cy="46" r="17"/><path d="M22 40 H98" stroke="#d8b15f" stroke-width="4"/><circle cx="98" cy="40" r="5" fill="#b93a2b" stroke="none"/><path d="M60 64 C42 78 44 96 60 100 C76 96 78 78 60 64 Z" fill="#b93a2b" stroke="none"/><circle cx="60" cy="88" r="5" fill="#d8b15f" stroke="none"/>',
      keyUp: ['품격', '너그러움', '결실'], keyRev: ['자존심', '질투', '이기심'],
      up: {
        today: '품격과 여유가 빛나는 날이오. 서두르지 않아도 사람들이 먼저 따르오.',
        love: '너그러운 마음이 관계를 부드럽게 감싸오. 먼저 안아 주는 쪽이 이기오.',
        work: '앞에서 이끌기보다 곁에서 챙길 때 빛이 나오. 후배의 말을 들어 보시오.',
        money: '널찍한 씀씀이가 복을 부르되, 과한 자랑은 덜어 내시오.'
      },
      rev: {
        today: '자존심이 앞서 말이 날카로워지기 쉬우니, 한 발 물러서시오.',
        love: '질투와 서운함이 마음을 갉기 쉬우니, 먼저 솔직하게 털어놓으시오.',
        work: '내 몫만 챙기려다 동료와 틀어지기 쉬우니, 공을 나누어 주시오.',
        money: '체면을 위한 지출이 새기 쉬운 날이오. 남의 눈을 의식한 씀씀이를 멈추시오.'
      },
      sayUp: '품격은 소리 내지 않아도 사람이 먼저 알아보오. 오늘은 여유를 한 스푼 더 두시오.',
      sayRev: '자존심과 질투는 내 마음을 먼저 갉아 먹소. 한 발 물러서면 금세 넓어지오.'
    },
    {
      no: 4, name: '임금', hanja: '國王',
      art: '<path d="M32 74 Q60 36 88 74 Z" fill="#d8b15f" stroke="none"/><rect x="26" y="72" width="68" height="12" rx="5" fill="#b93a2b" stroke="none"/><path d="M14 60 Q28 46 42 58 M106 60 Q92 46 78 58"/><circle cx="60" cy="52" r="5" fill="#f5eedc" stroke="none"/>',
      keyUp: ['주도권', '안정', '책임'], keyRev: ['고집', '독선', '부담'],
      up: {
        today: '주도권을 쥐고 판을 짜기 좋은 날이오. 결정은 미루지 말고 명확하게 하시오.',
        love: '책임감 있는 태도가 든든함으로 보이는 날이오. 약속은 꼭 지키시오.',
        work: '앞장서서 방향을 정해 주면 사람들이 따르오. 다만 남의 말도 들으시오.',
        money: '큰돈을 움직이기보다 씀씀이의 기준을 세우기 좋은 날이오.'
      },
      rev: {
        today: '고집이 세져 남의 말이 들리지 않기 쉬우니, 결정을 잠시 멈추시오.',
        love: '독선적으로 굴면 곁의 사람이 지치오. 상대의 조건도 들어 보시오.',
        work: '윗사람과 부딪히기 쉬우니, 내 주장보다 근거를 앞세우시오.',
        money: '자존심을 건 큰 지출을 조심하시오. 남에게 보여 주려는 돈은 내일 다시 보시오.'
      },
      sayUp: '판을 이끄는 건 목소리가 아니라 결정이오. 오늘 한 가지 일만 확실히 정하시오.',
      sayRev: '고집은 내 편을 지켜 주는 듯하다가 오히려 등을 돌리오. 한 번은 남의 말을 들어 보시오.'
    },
    {
      no: 5, name: '스승', hanja: '師',
      art: '<rect x="22" y="44" width="56" height="42" rx="6"/><path d="M38 44 V86 M22 62 H78" stroke="#d8b15f"/><path d="M86 26 L104 74" stroke="#d8b15f" stroke-width="5"/><path d="M82 22 L92 18 L110 72 L100 76 Z" fill="#f5eedc" stroke="none"/>',
      keyUp: ['배움', '가르침', '기준'], keyRev: ['설교', '잔소리', '신뢰 상실'],
      up: {
        today: '배움이 새로워지는 날이오. 한 가지라도 배워 두면 오래 남으오.',
        love: '서로를 가르치는 사이요. 다만 시험하듯 견주지는 마시오.',
        work: '기준을 세우고 가르치기 좋은 날이오. 아는 것을 아낌없이 나누시오.',
        money: '돈에 대한 공부가 결실을 맺는 날이오. 가계부 한 줄부터 시작하시오.'
      },
      rev: {
        today: '잔소리가 늘어나면 듣는 사람이 지치오. 말을 줄이고 보여 주시오.',
        love: '가르치려 들면 사랑이 식으니, 오늘은 한 번만 더 들어 주시오.',
        work: '내 방식만 옳다고 밀면 동료가 등을 돌리오. 설명을 줄이고 질문을 늘리시오.',
        money: '남의 요행을 가르치려 하지 마시오. 내 살림부터 차분히 살피시오.'
      },
      sayUp: '가르칠수록 오히려 내가 더 배우게 되오. 오늘은 한 가지를 나누어 보시오.',
      sayRev: '잔소리는 배움의 거름이 아니라 잡초이오. 오늘은 입을 한 번 닫고 지켜보시오.'
    },
    {
      no: 6, name: '연인', hanja: '戀人',
      art: '<circle cx="44" cy="66" r="20" stroke="#d8b15f" stroke-width="4"/><circle cx="76" cy="66" r="20" stroke="#f5eedc" stroke-width="4"/><path d="M60 30 l5 11 12 1 -9 8 3 12 -11 -6 -11 6 3 -12 -9 -8 12 -1 z" fill="#b93a2b" stroke="none"/>',
      keyUp: ['인연', '선택', '설렘'], keyRev: ['갈림길', '흔들림', '우유부단'],
      up: {
        today: '마음이 향하는 쪽이 분명해지는 날이오. 솔직하게 마음을 보이시오.',
        love: '두 가슴이 같은 쪽을 보는 날이오. 마음에 든다면 한 마디 전하시오.',
        work: '함께할 동료를 고르기 좋은 날이오. 한 번 더 믿고 맡겨 보시오.',
        money: '함께 쓰는 돈에 대해 미리 말해 두면 탈이 없소.'
      },
      rev: {
        today: '갈림길 앞에서 마음이 흔들리오. 큰 선택은 시간을 두고 정하시오.',
        love: '마음이 두 갈래로 갈리기 쉬우니, 한쪽을 정하고 흔들리지 마시오.',
        work: '동료와 사이가 어긋나기 쉬우니, 일과 감정을 나누어 말하시오.',
        money: '남과 함께 쓴 돈에서 오해가 생기기 쉬우니, 장부를 나누어 적으시오.'
      },
      sayUp: '마음이 가는 쪽이 있거든 오늘 한 마디라도 전하시오. 인연은 말에서 피어나오.',
      sayRev: '양쪽 다 쥐려다 둘 다 놓치기 쉬우오. 오늘은 한쪽만 바라보시오.'
    },
    {
      no: 7, name: '가마', hanja: '駕轎',
      art: '<rect x="34" y="48" width="52" height="40" rx="6" fill="#b93a2b" stroke="none"/><path d="M60 24 V48 M30 48 H90" stroke="#d8b15f" stroke-width="4"/><path d="M12 68 H34 M86 68 H108" stroke="#d8b15f" stroke-width="4"/><rect x="46" y="58" width="28" height="20" rx="3"/><circle cx="60" cy="30" r="4" fill="#d8b15f" stroke="none"/>',
      keyUp: ['이동', '여정', '새 자리'], keyRev: ['정체', '목적 상실', '흔들림'],
      up: {
        today: '가마에 올라 새 자리로 옮기기 좋은 날이오. 자리를 바꾸면 기운도 바뀌오.',
        love: '두 사람이 함께 먼 곳을 다녀오기 좋은 날이오. 짧은 여행이 마음을 여시오.',
        work: '새 프로젝트와 새 자리가 열리오. 바뀐 환경을 두려워하지 마시오.',
        money: '발품을 팔수록 돈이 따라오는 날이오. 움직이는 쪽이 이기오.'
      },
      rev: {
        today: '가마는 갔는데 갈 곳을 잃었소. 오늘은 멈춰서 목적지를 다시 적어 보시오.',
        love: '서로 다른 곳을 보느라 마음이 엇갈리오. 바라는 바를 말로 맞춰 보시오.',
        work: '일이 정체되어 답답하오. 한 가지 일만 골라 작게 끝내시오.',
        money: '먹구름이 끼면 먼 길을 나서지 마시오. 오늘은 지출을 멈추고 수습하시오.'
      },
      sayUp: '새 자리는 두려워도 문을 열어 보면 길이 보이오. 오늘 가볍게 나서 보시오.',
      sayRev: '멈춰 있는 것이 아니라 잠시 숨을 고르는 중이오. 갈 곳을 적고 나서 움직이시오.'
    },
    {
      no: 8, name: '호랑이', hanja: '虎',
      art: '<circle cx="60" cy="64" r="30" fill="#d8b15f" stroke="none"/><path d="M36 40 L46 54 M84 40 L74 54" stroke="#b93a2b" stroke-width="6"/><path d="M48 60 h8 M64 60 h8" stroke="#1b1608" stroke-width="5"/><path d="M54 76 Q60 82 66 76" stroke="#1b1608" fill="none"/><path d="M60 68 v6" stroke="#1b1608" stroke-width="4"/>',
      keyUp: ['용기', '기세', '돌파'], keyRev: ['조급함', '위협', '지침'],
      up: {
        today: '호랑이 기세가 오르는 날이오. 망설였던 일을 밀고 나가면 길이 열리오.',
        love: '솔직한 고백과 밀어붙임이 통하는 날이오. 다만 상대의 속도도 살피시오.',
        work: '어려운 일을 앞장서서 해치우기 좋은 날이오. 두려워 말고 손을 대시오.',
        money: '겨루기보다 과감하게 결정을 내리기 좋은 날이오. 다만 만용은 금하시오.'
      },
      rev: {
        today: '성급함이 앞서 일을 그르치기 쉬우니, 한 박자 쉬어 가시오.',
        love: '강하게 밀면 상대가 겁을 먹으니, 부드럽게 한 걸음 물러서시오.',
        work: '위협적으로 보이면 동료가 숨을 죽이오. 한 번 더 설명하고 다그치지 마시오.',
        money: '큰 승부를 걸기 전에 지갑의 한도를 정해 두시오. 지친 것 같으면 오늘은 쉬시오.'
      },
      sayUp: '호랑이는 함부로 소리 내지 않아도 기세가 있소. 오늘은 우직하게 한 걸음만 나아가시오.',
      sayRev: '날카로움만 앞세우면 곁이 적막해지오. 오늘은 발톱을 한 번 접어 두시오.'
    },
    {
      no: 9, name: '은둔 선비', hanja: '隱士',
      art: '<path d="M14 96 L40 60 L54 78 L68 50 L106 96 Z"/><path d="M56 96 V80 L68 70 L80 80 V96" stroke="#d8b15f"/><circle cx="88" cy="36" r="10" fill="#f5eedc" stroke="none"/>',
      keyUp: ['고요', '성찰', '거리두기'], keyRev: ['고립', '외로움', '회피'],
      up: {
        today: '틀어 앉아 마음을 가다듬기 좋은 날이오. 혼자만의 시간이 복이 되오.',
        love: '서두르지 말고 조용히 상대를 살피는 날이오. 말수를 줄이면 마음이 보이오.',
        work: '깊이 파고들어 공부하기 좋은 날이오. 방해를 멀리하고 한 가지에 집중하시오.',
        money: '큰돈보다 모아 둔 것을 잘 지키는 날이오. 지출을 줄이면 그대로 남소.'
      },
      rev: {
        today: '혼자만의 시간이 지나쳐 외로우니, 곁의 사람에게 안부 한 줄 건네시오.',
        love: '마음을 닫고 피하기만 하면 상대가 지치오. 작은 말이라도 건네 보시오.',
        work: '방에 틀어박혀 우물쭈물하지 마시오. 동료 한 명에게 도움을 청하시오.',
        money: '외로움에 지갑이 열리기 쉬우니, 쓸데없는 지출을 한 번 참으시오.'
      },
      sayUp: '고요함 속에서 답을 찾는 날이오. 다만 등불은 꼭 켜 두시오.',
      sayRev: '문을 꼭 닫아 두면 마음도 골방이 되오. 오늘은 누군가에게 문을 한 옆 열어 보시오.'
    },
    {
      no: 10, name: '물레', hanja: '物輪',
      art: '<circle cx="60" cy="60" r="28" stroke="#d8b15f" stroke-width="4"/><path d="M60 32 V88 M32 60 H88 M40 40 L80 80 M80 40 L40 80" stroke="#f5eedc" stroke-width="2.4"/><path d="M36 94 H84" stroke="#b93a2b" stroke-width="6"/>',
      keyUp: ['순환', '반복', '제자리 성실'], keyRev: ['한숨', '매듭', '끝없는 반복'],
      up: {
        today: '돌고 도는 물레처럼, 꾸준한 반복이 결실을 만들어 내는 날이오.',
        love: '마음이 오가도 같은 자리로 돌아오면 그게 정이오. 한 번 더 안아 주시오.',
        work: '지루한 반복이 곧 실력이 되오. 오늘 할 일을 손에서 놓지 마시오.',
        money: '작게 자주 모이는 것이 크게 한 번 버는 것보다 든든하오.'
      },
      rev: {
        today: '같은 자리를 맴돌며 지치기 쉬우니, 순서를 하나만 바꿔 보시오.',
        love: '같은 이유로 또 싸우고 있지 않소? 한 번은 다르게 말해 보시오.',
        work: '질리는 마음이 들면 잠시 멈추고 다른 일을 섞으시오.',
        money: '끝없이 새는 지출을 끊어 보시오. 오늘 한 가지만 구독을 해지하시오.'
      },
      sayUp: '물레는 한 번에 크게 돌지 않아도 끝내 다 돌아오. 오늘 한 바퀴만 더 돌면 족하오.',
      sayRev: '같은 자리를 맴돌아도 멈추지만 않으면 결국 다르게 돌아오. 한 가지만 바꾸어 보시오.'
    },
    {
      no: 11, name: '저울', hanja: '秤',
      art: '<path d="M60 24 V90 M40 36 H80" stroke="#d8b15f" stroke-width="4"/><path d="M30 36 L20 62 H40 Z M90 36 L80 62 H100 Z"/><path d="M48 90 H72" stroke="#b93a2b" stroke-width="6"/><circle cx="60" cy="28" r="4" fill="#d8b15f" stroke="none"/>',
      keyUp: ['균형', '정의', '공정'], keyRev: ['기울어짐', '시비', '불공평'],
      up: {
        today: '저울의 바늘이 반듯한 날이오. 감정과 이성을 반반씩 저울에 올려 보시오.',
        love: '주고받음이 균형을 이룰 때 마음이 놓이오. 한쪽만 참지 않게 말하시오.',
        work: '공정하게 일을 나누면 신뢰가 쌓이오. 역할을 분명히 적어 두시오.',
        money: '수입과 지출을 맞춰 보기 좋은 날이오. 한쪽으로 기울었는지 살피시오.'
      },
      rev: {
        today: '저울이 한쪽으로 기울었소. 편견이 없는지 내 마음을 먼저 살피시오.',
        love: '한쪽만 양보하다 서운함이 쌓이오. 오늘은 진심으로 말해 보시오.',
        work: '일의 배분이 불공평하다 느껴지면, 감정보다 숫자로 말하시오.',
        money: '손익의 균형이 깨지기 쉬우니, 오늘은 큰 계약을 미루시오.'
      },
      sayUp: '저울은 감정이 아니라 무게로 재야 하오. 양쪽을 한 번씩 들여다보시오.',
      sayRev: '기울어진 저울은 마음이 먼저 알아보오. 오늘은 양보의 양을 다시 재어 보시오.'
    },
    {
      no: 12, name: '매달린 등', hanja: '懸燈',
      art: '<path d="M60 14 V30" stroke="#d8b15f" stroke-width="4"/><rect x="42" y="30" width="36" height="8" rx="3" fill="#b93a2b" stroke="none"/><ellipse cx="60" cy="62" rx="24" ry="24" fill="#d8b15f" stroke="none"/><path d="M60 38 V86 M44 62 H76" stroke="#b93a2b" stroke-width="2" opacity=".55"/><rect x="46" y="86" width="28" height="7" rx="3" fill="#b93a2b" stroke="none"/><path d="M60 93 V106" stroke="#b93a2b" stroke-width="4"/>',
      keyUp: ['멈춤', '기다림', '다른 시선'], keyRev: ['지체', '불안', '헛수고'],
      up: {
        today: '매달린 등이 아래를 비추듯, 잠시 멈춰 다른 각도로 보면 답이 보이오.',
        love: '서두르지 않고 기다려 주는 것이 오늘의 사랑이오. 상대의 속도를 믿으시오.',
        work: '일을 멈추고 거꾸로 살펴보면 해법이 보이오. 하나를 내려놓으시오.',
        money: '돈을 쓰기 전에 한 번 매달아 보는 습관이 오늘의 복이오.'
      },
      rev: {
        today: '기다리기만 하다 지치기 쉬우니, 오늘은 한 가지 작은 결정이라도 하시오.',
        love: '헛기다림에 마음이 상하오. 상대의 의사를 직접 물어보시오.',
        work: '지체되어 답답하오. 막힌 곳을 동료와 함께 열어 보시오.',
        money: '미뤄 둔 결제와 납부가 있지 않소? 오늘 하나만 정리하시오.'
      },
      sayUp: '거꾸로 매달려도 세상은 다르게 보이오. 오늘은 한 번 뒤집어 보시오.',
      sayRev: '기다림이 길어지면 마음이 시드오. 작은 결정 하나로 등불을 흔들어 보시오.'
    },
    {
      no: 13, name: '탈바꿈', hanja: '變化',
      art: '<path d="M60 60 C38 30 14 38 26 62 C32 78 50 74 60 62 Z" fill="#d8b15f" stroke="none"/><path d="M60 60 C82 30 106 38 94 62 C88 78 70 74 60 62 Z" fill="#d8b15f" stroke="none"/><path d="M60 50 V94" stroke="#f5eedc" stroke-width="4"/><path d="M56 44 Q52 32 46 30 M64 44 Q68 32 74 30"/><circle cx="36" cy="76" r="6" fill="#b93a2b" stroke="none"/><circle cx="84" cy="76" r="6" fill="#b93a2b" stroke="none"/>',
      keyUp: ['변화', '새 모습', '고치다'], keyRev: ['거부', '붙잡음', '두려움'],
      up: {
        today: '허물을 벗고 새 모습이 되는 날이오. 낡은 습관 하나를 바꿔 보시오.',
        love: '오래된 관계가 새로워지는 날이오. 그동안 못 했던 말을 건네 보시오.',
        work: '방식과 일의 결을 바꾸면 성과가 트이오. 낡은 틀을 버리시오.',
        money: '지출 습관을 하나 바꾸면 모이는 돈이 달라지오.'
      },
      rev: {
        today: '변화가 두려워 낡은 것에 매달리기 쉬우니, 작은 변화부터 시작하시오.',
        love: '상대가 달라진 모습에 놀라지 마시오. 변함도 정이오.',
        work: '바꾸지 않으려는 고집이 성장을 막소. 한 가지 절차만 바꿔 보시오.',
        money: '예전 방식 그대로 굴리다 손해를 보기 쉬우니, 한 번 다시 계산하시오.'
      },
      sayUp: '나비가 되려면 먼저 번데기의 어둠을 견뎌야 하오. 오늘 그 어둠을 견뎌 보시오.',
      sayRev: '달라지는 것이 다 손해는 아니오. 낡은 껍질 하나만 벗어 보시오.'
    },
    {
      no: 14, name: '조화', hanja: '調和',
      art: '<path d="M60 92 C34 84 22 64 28 44 C44 52 54 68 60 92 Z" fill="#d8b15f" stroke="none"/><path d="M60 92 C86 84 98 64 92 44 C76 52 66 68 60 92 Z" fill="#d8b15f" stroke="none"/><path d="M60 92 C48 66 48 42 60 24 C72 42 72 66 60 92 Z" fill="#b93a2b" stroke="none"/><path d="M28 98 H92" stroke="#f5eedc" stroke-width="4"/>',
      keyUp: ['조화', '섞임', '절제'], keyRev: ['과함', '불협', '치우침'],
      up: {
        today: '물과 불이 서로를 살리듯 균형이 잘 맞는 날이오. 섞고 섞으면 더 나아지오.',
        love: '서로 다른 점이 오히려 사랑을 채우오. 다름을 탓하지 마시오.',
        work: '여러 사람의 의견을 섞으면 좋은 답이 나오. 중간의 결을 찾으시오.',
        money: '쓸 곳과 모을 곳의 균형을 맞추기 좋은 날이오.'
      },
      rev: {
        today: '한쪽으로 지나치면 넘치오. 오늘은 과함을 한 줌 덜어 내시오.',
        love: '한쪽만 참고 한쪽만 받으면 불협이 나오. 오늘은 서로의 몫을 나누시오.',
        work: '기운만 앞세우면 튀기 쉬우니, 동료의 결도 맞춰 보시오.',
        money: '쓸 곳에 너무 쏟거나, 모으기만 하여 인색해지지 마시오.'
      },
      sayUp: '꽃은 한 색만 피어도 밋밋하오. 서로 다른 빛을 섞어 꽃병을 채우시오.',
      sayRev: '넘치는 것은 넘치게 두지 마시오. 한 숟갈 덜어 내면 조화가 돌아오오.'
    },
    {
      no: 15, name: '족쇄', hanja: '足枷',
      art: '<circle cx="40" cy="54" r="17" stroke="#f5eedc" stroke-width="4"/><circle cx="80" cy="78" r="17" stroke="#f5eedc" stroke-width="4"/><path d="M53 61 L67 71" stroke="#d8b15f" stroke-width="5"/><path d="M24 88 Q60 104 96 42" stroke="#b93a2b" stroke-width="3" stroke-dasharray="5 7"/>',
      keyUp: ['속박', '집착', '묶임'], keyRev: ['풀림', '해방', '자유'],
      up: {
        today: '발목에 채운 족쇄가 무거운 날이오. 무엇이 나를 묶고 있는지 먼저 알아보시오.',
        love: '집착이 사랑을 옥죄오. 상대를 놓아 주어야 오히려 가까워지오.',
        work: '해야 할 일에 묶여 숨이 막히오. 오늘 하나는 내려놓으시오.',
        money: '빚과 할부에 발목이 묶이지 않았소? 한 가지부터 줄여 보시오.'
      },
      rev: {
        today: '족쇄를 풀 때가 되었소. 오래 붙잡았던 것을 내려놓으면 가벼워지오.',
        love: '질투와 미련을 놓으면 마음이 자유로워지오. 놓아 주는 것도 사랑이오.',
        work: '억지로 버티던 일에서 한 걸음 물러나면 새 길이 보이오.',
        money: '묶여 있던 돈이 풀리기 쉬운 날이오. 다만 다시 족쇄를 채우지는 마시오.'
      },
      sayUp: '무거운 족쇄는 남이 채운 줄 알았더니 내 손으로 채운 것이오. 오늘 하나를 풀어 보시오.',
      sayRev: '풀려나는 것이 두려워도 그대로 묶여 있을 수는 없소. 오늘 숨을 한 번 크게 쉬시오.'
    },
    {
      no: 16, name: '벼락', hanja: '雷',
      art: '<path d="M30 46 A15 15 0 0 1 46 26 A19 19 0 0 1 82 34 A13 13 0 0 1 86 56 H34 A10 10 0 0 1 30 46 Z"/><path d="M64 56 L46 80 H60 L52 106 L82 72 H66 L76 56 Z" fill="#d8b15f" stroke="none"/>',
      keyUp: ['급변', '각성', '한 방'], keyRev: ['큰 소동', '깜짝', '수습'],
      up: {
        today: '벼락처럼 갑작스러운 소식이 올 수 있소. 놀라되 흔들리지 말고 받아들이시오.',
        love: '한 마디에 마음이 뒤집힐 수 있으니, 화가 날 때는 하룻밤 식히시오.',
        work: '돌발 상황이 생겨도 당황하지 마시오. 가장 급한 한 가지부터 처리하시오.',
        money: '뜻밖의 지출이 생길 수 있으니, 비상금을 오늘은 손대지 마시오.'
      },
      rev: {
        today: '큰 소동은 지나갔으나 여운이 남았소. 수습하고 다시 일어서면 되오.',
        love: '깜짝 놀란 뒤의 대화는 오히려 관계를 깊게 하오. 피하지 말고 마주하시오.',
        work: '사고를 크게 키우지 마시오. 잘못을 먼저 인정하면 빨리 수습되오.',
        money: '한 번 크게 나간 돈을 아까워 말고 다시 새는 곳을 막으시오.'
      },
      sayUp: '벼락이 친 뒤에는 공기가 오히려 맑아지오. 오늘은 놀라지 말고 정면으로 받아 보시오.',
      sayRev: '소동이 지나간 자리를 잘 살피시오. 다시 세우면 오히려 단단해지오.'
    },
    {
      no: 17, name: '별', hanja: '星',
      art: '<path d="M50 24 l8 21 22 2 -17 14 5 22 -18 -12 -18 12 5 -22 -17 -14 22 -2 z" fill="#d8b15f" stroke="none"/><path d="M90 70 l3 7 8 1 -6 5 2 8 -7 -4 -7 4 2 -8 -6 -5 8 -1 z" fill="#f5eedc" stroke="none"/><circle cx="24" cy="34" r="3" fill="#f5eedc" stroke="none"/>',
      keyUp: ['희망', '빛남', '소원'], keyRev: ['실망', '흐림', '기대 어긋남'],
      up: {
        today: '어두운 밤에도 별은 빛나듯, 희망이 다시 떠오르는 날이오.',
        love: '멀리서도 보이는 별처럼, 상대가 당신을 알아봐 줄 것이오. 조급해하지 마시오.',
        work: '이상과 목표를 다시 세우기 좋은 날이오. 작은 별 하나부터 붙잡으시오.',
        money: '작고 꾸준한 저축이 먼 훗날 큰 빛이 되오. 오늘 한 번 더 넣으시오.'
      },
      rev: {
        today: '구름이 지나가며 별이 흐려 보이오. 기대를 낮추면 오히려 마음이 가볍소.',
        love: '기대가 어긋나 서운할 수 있으니, 상대의 사정을 한 번 더 헤아리시오.',
        work: '의욕이 흐려질 땐 목표를 반으로 줄여 보시오. 아주 작게라도 해내시오.',
        money: '큰 이익을 기대한 곳에서 실망하기 쉬우니, 한 번 더 따져 보시오.'
      },
      sayUp: '별은 어둠이 깊어야 더 밝게 보이오. 오늘은 희망을 한 번 입 밖에 꺼내 보시오.',
      sayRev: '별이 흐려 보여도 하늘에 없는 것은 아니오. 구름이 가시면 다시 보이오.'
    },
    {
      no: 18, name: '보름달', hanja: '滿月',
      art: '<circle cx="60" cy="58" r="26" fill="#f5eedc" stroke="none"/><circle cx="60" cy="58" r="35" stroke="#d8b15f" stroke-width="2.5" stroke-dasharray="3 7"/><path d="M28 90 Q46 80 60 90 T92 90" stroke="#d8b15f" stroke-width="3.4"/>',
      keyUp: ['성취', '충만', '드러남'], keyRev: ['과장', '불안', '헛된 기대'],
      up: {
        today: '보름달이 둥글게 찬 날이오. 그동안 키운 일이 결실을 맺기 좋소.',
        love: '마음이 둥글게 차오르는 날이오. 오늘은 고마운 마음을 말로 전하시오.',
        work: '애쓴 결과가 사람들 앞에 드러나는 날이오. 겸손히 받으시오.',
        money: '모은 것이 차오르는 날이오. 다만 과시하거나 쓸데없이 써 버리지 마시오.'
      },
      rev: {
        today: '달이 기울 듯 기대와 현실이 어긋날 수 있으니, 마음의 그릇을 비워 두시오.',
        love: '좋게만 보이려 하면 오히려 멀어지오. 있는 그대로를 보여 주시오.',
        work: '드러난 것에 안심하지 마시오. 들뜬 마음을 가라앉히고 점검하시오.',
        money: '헛된 기대에 돈을 걸지 마시오. 오늘은 큰 씀씀이를 한 번 접으시오.'
      },
      sayUp: '보름달도 결국 다시 기울어지오. 오늘 가득 찬 것을 두 손으로 받아 두시오.',
      sayRev: '달은 다 차면 기울고, 흐르면 다시 차오. 오늘 비어 있는 자가 더 채워질 것이오.'
    },
    {
      no: 19, name: '해', hanja: '日',
      art: '<circle cx="60" cy="60" r="20" fill="#d8b15f" stroke="none"/><g stroke="#d8b15f" stroke-width="4"><path d="M60 18 V30 M60 90 V102 M18 60 H30 M90 60 H102 M32 32 L40 40 M80 80 L88 88 M88 32 L80 40 M40 80 L32 88"/></g>',
      keyUp: ['활력', '성공', '환함'], keyRev: ['지침', '과열', '눈부심'],
      up: {
        today: '해가 환하게 비추는 날이오. 힘이 넘치니 미뤄 둔 일을 시작하기 좋소.',
        love: '따뜻한 온기가 사람을 끄는 날이오. 먼저 웃으면 그 온기가 돌아오오.',
        work: '성과가 환하게 드러나는 날이오. 자신 있게 나서서 보여 주시오.',
        money: '들어오는 기운이 활발하나, 쓸어 담을 때 더 세게 쥐지 마시오.'
      },
      rev: {
        today: '해가 지나치게 뜨거우면 지치기 쉬우니, 물 한 잔과 짧은 낮잠이 약이오.',
        love: '열정이 앞서 상대를 지치게 하지 마시오. 온도를 한 단계 낮추시오.',
        work: '너무 무리하면 몸이 먼저 얼음이 되오. 오늘은 일찍 발을 거두시오.',
        money: '들뜬 기분에 지르기 쉬우니, 잘 보이는 것일수록 한 번 더 따져 보시오.'
      },
      sayUp: '해는 은혜를 베풀어도 다투지 않소. 오늘은 환하게 빛나되 겸손히 비추시오.',
      sayRev: '너무 뜨거우면 그늘이 그립소. 오늘은 반 발짝 그늘에 서 보시오.'
    },
    {
      no: 20, name: '나팔', hanja: '喇叭',
      art: '<path d="M26 102 V22" stroke="#f5eedc" stroke-width="4"/><path d="M26 28 H84 L70 42 L84 56 H26 Z" fill="#b93a2b" stroke="none"/><path d="M52 102 V84" stroke="#d8b15f" stroke-width="4"/><path d="M52 84 L92 72 L92 96 L52 84 Z" fill="#d8b15f" stroke="none"/><circle cx="92" cy="84" r="4" fill="#f5eedc" stroke="none"/>',
      keyUp: ['소식', '평판', '알림'], keyRev: ['소문', '헛방', '잔소리'],
      up: {
        today: '나팔 소리가 멀리 퍼지듯, 좋은 소식이 오가기 좋은 날이오.',
        love: '숨겼던 마음을 고백하기 좋은 날이오. 소리 내어 말해 보시오.',
        work: '발표·제안·홍보에 좋은 날이오. 남들에게 알려 보시오.',
        money: '소문이 돈이 되니, 사람들을 위해 베풀면 그대로 돌아올 것이오.'
      },
      rev: {
        today: '소문과 헛방에 휩쓸리지 마시오. 아닌 것은 아니라고 분명히 말하시오.',
        love: '말이 앞서 남의 마음을 다치지 않게, 오늘은 입을 한 번 더 아끼시오.',
        work: '알릴 것과 아낄 것을 나누시오. 시끄러운 말은 오히려 신뢰를 잃소.',
        money: '부풀린 말에 돈을 보태지 마시오. 말보다 손에 쥔 것을 보시오.'
      },
      sayUp: '좋은 소식은 소리가 아니라 맑은 마음에서 퍼지오. 오늘 한 번 크게 알려 보시오.',
      sayRev: '나팔은 부는 쪽보다 듣는 사람이 먼저 지치오. 오늘은 낮은 목소리로 말하시오.'
    },
    {
      no: 21, name: '태극', hanja: '太極',
      art: '<circle cx="60" cy="60" r="32" fill="#f5eedc" stroke="#d8b15f" stroke-width="4"/><path d="M60 28 A32 32 0 0 1 60 92 Z" fill="#b93a2b" stroke="none"/><circle cx="60" cy="44" r="16" fill="#b93a2b" stroke="none"/><circle cx="60" cy="76" r="16" fill="#f5eedc" stroke="none"/><circle cx="60" cy="44" r="5" fill="#f5eedc" stroke="none"/><circle cx="60" cy="76" r="5" fill="#b93a2b" stroke="none"/>',
      keyUp: ['완성', '순환', '큰 균형'], keyRev: ['끝과 시작', '공허', '미련'],
      up: {
        today: '스물두 장의 끝이자 처음이오. 오늘은 한 주기가 마무리되는 큰 흐름이오.',
        love: '둘이 하나가 되어 돌고 도는 사이요. 큰 틀에서 서로를 믿으시오.',
        work: '긴 일이 마무리되는 날이오. 끝을 잘 맺으면 새 시작이 따라오오.',
        money: '큰 흐름이 한 바퀴를 돈 날이오. 쓸 것과 모을 것을 다시 정하시오.'
      },
      rev: {
        today: '끝을 맺지 못하고 미련을 붙들고 있소. 하나를 마무리하면 새 순환이 열리오.',
        love: '끝난 인연에 미련이 남아 있소. 잘 보내 주면 새 인연이 들어올 것이오.',
        work: '마무리하지 못한 일이 발목을 잡소. 오늘 하나만 끝내시오.',
        money: '큰 흐름을 거스르지 마시오. 욕심은 한 바퀴 돌면 다시 제자리로 오오.'
      },
      sayUp: '모든 것이 돌고 도는데, 오늘은 그 바퀴 한 바퀴가 온전히 돌았소. 마음을 편히 두시오.',
      sayRev: '끝을 미루면 시작도 미뤄지오. 오늘 하나는 끝내고 잠자리에 드시오.'
    }
  ];

  /* ============================================================
     도우미
     ============================================================ */
  function svgWrap(inner) {
    return '<svg viewBox="0 0 120 120" aria-hidden="true" focusable="false" fill="none" stroke="#f5eedc" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">' + inner + '</svg>';
  }
  function cardByNo(no) { return CARDS[no]; }

  function validate(o) {
    if (!o) return '카드를 찾지 못했소.';
    if (!CAT_BY_ID[o.cat]) return '질문 갈래를 다시 골라 주세요.';
    if (!(o.no >= 0 && o.no <= 21) || Math.floor(o.no) !== o.no) return '카드 번호가 바르지 않소.';
    return null;
  }

  /* 오늘 날짜·갈래·다시 뽑기 횟수로 섞는 세 장 (같은 날 같은 조건이면 늘 같다) */
  function deckFor(catId, drawIdx) {
    var dateStr = F.kstToday().dateStr;
    var rng = F.makeRng('saju-tarot|' + dateStr + '|' + catId + '|' + drawIdx);
    var order = F.shuffle(rng, CARDS.map(function (c) { return c.no; }));
    var out = [];
    for (var i = 0; i < 3; i++) out.push({ no: order[i], rev: rng() < 0.42 });
    return out;
  }

  function calc(o) {
    var card = CARDS[o.no];
    var cat = CAT_BY_ID[o.cat];
    var rev = !!o.rev;
    var orient = rev ? '역방향' : '정방향';
    var from = rev ? card.rev : card.up;
    var to = rev ? card.up : card.rev;
    var others = CATS.filter(function (c) { return c.id !== cat.id; }).map(function (c) {
      return { cat: c, text: from[c.id] };
    });
    var d = F.kstToday();
    return {
      o: o, cat: cat, card: card, rev: rev, orient: orient,
      keywords: (rev ? card.keyRev : card.keyUp).slice(),
      reading: from[cat.id], opposite: to[cat.id], others: others,
      say: rev ? card.sayRev : card.sayUp,
      date: d, seed: 'saju-tarot|' + d.dateStr + '|' + card.no + '|' + (rev ? 'rev' : 'up')
    };
  }

  /* ============================================================
     결과 HTML
     ============================================================ */
  function buildResultHtml(res) {
    var card = res.card, cat = res.cat, d = res.date;
    var othersHtml = res.others.map(function (o) {
      return '<div class="tt-other__item"><b>' + esc(o.cat.label) + '</b><p>' + esc(o.text) + '</p></div>';
    }).join('');
    return '<div class="scroll">' +
      '<div class="scroll__cord" aria-hidden="true"><span></span></div>' +
      '<div class="scroll__rod scroll__rod--top" aria-hidden="true"></div>' +
      '<article class="scroll__paper">' +
        '<header class="result__head reveal" style="--i:0">' +
          '<p class="result__eyebrow">사주 한 장 · 조선 타로</p>' +
          '<span class="result__theme">조선 타로 한 장</span>' +
          '<p class="result__who">' + esc(cat.label + ' · ' + card.name) + '</p>' +
          '<p class="tt-date">' + esc(d.label + ' · 서울 기준') + '</p>' +
        '</header>' +

        '<div class="tt-drawn reveal" style="--i:1">' +
          '<span class="tt-drawn__mini' + (res.rev ? ' is-rev' : '') + '" aria-hidden="true">' + svgWrap(card.art) + '</span>' +
          '<div class="tt-drawn__body">' +
            '<p class="tt-drawn__no">第' + NUM_HANJA[card.no] + '牌 · ' + card.no + '번 카드</p>' +
            '<h2 class="tt-drawn__name">' + esc(card.name) + '</h2>' +
            '<p class="tt-drawn__hanja">' + esc(card.hanja) + '</p>' +
            '<p class="tt-drawn__orient' + (res.rev ? ' is-rev' : '') + '">' + esc(res.orient + (res.rev ? ' 逆' : ' 正')) + '</p>' +
          '</div>' +
        '</div>' +

        '<div class="tt-keywords reveal" style="--i:2" aria-label="오늘의 키워드 세 개">' +
          res.keywords.map(function (k) { return '<span class="tt-keyword">' + esc(k) + '</span>'; }).join('') +
        '</div>' +

        '<h3 class="sec-title reveal" style="--i:3">' + esc(cat.label + ' 풀이') + '<small>' + esc(cat.hanja + ' · ' + res.orient) + '</small></h3>' +
        '<div class="tt-reading reveal" style="--i:3">' +
          '<p>' + esc(res.reading) + '</p>' +
          '<span class="tt-reading__from">' + esc(card.name + ' · ' + res.orient + ' 풀이') + '</span>' +
        '</div>' +
        (window.SAJU_AFF ? window.SAJU_AFF.html('tarot', res.cat.id) : '') +

        '<div class="ny-closing reveal" style="--i:4">' +
          '<span class="ny-closing__lady" aria-hidden="true"><span class="mascot mascot--ny-closing"></span></span>' +
          '<div class="ny-closing__bubble">' +
            '<p class="ny-closing__name">달이 한마디</p>' +
            '<p>' + esc(res.say) + '</p>' +
          '</div>' +
        '</div>' +

        '<details class="tt-other reveal" style="--i:5">' +
          '<summary>다른 갈래로 읽기 · 정방향/역방향 정리</summary>' +
          '<div class="tt-other__body">' +
            '<div class="tt-other__keys">' +
              '<span><b>정방향 正</b>' + esc(card.keyUp.join(' · ')) + '</span>' +
              '<span><b>역방향 逆</b>' + esc(card.keyRev.join(' · ')) + '</span>' +
            '</div>' +
            '<div class="tt-other__item tt-other__item--rev"><b>' + (res.rev ? '정방향' : '역방향') + '으로 뽑혔다면 · ' + esc(cat.label) + '</b><p>' + esc(res.opposite) + '</p></div>' +
            othersHtml +
          '</div>' +
        '</details>' +

        '<div class="result__actions reveal" style="--i:6">' +
          '<button class="btn btn--primary btn--sm" type="button" id="tt-btn-copy">결과 링크 복사</button>' +
          '<button class="btn btn--gold btn--sm" type="button" id="tt-btn-card">타로 카드 저장</button>' +
        '</div>' +
        '<div class="result__actions reveal" style="--i:6">' +
          '<button class="btn btn--ghost btn--sm" type="button" id="tt-btn-again">카드 다시 뽑기</button>' +
          '<a class="btn btn--ghost btn--sm" href="index.html#fun">재미 운세 전체</a>' +
        '</div>' +
        (window.SajuFunnel ? window.SajuFunnel.html('tarot') : '') +
        '<p class="ny-disclaimer reveal" style="--i:6">이 타로는 오락·참고용이에요. 조선풍 카드 스물두 장과 풀이 문장은 메이저 아르카나의 뜻을 본떠 창작한 오락용이며, 미래를 단정하지 않소. 의료·법률·투자 같은 중요한 결정의 근거로 삼지 마시오.</p>' +
      '</article>' +
      '<div class="scroll__rod scroll__rod--bottom" aria-hidden="true"></div>' +
      '<div class="scroll__knob" aria-hidden="true"></div>' +
    '</div>';
  }

  /* ============================================================
     1080×1350 타로 카드 (순수 canvas)
     ============================================================ */
  function renderCard(res) {
    var W = 1080, H = 1350;
    var cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    var g = cv.getContext('2d');
    var card = res.card, cat = res.cat;

    F.drawNightSky(g, W, H, { seed: F.seedFrom(res.seed + '|card'), horizon: 396 });
    var px = 60, py = 378, pw = 960, ph = 884;
    F.drawHanjiPanel(g, px, py, pw, ph);
    var cx = px + pw / 2;
    g.textAlign = 'center'; g.textBaseline = 'middle';

    // 제목 띠
    g.font = '800 28px ' + F.FONT_SANS;
    var pill = '조선 타로 한 장';
    var pillW = g.measureText(pill).width + 58;
    F.rr(g, cx - pillW / 2, py + 24, pillW, 44, 22);
    g.fillStyle = '#b93a2b'; g.fill();
    g.fillStyle = '#ffffff';
    g.fillText(pill, cx, py + 47);

    // 카드 번호 · 이름
    g.fillStyle = '#2a2113';
    g.font = '800 54px ' + F.FONT_SERIF;
    g.fillText(F.fitText(g, NUM_HANJA[card.no] + ' · ' + card.name, pw - 130), cx, py + 116);
    g.fillStyle = '#a97f34';
    g.font = '700 24px ' + F.FONT_SERIF;
    g.fillText(card.hanja + ' · ' + cat.label + ' · ' + res.orient + (res.rev ? ' 逆' : ' 正'), cx, py + 158);

    // 점선
    g.strokeStyle = 'rgba(140,108,52,0.35)'; g.lineWidth = 2;
    g.setLineDash([4, 8]);
    g.beginPath(); g.moveTo(px + 70, py + 184); g.lineTo(px + pw - 70, py + 184); g.stroke();
    g.setLineDash([]);

    // 오늘의 키워드 세 알약
    g.font = '800 24px ' + F.FONT_SERIF;
    var kw = res.keywords.map(function (k) { return '#' + k; });
    var kwW = kw.map(function (t) { return g.measureText(t).width + 44; });
    var gap = 14, total = kwW.reduce(function (a, b) { return a + b; }, 0) + gap * (kw.length - 1);
    var kx = cx - total / 2;
    kw.forEach(function (t, i) {
      F.rr(g, kx, py + 208, kwW[i], 46, 23);
      g.fillStyle = 'rgba(169,127,52,0.14)'; g.fill();
      g.lineWidth = 2; g.strokeStyle = 'rgba(169,127,52,0.55)'; g.stroke();
      g.fillStyle = '#43392a';
      g.fillText(t, kx + kwW[i] / 2, py + 232);
      kx += kwW[i] + gap;
    });

    // 갈래 풀이
    g.fillStyle = '#b93a2b';
    g.font = '800 21px ' + F.FONT_SANS;
    g.fillText('오늘의 풀이 · ' + cat.label, cx, py + 296);
    g.fillStyle = '#2a2113';
    g.font = '700 29px ' + F.FONT_SERIF;
    var rl = F.wrapLines(g, res.reading, 800, 4);
    var ry = py + 344;
    rl.forEach(function (line, i) { g.fillText(line, cx, ry + i * 42); });

    var cursor = ry + rl.length * 42 + 16;
    g.strokeStyle = 'rgba(140,108,52,0.35)'; g.lineWidth = 2;
    g.setLineDash([4, 8]);
    g.beginPath(); g.moveTo(px + 70, cursor); g.lineTo(px + pw - 70, cursor); g.stroke();
    g.setLineDash([]);

    // 달이 한마디
    g.fillStyle = '#b93a2b';
    g.font = '800 21px ' + F.FONT_SANS;
    g.fillText('달이 한마디', cx, cursor + 32);
    g.fillStyle = '#43392a';
    g.font = '700 24px ' + F.FONT_SERIF;
    var sl = F.wrapLines(g, res.say, 820, 3);
    var sy = cursor + 72;
    sl.forEach(function (line, i) { g.fillText(line, cx, sy + i * 34); });

    // 안내
    g.fillStyle = '#6a5c44';
    g.font = '600 18px ' + F.FONT_SANS;
    g.fillText('조선 타로 한 장 · 같은 날 같은 갈래는 같은 카드 · 오락·참고용', cx, py + 858);

    F.drawFooter(g, W, '/tarot.html');
    return cv;
  }

  /* ============================================================
     URL 쿼리 — 갈래(q) · 카드 번호(c) · 역방향(r)
     ============================================================ */
  function buildQuery(o) {
    var p = new URLSearchParams();
    p.set('q', o.cat);
    p.set('c', String(o.no));
    if (o.rev) p.set('r', '1');
    return p.toString();
  }
  /* 주소에 갈래(q)만 있고 카드 번호(c)가 없어도 갈래는 살린다.
     ?q=money 처럼 갈래만 붙인 링크가 기본('오늘 전체')으로 열리던 문제를 고침.
     카드 번호가 없으면 no: null → 그 갈래를 골라 둔 채 카드 세 장만 펼친다. */
  function readQuery() {
    var p = new URLSearchParams(location.search);
    var q = p.get('q');
    var cat = (q && CAT_BY_ID[q]) ? q : null;
    var cv = p.get('c');
    var no = null;
    if (cv !== null && /^\d{1,2}$/.test(cv)) {
      var n = parseInt(cv, 10);
      if (n >= 0 && n <= 21) no = n;
    }
    if (cat === null && no === null) return null;
    return { cat: cat || 'today', no: no, rev: no !== null && p.get('r') === '1' };
  }

  /* ============================================================
     화면 동작
     ============================================================ */
  var state = { cat: 'today', drawIdx: 0, deck: [], picked: -1, res: null, o: null, shareUrl: '' };
  var HERO_LINE = '마음에 걸린 갈래를 하나 골라 주세요. 뒤집힌 세 장 중 한 장을 누르면, 오늘의 기운을 펼쳐 드릴게요.';

  function setHint(text) {
    var el = document.getElementById('tt-hint');
    if (el) el.textContent = text;
  }
  function cardHtml(card, rev, pos) {
    var ord = ['첫', '두', '세'][pos] + ' 번째 카드 뒤집기';
    return '<button type="button" class="tt-card' + (rev ? ' is-rev' : '') + '" data-pos="' + pos + '" aria-label="' + ord + '">' +
      '<span class="tt-card__inner">' +
        '<span class="tt-card__face tt-card__back" aria-hidden="true">' +
          '<span class="tt-card__back-seal">卜</span>' +
          '<span class="tt-card__back-label">朝鮮 塔羅</span>' +
        '</span>' +
        '<span class="tt-card__face tt-card__front" aria-hidden="true">' +
          '<span class="tt-card__num">' + NUM_HANJA[card.no] + '</span>' +
          '<span class="tt-card__art">' + svgWrap(card.art) + '</span>' +
          '<span class="tt-card__name">' + esc(card.name) + '</span>' +
          '<span class="tt-card__hanja">' + esc(card.hanja) + '</span>' +
          '<span class="tt-card__rev">逆</span>' +
        '</span>' +
      '</span>' +
    '</button>';
  }
  function renderStage() {
    var cardsEl = document.getElementById('tt-cards');
    if (!cardsEl) return;
    cardsEl.classList.remove('is-picked');
    cardsEl.innerHTML = state.deck.map(function (d, i) { return cardHtml(CARDS[d.no], d.rev, i); }).join('');
    setHint('세 장 중 한 장을 눌러 뒤집어 보세요.');
  }
  function hideResult() {
    var resultEl = document.getElementById('tt-result');
    if (resultEl) resultEl.innerHTML = '';
    var sec = document.getElementById('tt-result-section');
    if (sec) sec.hidden = true;
    document.body.classList.remove('has-result');
  }

  function showResult(res, o, scroll) {
    state.res = res; state.o = o;
    state.shareUrl = location.origin + location.pathname + '?' + buildQuery(o);

    var resultEl = document.getElementById('tt-result');
    resultEl.innerHTML = buildResultHtml(res);
    var section = document.getElementById('tt-result-section');
    section.hidden = false;
    document.body.classList.add('has-result');

    if (window.SajuMascot) {
      var ms = resultEl.querySelectorAll('.mascot');
      for (var i = 0; i < ms.length; i++) window.SajuMascot.attach(ms[i]);
      setTimeout(function () { try { window.SajuMascot.greet(); } catch (e) {} }, 450);
    }
    resultEl.classList.remove('is-open');
    void resultEl.offsetWidth;
    resultEl.classList.add('is-open');
    F.markTalk(res.say);

    var btnCopy = document.getElementById('tt-btn-copy');
    var btnCard = document.getElementById('tt-btn-card');
    var btnAgain = document.getElementById('tt-btn-again');
    if (btnCopy) btnCopy.addEventListener('click', function () {
      F.copyText(state.shareUrl).then(function () { F.toast('결과 링크를 복사했어요!'); })
        .catch(function () { F.toast('링크를 복사하지 못했어요. 주소창의 주소를 복사해 주세요.'); });
    });
    if (btnCard) btnCard.addEventListener('click', function () {
      var cv;
      try { cv = renderCard(res); }
      catch (e) { F.toast('카드를 만들지 못했어요. 다시 한 번 눌러주세요.'); return; }
      var filename = 'saju-han-jang_tarot_' + F.dateStamp() + '.png';
      F.saveCanvas(cv, filename, '조선 타로 한 장 — 사주 한 장', '조선 타로 한 장 · 사주 한 장', btnCard);
    });
    if (btnAgain) btnAgain.addEventListener('click', function () { reshuffle(true); });

    if (scroll !== false) {
      setTimeout(function () {
        try {
          var y = section.getBoundingClientRect().top + window.scrollY - 62;
          window.scrollTo({ top: Math.max(0, y), behavior: F.reduceMotion() ? 'auto' : 'smooth' });
        } catch (e) {}
      }, 70);
    }
  }

  function pickCard(pos) {
    if (state.picked !== -1) return;
    var d = state.deck[pos];
    if (!d) return;
    state.picked = pos;
    var cardsEl = document.getElementById('tt-cards');
    var btn = cardsEl.querySelector('.tt-card[data-pos="' + pos + '"]');
    if (btn) {
      btn.classList.add('is-flipped');
      btn.setAttribute('aria-label', '뒤집힌 카드: ' + CARDS[d.no].name + (d.rev ? ' 역방향' : ' 정방향'));
    }
    cardsEl.classList.add('is-picked');
    setHint('카드를 뒤집었어요. 아래에서 풀이를 읽어 보세요.');
    if (F.Bgm) F.Bgm.pluck([523.25, 659.25, 783.99]);
    var o = { cat: state.cat, no: d.no, rev: d.rev };
    var res = calc(o);
    setTimeout(function () { showResult(res, o, true); }, F.reduceMotion() ? 80 : 620);
  }

  function reshuffle(scrollToStage) {
    state.drawIdx += 1;
    state.picked = -1;
    state.deck = deckFor(state.cat, state.drawIdx);
    hideResult();
    renderStage();
    try { history.replaceState(null, '', location.pathname); } catch (e) {}
    try { window.scrollTo({ top: Math.max(0, document.getElementById('tt-cards').getBoundingClientRect().top + window.scrollY - 170), behavior: F.reduceMotion() ? 'auto' : 'smooth' }); } catch (e) {}
    if (F.Bgm) F.Bgm.pluck([392, 523.25]);
  }

  function init() {
    var root = document.getElementById('tt-main');
    if (!root) return;

    var cardsEl = document.getElementById('tt-cards');
    if (cardsEl) cardsEl.addEventListener('click', function (ev) {
      var btn = ev.target && ev.target.closest ? ev.target.closest('.tt-card') : null;
      if (!btn || state.picked !== -1) return;
      var pos = parseInt(btn.getAttribute('data-pos'), 10);
      if (isNaN(pos)) return;
      pickCard(pos);
    });

    var cals = document.querySelectorAll('input[name="tt-cat"]');
    for (var i = 0; i < cals.length; i++) {
      cals[i].addEventListener('change', function () {
        if (!this.checked) return;
        state.cat = this.value;
        state.drawIdx = 0;
        state.picked = -1;
        state.deck = deckFor(state.cat, 0);
        hideResult();
        renderStage();
        try { history.replaceState(null, '', location.pathname); } catch (e) {}
        if (F.Bgm) F.Bgm.pluck([523.25]);
      });
    }
    var reshuffleBtn = document.getElementById('tt-reshuffle');
    if (reshuffleBtn) reshuffleBtn.addEventListener('click', function () { reshuffle(false); });

    if (F.Bgm) F.Bgm.init();
    function upd() { document.body.classList.toggle('is-scrolled', window.scrollY > 24); }
    window.addEventListener('scroll', upd, { passive: true });
    upd();

    /* 공유 링크로 들어온 경우 —
       카드 번호(c)가 있으면 같은 카드·방향으로 바로 결과를 펼치고,
       갈래(q)만 있으면 그 갈래를 골라 둔 채 카드 세 장부터 보여준다. */
    var q = readQuery();
    if (q) {
      state.cat = q.cat;
      state.drawIdx = 0;
      state.deck = deckFor(state.cat, 0);
      var radio = document.querySelector('input[name="tt-cat"][value="' + q.cat + '"]');
      if (radio) radio.checked = true;
      renderStage();
      if (q.no !== null && !validate(q)) {
        showResult(calc(q), q, true);
        return;
      }
      F.markTalk(HERO_LINE);
      return;
    }

    state.deck = deckFor(state.cat, 0);
    renderStage();
    F.markTalk(HERO_LINE);
  }

  window.SajuTarot = {
    CATS: CATS, CARDS: CARDS, NUM_HANJA: NUM_HANJA,
    calc: calc, validate: validate, deckFor: deckFor, buildQuery: buildQuery, readQuery: readQuery,
    renderCard: renderCard, svgWrap: svgWrap, cardHtml: cardHtml,
    getState: function () { return state; }
  };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
  }
})();
