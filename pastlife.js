/* 사주 한 장 — 전생의 나 (pastlife.html)
   * 계산: vendor/lunar.js (lunar-javascript 1.7.9, MIT)
   *   - 생년월일로 만세력 일주(천간·지지)·월지·오행을 뽑는다.
   *   - 일간의 오행이 스물두 전생 인물 중 하나를 고르는 바탕이 되고,
   *     일지·월지·(아는 경우) 시지가 결정론적 씨앗으로 인물·별호를 고른다.
   *   - 전생 인연의 오행·띠는 일간 오행의 생극과 일지의 육합(六合)·충(沖)에서 나온다.
   * 서버 전송·쿠키·추적 없음. 입력값은 주소 쿼리에만 담긴다.
   * 풀이 문장은 모두 창작한 오락·참고용이며 실제 윤회·전생을 증명하지 않는다. */
(function () {
  'use strict';

  var F = window.Fortune;
  var esc = F.esc, pad2 = F.pad2, pick = F.pick;

  /* ============================================================
     상수 · 매핑
     ============================================================ */
  var WX_HANJA = { 목: '木', 화: '火', 토: '土', 금: '金', 수: '水' };
  var WX_COLOR = { 목: '#2f9587', 화: '#cf4b34', 토: '#b07a3c', 금: '#7e8794', 수: '#2f4f9e' };
  var GAN_WX = { 甲: '목', 乙: '목', 丙: '화', 丁: '화', 戊: '토', 己: '토', 庚: '금', 辛: '금', 壬: '수', 癸: '수' };
  var ZHI_WX = { 子: '수', 丑: '토', 寅: '목', 卯: '목', 辰: '토', 巳: '화', 午: '화', 未: '토', 申: '금', 酉: '금', 戌: '토', 亥: '수' };
  var GAN_KO = { 甲: '갑', 乙: '을', 丙: '병', 丁: '정', 戊: '무', 己: '기', 庚: '경', 辛: '신', 壬: '임', 癸: '계' };
  var ZHI_KO = { 子: '자', 丑: '축', 寅: '인', 卯: '묘', 辰: '진', 巳: '사', 午: '오', 未: '미', 申: '신', 酉: '유', 戌: '술', 亥: '해' };
  var ZHI_ANIMAL = { 子: '쥐', 丑: '소', 寅: '호랑이', 卯: '토끼', 辰: '용', 巳: '뱀', 午: '말', 未: '양', 申: '원숭이', 酉: '닭', 戌: '개', 亥: '돼지' };
  var HELP_EL = { 목: '수', 화: '목', 토: '화', 금: '토', 수: '금' }; // 나를 낳는 기운
  var CONTROLS = { 목: '토', 토: '수', 수: '화', 화: '금', 금: '목' };
  var CHUNG = { 子: '午', 午: '子', 丑: '未', 未: '丑', 寅: '申', 申: '寅', 卯: '酉', 酉: '卯', 辰: '戌', 戌: '辰', 巳: '亥', 亥: '巳' };
  var YUKHAP = { 子: '丑', 丑: '子', 寅: '亥', 亥: '寅', 卯: '戌', 戌: '卯', 辰: '酉', 酉: '辰', 巳: '申', 申: '巳', 午: '未', 未: '午' };
  var SEASON = { 寅: '봄', 卯: '봄', 辰: '봄', 巳: '여름', 午: '여름', 未: '여름', 申: '가을', 酉: '가을', 戌: '가을', 亥: '겨울', 子: '겨울', 丑: '겨울' };
  var EL_LINE = {
    목: '나무가 봄에 가지를 뻗듯, 곧게 자라고 키워 주는 기운이오.',
    화: '불이 활짝 타오르듯, 환하게 비추고 데우는 기운이오.',
    토: '흙이 오래 자리를 지키듯, 품고 가라앉히는 기운이오.',
    금: '쇠가 단단히 벼려지듯, 맺고 끊는 기운이오.',
    수: '물이 낮은 곳으로 흐르듯, 지혜롭게 돌아 나가는 기운이오.'
  };

  /* ============================================================
     조선시대 전생 스물두 가지 — 오행(木·火·土·金·水)에 연결
     ============================================================ */
  var ARCHETYPES = [
    /* ---------- 木 ---------- */
    {
      key: 'seonbi', el: '목', title: '달빛 아래 시를 쓰던 선비', hanja: '月下書生',
      aliases: ['청풍 선비', '월하 시객', '먹향 선비'],
      trait: '손끝보다 마음이 먼저 앞서는 사람이오. 남들이 못 보는 달빛과 바람의 결을 시로 적어 두곤 하였소.',
      habit: '글을 쓰다가 밤을 새우고, 생각이 많아 말을 아끼는 버릇이 남았소. 오늘도 마음에 걸린 한 줄을 못 이겨 메모를 하게 되오.',
      lucky: '붓과 벼루',
      say: ['전생에 붓끝으로 달을 쫓던 사람이오. 현생에서도 마음에 걸린 건 적어 두어야 잠이 오는 법이오.']
    },
    {
      key: 'hunjang', el: '목', title: '서당 훈장', hanja: '書堂訓長',
      aliases: ['목재 선생', '글방 스승', '훈장님'],
      trait: '곧은 말을 아끼지 않았으나 제자는 너그럽게 감싸던 사람이오. 남의 성장을 보면 자기 일처럼 기뻐하오.',
      habit: '남의 글에서 틀린 곳을 먼저 눈에 익히는 버릇이 남았소. 오늘도 누군가의 말을 고쳐 주고 싶은 손이 근질거리오.',
      lucky: '목판과 붓',
      say: ['전생에 아이들의 글자를 하나씩 고쳐 주던 훈장이오. 현생에선 남의 말부터 고치려는 버릇을 한 번 눙추시오.']
    },
    {
      key: 'hwan', el: '목', title: '궁중 화원', hanja: '宮中畫員',
      aliases: ['묵화 화원', '채색 화원', '단청 화원'],
      trait: '눈에 들어온 빛깔을 그대로 담아 두지 못하는 사람이오. 작은 풀 한 포기도 오래 들여다보는 눈을 가졌소.',
      habit: '풍경을 보면 각도와 빛깔부터 재는 버릇이 남았소. 오늘도 같은 자리를 몇 번이고 다시 찍게 되오.',
      lucky: '먹과 화첩',
      say: ['전생에 궁의 벽을 꽃으로 채우던 화원이오. 현생에선 눈에 담긴 빛을 오래 곁에 두고 싶어 하겠소.']
    },
    {
      key: 'hanji', el: '목', title: '한지 장인', hanja: '韓紙匠',
      aliases: ['닥종이 장인', '청닥 장인', '종이방 주인'],
      trait: '느리게 오래 걸려 만드는 결을 아는 사람이오. 급하게 빚으면 엉키는 것도, 찬찬히 견뎌야 결이 나는 것도 잘 알았소.',
      habit: '손에 쥔 종이나 공책의 결부터 만져 보는 버릇이 남았소. 오늘도 사소한 물건의 마감에 눈이 먼저 가오.',
      lucky: '한지를 감은 붓',
      say: ['전생에 닥나무를 삶아 한지를 건지던 장인이오. 현생에선 천천히 오래 가는 쪽이 결국 이긴다고 굳게 믿는 법이오.']
    },
    {
      key: 'seoye', el: '목', title: '서예가', hanja: '書藝家',
      aliases: ['한묵 서예가', '먹을 갈던 사람', '필세 서예가'],
      trait: '한 획의 힘을 살피느라 숨을 멈추던 사람이오. 말보다 글씨로 마음을 전하는 쪽을 편하게 여겼소.',
      habit: '글자를 예쁘게 쓰려고 마음에 든 문장을 몇 번이고 다시 적는 버릇이 남았소. 펜을 쥐면 자세부터 바로 잡게 되오.',
      lucky: '벼루와 먹',
      say: ['전생에 한 획을 위해 숨을 멈추던 서예가요. 현생에서도 서두른 일은 한 호흡 쉬었다 해야 곱게 끝나오.']
    },

    /* ---------- 火 ---------- */
    {
      key: 'gwanseong', el: '화', title: '별을 읽던 관상감', hanja: '觀象監',
      aliases: ['관상감 천문관', '별지기', '혼천의 별지기'],
      trait: '밤하늘의 배열에서 내일의 흐름을 읽던 사람이오. 사람보다 별을 먼저 보는 고요한 호기심이 있었소.',
      habit: '밤마다 창밖을 오래 올려다보는 버릇이 남았소. 오늘도 이상하게 별과 달력부터 확인하게 되오.',
      lucky: '혼천의와 성도',
      say: ['전생에 별을 세며 하늘의 순서를 외우던 관상감이오. 현생에선 마음이 어지러울 때 밤하늘을 한 번 올려다보시오.']
    },
    {
      key: 'sanggung', el: '화', title: '궁중 다과 상궁', hanja: '茶菓尙宮',
      aliases: ['다과방 상궁', '단과 상궁', '찻집 상궁'],
      trait: '때에 맞는 차 한 잔과 다과로 궁의 마음을 풀어 주던 사람이오. 작은 정성을 알게 모르게 챙겼소.',
      habit: '누군가 힘들어 보이면 군것질거리부터 챙겨 주는 버릇이 남았소. 오늘도 냉장고를 두 번쯤 열어 보게 되오.',
      lucky: '찻잔과 약과',
      say: ['전생에 차와 다과로 사람 마음을 달래던 상궁이오. 현생에선 당신이 챙겨 주는 이에게는 늘 고마운 법이오.']
    },
    {
      key: 'pungmul', el: '화', title: '풍물패 상쇠', hanja: '風物牌',
      aliases: ['상쇠', '꽹과리 잡이', '두레 풍물 상쇠'],
      trait: '앞에서 꽹과리를 울려 판을 이끄는 기세가 있던 사람이오. 장단이 맞으면 마을 전체가 흥겹게 돌아갔소.',
      habit: '음악이 나오면 발부터 구르는 버릇이 남았소. 오늘도 노래 한 소절이면 기분이 금세 풀리오.',
      lucky: '꽹과리와 징',
      say: ['전생에 꽹과리로 마을의 판을 열던 상쇠요. 현생에선 당신이 나서면 자리 하나가 훅 달아오르는 법이오.']
    },
    {
      key: 'doja', el: '화', title: '도자기 장인', hanja: '陶瓷匠人',
      aliases: ['가마 도공', '화도 장인', '사기장'],
      trait: '가마의 불 세기를 살피며 그릇의 운명을 빚던 사람이오. 깨진 것을 붙여 더 예쁘게 만들기도 하였소.',
      habit: '그릇을 볼 때마다 가장자리와 굽부터 살피는 버릇이 남았소. 오늘도 그릇 하나에 마음이 오래 머무오.',
      lucky: '찻사발',
      say: ['전생에 불로 그릇을 빚던 도공이오. 현생에선 깨진 자리도 이어 내는 당신의 손을 귀히 여기시오.']
    },
    {
      key: 'gagaek', el: '화', title: '한양 제일 가객', hanja: '漢陽歌客',
      aliases: ['청가 가객', '노래하는 가객', '한강 가객'],
      trait: '노래 한 가락으로 듣는 이의 마음을 울리던 사람이오. 말을 얹으면 노래가 되고 눈물도 노래로 달랬소.',
      habit: '기분이 가라앉아도 노래를 흥얼거리다 풀리는 버릇이 남았소. 오늘도 좋아하는 곡을 한 곡 반복하게 되오.',
      lucky: '가야금 한 줄',
      say: ['전생에 한 가락으로 사람 마음을 울리던 가객이오. 현생에선 목소리만으로도 당신 곁의 공기가 달라지는 법이오.']
    },

    /* ---------- 土 ---------- */
    {
      key: 'gaekju', el: '토', title: '한양 제일 객주', hanja: '漢陽客主',
      aliases: ['객주 주인', '종로 객주', '사람 좋은 객주'],
      trait: '오고 가는 사람의 사정을 두루 살피며 짐을 맡아 주던 사람이오. 장부보다 사람을 먼저 기억했소.',
      habit: '누가 와서 어디 갔다 왔는지 듣고 싶어 하는 버릇이 남았소. 오늘도 가까운 사람의 근황을 먼저 궁금해하오.',
      lucky: '낡은 장부와 저울',
      say: ['전생에 짐과 사연을 맡아 주던 객주요. 현생에선 당신 곁에 사람이 모이는 건 다 그 넉넉한 그릇 때문이오.']
    },
    {
      key: 'yakjae', el: '토', title: '약재상', hanja: '藥材商',
      aliases: ['약초 장수', '태평 약재상', '약재방 주인'],
      trait: '약초의 독과 효험을 살펴 사람의 기색을 먼저 보던 사람이오. 서두르지 않고 체질을 먼저 물었소.',
      habit: '누가 아프다 하면 약이 아니라 먼저 잠과 밥부터 챙기라 하는 버릇이 남았소. 오늘도 주변의 컨디션을 먼저 살피오.',
      lucky: '약첩과 건초',
      say: ['전생에 사람의 기색을 살피던 약재상이오. 현생에선 당신의 한 마디가 다른 사람의 약이 되는 법이오.']
    },
    {
      key: 'bobusang', el: '토', title: '저잣거리 보부상', hanja: '褓負商',
      aliases: ['보부상', '장돌뱅이', '저잣거리 보부상'],
      trait: '등에 짐을 지고 팔도를 돌며 소식을 나르던 사람이오. 발품과 짐의 무게를 참는 끈기가 있었소.',
      habit: '걸음보다 지도에서 길을 먼저 재는 버릇이 남았소. 오늘도 먼 길을 미리 챙겨 두고 싶어 하오.',
      lucky: '보따리끈',
      say: ['전생에 팔도를 누비며 짐과 소식을 나르던 보부상이오. 현생에선 당신이 가는 곳마다 이야깃거리가 따라온다네.']
    },
    {
      key: 'onggi', el: '토', title: '옹기장이', hanja: '甕器匠',
      aliases: ['옹기방 주인', '흙을 빚던 손', '가마 옹기장이'],
      trait: '흙을 반죽해 오랜 시간 말리고 구워 내는 사람이오. 서두르지 않아야 그릇이 깨지지 않는다는 걸 몸으로 알았소.',
      habit: '집 안의 그릇과 수납부터 정리해 두는 버릇이 남았소. 오늘도 물건이 제자리에 있어야 마음이 놓이오.',
      lucky: '옹기 한 쌍',
      say: ['전생에 흙을 빚어 오래 구워 낸 옹기장이오. 현생에선 천천히 익는 당신의 배짱이 큰 재산이오.']
    },

    /* ---------- 金 ---------- */
    {
      key: 'daejanggan', el: '금', title: '대장장이', hanja: '鐵匠',
      aliases: ['쇠를 두드리던 장인', '풀무 대장장이', '철장이'],
      trait: '뜨거운 쇠를 벼려 단단한 연장을 빚던 사람이오. 말보다 손이 먼저 나서고 한 번 벼린 것은 끝까지 다듬었소.',
      habit: '고장 난 것을 버리지 못하고 고쳐 보려는 버릇이 남았소. 오늘도 손에 잡히는 물건을 한 번 쓸어 보게 되오.',
      lucky: '작은 망치',
      say: ['전생에 쇠를 벼려 연장을 만들던 대장장이오. 현생에서도 당신은 누군가의 어려운 일을 벼려 내는 손이오.']
    },
    {
      key: 'chimseon', el: '금', title: '궁중 침선장', hanja: '宮中針線匠',
      aliases: ['침선방 장인', '바늘방 상궁', '옷을 짓던 손'],
      trait: '한 땀 한 땀 궁의 옷을 짓던 사람이오. 남들은 못 보는 안쪽 시접과 매듭까지 정성껏 정리했소.',
      habit: '옷깃과 바느질 자리를 먼저 살피는 버릇이 남았소. 오늘도 옷을 고를 때 재질과 봉제부터 보게 되오.',
      lucky: '실패와 바늘',
      say: ['전생에 한 땀씩 궁의 옷을 짓던 침선장이오. 현생에선 당신이 세세한 것을 챙겨야 주변까지 곱게 꾸며지오.']
    },
    {
      key: 'gungsijang', el: '금', title: '활 만드는 장인', hanja: '弓矢匠',
      aliases: ['궁시장', '활장이', '살대 장인'],
      trait: '나무를 고르고 시위를 매어 활을 빚던 사람이오. 겨누는 눈과 놓아 주는 결단을 함께 배웠소.',
      habit: '목표가 생기면 오래 살피다 마음먹은 순간에 정확히 쏘는 버릇이 남았소. 오늘도 마음에 든 것은 끝까지 해내고 싶어 하오.',
      lucky: '화살 한 대',
      say: ['전생에 활과 살을 빚던 궁시장이오. 현생에서도 당신은 조준을 오래 하다가 한 번에 쏘아 맞히는 사람이오.']
    },
    {
      key: 'jeongak', el: '금', title: '전각 장인', hanja: '篆刻匠',
      aliases: ['도장 새김 장인', '돌에 글을 새기던 손', '전각방 주인'],
      trait: '돌에다 이름을 새기는 일에 오만 정성을 쏟던 사람이오. 틀린 글자 하나도 그냥 넘기지 않았소.',
      habit: '글자와 이름의 획을 유심히 살피고, 중요한 것은 도장 찍듯 확실히 남기려는 버릇이 남았소. 오늘도 메모와 기록이 깔끔해야 마음이 놓이오.',
      lucky: '돌도장',
      say: ['전생에 돌에 이름을 새기던 전각장이오. 현생에선 당신의 한 마디가 도장처럼 누군가의 기억에 남는 법이오.']
    },

    /* ---------- 水 ---------- */
    {
      key: 'baetsagong', el: '수', title: '뱃사공', hanja: '船夫',
      aliases: ['한강 뱃사공', '나루터 뱃사공', '물길의 안내자'],
      trait: '한강의 물살을 읽어 사람과 짐을 나르던 사람이오. 물이 거칠면 기다릴 줄도 아는 인내가 있었소.',
      habit: '물을 보면 그날의 기분이 따라 움직이는 버릇이 남았소. 오늘도 강이나 바다 사진을 오래 들여다보게 되오.',
      lucky: '노 한 짝',
      say: ['전생에 한강 물길을 읽던 뱃사공이오. 현생에선 서두르지 않는 당신이 결국 강을 건너는 법이오.']
    },
    {
      key: 'eosa', el: '수', title: '암행어사', hanja: '暗行御史',
      aliases: ['마패 어사', '길을 가는 어사', '백성을 살피던 어사'],
      trait: '남몰래 길을 돌며 부정을 살피고 약한 사람의 말을 전하던 사람이오. 겉은 나그네, 속은 칼날 같은 사람이었소.',
      habit: '부조리한 일을 그냥 지나치지 못하는 버릇이 남았소. 오늘도 글을 보다가 한참을 다그치게 되오.',
      lucky: '마패',
      say: ['전생에 마패를 품고 백성을 살피던 어사요. 현생에선 당신의 그 눈썰미와 정의감을 좋은 곳에 쓰시오.']
    },
    {
      key: 'yeokgwan', el: '수', title: '역관', hanja: '譯官',
      aliases: ['말을 옮기던 역관', '사역원 역관', '통역관'],
      trait: '여러 나라의 말을 익혀 오가는 뜻을 옮기던 사람이오. 말이 통하면 사람이 통한다는 것을 일찍 알았소.',
      habit: '누가 한 말을 듣고 다른 사람에게 어떻게 쉽게 옮겨 줄지 생각하는 버릇이 남았소. 오늘도 끊긴 대화의 사이를 이어 주고 싶어 하오.',
      lucky: '역서 한 권',
      say: ['전생에 말을 옮겨 사람과 사람을 이어 주던 역관이오. 현생에선 당신이 사이에 있으면 대화가 부드러워지는 법이오.']
    },
    {
      key: 'sogeum', el: '수', title: '소금 장수', hanja: '鹽商',
      aliases: ['염전 소금장수', '소금배 주인', '바닷가 소금 상인'],
      trait: '바닷물을 졸여 소금을 만들고 팔도를 돌며 파는 사람이오. 맵고 짠 일에도 웃음을 잃지 않고 묵묵히 버텼소.',
      habit: '간을 보듯 사람의 기분을 먼저 맞춰 보는 버릇이 남았소. 오늘도 분위기가 싱거우면 먼저 농담을 던지게 되오.',
      lucky: '소금 단지',
      say: ['전생에 바닷물을 졸여 소금을 만들던 장수요. 현생에선 당신의 짠맛 같은 유머가 사람들의 하루를 살리는 법이오.']
    }
  ];

  function gwaneElOf(me) { for (var k in CONTROLS) if (CONTROLS[k] === me) return k; return me; }
  function clamp(n, lo, hi) { return Math.max(lo, Math.min(hi, n)); }

  /* ============================================================
     입력 검증 · 계산
     ============================================================ */
  function validateInput(o) {
    if (o.calendar === 'solar') {
      if (!(o.y >= 1900 && o.y <= 2100)) return '태어난 날을 1900년부터 2100년 사이로 골라 주세요.';
      var dim = new Date(o.y, o.m, 0).getDate();
      if (!(o.m >= 1 && o.m <= 12) || !(o.d >= 1 && o.d <= dim)) return '달력에 없는 날짜예요. 태어난 날을 다시 확인해 주세요.';
    } else {
      if (!(o.y >= 1900 && o.y <= 2100)) return '음력은 1900년부터 2100년 사이로 골라 주세요.';
      if (!(o.m >= 1 && o.m <= 12)) return '음력 달을 다시 골라 주세요.';
      try {
        var ly = LunarYear.fromYear(o.y);
        var lm = ly.getMonth(o.leap ? -o.m : o.m);
        if (!lm) {
          if (o.leap) {
            var leapM = ly.getLeapMonth();
            if (leapM === 0) return o.y + '년은 윤달이 없는 해예요. ‘윤달이에요’ 체크를 풀어 주세요.';
            return o.y + '년의 윤달은 윤' + leapM + '월이에요. 달을 다시 골라 주세요.';
          }
          return '음력 ' + o.y + '년에는 ' + o.m + '월이 없어요. 달을 다시 골라 주세요.';
        }
        var days = lm.getDayCount();
        if (o.d < 1) return '음력 날짜를 다시 골라 주세요.';
        if (o.d > days) return '음력 ' + o.y + '년 ' + (o.leap ? '윤' : '') + o.m + '월은 ' + days + '일까지예요. 날짜를 다시 골라 주세요.';
      } catch (e) {
        return '음력 날짜를 확인하지 못했어요. 날짜를 다시 골라 주세요.';
      }
    }
    if (o.hour !== null && o.hour !== undefined && !(o.hour >= 0 && o.hour <= 23)) return '태어난 시각을 다시 골라 주세요.';
    return null;
  }

  function pillarsOf(o) {
    var hourKnown = !(o.hour === null || o.hour === undefined);
    var hCalc = hourKnown ? o.hour : 12;
    var lunar, solar;
    if (o.calendar === 'lunar') {
      lunar = Lunar.fromYmdHms(o.y, o.leap ? -o.m : o.m, o.d, hCalc, 0, 0);
      solar = lunar.getSolar();
    } else {
      solar = Solar.fromYmdHms(o.y, o.m, o.d, hCalc, 0, 0);
      lunar = solar.getLunar();
    }
    var ec = lunar.getEightChar();
    var gan = ec.getDayGan(), zhi = ec.getDayZhi();
    return {
      gan: gan, zhi: zhi, gz: gan + zhi, ko: GAN_KO[gan] + ZHI_KO[zhi],
      ganEl: GAN_WX[gan], zhiEl: ZHI_WX[zhi],
      monthGan: ec.getMonthGan(), monthZhi: ec.getMonthZhi(),
      yearGan: ec.getYearGan(), yearZhi: ec.getYearZhi(),
      timeGan: hourKnown ? ec.getTimeGan() : '', timeZhi: hourKnown ? ec.getTimeZhi() : '',
      hourKnown: hourKnown,
      animal: ZHI_ANIMAL[ec.getYearZhi()],
      calendar: o.calendar, leap: !!o.leap, y: o.y, m: o.m, d: o.d, hour: o.hour
    };
  }

  function calc(o) {
    var p = pillarsOf(o);
    var seed = 'saju-pastlife|' + p.gz + '|' + p.monthZhi + '|' + (p.hourKnown ? p.timeZhi : '');
    // 같은 생년월일이면 늘 같은 전생. 양력/음력이 같은 날을 가리켜도 같은 결과가 나오도록 p.gz·월지 기준.
    var rngSel = F.makeRng(seed + '|pick');
    var cands = ARCHETYPES.filter(function (a) { return a.el === p.ganEl; });
    var archetype = cands[Math.floor(rngSel() * cands.length) % cands.length];

    var rngAlias = F.makeRng(seed + '|alias');
    var alias = pick(rngAlias, archetype.aliases);
    var rngSay = F.makeRng(seed + '|say');
    var say = pick(rngSay, archetype.say);

    /* 전생 인연 — 일간 오행의 생극 + 일지의 육합·충 */
    var goodEl = HELP_EL[p.ganEl];
    var tiffEl = gwaneElOf(p.ganEl);
    var goodZhi = YUKHAP[p.zhi];
    var tiffZhi = CHUNG[p.zhi];
    var bonds = {
      good: {
        el: goodEl, elHanja: WX_HANJA[goodEl], zhi: goodZhi, animal: ZHI_ANIMAL[goodZhi],
        title: goodEl + '(' + WX_HANJA[goodEl] + ') 기운 · ' + ZHI_ANIMAL[goodZhi] + '띠(' + goodZhi + ')',
        text: '전생에 그대의 부족한 기운을 채워 주던 찰떡 같은 인연이오. 현생에서도 ' + goodEl + ' 기운의 사람이나 ' + ZHI_ANIMAL[goodZhi] + '띠 곁에 있으면 마음이 놓일 것이오.'
      },
      tiff: {
        el: tiffEl, elHanja: WX_HANJA[tiffEl], zhi: tiffZhi, animal: ZHI_ANIMAL[tiffZhi],
        title: tiffEl + '(' + WX_HANJA[tiffEl] + ') 기운 · ' + ZHI_ANIMAL[tiffZhi] + '띠(' + tiffZhi + ')',
        text: '전생에 서로 티격태격하며 부대끼던 앙금의 인연이오. 현생에서 ' + tiffEl + ' 기운의 사람이나 ' + ZHI_ANIMAL[tiffZhi] + '띠와는 한 박자 쉬어 말하면 도리어 도움이 되오.'
      }
    };

    var name = (o.name || '').trim();
    var monthSeason = SEASON[p.monthZhi] || '';
    return {
      o: o, name: name, p: p, archetype: archetype, alias: alias, say: say, bonds: bonds,
      el: p.ganEl, elHanja: WX_HANJA[p.ganEl], elLine: EL_LINE[p.ganEl],
      season: monthSeason,
      monthLabel: p.monthZhi + '月(' + ZHI_KO[p.monthZhi] + '월) · ' + monthSeason + ' · ' + ZHI_ANIMAL[p.monthZhi] + '의 달',
      seed: seed
    };
  }

  /* ============================================================
     결과 HTML
     ============================================================ */
  function glyphHtml(ch, isGan, el) {
    return '<span class="pl-glyph" style="--wx:' + WX_COLOR[el] + '">' +
      '<b>' + esc(ch) + '</b>' +
      '<small>' + esc((isGan ? GAN_KO[ch] : ZHI_KO[ch]) + ' · ' + el + ' ' + WX_HANJA[el]) + '</small>' +
      '</span>';
  }

  function buildResultHtml(res) {
    var p = res.p, a = res.archetype;
    var who = res.name ? res.name + ' 님의 전생' : '그대의 전생';
    var chartRows =
      '<div class="pl-chart__row"><b>일주</b><span><strong>' + esc(p.gz + '(' + p.ko + ')') + '</strong> · 일간 ' + esc(GAN_KO[p.gan] + p.ganEl + '(' + WX_HANJA[p.ganEl] + ')') + ' · 일지 ' + esc(ZHI_KO[p.zhi] + p.zhiEl + '(' + WX_HANJA[p.zhiEl] + ')') + '</span></div>' +
      '<div class="pl-chart__row"><b>월지</b><span>' + esc(res.monthLabel) + '</span></div>' +
      '<div class="pl-chart__row"><b>해</b><span>' + esc(p.yearGan + p.yearZhi + '(' + GAN_KO[p.yearGan] + ZHI_KO[p.yearZhi] + ')') + ' · ' + esc(p.animal + '띠') + '</span></div>' +
      (p.hourKnown
        ? '<div class="pl-chart__row"><b>시지</b><span>' + esc(p.timeZhi + '(' + ZHI_KO[p.timeZhi] + ') · ' + ZHI_ANIMAL[p.timeZhi] + '의 시 · ' + ZHI_WX[p.timeZhi] + '(' + WX_HANJA[ZHI_WX[p.timeZhi]] + ') 기운') + '</span></div>'
        : '<div class="pl-chart__row"><b>시지</b><span>태어난 시각을 몰라 시지는 보지 않았소</span></div>');

    return '<div class="scroll">' +
      '<div class="scroll__cord" aria-hidden="true"><span></span></div>' +
      '<div class="scroll__rod scroll__rod--top" aria-hidden="true"></div>' +
      '<article class="scroll__paper">' +
        '<header class="result__head reveal" style="--i:0">' +
          '<p class="result__eyebrow">사주 한 장 · 전생의 나</p>' +
          '<span class="result__theme">전생 한 장</span>' +
          '<p class="result__who">' + esc(who) + '</p>' +
          '<p class="pl-date">' + esc(p.gz + '(' + p.ko + ') · ' + res.el + '(' + res.elHanja + ') 기운 · ' + res.season + '의 달') + '</p>' +
        '</header>' +

        '<div class="pl-hero reveal" style="--i:1">' +
          '<span class="pl-hero__seal" style="--wx:' + WX_COLOR[a.el] + '" aria-hidden="true">' + esc(a.el) + '</span>' +
          '<p class="pl-hero__eyebrow">전생의 직업 · 前世</p>' +
          '<h2 class="pl-hero__title">' + esc(a.title) + '</h2>' +
          '<span class="pl-hero__hanja">' + esc(a.hanja) + '</span>' +
          '<span class="pl-hero__alias">별호 · ' + esc(res.alias) + '</span>' +
          '<p class="pl-hero__trait">' + esc(a.trait) + '</p>' +
        '</div>' +

        '<h3 class="sec-title reveal" style="--i:2">전생에서 남은 버릇<small>習慣</small></h3>' +
        '<div class="pl-cards">' +
          '<div class="pl-card pl-card--habit reveal" style="--i:2">' +
            '<span class="pl-card__label">남은 버릇</span>' +
            '<p>' + esc(a.habit) + '</p>' +
          '</div>' +
          '<div class="pl-card reveal" style="--i:3">' +
            '<span class="pl-card__label pl-card__label--gold">전생의 행운 물건</span>' +
            '<p><b>' + esc(a.lucky) + '</b> — 전생에 그대의 손때가 묻어 있던 물건이오. 현생에서도 이 물건을 곁에 두면 마음이 가라앉을 것이오.</p>' +
          '</div>' +
        '</div>' +
        (window.SAJU_AFF ? window.SAJU_AFF.html('pastlife', res.el) : '') +

        '<h3 class="sec-title reveal" style="--i:3">전생의 인연<small>緣</small></h3>' +
        '<div class="pl-bonds">' +
          '<div class="pl-bond pl-bond--good reveal" style="--i:4">' +
            '<div class="pl-bond__head"><span class="pl-bond__badge">찰떡 인연</span><span class="pl-bond__title">' + esc(res.bonds.good.title) + '</span></div>' +
            '<p>' + esc(res.bonds.good.text) + '</p>' +
          '</div>' +
          '<div class="pl-bond pl-bond--tiff reveal" style="--i:4">' +
            '<div class="pl-bond__head"><span class="pl-bond__badge">티격태격</span><span class="pl-bond__title">' + esc(res.bonds.tiff.title) + '</span></div>' +
            '<p>' + esc(res.bonds.tiff.text) + '</p>' +
          '</div>' +
        '</div>' +

        '<div class="ny-closing pl-lady reveal" style="--i:5">' +
          '<span class="ny-closing__lady" aria-hidden="true"><span class="mascot mascot--ny-closing"></span></span>' +
          '<div class="ny-closing__bubble">' +
            '<p class="ny-closing__name">달이 한마디</p>' +
            '<p>' + esc(res.say) + '</p>' +
          '</div>' +
        '</div>' +

        '<h3 class="sec-title reveal" style="--i:6">전생 명식<small>干支</small></h3>' +
        '<div class="pl-chart reveal" style="--i:6" aria-label="전생 명식 일주와 월지">' +
          '<div class="pl-glyphs">' + glyphHtml(p.gan, true, p.ganEl) + glyphHtml(p.zhi, false, p.zhiEl) + '</div>' +
          '<div class="pl-chart__body">' + chartRows + '</div>' +
        '</div>' +
        '<p class="pl-chart-note reveal" style="--i:6">' + esc(res.elLine) + ' 이 기운이 전생의 직업과 성격을 이끌었소. 같은 생년월일이면 늘 같은 전생이 나오오.</p>' +

        '<div class="result__actions reveal" style="--i:7">' +
          '<button class="btn btn--primary btn--sm" type="button" id="pl-btn-copy">결과 링크 복사</button>' +
          '<button class="btn btn--gold btn--sm" type="button" id="pl-btn-card">전생 카드 저장</button>' +
        '</div>' +
        '<div class="result__actions reveal" style="--i:7">' +
          '<button class="btn btn--ghost btn--sm" type="button" id="pl-btn-again">다시 보기</button>' +
          '<a class="btn btn--ghost btn--sm" href="index.html#fun">재미 운세 전체</a>' +
        '</div>' +
        (window.SajuFunnel ? window.SajuFunnel.html('pastlife') : '') +
        '<p class="ny-disclaimer reveal" style="--i:7">이 전생 풀이는 오락·참고용이에요. 일주·월지·오행은 lunar-javascript 만세력 값으로 계산했으나, 전생 인물과 문장은 창작한 참고용이며 실제 전생을 증명하지 않소. 의료·법률·투자 같은 중요한 결정의 근거로 삼지 마시오.</p>' +
      '</article>' +
      '<div class="scroll__rod scroll__rod--bottom" aria-hidden="true"></div>' +
      '<div class="scroll__knob" aria-hidden="true"></div>' +
    '</div>';
  }

  /* ============================================================
     1080×1350 전생 카드 (순수 canvas)
     ============================================================ */
  function renderCard(res) {
    var W = 1080, H = 1350;
    var cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    var g = cv.getContext('2d');
    var p = res.p, a = res.archetype;

    F.drawNightSky(g, W, H, { seed: F.seedFrom(res.seed + '|card'), horizon: 396 });
    var px = 60, py = 378, pw = 960, ph = 884;
    F.drawHanjiPanel(g, px, py, pw, ph);
    var cx = px + pw / 2;
    g.textAlign = 'center'; g.textBaseline = 'middle';

    // 제목 띠
    g.font = '800 28px ' + F.FONT_SANS;
    var pill = '전생 한 장';
    var pillW = g.measureText(pill).width + 58;
    F.rr(g, cx - pillW / 2, py + 24, pillW, 44, 22);
    g.fillStyle = '#b93a2b'; g.fill();
    g.fillStyle = '#ffffff';
    g.fillText(pill, cx, py + 47);

    // 이름
    g.fillStyle = '#2a2113';
    g.font = '800 44px ' + F.FONT_SERIF;
    g.fillText(F.fitText(g, (res.name ? res.name + ' 님' : '그대') + '의 전생', pw - 120), cx, py + 104);
    g.fillStyle = '#6a5c44';
    g.font = '600 20px ' + F.FONT_SANS;
    g.fillText('일주 ' + p.gz + '(' + p.ko + ') · ' + res.el + '(' + res.elHanja + ') 기운 · ' + res.season + '의 달', cx, py + 140);

    // 점선
    g.strokeStyle = 'rgba(140,108,52,0.35)'; g.lineWidth = 2;
    g.setLineDash([4, 8]);
    g.beginPath(); g.moveTo(px + 70, py + 166); g.lineTo(px + pw - 70, py + 166); g.stroke();
    g.setLineDash([]);

    // 원형 오행 씰
    F.rr(g, cx - 40, py + 188, 80, 80, 20);
    g.fillStyle = WX_COLOR[a.el]; g.fill();
    g.strokeStyle = 'rgba(245,238,220,0.6)'; g.lineWidth = 2;
    F.rr(g, cx - 34, py + 194, 68, 68, 15); g.stroke();
    g.fillStyle = '#f5eedc';
    g.font = '800 44px ' + F.FONT_SERIF;
    g.fillText(a.el, cx, py + 230);

    // 전생 직업
    g.fillStyle = '#2a2113';
    g.font = '800 52px ' + F.FONT_SERIF;
    g.fillText(F.fitText(g, a.title, pw - 140), cx, py + 314);
    g.fillStyle = '#a97f34';
    g.font = '700 24px ' + F.FONT_SERIF;
    g.fillText(a.hanja + ' · 별호 ' + res.alias, cx, py + 354);

    // 한 줄 성격
    g.fillStyle = '#43392a';
    g.font = '600 23px ' + F.FONT_SANS;
    var tl = F.wrapLines(g, a.trait, 800, 2);
    var ty = py + 396;
    tl.forEach(function (line, i) { g.fillText(line, cx, ty + i * 31); });

    // 점선
    g.strokeStyle = 'rgba(140,108,52,0.35)'; g.lineWidth = 2;
    g.setLineDash([4, 8]);
    g.beginPath(); g.moveTo(px + 70, py + 466); g.lineTo(px + pw - 70, py + 466); g.stroke();
    g.setLineDash([]);

    // 일주 글리프
    function drawGlyph(ch, isGan, el, x) {
      var bw = 130, bh = 92, by = py + 486;
      F.rr(g, x, by, bw, bh, 14);
      g.fillStyle = 'rgba(255,253,246,0.82)'; g.fill();
      g.lineWidth = 2; g.strokeStyle = WX_COLOR[el]; g.stroke();
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillStyle = '#2a2113';
      g.font = '800 48px ' + F.FONT_SERIF;
      g.fillText(ch, x + bw / 2, by + 36);
      g.fillStyle = WX_COLOR[el];
      g.font = '800 18px ' + F.FONT_SANS;
      g.fillText((isGan ? GAN_KO[ch] : ZHI_KO[ch]) + ' · ' + el + ' ' + WX_HANJA[el], x + bw / 2, by + 74);
    }
    drawGlyph(p.gan, true, p.ganEl, cx - 138);
    drawGlyph(p.zhi, false, p.zhiEl, cx + 8);
    g.fillStyle = '#43392a';
    g.font = '700 20px ' + F.FONT_SERIF;
    g.fillText('일주 ' + p.gz + '(' + p.ko + ') · 월지 ' + p.monthZhi + '(' + ZHI_ANIMAL[p.monthZhi] + '의 달)', cx, py + 604);

    // 남은 버릇
    F.rr(g, px + 60, py + 630, pw - 120, 122, 14);
    g.fillStyle = 'rgba(120,95,45,0.08)'; g.fill();
    g.lineWidth = 2; g.strokeStyle = 'rgba(140,108,52,0.4)'; g.setLineDash([6, 6]); g.stroke(); g.setLineDash([]);
    g.textAlign = 'left'; g.textBaseline = 'middle';
    g.fillStyle = '#b93a2b';
    g.font = '800 19px ' + F.FONT_SANS;
    g.fillText('전생에서 남은 버릇', px + 80, py + 654);
    g.fillStyle = '#2a2113';
    g.font = '700 21px ' + F.FONT_SERIF;
    var hl = F.wrapLines(g, a.habit, pw - 170, 2);
    hl.forEach(function (line, i) { g.fillText(line, px + 80, py + 686 + i * 28); });

    // 행운 물건 · 인연
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#a97f34';
    g.font = '800 19px ' + F.FONT_SANS;
    g.fillText('전생의 행운 물건', cx - 210, py + 782);
    g.fillText('찰떡 인연', cx + 170, py + 782);
    g.fillStyle = '#2a2113';
    g.font = '800 26px ' + F.FONT_SERIF;
    g.fillText(a.lucky, cx - 210, py + 816);
    g.fillText(res.bonds.good.el + '(' + res.bonds.good.elHanja + ') · ' + res.bonds.good.animal + '띠', cx + 170, py + 816);

    // 달이 한마디
    g.strokeStyle = 'rgba(140,108,52,0.35)'; g.lineWidth = 2;
    g.setLineDash([4, 8]);
    g.beginPath(); g.moveTo(px + 70, py + 846); g.lineTo(px + pw - 70, py + 846); g.stroke();
    g.setLineDash([]);
    g.fillStyle = '#43392a';
    g.font = '600 19px ' + F.FONT_SANS;
    g.fillText(F.fitText(g, res.say, pw - 160), cx, py + 858);

    F.drawFooter(g, W, '/pastlife.html');
    return cv;
  }

  /* ============================================================
     URL 쿼리
     ============================================================ */
  function buildQuery(o) {
    var p = new URLSearchParams();
    p.set('b', o.y + '-' + pad2(o.m) + '-' + pad2(o.d));
    if (o.calendar === 'lunar') { p.set('c', 'lunar'); if (o.leap) p.set('l', '1'); }
    if (o.hour !== null && o.hour !== undefined) p.set('h', String(o.hour));
    if (o.name) p.set('n', o.name);
    return p.toString();
  }
  function readQuery() {
    var p = new URLSearchParams(location.search);
    var b = F.parseDateStr(p.get('b'));
    if (!b) return null;
    var nv = (p.get('n') || '').trim().slice(0, 16);
    var o = { calendar: p.get('c') === 'lunar' ? 'lunar' : 'solar', leap: p.get('l') === '1', y: b.y, m: b.m, d: b.d, hour: null, name: nv };
    var hv = p.get('h');
    if (hv !== null && /^\d{1,2}$/.test(hv)) {
      var h = parseInt(hv, 10);
      if (h >= 0 && h <= 23) o.hour = h;
    }
    return o;
  }

  /* ============================================================
     화면 동작
     ============================================================ */
  var state = { res: null, o: null, shareUrl: '' };
  var HERO_LINE = '전생에 당신은 어떤 사람이었을까요? 생년월일을 알려주세요. 일주와 오행으로 전생의 한 장을 펼쳐 드릴게요.';

  function showErr(msg) {
    var el = document.getElementById('pl-form-error');
    if (!el) return;
    if (msg) { el.textContent = msg; el.hidden = false; } else { el.textContent = ''; el.hidden = true; }
  }
  function buildHourSelect() {
    var sel = document.getElementById('pl-hour');
    if (!sel) return;
    var html = '<option value="">시간 모름 · 시지 빼고 보기</option>';
    for (var h = 0; h < 24; h++) html += '<option value="' + h + '">' + h + '시</option>';
    sel.innerHTML = html;
  }
  function buildLunarSelects() {
    var ySel = document.getElementById('pl-lunar-y'), mSel = document.getElementById('pl-lunar-m'), dSel = document.getElementById('pl-lunar-d');
    if (!ySel) return;
    var yh = '', mh = '', dh = '';
    for (var y = 1900; y <= 2100; y++) yh += '<option value="' + y + '"' + (y === 1999 ? ' selected' : '') + '>' + y + '</option>';
    for (var m = 1; m <= 12; m++) mh += '<option value="' + m + '">' + m + '</option>';
    for (var d = 1; d <= 30; d++) dh += '<option value="' + d + '">' + d + '</option>';
    ySel.innerHTML = yh; mSel.innerHTML = mh; dSel.innerHTML = dh;
  }
  function setCalendarUI(cal) {
    var sf = document.getElementById('pl-field-solar'), lf = document.getElementById('pl-field-lunar');
    if (!sf || !lf) return;
    sf.hidden = cal !== 'solar';
    lf.hidden = cal !== 'lunar';
  }
  function readForm() {
    var calEl = document.querySelector('input[name="pl-calendar"]:checked');
    var cal = calEl ? calEl.value : 'solar';
    var name = (document.getElementById('pl-name').value || '').trim().slice(0, 16);
    var hv = document.getElementById('pl-hour').value;
    var hour = hv === '' ? null : parseInt(hv, 10);
    var o = { calendar: cal, name: name, hour: hour, leap: false, y: 0, m: 0, d: 0 };
    if (cal === 'solar') {
      var p = F.parseDateStr(document.getElementById('pl-birth-solar').value);
      if (!p) return { error: '태어난 날(양력)을 골라 주세요.' };
      o.y = p.y; o.m = p.m; o.d = p.d;
    } else {
      o.y = parseInt(document.getElementById('pl-lunar-y').value, 10);
      o.m = parseInt(document.getElementById('pl-lunar-m').value, 10);
      o.d = parseInt(document.getElementById('pl-lunar-d').value, 10);
      o.leap = !!document.getElementById('pl-lunar-leap').checked;
    }
    return o;
  }

  function showResult(res, o, scroll) {
    state.res = res; state.o = o;
    state.shareUrl = location.origin + location.pathname + '?' + buildQuery(o);

    var resultEl = document.getElementById('pl-result');
    resultEl.innerHTML = buildResultHtml(res);
    var landing = document.getElementById('pl-landing');
    if (landing) landing.hidden = true;
    var section = document.getElementById('pl-result-section');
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

    var btnCopy = document.getElementById('pl-btn-copy');
    var btnCard = document.getElementById('pl-btn-card');
    var btnAgain = document.getElementById('pl-btn-again');
    if (btnCopy) btnCopy.addEventListener('click', function () {
      F.copyText(state.shareUrl).then(function () { F.toast('결과 링크를 복사했어요!'); })
        .catch(function () { F.toast('링크를 복사하지 못했어요. 주소창의 주소를 복사해 주세요.'); });
    });
    if (btnCard) btnCard.addEventListener('click', function () {
      var cv;
      try { cv = renderCard(res); }
      catch (e) { F.toast('카드를 만들지 못했어요. 다시 한 번 눌러주세요.'); return; }
      var filename = 'saju-han-jang_pastlife_' + F.dateStamp() + '.png';
      F.saveCanvas(cv, filename, '전생의 나 — 사주 한 장', '전생의 나 · 사주 한 장', btnCard);
    });
    if (btnAgain) btnAgain.addEventListener('click', function () {
      try { history.replaceState(null, '', location.pathname); } catch (e) {}
      resultEl.innerHTML = '';
      section.hidden = true;
      if (landing) landing.hidden = false;
      document.body.classList.remove('has-result');
      F.markTalk(HERO_LINE);
      try { window.scrollTo({ top: 0, behavior: F.reduceMotion() ? 'auto' : 'smooth' }); } catch (e) { window.scrollTo(0, 0); }
      var nm = document.getElementById('pl-name'); if (nm) { try { nm.focus(); } catch (e) {} }
    });

    if (scroll !== false) {
      setTimeout(function () {
        try {
          var y = section.getBoundingClientRect().top + window.scrollY - 62;
          window.scrollTo({ top: Math.max(0, y), behavior: F.reduceMotion() ? 'auto' : 'smooth' });
        } catch (e) {}
      }, 70);
    }
  }

  function init() {
    var root = document.getElementById('pl-main');
    if (!root) return;

    buildHourSelect();
    buildLunarSelects();

    var cals = document.querySelectorAll('input[name="pl-calendar"]');
    for (var i = 0; i < cals.length; i++) {
      cals[i].addEventListener('change', function () { setCalendarUI(this.value); });
    }
    var form = document.getElementById('pl-form');
    if (form) form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      showErr('');
      var o = readForm();
      if (o.error) { showErr(o.error); return; }
      var err = validateInput(o);
      if (err) { showErr(err); return; }
      var res;
      try { res = calc(o); } catch (e) {
        showErr('전생을 계산하지 못했어요. 날짜를 다시 확인해 주세요.');
        return;
      }
      try { history.pushState(null, '', location.pathname + '?' + buildQuery(o)); } catch (e) {}
      showResult(res, o, true);
      if (F.Bgm) F.Bgm.pluck([392, 523.25, 659.25, 783.99]);
    });

    if (F.Bgm) F.Bgm.init();
    function upd() { document.body.classList.toggle('is-scrolled', window.scrollY > 24); }
    window.addEventListener('scroll', upd, { passive: true });
    upd();

    var q = readQuery();
    if (q) {
      var err0 = validateInput(q);
      if (!err0) {
        try {
          var res0 = calc(q);
          showResult(res0, q, false);
          return;
        } catch (e) {}
      }
    }
    F.markTalk(HERO_LINE);
  }

  window.SajuPastlife = {
    calc: calc, validate: validateInput, buildQuery: buildQuery, readQuery: readQuery,
    renderCard: renderCard, pillarsOf: pillarsOf, ARCHETYPES: ARCHETYPES, CHUNG: CHUNG, YUKHAP: YUKHAP,
    HELP_EL: HELP_EL, getState: function () { return state; }
  };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
  }
})();
