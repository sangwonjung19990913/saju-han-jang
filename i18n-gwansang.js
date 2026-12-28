/* 사주 한 장 — 조선 관상 한 장(gwansang.html) 다국어 사전 (EN / JA / ZH)
 * i18n.js 뒤에 defer 로 불러온다. 한국어는 gwansang.js / HTML 의 원문을 fallback 으로 쓴다.
 * 키는 모두 'gs.' 접두사 아래에 있고, 물꼬 배너(funnel.js)용 ny.funnel.* 도 함께 넣는다.
 */
(function () {
  'use strict';
  if (!window.SajuI18n) return;

  var EN = {
    title: 'One Joseon Face Reading — Physiognomy from a Photo | Saju Han Jang',
    desc: 'Read your face the Joseon way from one photo — your three zones (三停) and five features (五官) are measured right inside your browser and told as one Joseon-style face reading. Your photo is never uploaded or stored. Free, no login, for entertainment and reference only.',
    ogtitle: 'One Joseon Face Reading — a photo, one scroll | Saju Han Jang',
    ogdesc: 'Upload or snap a photo, and I will measure your three zones and five features and unroll a Joseon-style face reading. Your photo never leaves your device.',
    skip: 'Skip to the Joseon face reading',

    hero: {
      eyebrow: 'Saju Han Jang · Joseon Face Reading',
      name: 'Dari',
      line: 'One look at a face, and its grain shows. Upload a photo or take one — your photo never leaves this device, so rest easy.',
      title: 'One Joseon Face Reading',
      lede: 'Measuring the three zones of forehead, nose and chin, and the five features of eyes, nose, mouth and face shape —<br>unrolled as one Joseon-style face reading.'
    },
    points: {
      aria: 'What your Joseon face reading holds',
      1: 'Snap or choose a photo',
      2: 'Analyzed only on your device',
      3: 'Three zones & five features',
      4: 'A one-line face-reading name',
      5: 'Your 2027 lucky energy',
      6: 'Save the card as PNG'
    },
    upload: { title: 'One clear, front-facing photo' },
    privacy: {
      top: '<b>Your photo is analyzed only on this device — never stored or sent anywhere.</b><br>No server, no cloud: everything is measured inside this browser.',
      under: 'Your photo is analyzed only on this device — never stored or sent anywhere.'
    },
    cam: { label: 'Take a photo', sub: 'Use your camera right away' },
    file: { label: 'Choose a photo', sub: 'Pick a photo from your device' },
    demo: {
      btn: 'Try a sample',
      note: '※ The sample uses default proportions without a photo; a real photo will read differently.',
      banner: 'This reading is a sample from default proportions, with no photo. Upload a real photo and I will read it from your own proportions.',
      hint: 'Upload your own photo and I will draw the golden three-zone and five-feature lines right over it.'
    },
    tips: 'If no face is found, try again facing forward in good light, without a mask, sunglasses or hat.',
    noscript: 'Please turn on JavaScript in your browser to see your face reading.',
    cross: {
      aria: 'What to read next',
      saju: { title: 'Theme Saju · 6 kinds', sub: 'Landlord, Crypto, Love, Quitting and more →' },
      match: { title: 'Compatibility for Two', sub: 'See your pair in one scroll →' },
      pastlife: { title: 'My Past Life', sub: 'See your Joseon past life →' }
    },
    result: { label: 'Joseon Face Reading result' },
    who: { demo: 'Sample reading', photo: 'From your photo' },
    badge: {
      demo: 'Sample proportions · not a real photo analysis',
      photo: 'Photo analyzed · on this device only'
    },
    srcline: {
      demo: 'A sample read from default proportions, with no photo uploaded',
      photo: 'We counted {n} facial points — inside your browser only'
    },
    herocard: { kicker: 'One-line face reading' },
    sec: {
      sam: 'Three Zones (三停)<small>youth · middle · later years</small>',
      ogwan: 'The Five Features (五官)<small>eyes · nose · mouth · face shape</small>'
    },
    sam: {
      bararia: 'Three-zone ratio: upper {u}%, middle {m}%, lower {l}%',
      seg: { upper: 'Upper {v}%', middle: 'Middle {v}%', lower: 'Lower {v}%' },
      leg: {
        upper: '<b>Upper 上停</b>forehead to brows · youth',
        middle: '<b>Middle 中停</b>brows to nose tip · middle years',
        lower: '<b>Lower 下停</b>nose tip to chin · later years'
      },
      upper: {
        label: 'Upper zone (上停) leads',
        short: 'A broad brow — early years that plan with the head first',
        reading: 'From the forehead down to the brows, your upper zone sits wide. You sketch with your head first and wake your eyes early — the grain of a youth that sees before it leaps. Your thoughts run ahead, and so do your worries; now and then fold the map you have spread out and move your hands first, and fortune will hold on tighter.'
      },
      middle: {
        label: 'Middle zone (中停) leads',
        short: 'A proud nose — middle years built by your own hands',
        reading: 'From the brows to the tip of the nose, your middle zone stands tall. Yours is the grain of middle years that builds with your own hands and pushes through. You have the strength to finish what you start, so a big undertaking in midlife carries your kind of luck.'
      },
      lower: {
        label: 'Lower zone (下停) leads',
        short: 'A generous chin — long evenings and a long later life',
        reading: 'From nose tip to chin, your lower zone is ample. With a firm foundation beneath, people and wealth stay by your side as the years go on — the grain of a late harvest. You need not hurry; the evening light in your face lingers long, so set your heart on what lasts.'
      },
      even: {
        label: 'Balanced three zones',
        short: 'Three zones set evenly — the look of steady building',
        reading: 'Forehead, nose and chin — your three zones sit in even measure. Morning, noon and evening, nothing tips far; yours is the grain that stacks up steadily. You may bloom later than others, but your roots run deep and you hold well what you have earned.'
      }
    },
    part: { eye: 'Eyes', nose: 'Nose', mouth: 'Mouth', face: 'Face shape' },
    measure: {
      eye: 'width : height ≈ {r}:1 · eye-corner tilt {t}°',
      nose: 'bridge length : width ≈ {r}:1',
      mouth: 'mouth width {r}× nose · corner lift {t}°',
      face: 'height : width ≈ {r}:1 · jaw-width ratio {j}'
    },
    eye: {
      up: {
        label: 'Eyes with corners gently raised',
        card: 'Lifted eye corners — the look of keen bonds',
        reading: 'Your eye corners lift just a little. You read people\'s hearts well and notice quickly — the grain of keen, capable bonds. You reach out first to those who draw you, and if you do not rush, a bond that lasts will come.'
      },
      down: {
        label: 'Eyes with corners softly falling',
        card: 'Softly lowered eye corners — a tender look in love',
        reading: 'Your eye corners fall softly. You have a broad heart that makes room for people — a tender grain. Yet you find it hard to say no and carry the load alone; now and then it is all right to say no.'
      },
      even: {
        label: 'Eyes level, leaning to neither side',
        card: 'Level eyes — a bond that keeps close for long',
        reading: 'Your eyes sit even, leaning neither way. You look at people calmly and for a long time — a steady grain. More than a spark that flares for a moment, you suit a bond that stays by your side.'
      },
      ratio: {
        long: 'Wide, level eyes — the kind that look far ahead.',
        round: 'Round, deep eyes — the kind that burrow into one thing.',
        even: 'Width and height well matched — eyes that take in the wide view and the detail alike.'
      }
    },
    nose: {
      long: {
        label: 'A long, clear nose bridge',
        card: 'Long clear bridge — the drive to dig a well deep',
        reading: 'Your nose bridge is long, its width neat. Yours is the drive that digs a well straight down along your own road. Once you set a direction you rarely turn it, and in quiet accumulation your vessel finally fills — a nose of earned wealth.'
      },
      wide: {
        label: 'A broad, generous nose tip',
        card: 'Broad generous tip — a vessel for wealth in large measure',
        reading: 'Compared with its length your nose is generous in width, with a full, round tip. A vessel that holds wide and earns in big measure. You do not chase small gains but keep your eye on the long road, and in time your granary fills.'
      },
      even: {
        label: 'An even, upright bridge',
        card: 'Even upright bridge — a vessel that does not leak',
        reading: 'The length and width of your nose bridge sit even and neat. You do what is yours calmly, and what comes in you keep so it does not leak. Rather than large greed, saving a fitting amount month by month suits this face well.'
      }
    },
    mouth: {
      up: {
        label: 'A smiling mouth with lifted corners',
        card: 'Lifted corners — words that call people in',
        reading: 'The corners of your mouth lift just so. Your words invite people and your smile draws bonds near — the grain of expression. Whatever you say lands kindly, so a place that deals with people and trade carries luck for you.'
      },
      down: {
        label: 'A composed mouth with calmly lowered corners',
        card: 'A composed mouth — words kept few and given weight',
        reading: 'Your mouth corners rest calmly downward. You keep your words few and give them weight. Quiet on the surface, you are straight and sincere within; in time people come to trust and entrust things to you.'
      },
      even: {
        label: 'An even mouth, leaning neither way',
        card: 'An even mouth — small promises kept to the letter',
        reading: 'Your mouth corners sit level, leaning neither way. You hold expression back yet say what must be said — heart and words in equal parts. Trust builds not from grand promises but from small ones kept to the letter.'
      },
      width: {
        wide: 'A wide mouth — a broad field for meeting people.',
        narrow: 'A neat, compact mouth — a grain that goes deep with one or two people.',
        even: 'Mouth width balanced with your nose — your vessel of speech is well proportioned.'
      }
    },
    face: {
      oval: {
        nick: 'Moonlit Scholar',
        label: 'Oval — a smooth, well-measured outline',
        card: 'Oval · smooth outline',
        reading: 'Oval — your outline is smooth and your length well measured. You fit in anywhere and look refined in any seat, giving a pleasant, trustworthy impression. Whatever the room, you earn trust without fuss.'
      },
      round: {
        nick: 'Harvest Full Moon',
        label: 'Round — softly risen cheeks and a gentle jawline',
        card: 'Round · a bountiful full moon',
        reading: 'Round — your cheeks rise softly and your jawline is gentle. A bountiful, warm impression: people speak to you first and want you near. A fullness like the full moon calls in wealth and the affection of others.'
      },
      square: {
        nick: 'Solid Bedrock',
        label: 'Square — a straight jawline and firm frame',
        card: 'Square · firm frame',
        reading: 'Square — your jawline is straight and your frame firm. A resolute look that decides clearly and carries responsibility; you do not waver even when given something big. You build trust through deeds more than words.'
      },
      long: {
        nick: 'Tall Brush Scholar',
        label: 'Long — a long, composed vertical outline',
        card: 'Long · a scholar\'s outline',
        reading: 'Long — your face runs long and your outline is composed. A scholarly look with deep thought and a far-reaching eye — the face that digs one well for a long time. If you are not hurried, you earn a name in learning or craft.'
      }
    },
    tone: {
      upper: { tone: 'Calm', role: 'Strategist' },
      middle: { tone: 'Steady', role: 'Pioneer' },
      lower: { tone: 'Generous', role: 'Keeper' },
      even: { tone: 'Composed', role: 'Balancer' }
    },
    nick: { line1: '{tone} {role},', line2: 'a {nick}' },
    gi: {
      label: '2027 丁未 — the energy that suits you',
      oval: {
        name: 'Spirit of Moonlight',
        title: 'Spirit of Moonlight · Water (水)',
        cardTitle: '2027 energy · 水 Moonlight',
        line: 'In 2027, keep an indigo or silver trinket close, and take a short walk on a moonlit evening. A slow evening calls fortune in.',
        tip: 'Colors: indigo · silver grey / Items: handkerchief · glass cup'
      },
      round: {
        name: 'Spirit of Hanji Paper',
        title: 'Spirit of Hanji · Earth (土)',
        cardTitle: '2027 energy · 土 Hanji',
        line: 'In 2027, open your morning with a warm cup of tea and a trinket of soft yellow hanji hue. A quiet morning calls fortune in.',
        tip: 'Colors: hanji cream · ochre / Items: teacup · leather notebook'
      },
      square: {
        name: 'Spirit of Brass',
        title: 'Spirit of Brass · Metal (金)',
        cardTitle: '2027 energy · 金 Brass',
        line: 'In 2027, keep a brass or silver trinket by your wallet, and settle decisions in the morning. A clear head calls fortune in.',
        tip: 'Colors: silver · white / Items: brass keyring · metal pen'
      },
      long: {
        name: 'Spirit of the Pine',
        title: 'Spirit of the Pine · Wood (木)',
        cardTitle: '2027 energy · 木 Pine',
        line: 'In 2027, bring one small green plant to your desk, and start new things in the morning. An outward-reaching spirit calls fortune in.',
        tip: 'Colors: blue · green / Items: potted plant · wooden pen'
      }
    },
    closing: {
      name: 'A word from Dari',
      upper: 'Your look plans with the head first — so in 2027, fold the map once and let your hands move first. Your nature is the map; the road is made by walking.',
      middle: 'Your look builds with your own hands — so in 2027, take one thing you have started and finish it to the end. Your nature is the seed; the fruit ripens through your own sweat.',
      lower: 'Your look has a long evening — so in 2027, do not hurry; choose what will last. Your nature is a wide yard; the feast may be laid out slowly.',
      even: 'Your three zones sit even — so in 2027, gather your heart on one thing. Your nature is a long road; the steps are yours to take.'
    },
    photoopt: {
      label: 'Put my photo on the card too <small>(default: an illustrated card without a photo)</small>',
      desc: 'Even with your photo, the card is drawn only on this device and sent nowhere. Leave it unchecked to save an illustrated card drawn from your proportions.'
    },
    lineopt: {
      label: 'Also draw the golden three-zone & five-feature lines on the card photo <small>(adds the guide lines to the photo card)</small>'
    },
    btn: {
      card: 'Save my face-reading card (PNG)',
      again: 'Try another photo',
      funall: 'All fun readings',
      themes: 'Theme sajus'
    },
    disclaimer: 'This face reading is for fun and reference only. It is written from the proportions of your photo\'s face for entertainment; it does not judge or score appearance and does not predict your future. Please do not use it as a basis for important decisions such as medical, legal or investment matters.',
    pdf: {
      kicker: 'Joseon Face Reading · Detailed Report',
      title: 'My detailed face-reading report (10-page PDF)',
      desc: 'A tailored 10-page report — three zones, five features, five elements and 2027 advice · early bird for the first 20: ₩4,900 (regular ₩9,900)',
      coverAlt: 'Cover preview of the detailed face-reading report',
      sample: 'Preview the sample PDF',
      cta: 'Request it for ₩4,900',
      langnote: '※ The detailed PDF report is currently available in Korean only.',
      note: '※ The photo used for analysis is permanently deleted right after the report is sent. (For entertainment and reference, based on traditional physiognomy.)'
    },
    modal: {
      kicker: 'Joseon Face Reading · Detailed Report',
      title: 'Payment is almost ready!',
      text: 'Automatic payment is not open yet. If you would like a detailed report, leave a note of interest — I will tell you first when it opens.',
      note: '※ Right now there is no payment and no personal data collected. You can leave your interest only through the anonymous feedback form.',
      feedback: 'Leave a note of interest →',
      close: 'Close'
    },
    ov: {
      title: 'Golden three-zone & five-feature lines',
      toggleOn: 'Hide lines',
      toggleOff: 'Show lines',
      aria: 'Three-zone and five-feature guide lines drawn over my photo',
      privacy: 'Your photo never leaves this device · nothing is sent to a server',
      zone: { upper: 'Upper', middle: 'Middle', lower: 'Lower' }
    },
    status: {
      filetype: 'Only image files (JPG, PNG and so on) can be uploaded.',
      toobig: 'That photo is too large. Please try one under 30 MB.',
      reading: 'Looking over your photo… it does not leave this device.',
      waking: 'Waking the eye of physiognomy… this takes a moment only the first time.',
      measuring: 'Measuring the lines of your face…',
      noface: 'I could not find a face in that photo. Please try again facing forward, in good light, without a mask, sunglasses or hat.',
      badmetrics: 'I could not measure your facial proportions. Please try a front-facing photo again.',
      modelfail: 'I could not load the eye of physiognomy (the analysis model). Please check your internet connection and try again. Your photo was not sent anywhere.',
      imgfail: 'This browser cannot open that photo. Please try a JPG or PNG image.'
    },
    toast: { cardfail: 'Could not make the card. Please tap again.' },
    card: {
      pill: 'Joseon Face Reading',
      samTitle: 'Three zones (三停)',
      samSub: 'Upper · Middle · Lower = youth · mid · later',
      seg: { upper: 'Upper', middle: 'Middle', lower: 'Lower' },
      footDemo: 'Sample default proportions · not a real photo analysis · for fun & reference',
      footPhoto: 'Photo analyzed and composed on this device only · for fun & reference',
      footArt: 'Photo analyzed on this device only · illustrated card without photo · for fun & reference'
    },
    footer: {
      disclaimer: 'This face reading is for entertainment and reference only. It does not judge or score appearance, nor is it a basis for important decisions such as medical, legal or investment matters.',
      meta: 'Photos analyzed on your device only, never stored · Face analysis MediaPipe (Apache 2.0) · Result-based item guides are Coupang Partners affiliate links (disclosure shown) · Visitor analytics Google Analytics · © Saju Han Jang'
    }
  };

  var JA = {
    title: '朝鮮観相 一枚 — 写真で見る顔相 | 四柱一枚',
    desc: '写真一枚で読む朝鮮風の観相 — おでこ・眉・鼻・あごの三停（三停）と、目・鼻・口・顔型の五官をブラウザの中だけで測り、朝鮮風の観相一枚に読み解きます。写真はサーバーへ送信・保存されません。無料・ログイン不要・娯楽参考用。',
    ogtitle: '朝鮮観相 一枚 — 写真で見る顔相 | 四柱一枚',
    ogdesc: '写真を一枚アップロードするか撮るだけで、三停と五官をはかり、朝鮮風の観相を一枚ひらきます。写真は端末の外へ出ません。',
    skip: '朝鮮観相の本文へスキップ',

    hero: {
      eyebrow: '四柱一枚 · 朝鮮観相',
      name: 'ダリ',
      line: '顔を一枚見れば、その人の気の流れが見えてきます。写真を撮るか選んでみてください。写真はこの端末の外へは出ませんから、ご安心を。',
      title: '朝鮮観相 一枚',
      lede: 'おでこ・鼻・あごの三停（三停）と、目・鼻・口・顔型の五官をはかり、<br>朝鮮風の観相一枚に読み解きます。'
    },
    points: {
      aria: '朝鮮観相 一枚に込められたもの',
      1: '写真を撮る・選ぶ',
      2: '端末の中だけで分析',
      3: '三停・五官の比率',
      4: '一行の観相あだ名',
      5: '2027年に合う気',
      6: 'カードPNG保存'
    },
    upload: { title: '顔がよく写った正面の写真一枚' },
    privacy: {
      top: '<b>アップロードした写真は端末の中だけで分析され、どこにも保存・送信されません。</b><br>サーバーもクラウドも通らず、このブラウザの中だけで計算します。',
      under: 'アップロードした写真は端末の中だけで分析され、どこにも保存・送信されません。'
    },
    cam: { label: '写真を撮る', sub: 'スマホのカメラでそのまま撮影' },
    file: { label: '写真を選ぶ', sub: '端末にある写真をアップロード' },
    demo: {
      btn: 'サンプルで試す',
      note: '※ サンプルは写真なしで基本比率を先に見る読みで、実際の写真分析とは異なります。',
      banner: 'この読みは写真なしで基本比率を味わうサンプルです。実際の写真を上げていただければ、その顔の比率で改めて読んでみせます。',
      hint: '実際の写真を上げていただければ、写真の上に金色の三停・五官の基準線を引いて見せます。'
    },
    tips: '顔が検出されないときは、正面を向き、明るい場所で、マスク・サングラス・帽子を外した写真でもう一度お試しください。',
    noscript: '観相を見るにはブラウザでJavaScriptを有効にしてください。',
    cross: {
      aria: '次に読むとぴったりの四柱',
      saju: { title: 'テーマ四柱 6種', sub: '大家・コイン・ご縁・退職など6種 →' },
      match: { title: '二人の相性', sub: '相性一枚を見る →' },
      pastlife: { title: '前世の私', sub: '朝鮮の前世を見る →' }
    },
    result: { label: '朝鮮観相 一枚の結果' },
    who: { demo: 'サンプル観相', photo: '写真で見た観相' },
    badge: {
      demo: 'サンプル比率のプレビュー・実際の写真分析ではありません',
      photo: '写真分析・端末の中だけで処理'
    },
    srcline: {
      demo: '写真を上げずに基本比率で味わうサンプルです',
      photo: '顔の特徴点{n}個をブラウザの中だけで数えました'
    },
    herocard: { kicker: '一行観相' },
    sec: {
      sam: '三停の比率<small>初年・中年・晩年</small>',
      ogwan: '五官の気配<small>目・鼻・口・顔型</small>'
    },
    sam: {
      bararia: '三停の比率：上停{u}%、中停{m}%、下停{l}%',
      seg: { upper: '上停 {v}%', middle: '中停 {v}%', lower: '下停 {v}%' },
      leg: {
        upper: '<b>上停</b>額〜眉・初年',
        middle: '<b>中停</b>眉〜鼻先・中年',
        lower: '<b>下停</b>鼻先〜あご先・晩年'
      },
      upper: {
        label: '上停 優勢',
        short: '額が広く、頭で先に描く初年の相',
        reading: '額から眉まで、上停がゆったりと座っています。頭で先に思い描き、早くから目を開く初年の流れ。考えが先走れば心配も先走りますが、たまには広げた地図を畳んで、まず手を動かしてみると運がいっそう寄り添います。'
      },
      middle: {
        label: '中停 優勢',
        short: '鼻が高く、手で成す中年の相',
        reading: '眉から鼻先まで、中停が高く立っています。手を動かして自ら拓き、押し切って成す中年の流れ。始めたことを最後までやり遂げる力がありますから、中年に大きな勝負を起こす運があります。'
      },
      lower: {
        label: '下停 優勢',
        short: 'あごがゆったり、夕暮れの長い晩年の相',
        reading: '鼻先からあごまで、下停がゆったりしています。下が支えてくれるので、年を重ねるほど人と財がそばに残る晩年の流れ。急がなくても夕日の光が長く差す相ですから、長く続くものに心を置いてください。'
      },
      even: {
        label: '三停 均衡',
        short: '三停が均等に座る、堅実さの相',
        reading: '額・鼻・あご、三停が均等に座っています。朝・昼・夕、どのときも大きく傾かず、こつこつ積み上げる流れ。人より遅く咲いても根が深く実り、一度得たものは手放しにくい相です。'
      }
    },
    part: { eye: '目元', nose: '鼻筋・鼻先', mouth: '口元', face: '顔型' },
    measure: {
      eye: '横：縦 約 {r}:1・目尻の傾き {t}°',
      nose: '鼻筋の長さ：幅 約 {r}:1',
      mouth: '口の幅 鼻の{r}倍・口角の上がり {t}°',
      face: '縦：横 約 {r}:1・あご幅比 {j}'
    },
    eye: {
      up: {
        label: '目尻がすっと上がった目元',
        card: '目尻の上がった、しっかり者のご縁',
        reading: '目尻が少し上がっています。人の心をよく読み、仕事の機微にも気づく、しっかり者のご縁の流れ。惹かれる人には先に手を伸ばし、急がなければ長く続くご縁に出会えます。'
      },
      down: {
        label: '目尻がやわらかく下がった目元',
        card: '目尻の下がった、やさしいご縁',
        reading: '目尻がやわらかく下がっています。心が広く人を包み込むやさしい流れ。ただ断れずに荷をひとりで背負うこともありますから、たまには「いいえ」と言っても大丈夫です。'
      },
      even: {
        label: 'どちらにも傾かない均整の目元',
        card: '均整の目元、長くそばにいるご縁',
        reading: '目元がどちらにも寄らず均整がとれています。人を淡々と長く見つめる安定した流れ。一瞬きらめくご縁よりも、長くそばにいてくれるご縁がよく合います。'
      },
      ratio: {
        long: '横に長くすっきりした目で、遠くを見通す目です。',
        round: '丸く深い目で、一つのところを掘り下げる目です。',
        even: '横と縦のつり合いがよく、広く見る目と掘り下げる目を兼ねています。'
      }
    },
    nose: {
      long: {
        label: '長く通った鼻筋',
        card: '長く通った鼻筋、井戸を掘る推進力',
        reading: '鼻筋が長く、幅は端正です。自分の道をまっすぐ井戸を掘るように進む推進力の流れ。一度決めた方向はそう曲げませんから、黙々と積み、やがて器が満ちる財の相です。'
      },
      wide: {
        label: '広くゆったりした鼻先',
        card: '広くゆったりした鼻先、太く稼ぐ財の器',
        reading: '長さに比べて幅がゆったりし、鼻先がふっくらしています。広く受け止めて太く稼ぐ財の器の流れ。小さな利に追われず大きな道を見るので、長く見れば蔵が満ちる相です。'
      },
      even: {
        label: '均整のとれたまっすぐな鼻筋',
        card: '均整の鼻筋、漏れない財の器',
        reading: '鼻筋の長さと幅が均整よくまっすぐです。任されたことを淡々とこなし、入ってくる財も漏れないように守る流れ。大きな欲より、一か月ずつ程よく貯めるほうがこの相によく合います。'
      }
    },
    mouth: {
      up: {
        label: '口角が上がった笑う口元',
        card: '口角の上がった笑う口元、人を呼ぶ言葉',
        reading: '口角が少し上がっています。言葉が人を呼び、笑みがご縁を引き寄せる表現の流れ。何を言っても心地よく届くので、商いと人と接する場に福があります。'
      },
      down: {
        label: '口角が静かに下がった端正な口元',
        card: '端正な口元、言葉を惜しみ重みを乗せる流れ',
        reading: '口角が静かに下がっています。言葉を惜しみ、重みをもって話す流れ。外には静かでも中はまっすぐで真心があり、長く見れば人が信じて任せる口元です。'
      },
      even: {
        label: 'どちらにも傾かない均整の口元',
        card: '均整の口元、小さな約束を必ず守る流れ',
        reading: '口角がどちらにも傾かず均整です。表現は控えめにしつつ言うべきことは言う、真心と言葉が半々の流れ。大きな約束より小さな約束を必ず守るところで信頼を積む相です。'
      },
      width: {
        wide: '口が広く構えて、人と広く出会う社交の盤です。',
        narrow: '口が端正に構えて、一二人と深く付き合う流れです。',
        even: '口の幅が鼻と釣り合い、言葉の器が均整のとれたほうです。'
      }
    },
    face: {
      oval: {
        nick: '月明かりの書生',
        label: '卵型 — なめらかで程よい輪郭',
        card: '卵型・なめらかな輪郭',
        reading: '卵型 — 輪郭がなめらかで、上下の長さも程よいです。どこに置いても調和して品よく見え、人柄のよい印象を与える顔型。どんな席でも無理なく信頼を得る相です。'
      },
      round: {
        nick: '十五夜の満月',
        label: '丸型 — やわらかな頬とゆるやかなあご線',
        card: '丸型・福々しい満月',
        reading: '丸型 — 頬がやわらかく上がり、あご線もゆるやかです。福々しく情の厚い印象で、人から先に話しかけられ、そばに置きたくなる顔型。満月のようなゆとりが財と人の縁を呼ぶ相です。'
      },
      square: {
        nick: '盤石の岩',
        label: '角型 — まっすぐなあご線と硬い骨格',
        card: '角型・硬い骨格',
        reading: '角型 — あご線がまっすぐで骨格が硬いです。決断が固く責任を負う強さのある印象で、大きなことを任されても揺れない顔型。言葉より行動で信頼を積む相です。'
      },
      long: {
        nick: '長筆の文人',
        label: '長型 — 長く端正な縦の輪郭',
        card: '長型・書生のような輪郭',
        reading: '長型 — 顔の縦が長く、輪郭が端正です。考えが深く目が遠くまで届く書生のような印象で、一つの井戸を長く掘り続ける顔型。急がなければ学問や技芸で名を得る相です。'
      }
    },
    tone: {
      upper: { tone: '穏やかな', role: '戦略家' },
      middle: { tone: '着実な', role: '開拓者' },
      lower: { tone: 'おおらかな', role: '大器' },
      even: { tone: '淡々とした', role: '均衡家' }
    },
    nick: { line1: '{tone}{role}型、', line2: '{nick}の相' },
    gi: {
      label: '2027 丁未年、合う気',
      oval: {
        name: '月明かりの気',
        title: '月明かりの気・水',
        cardTitle: '2027年に合う気・水 月明かり',
        line: '2027年は藍色・銀色の小物をそばに置き、月の出た夕暮れに少し歩いてみてください。ゆっくりした夕べが福を呼び込みます。',
        tip: '合う色：藍色・銀鼠色／小物：ハンカチ・ガラスの杯'
      },
      round: {
        name: '韓紙の気',
        title: '韓紙の気・土',
        cardTitle: '2027年に合う気・土 韓紙',
        line: '2027年は黄みのある韓紙色の小物と温かいお茶で朝を始めてみてください。静かな朝が福を呼び込みます。',
        tip: '合う色：韓紙色・黄土色／小物：茶碗・革の手帳'
      },
      square: {
        name: '真鍮の気',
        title: '真鍮の気・金',
        cardTitle: '2027年に合う気・金 真鍮',
        line: '2027年は真鍮・銀色の小物を財布のそばに置き、決めることは午前のうちに。はっきりした頭が福を呼び込みます。',
        tip: '合う色：銀色・白色／小物：真鍮のキーホルダー・金属のペン'
      },
      long: {
        name: '松の気',
        title: '松の気・木',
        cardTitle: '2027年に合う気・木 松',
        line: '2027年は机の上に小さな緑の鉢を一つ置き、新しいことは午前中に始めてみてください。伸びていく気が福を呼び込みます。',
        tip: '合う色：青・緑／小物：鉢植え・木のペン'
      }
    },
    closing: {
      name: 'ダリのひとこと',
      upper: '頭で先に描く相と言いましたから、2027年は描いた地図を一度畳んで、まず手を動かしてみてください。生まれ持った流れは地図、道は歩いてつけるものです。',
      middle: '手で成す相と言いましたから、2027年は始めてある仕事を一つ、最後まで仕上げてみてください。生まれ持った流れは種、実は汗で結ぶものです。',
      lower: '夕暮れの長い相と言いましたから、2027年は急がず、長く続くものを選んでみてください。生まれ持った流れは庭、宴はゆっくり整えてもよいのです。',
      even: '三停の均整した相と言いましたから、2027年は一つに心を集めてみてください。生まれ持った流れは長く、歩みは自ら踏み出すものです。'
    },
    photoopt: {
      label: 'カードに自分の写真も一緒に入れる <small>（基本は写真なしのイラストカード）</small>',
      desc: '写真を入れても、カードの絵はこの端末の中だけで作られ、どこにも送られません。チェックしなければ、顔の比率から描いたイラストカードとして保存されます。'
    },
    lineopt: {
      label: 'カードの写真に金色の三停・五官の線も一緒に入れる <small>（写真カードに基準線を引きます）</small>'
    },
    btn: {
      card: '自分の観相カードを保存（PNG）',
      again: '別の写真を見る',
      funall: 'お楽しみ占い一覧',
      themes: 'テーマ四柱を見る'
    },
    disclaimer: 'この観相は娯楽・参考のためのものです。写真の顔の比率から楽しみとして読む文章であり、外見を評価したり点数をつけたりするものではありません。未来を断定しないので、医療・法律・投資など重要な判断の根拠にはしないでください。',
    pdf: {
      kicker: '朝鮮観相・詳しい鑑定書',
      title: '私の顔の詳しい観相鑑定書（10ページPDF）',
      desc: '三停・五官・五行・2027丁未年の助言まで10ページのオーダーメイド鑑定書・先着20名アーリーバード4,900ウォン（定価9,900ウォン）',
      coverAlt: '朝鮮観相 詳しい鑑定書の表紙プレビュー',
      sample: 'サンプルPDFを見る',
      cta: '4,900ウォンで申し込む',
      langnote: '※ 詳しい鑑定書PDFの本文は現在韓国語のみです。',
      note: '※ 分析用の写真はレポート送付後すぐ永久破棄されます。（伝統観相学に基づく娯楽・参考用）'
    },
    modal: {
      kicker: '朝鮮観相・詳しい鑑定書',
      title: 'お支払いの準備中です！',
      text: 'まだ自動決済はひらく前です。鑑定書を受け取ってみたければ、ご意向を残してください——ひらくとき、いちばん先にお知らせします。',
      note: '※ いまは決済も個人情報の収集も行いません。ご意向は匿名のご意見フォームからのみ残せます。',
      feedback: '意向を残す →',
      close: '閉じる'
    },
    ov: {
      title: '写真の上の金色の三停・五官線',
      toggleOn: '線を消す',
      toggleOff: '線を見る',
      aria: '自分の写真の上に描いた三停・五官の基準線',
      privacy: '写真はこの端末の外へ出ません・サーバー送信なし',
      zone: { upper: '上停', middle: '中停', lower: '下停' }
    },
    status: {
      filetype: '写真ファイル（JPG・PNGなど）だけを上げられます。',
      toobig: '写真が大きすぎます。30MB以下の写真でもう一度お試しください。',
      reading: '写真を眺めています…写真はこの端末の外へ出ません。',
      waking: '観相の目を開いています…最初の一度だけ少し時間がかかります。',
      measuring: '顔の気配をはかっています…',
      noface: '写真から顔が見つかりませんでした。正面を向き、明るい場所で、マスク・サングラス・帽子を外した写真でもう一度撮ってみてください。',
      badmetrics: '顔の比率をはかれませんでした。正面の写真でもう一度お試しください。',
      modelfail: '観相の目（分析モデル）を読み込めませんでした。インターネット接続を確認してもう一度お試しください。上げた写真はどこにも送っていません。',
      imgfail: 'この写真はブラウザで開けません。JPG・PNGの写真でもう一度お試しください。'
    },
    toast: { cardfail: 'カードを作れませんでした。もう一度押してください。' },
    card: {
      pill: '朝鮮観相 一枚',
      samTitle: '三停の比率',
      samSub: '上停・中停・下停＝初年・中年・晩年',
      seg: { upper: '上停', middle: '中停', lower: '下停' },
      footDemo: 'サンプル基本比率・実際の写真分析ではありません・娯楽参考用',
      footPhoto: '写真は端末の中だけで分析・合成・娯楽参考用',
      footArt: '写真は端末の中だけで分析・写真なしイラストカード・娯楽参考用'
    },
    footer: {
      disclaimer: 'この観相は娯楽・参考のためのものです。外見を評価したり点数をつけたりする文章ではなく、医療・法律・投資など重要な判断の根拠にはなりません。',
      meta: '写真は端末の中だけで分析・保存なし・顔分析 MediaPipe (Apache 2.0)・結果別グッズ案内はCoupangパートナーズ提携リンク（PR表記あり）・アクセス解析 Google Analytics・© 四柱一枚'
    }
  };

  var ZH = {
    title: '朝鲜观相一张 — 用照片看面相 | 四柱一张',
    desc: '一张照片，读一幅朝鲜风观相——额头、眉、鼻、下巴的三停，与眼、鼻、口、脸型的五官，只在浏览器里分析，写成一卷朝鲜风观相。照片不会上传或保存到服务器。免费、无需登录，仅供娱乐参考。',
    ogtitle: '朝鲜观相一张 — 用照片看面相 | 四柱一张',
    ogdesc: '上传或拍一张照片，我便量出三停五官，展成一卷朝鲜风观相。照片不会离开你的设备。',
    skip: '跳到朝鲜观相正文',

    hero: {
      eyebrow: '四柱一张 · 朝鲜观相',
      name: '达丽',
      line: '一张脸，便看得出一个人的气韵。拍一张或传一张照片来吧——照片不会离开这台设备，请放心。',
      title: '朝鲜观相一张',
      lede: '量一量额头、鼻、下巴的三停（三停），再看眼、鼻、口、脸型的五官，<br>为你写成一卷朝鲜风观相。'
    },
    points: {
      aria: '朝鲜观相一张里有什么',
      1: '拍照·选照片',
      2: '只在设备内分析',
      3: '三停·五官比例',
      4: '一句观相昵称',
      5: '2027 合拍的气运',
      6: '保存卡片 PNG'
    },
    upload: { title: '一张正脸清晰的照片' },
    privacy: {
      top: '<b>上传的照片只在设备内分析，绝不保存、绝不上传。</b><br>不经过服务器，也不经过云端，只在你的浏览器里计算。',
      under: '上传的照片只在设备内分析，绝不保存、绝不上传。'
    },
    cam: { label: '拍照', sub: '直接用手机相机拍' },
    file: { label: '选择照片', sub: '从设备里选一张照片' },
    demo: {
      btn: '先用示例试看',
      note: '※ 示例不传照片，只用默认比例先看一看，与真实照片的分析不同。',
      banner: '这份解读是没传照片、用默认比例先尝的示例。上传真实照片，就按你的脸部比例重新解读。',
      hint: '上传真实照片，我会把金色的三停·五官线画在你的照片上。'
    },
    tips: '如果没识别到脸，请正对镜头、在明亮处、摘掉口罩·墨镜·帽子后再试一次。',
    noscript: '要看观相，请在浏览器里开启 JavaScript。',
    cross: {
      aria: '接着看正合适的八字',
      saju: { title: '主题八字 6种', sub: '房产主·币圈·姻缘·离职等 6 种 →' },
      match: { title: '两人合盘', sub: '看一卷合盘 →' },
      pastlife: { title: '前世的我', sub: '看朝鲜前世 →' }
    },
    result: { label: '朝鲜观相一张结果' },
    who: { demo: '示例观相', photo: '照片所看观相' },
    badge: {
      demo: '示例比例预览 · 非真实照片分析',
      photo: '照片分析 · 只在设备内处理'
    },
    srcline: {
      demo: '没有上传照片，用默认比例先尝个鲜',
      photo: '在浏览器里数了 {n} 个面部特征点'
    },
    herocard: { kicker: '一句观相' },
    sec: {
      sam: '三停比例<small>早年 · 中年 · 晚年</small>',
      ogwan: '五官之相<small>眼 · 鼻 · 口 · 脸型</small>'
    },
    sam: {
      bararia: '三停比例：上停 {u}%、中停 {m}%、下停 {l}%',
      seg: { upper: '上停 {v}%', middle: '中停 {v}%', lower: '下停 {v}%' },
      leg: {
        upper: '<b>上停</b>额至眉 · 早年',
        middle: '<b>中停</b>眉至鼻尖 · 中年',
        lower: '<b>下停</b>鼻尖至下巴 · 晚年'
      },
      upper: {
        label: '上停 旺盛',
        short: '额头宽阔，先以头脑描画的早年之相',
        reading: '从额头到眉，上停宽阔而居。先以头脑描画、早早睁眼的早年气质。思绪抢在前头，忧虑也抢在前头；偶尔把摊开的地图收起来，先动手试一试，运气会更贴上来。'
      },
      middle: {
        label: '中停 旺盛',
        short: '鼻梁高挺，以双手成就的中年之相',
        reading: '从眉到鼻尖，中停高挺而立。亲手开拓、一路推着走的中年气质。你有把开局的事做到底的力气，中年里放开手做一番大事的运势。'
      },
      lower: {
        label: '下停 旺盛',
        short: '下巴饱满，暮色绵长的晚年之相',
        reading: '从鼻尖到下巴，下停宽厚饱满。下方托得住，年纪越长，人与财越留在身边——晚年的气质。不必着急，晚霞的光照得长，把心放在能长久的事上。'
      },
      even: {
        label: '三停 均衡',
        short: '三停匀称，踏实累积之相',
        reading: '额头、鼻、下巴，三停匀称地摆着。晨、午、暮，哪一段都不大倾斜，是稳扎稳打往上垒的气质。也许比旁人开得晚，但根扎得深、结得牢，得手的东西不会轻易放手。'
      }
    },
    part: { eye: '眼相', nose: '鼻梁·鼻尖', mouth: '口相', face: '脸型' },
    measure: {
      eye: '横：竖 约 {r}:1 · 眼角倾斜 {t}°',
      nose: '鼻梁长：宽 约 {r}:1',
      mouth: '口宽为鼻的 {r} 倍 · 嘴角上扬 {t}°',
      face: '竖：横 约 {r}:1 · 下巴宽度比 {j}'
    },
    eye: {
      up: {
        label: '眼角微微上扬的眼相',
        card: '眼角上扬，机灵的缘分',
        reading: '眼角微微上扬。你善于读人心，对事的眉眼高低也看得快，是机灵的缘分。对心动的人会先伸出手，只要不着急，就能遇到长久的缘分。'
      },
      down: {
        label: '眼角柔和下垂的眼相',
        card: '眼角下垂，温柔的缘分',
        reading: '眼角柔和地下垂。心宽、肯包容人的温柔气质。只是不擅拒绝，有时会一个人把担子扛下；偶尔说一句“不”也没关系。'
      },
      even: {
        label: '不偏不倚的端平眼相',
        card: '端平的眼相，长久相伴的缘分',
        reading: '眼相不偏向一边，端端正正。你看人从容而长久，是稳当的气质。比起一瞬闪亮的缘分，更适合久久陪在身边的缘分。'
      },
      ratio: {
        long: '眼型横长舒展，是望得远的眼睛。',
        round: '眼睛圆而深，是能钻进去看个究竟的眼睛。',
        even: '横竖合宜，既有看开去的眼，也有钻进去的眼。'
      }
    },
    nose: {
      long: {
        label: '长而清朗的鼻梁',
        card: '长而清朗的鼻梁，打井般的推进力',
        reading: '鼻梁长，宽窄端正。你走自己的路，像打井一样一步一个脚印地推进。一旦定了方向就不轻易折弯，默默累积，终会填满器皿——是聚财的鼻相。'
      },
      wide: {
        label: '宽阔大度的鼻尖',
        card: '宽阔大度的鼻尖，大把进财的器量',
        reading: '比起长度，宽度更为宽裕，鼻尖丰润饱满。器量宽、进财大的气质。不为小利所驱，看得见长路，日久仓廪自满。'
      },
      even: {
        label: '匀称端正的鼻梁',
        card: '匀称端正的鼻梁，不漏财的器皿',
        reading: '鼻梁的长短宽窄匀称端正。你把分内的事从容做完，进门的财也守得住不漏。比起大贪，一个月一个月恰到好处地积攒，更合这副面相。'
      }
    },
    mouth: {
      up: {
        label: '嘴角上扬的笑口',
        card: '嘴角上扬的笑口，招人靠近的话语',
        reading: '嘴角微微上扬。话语招人，笑容引来缘分，是善表达的气质。说什么都让人听着舒心，做买卖、与人打交道的行当自有福气。'
      },
      down: {
        label: '嘴角静静下垂的端整口相',
        card: '端整的口相，话少而有分量',
        reading: '嘴角静静地下垂。你惜字如金，说话有分量。表面安静，内里却正直而真诚；相处久了，人们会放心把事情托付给你。'
      },
      even: {
        label: '不偏不倚的匀称口相',
        card: '匀称的口相，小诺必守',
        reading: '嘴角不偏不倚，端端正正。表达有节制，该说的也会说，真心与话语各占一半。信任不是靠大承诺，而是靠小承诺一一守住攒起来的。'
      },
      width: {
        wide: '口型开阔，是广结人缘的社交之局。',
        narrow: '口型端正小巧，是与一两个人深交的气质。',
        even: '口的宽度与鼻相配，言语之器较为匀称。'
      }
    },
    face: {
      oval: {
        nick: '月色书生',
        label: '鹅蛋型 — 轮廓光滑、比例合宜',
        card: '鹅蛋型 · 光滑的轮廓',
        reading: '鹅蛋型——轮廓光滑，上下长短合宜。放在哪里都协调，坐到哪里都显得有格调，给人好相处的印象。无论什么场合，都能不费力地赢得信任。'
      },
      round: {
        nick: '十五满月',
        label: '圆型 — 颊肉柔和上扬、下颌线平缓',
        card: '圆型 · 福气的满月',
        reading: '圆型——脸颊柔和地鼓起，下颌线平缓。一脸福相、亲切可人，人们会先跟你搭话、想把你留在身边。满月般的饱满，招来财与好人缘。'
      },
      square: {
        nick: '磐石',
        label: '方型 — 下颌线端正、骨架结实',
        card: '方型 · 结实的骨架',
        reading: '方型——下颌线端直，骨架结实。神情坚定、敢于担责，交给你大事也不会动摇。你是用行动而不是言语攒信任的人。'
      },
      long: {
        nick: '长笔书生',
        label: '长型 — 修长端正的纵向轮廓',
        card: '长型 · 书生的轮廓',
        reading: '长型——脸型偏长，轮廓端正。神情如书生，思虑深、眼光远，是会在一口井里挖很久的脸型。只要不急，便能在学问或技艺上得名。'
      }
    },
    tone: {
      upper: { tone: '沉静', role: '谋略家' },
      middle: { tone: '踏实', role: '开拓者' },
      lower: { tone: '宽厚', role: '大器' },
      even: { tone: '从容', role: '平衡家' }
    },
    nick: { line1: '{tone}{role}型，', line2: '{nick}之相' },
    gi: {
      label: '2027 丁未年，合拍的气运',
      oval: {
        name: '月色之气',
        title: '月色之气 · 水',
        cardTitle: '2027 合拍的气运 · 水 月色',
        line: '2027 年，手边放一件靛蓝或银色的小物，月出的傍晚出去走一走。慢慢的傍晚会招来福气。',
        tip: '合拍颜色：靛蓝 · 银灰 ／ 小物：手帕 · 玻璃杯'
      },
      round: {
        name: '韩纸之气',
        title: '韩纸之气 · 土',
        cardTitle: '2027 合拍的气运 · 土 韩纸',
        line: '2027 年，用一件暖黄的韩纸色小物和一杯热茶开启早晨。安静的早晨会招来福气。',
        tip: '合拍颜色：韩纸米黄 · 土黄 ／ 小物：茶杯 · 皮革手账'
      },
      square: {
        name: '黄铜之气',
        title: '黄铜之气 · 金',
        cardTitle: '2027 合拍的气运 · 金 黄铜',
        line: '2027 年，把黄铜或银色小物放在钱包旁，要定的事赶在上午办完。清明的头脑会招来福气。',
        tip: '合拍颜色：银色 · 白色 ／ 小物：黄铜钥匙扣 · 金属笔'
      },
      long: {
        name: '青松之气',
        title: '青松之气 · 木',
        cardTitle: '2027 合拍的气运 · 木 青松',
        line: '2027 年，在桌上添一盆小小的绿植，新的事在上午开始。向上伸展的气会招来福气。',
        tip: '合拍颜色：青蓝 · 绿 ／ 小物：盆栽 · 木笔'
      }
    },
    closing: {
      name: '达丽一句话',
      upper: '既说你是先以头脑描画的相，2027 年不妨把画好的地图折一折，先动手去做。天生的气质是地图，路是靠脚走出来的。',
      middle: '既说你是以双手成就的相，2027 年把已经铺开的一件事做到底吧。天生的气质是种子，果实靠汗水结成。',
      lower: '既说你是暮色绵长的相，2027 年不必着急，挑能长久的事去做。天生的气质是庭院，宴席慢慢摆也好。',
      even: '既说你是三停匀称的相，2027 年把心收在一件事上吧。天生的气质很长，脚步要自己迈出。'
    },
    photoopt: {
      label: '把我的照片也放进卡片 <small>（默认是不带照片的插画卡）</small>',
      desc: '即使放入照片，卡片的图也只在这台设备里生成，不会发到任何地方。不勾选时，就用你的脸部比例画成的插画卡保存。'
    },
    lineopt: {
      label: '在卡片照片上一起画金色三停·五官线 <small>（给照片卡片添上基准线）</small>'
    },
    btn: {
      card: '保存我的观相卡片 (PNG)',
      again: '换一张照片',
      funall: '全部趣味占卜',
      themes: '看看主题八字'
    },
    disclaimer: '这份观相仅供娱乐参考。它只是依照片中的脸部比例写来一乐，并不评价外貌，也不打分，更不武断未来，请不要作为医疗、法律、投资等重要决定的依据。',
    pdf: {
      kicker: '朝鲜观相 · 详细鉴定书',
      title: '我的脸部详细观相鉴定书（10页 PDF）',
      desc: '三停·五官·五行与 2027 丁未年建议，10 页量身报告 · 前 20 名早鸟价 4,900 韩元（原价 9,900 韩元）',
      coverAlt: '朝鲜观相详细鉴定书封面预览',
      sample: '预览示例 PDF',
      cta: '以 4,900 韩元申请',
      langnote: '※ 详细鉴定书 PDF 正文目前仅提供韩文。',
      note: '※ 用于分析的照片在报告发送后立即永久销毁。（基于传统相学的娱乐·参考用途）'
    },
    modal: {
      kicker: '朝鲜观相 · 详细鉴定书',
      title: '支付正在准备中！',
      text: '自动支付还没开通。若想收到详细鉴定书，请留下意向——一开通，我第一个告诉你。',
      note: '※ 现在既不收款，也不收集个人信息。意向只能通过匿名意见表单留下。',
      feedback: '留下意向 →',
      close: '关闭'
    },
    ov: {
      title: '照片上的金色三停·五官线',
      toggleOn: '关掉线',
      toggleOff: '查看线',
      aria: '画在我照片上的三停·五官基准线',
      privacy: '照片不离开这台设备 · 不上传到服务器',
      zone: { upper: '上停', middle: '中停', lower: '下停' }
    },
    status: {
      filetype: '只能上传图片文件（JPG、PNG 等）。',
      toobig: '照片太大了，请换一张 30MB 以下的照片再试。',
      reading: '正在端详照片……照片不会离开这台设备。',
      waking: '正在睁开观相之眼……只有第一次会稍等片刻。',
      measuring: '正在丈量你的面相……',
      noface: '照片里没找到脸。请正对镜头、在明亮处、摘掉口罩·墨镜·帽子后再拍一张。',
      badmetrics: '没能量出脸部比例，请用正脸照片再试一次。',
      modelfail: '没能加载观相之眼（分析模型）。请检查网络连接后再试。你上传的照片没有发到任何地方。',
      imgfail: '浏览器打不开这张照片，请换一张 JPG·PNG 图片再试。'
    },
    toast: { cardfail: '没能生成卡片，请再按一次。' },
    card: {
      pill: '朝鲜观相一张',
      samTitle: '三停比例',
      samSub: '上停 · 中停 · 下停 = 早年 · 中年 · 晚年',
      seg: { upper: '上停', middle: '中停', lower: '下停' },
      footDemo: '示例默认比例 · 非真实照片分析 · 仅供娱乐参考',
      footPhoto: '照片只在设备内分析·合成 · 仅供娱乐参考',
      footArt: '照片只在设备内分析 · 无照片插画卡 · 仅供娱乐参考'
    },
    footer: {
      disclaimer: '本观相解读仅供娱乐与参考，不评价外貌、不打分，也不作为医疗、法律、投资等重要决定的依据。',
      meta: '照片只在设备内分析·不保存 · 面部分析 MediaPipe (Apache 2.0) · 结果专属小物推荐为 Coupang Partners 推广链接（已标注推广说明） · 访问统计 Google Analytics · © 四柱一张'
    }
  };

  /* 물꼬 배너(funnel.js) — gwansang 페이지에서 쓰는 ny.funnel.* 키 */
  var FUNNEL_EN = {
    aria: 'Read next — a saju that fits',
    kicker: 'Saju Han Jang · What to read next',
    copy: 'The energy your face shows — match it with the saju you were born with',
    cta: 'See your 2027 New Year Saju free →',
    t: { saju: 'Theme Saju · 6 kinds', match: 'Compatibility for Two', pastlife: 'My Past Life' },
    s: { saju: 'Landlord, Crypto, Love, Quitting — 6 kinds →', match: 'Six bonds: lovers, spouses, friends →', pastlife: 'See your Joseon past life →' }
  };
  var FUNNEL_JA = {
    aria: '次に読むとぴったりの四柱',
    kicker: '四柱一枚 · 次に読むおすすめ',
    copy: '顔から見た気を、生まれ持った四柱と照らし合わせて',
    cta: '2027 新年四柱を無料で見る →',
    t: { saju: 'テーマ四柱 6種', match: '二人の相性', pastlife: '前世の私' },
    s: { saju: '大家・コイン・ご縁・退職など6種 →', match: '恋人・夫婦・友情 六つの関係 →', pastlife: '朝鮮の前世を見る →' }
  };
  var FUNNEL_ZH = {
    aria: '接着读正合适的八字',
    kicker: '四柱一张 · 接下来推荐',
    copy: '从脸上看出的气，跟天生的八字对一对',
    cta: '免费看 2027 新年八字 →',
    t: { saju: '主题八字 6种', match: '两人合盘', pastlife: '前世的我' },
    s: { saju: '房产主·币圈·姻缘·离职等 6 种 →', match: '恋人·夫妻·友情 六种关系 →', pastlife: '看朝鲜前世 →' }
  };

  window.SajuI18n.addDict({
    en: { gs: EN, ny: { funnel: FUNNEL_EN } },
    ja: { gs: JA, ny: { funnel: FUNNEL_JA } },
    zh: { gs: ZH, ny: { funnel: FUNNEL_ZH } }
  });
})();
