/* 사주 한 장 — 머리 한 장(hair.html) 다국어 사전 (EN / JA / ZH)
 * i18n.js 뒤에 defer 로 불러온다. 한국어는 hair.js / HTML 의 원문을 fallback 으로 쓴다.
 * 키는 모두 'hr.' 접두사 아래에 있고, 물꼬 배너(funnel.js)용 ny.funnel.* 도 함께 넣는다.
 */
(function () {
  'use strict';
  if (!window.SajuI18n) return;

  /* ============================================================
     ENGLISH
     ============================================================ */
  var EN = {
    title: 'One Hair Card — Hairstyles That Suit Your Face Shape from a Photo | Saju Han Jang',
    desc: 'One photo measures only your face shape and tells you three hairstyles that suit it plus one to skip, all on one card. Vertical/horizontal and jawline ratios are measured inside your browser, and your photo is never sent to a server. Free, no login, for entertainment and reference only.',
    ogtitle: 'One Hair Card — hairstyles for your face shape | Saju Han Jang',
    ogdesc: 'Upload or snap a photo, and I will measure only your face shape and name three hairstyles that suit it and one to skip. Your photo never leaves your device.',
    skip: 'Skip to One Hair Card',

    hero: {
      eyebrow: 'Saju Han Jang · One Hair Card',
      name: 'Dari',
      line: 'Know your face shape, and the hair that suits it shows. Upload a photo or take one — I measure only your face shape, then name three hairstyles that suit you and one to skip. Your photo never leaves this device, so rest easy.',
      title: 'One Hair Card',
      lede: 'Measuring only your face shape from vertical, horizontal and jawline ratios —<br>three hairstyles that suit you and one to skip.'
    },
    points: {
      aria: 'What One Hair Card gives you',
      1: 'Snap or choose a photo',
      2: 'Measured only on your device',
      3: 'Four face shapes',
      4: 'Vertical/horizontal & jawline ratios',
      5: '3 styles to try + 1 to skip',
      6: 'Save the card as PNG'
    },
    upload: { title: 'One clear, front-facing photo' },
    privacy: {
      top: '<b>Your photo never leaves this device — nothing is sent to a server.</b><br>It is used only inside your browser to measure your face-shape ratios, and is never stored or sent anywhere.',
      under: 'Your photo never leaves this device — no server upload'
    },
    cam: { label: 'Take a photo', sub: 'Use your camera right away' },
    file: { label: 'Choose a photo', sub: 'Pick a photo from your device' },
    tips: 'If no face is found, face the camera straight on, in good light, with no mask, sunglasses or hat, and try again.',
    samples: {
      title: 'Try a sample without a photo',
      sub: 'Pick a face shape to preview hair recommendations with example numbers.',
      aria: 'Choose a sample face shape',
      note: '※ Samples are shown without a photo, using an example face shape and example numbers (e.g. Oval 1.33 / 0.74); they differ from real photo measurements.',
      note2: '※ The measurements are real facial ratios, but the hairstyle tips are a style reference only — for fun and reference.'
    },
    shape: { oval: 'Oval', round: 'Round', square: 'Square', long: 'Long' },
    noscript: 'Please enable JavaScript in your browser to see hair recommendations.',
    cross: {
      aria: 'Read next — a saju that fits',
      gwansang: { title: 'One Joseon Face Reading', sub: 'Face reading from a photo →' },
      newyear: { title: '2027 New Year Saju', sub: 'The year ahead, twelve months →' },
      saju: { title: 'Theme Saju · 6 kinds', sub: 'Landlord, Crypto, Love, Quitting — 6 kinds →' }
    },
    result: { label: 'One Hair Card result' },
    footer: {
      disclaimer: 'This hair recommendation is for entertainment and reference only. It is a style guide based on measured face ratios — it does not rate or judge appearance and is not medical or cosmetic-procedure advice.',
      meta: 'Photo measured only on your device · no storage · Face analysis MediaPipe (Apache 2.0) · Today’s hair styling items are Coupang Partners affiliate links (disclosure shown) · Visitor analytics Google Analytics · © Saju Han Jang'
    },

    face: {
      oval: {
        sub: 'A well-balanced face that carries almost any hairstyle',
        desc: 'Vertical and horizontal lengths are balanced and the jawline narrows softly. Almost any hairstyle suits this shape, so there is little to go wrong.'
      },
      round: {
        sub: 'A face that looks longer when side volume is trimmed and crown height and vertical lines are added',
        desc: 'Vertical is shorter than horizontal, with a gently rounded jawline. Keep the sides close and add lift at the crown, and the face reads a palm longer.'
      },
      square: {
        sub: 'A face that pairs well with soft curves and side volume that ease the jaw angle',
        desc: 'The jaw is wide against the cheekbones, with clear angles. Gentle curves and side volume soften the jaw better than straight lines.'
      },
      long: {
        sub: 'A face that suits bangs that shorten the vertical and volume at the sides',
        desc: 'Vertical is longer than horizontal, with neat contours. Break the vertical with bangs and add volume at the sides to even out the proportions.'
      }
    },
    closing: {
      name: 'A word from Dari',
      oval: 'Oval is an all-rounder that rarely goes wrong with any cut. In 2027, try the part or bangs you have been hesitating about.',
      round: 'For a round face, hair that adds a palm of length is the best remedy. In 2027, keep the sides close and lift the crown for a slimmer look.',
      square: 'For a square face, the key is how softly you ease the jaw angle. In 2027, try curves and side volume for a gentler impression.',
      long: 'For a long face, the key is how you break the vertical. In 2027, use bangs and side volume to balance your face.'
    },
    why: { label: 'Why' },

    rec: {
      oval: {
        1: { name: 'Parting perm', why: 'Vertical/horizontal {hw} · jaw/cheek {jw} — right in the middle of the oval range (1.24–1.50), so even a slight change of part keeps the proportions even.', short: 'Well balanced — any parting looks natural' },
        2: { name: 'See-through bangs', why: 'Vertical/horizontal {hw} — the face is not short, so light bangs over the forehead do not look heavy.', short: 'Light bangs do not look heavy on you' },
        3: { name: 'Layered medium · short crop', why: 'Jaw/cheek {jw} — the jawline narrows softly, so both a short crop and a longer grow-out look easy.', short: 'Short or long, both look easy on you' }
      },
      round: {
        1: { name: '7:3 side part', why: 'Vertical/horizontal {hw} — the round range (under 1.24). Parting to the side creates a vertical line and makes the face read longer.', short: 'A side part adds a vertical line and lengthens the face' },
        2: { name: 'Crown volume perm', why: 'Adds to the short vertical of {hw} — lift at the crown nudges the vertical/horizontal ratio toward 1.24.', short: 'Crown volume adds + to the vertical' },
        3: { name: 'Side-swept layered fringe', why: 'Jaw/cheek {jw} — trim the side volume and sweep the fringe across to take from the horizontal.', short: 'Less side volume takes − from the horizontal' }
      },
      square: {
        1: { name: 'Soft waves', why: 'Jaw/cheek {jw} — the square range (0.82 and up). Curves ease the angle of the jawline.', short: 'Waves soften the angle of the jaw' },
        2: { name: 'Mid-length layered cut with side volume', why: 'Jaw/cheek {jw} — side volume widens the area above the jaw and draws the eye from the strong jaw angle.', short: 'Side volume softly covers the jaw angle' },
        3: { name: 'Side-swept fringe', why: 'A part with a fringe swept across adds both a vertical line and curves, easing the squared look.', short: 'Sweeping across adds curves and a vertical line' }
      },
      long: {
        1: { name: 'See-through bangs · choppy bangs', why: 'Vertical/horizontal {hw} — the long range (1.50 and up). Bangs break the long vertical so the face reads shorter.', short: 'Bangs break the long vertical, so it reads shorter' },
        2: { name: 'Side-volume wavy mid-length', why: 'Compensates the long ratio of {hw} with + horizontal — side volume widens the width and balances the proportions.', short: 'Side volume adds + to the horizontal' },
        3: { name: 'Keep crown volume low (skip a root perm)', why: 'With vertical/horizontal {hw}, do not puff the crown — take from the vertical and let the neat lower face at jaw/cheek {jw} shine.', short: 'Lower crown takes − from the vertical' }
      }
    },
    avoid: {
      oval: { name: 'Heavy straight bangs that cover the whole face', why: 'They hide the even forehead and cheek outline that make an oval face shine.', short: 'Hides the balanced outline that is your strength' },
      round: { name: 'Bob that flares outward · heavy straight bangs', why: 'Side flare and straight bangs widen the horizontal and the roundness looks bigger.', short: 'Widens the horizontal and adds roundness' },
      square: { name: 'Slicked-back hair with flat sides · styles that bare the full angle', why: 'With jaw/cheek {jw}, the jaw angle shows as it is and looks firmer.', short: 'The jaw angle shows as it is' },
      long: { name: 'High crown volume · long straight hair', why: 'The already long vertical of {hw} looks even longer.', short: 'Makes the vertical look longer' }
    },
    band: {
      hw: { long: '1.50 or more', oval: '1.24–1.50', round: 'under 1.24' },
      jw: { square: '0.82 or more', normal: 'under 0.82' }
    },
    verdict: { text: 'Verdict: <b>{shape}</b> — vertical/horizontal {hw}({hwBand}), jaw/cheek {jw}({jwBand})' },
    metric: {
      example: 'Example value',
      measured: 'Measured',
      hw: {
        label: 'Vertical / horizontal ratio',
        range: 'Long 1.50+ · Oval 1.24–1.50 · Round under 1.24',
        formula: 'Vertical (10↔152) ÷ horizontal (234↔454) — closer to 1 means a shorter, rounder face'
      },
      jw: {
        label: 'Jawline width ratio',
        range: 'Square 0.82 and up · otherwise under 0.82 (vertical/horizontal 1.50+ goes to Long first)',
        formula: 'Jaw (172↔397) ÷ cheekbones (234↔454) — closer to 1 means a wider, more angular jaw'
      }
    },
    sec: {
      measure: 'Face-shape measurements',
      measureSmall: 'Vertical/horizontal · jawline ratio gauges',
      recs: '3 hairstyles to try',
      recsSmall: 'Why — the measured ratio behind it',
      avoid: 'A hairstyle to skip'
    },
    badge: { demo: 'Example numbers preview · not a real photo measurement', photo: 'Photo measured · processed only on this device' },
    srcline: {
      demo: 'Previewed with an example face shape and example numbers, no photo',
      photo: 'Measured {n} facial landmarks, only inside your browser'
    },
    demo: { banner: 'This result is a sample preview shown without a photo, using an example face shape and example numbers (Oval 1.33/0.74 · Round 1.18/0.80 · Square 1.30/0.86 · Long 1.62/0.75). Upload a real photo and I will read it from that face\u2019s ratios.' },
    who: { demo: 'Hair recommendations from an example face shape', photo: 'Hair recommendations from your photo-measured face shape' },
    herocard: { kicker: 'Your face shape' },
    method: {
      title: 'How it is measured',
      body: 'Computed from coordinate distances among 478 facial landmarks of MediaPipe Face Landmarker · only inside your browser · 0 bytes sent to a server. The numbers are actual ratios measured from the face in the photo; the hairstyle tips are a style reference guide built on those numbers. No research study is being cited.'
    },

    ba: {
      title: 'Before → After example',
      notice: 'Sample · AI-generated virtual person (not a real person)',
      before: 'Before',
      after: 'After',
      foot: '※ The photo above is an AI-generated virtual person for illustration, not a real photo-analysis result. Even within the same face shape, the best styles vary with your exact ratios and hair thickness.',
      oval: {
        before: 'Heavy straight bangs + limp straight hair',
        after: 'Side part + see-through curtain bangs + layered shoulder length',
        line: 'A balanced face — showing a little forehead and adding texture brings it to life.',
        alt: 'AI-generated virtual person example — oval before and after: left heavy straight bangs and straight hair, right a side part with see-through curtain bangs, layered shoulder length'
      },
      round: {
        before: 'Bob that flares outward + heavy straight bangs',
        after: '7:3 side part + crown volume + layered below the shoulders',
        line: 'Trimming side volume and adding a vertical line stretches the horizontal-to-vertical ratio.',
        alt: 'AI-generated virtual person example — round before and after: left an outward-flaring bob with straight bangs, right a 7:3 side part with crown volume and layers below the shoulders'
      },
      square: {
        before: 'Harsh slicked-back hair',
        after: 'Soft waves with side volume + side-swept fringe',
        line: 'Curves and side volume gently ease the angle of the jawline.',
        alt: 'AI-generated virtual person example — square before and after: left harsh slicked-back hair, right soft waves with side volume and a side-swept fringe'
      },
      long: {
        before: 'High crown volume + long straight hair',
        after: 'See-through bangs + side-volume wavy mid-length',
        line: 'Bangs shorten the vertical and lower crown volume balances the long ratio.',
        alt: 'AI-generated virtual person example — long before and after: left high crown volume with long straight hair, right see-through bangs and a side-volume wavy mid-length cut'
      }
    },

    btn: { card: 'Save my hair card (PNG)', again: 'Try another photo', funall: 'All fun fortunes', themes: 'See theme saju' },
    toast: { cardfail: 'Could not make the card. Please tap again.' },
    items: {
      ad: '[Ad] · Coupang Partners',
      title: 'Today’s hair styling items',
      lead: 'Three practical little tools to pair with the hairstyles above. Prices and stock may change.',
      btn: 'View on Coupang →',
      ship: 'Rocket Delivery',
      note: 'Prices and stock are as of December 23, 2026 and may change. These items are optional styling aids and do not guarantee any particular result.',
      disc: 'This post is part of Coupang Partners activity, and we receive a certain commission on qualifying purchases.',
      aria: 'Today’s hair styling items (ad)',
      volume_brush: {
        tag: 'Crown & fringe volume',
        name: 'GLOSS&GLOW Volume-Pakpak Root Volume Roll Brush No.1, 11 pi',
        desc: 'An 11 mm roll brush that takes heat from the dryer well. Use it to lift volume at the crown, fringe and part.'
      },
      hair_serum: {
        tag: 'Smooth & glossy finish',
        name: 'mise en scène Perfect Original Hair Serum 80ml',
        desc: 'A light hair serum that smooths the strands. Helps calm the ends of a side-volume wave or see-through bangs.'
      },
      hair_spray: {
        tag: 'Volume & fringe hold',
        name: 'JSOOP Phytocollagen Healing Fixer Hair Spray 200ml',
        desc: 'A fixing spray that holds the volume you lifted and keeps bangs in place. A light mist is enough to finish.'
      }
    },
    disclaimer: 'This hair recommendation is for entertainment and reference only. It is a style guide matched to the face shape measured from your photo\u2019s ratios — it does not rate or judge appearance. Do not use it as a basis for medical or cosmetic procedures.',

    status: {
      filetype: 'Only image files (JPG, PNG and so on) can be uploaded.',
      toobig: 'This photo is too large. Please try one under 30 MB.',
      reading: 'Looking over your photo… it never leaves this device.',
      waking: 'Waking the eye that reads face shapes… only the first time takes a moment.',
      measuring: 'Measuring your facial ratios…',
      noface: 'No face was found in the photo. Face the camera straight on, in good light, with no mask, sunglasses or hat, and try again.',
      manyfaces: 'There is more than one face in the photo. Please try a photo with only one person.',
      tilted: 'The head in the photo is tilted a lot. Please try a straight-on photo.',
      badmetrics: 'Could not measure the facial ratios. Please try a straight-on photo.',
      modelfail: 'Could not load the face-shape reader (analysis model). Check your internet connection and try again. Your photo was not sent anywhere.',
      imgfail: 'This photo cannot be opened in the browser. Please try a JPG or PNG.'
    },

    card: {
      pill: 'One Hair Card',
      brand: 'Saju Han Jang · One Hair Card',
      metricLabel: 'Measured ratios',
      metric: 'Vertical/Horizontal {hw} · Jaw/Cheek {jw}',
      demoTag: 'example',
      recs: '3 hairstyles to try',
      recsSub: 'Why — measured ratio',
      avoid: 'A hairstyle to skip',
      foot: 'Photo measured only on your device · for fun and reference',
      footDemo: 'Example numbers · not a real photo measurement · for fun and reference',
      foot2: 'No photo illustration · MediaPipe 478-landmark ratios · 0 sent to server',
      footerNote: 'For fun and reference · measured only on your device · not medical advice'
    }
  };

  /* ============================================================
     JAPANESE
     ============================================================ */
  var JA = {
    title: '髪一枚 — 写真で見る顔型に似合うヘアスタイル | 四柱一枚',
    desc: '写真一枚で顔型だけを測り、顔型に似合うヘアスタイル3つと避けたいヘアスタイル1つを一枚でお伝えします。縦横比・顎線の比率はブラウザ内だけで測定し、写真はサーバーへ送信されません。無料・ログイン不要・娯楽参考用。',
    ogtitle: '髪一枚 — 顔型に似合うヘアスタイル | 四柱一枚',
    ogdesc: '写真を選ぶか撮るだけ。顔型だけを測って、似合うヘア3つと避けたいヘア1つをお伝えします。写真は端末の外へ出ません。',
    skip: '髪一枚の本文へスキップ',

    hero: {
      eyebrow: '四柱一枚 · 髪一枚',
      name: 'ダリ',
      line: '顔型さえ分かれば、似合う髪が見えてきます。写真を選ぶか撮ってみてください——顔型だけを測り、似合うヘア3つと避けたいヘア1つをお伝えします。写真はこの端末の外へ出ませんので、ご安心ください。',
      title: '髪一枚',
      lede: '顔の縦・横・顎線の比率から顔型だけを測り、<br>似合うヘアスタイル3つと避けたいヘア1つをお伝えします。'
    },
    points: {
      aria: '髪一枚にのっているもの',
      1: '写真を撮る・選ぶ',
      2: '端末内だけで測定',
      3: '顔型4タイプ判定',
      4: '縦横・顎線の比率',
      5: '似合うヘア3＋避けたい1',
      6: 'カードPNG保存'
    },
    upload: { title: '顔がよく写った正面の写真を一枚' },
    privacy: {
      top: '<b>選んだ写真はこの端末の外へ出ません · サーバー送信なし。</b><br>写真はブラウザ内で顔型の比率を測るためだけに使われ、どこにも保存・送信されません。',
      under: '写真はこの端末の外へ出ません · サーバー送信なし'
    },
    cam: { label: '写真を撮る', sub: 'スマホのカメラですぐ撮影' },
    file: { label: '写真を選ぶ', sub: '端末にある写真を選ぶ' },
    tips: '顔が検出されないときは、正面を向き、明るい場所で、マスク・サングラス・帽子を外した写真でお試しください。',
    samples: {
      title: '写真なしでサンプルを見る',
      sub: '顔型をひとつ選ぶと、サンプル数値でヘアのおすすめを先に見られます。',
      aria: 'サンプルの顔型を選ぶ',
      note: '※ サンプルは写真なしで、サンプルの顔型・サンプル数値（例：卵型 1.33 / 0.74）で見せるプレビューで、実際の写真の測定値とは異なります。',
      note2: '※ 測定は実際の顔の比率の数値ですが、ヘアのおすすめはスタイルの参考ガイドです · 娯楽・参考用。'
    },
    shape: { oval: '卵型', round: '丸顔', square: 'ベース型', long: '面長' },
    noscript: '髪のおすすめを見るには、ブラウザでJavaScriptを有効にしてください。',
    cross: {
      aria: '次に読むとぴったりの四柱',
      gwansang: { title: '朝鮮観相 一枚', sub: '写真で見る顔の観相 →' },
      newyear: { title: '2027 新年四柱', sub: '十二か月の流れ →' },
      saju: { title: 'テーマ四柱 6種', sub: '大家・コイン・ご縁・退職など6種 →' }
    },
    result: { label: '髪一枚の結果' },
    footer: {
      disclaimer: 'この髪のおすすめは娯楽・参考用です。顔型の測定値をもとにしたスタイル参考ガイドであり、外見を評価したり点数をつけたりするものではなく、医療・美容施術の根拠にもなりません。',
      meta: '写真は端末内だけで測定・保存なし · 顔分析 MediaPipe (Apache 2.0) · 今日のヘアアレンジアイテムはCoupangパートナーズ提携リンク（PR表記あり） · アクセス統計 Google Analytics · © 四柱一枚'
    },

    face: {
      oval: {
        sub: 'バランスが良く、たいていの髪が似合う顔',
        desc: '縦と横のバランスが整い、顎線がなだらかに細くなる顔型です。たいていのヘアが似合い、大きく外れることが少ないタイプです。'
      },
      round: {
        sub: 'サイドのボリュームを抑えて頭頂と縦の線を活かすと、顔が長く見える顔',
        desc: '縦が横より短く、顎線がゆるやかに丸い顔型です。サイドを抑えて頭頂にボリュームを出すと、顔が一掴み長く見えます。'
      },
      square: {
        sub: '顎線の角をやわらかくする曲線とサイドのボリュームが似合う顔',
        desc: '頬骨に比べて顎線が広く、角がはっきりした顔型です。直線より柔らかな曲線とサイドのボリュームで、顎の角をやわらげるとよいです。'
      },
      long: {
        sub: '縦を短く見せる前髪とサイドのボリュームが似合う顔',
        desc: '縦が横より長く、輪郭がすっきりした顔型です。前髪で縦を分け、サイドにボリュームを置くと、顔の比率がより整って見えます。'
      }
    },
    closing: {
      name: 'ダリのひとこと',
      oval: '卵型はどんな髪も大きく外れない万能型。2027年は迷っていた分け目や前髪にも一度挑戦してみてください。',
      round: '丸顔は縦を一掴み伸ばす髪が特効薬。2027年はサイドを抑えて頭頂を立てたヘアで、ひと回りすっきり見せてください。',
      square: 'ベース型は顎線の角をどれだけやわらげるかが鍵。2027年は曲線とサイドのボリュームで、やわらかな印象を作ってみてください。',
      long: '面長は縦をどう分けるかが鍵。2027年は前髪とサイドのボリュームで縦を分け、整った顔バランスを見せてください。'
    },
    why: { label: 'なぜ' },

    rec: {
      oval: {
        1: { name: '分け目パーマ', why: '縦/横 {hw}・顎/頬骨 {jw} — 卵型の基準（1.24〜1.50）の真ん中でバランスが良く、分け目を少し変えても顔の比率がそのまま整います。', short: 'バランスが良く、分け目をどこにしても自然' },
        2: { name: 'シースルーバング', why: '縦/横 {hw} — 縦が短くないので、おでこを少し隠しても重く見えません。', short: 'おでこを少し隠しても重く見えません' },
        3: { name: 'レイヤーミディアム・ショートクロップ', why: '顎/頬骨 {jw} — 顎線がやわらかく細くなる輪郭なので、短く切っても伸ばしても無難です。', short: '短くても長くしても無難です' }
      },
      round: {
        1: { name: '7:3 サイド分け', why: '縦/横 {hw} — 丸顔の基準（1.24未満）。横に分けると縦の線が生まれ、顔が長く見えます。', short: '分け目が縦の線を活かして顔が長く見えます' },
        2: { name: '頭頂ボリュームパーマ', why: '縦/横 {hw}の短い縦を＋ — 頭頂にボリュームをのせ、縦/横の比率を1.24へ近づけます。', short: '頭頂のボリュームで縦を＋します' },
        3: { name: '前髪を横に流すレイヤー', why: '顎/頬骨 {jw} — サイドのボリュームを抑え、前髪を横に流して横を−にします。', short: 'サイドのボリュームを抑えて横を−にします' }
      },
      square: {
        1: { name: 'やわらかなウェーブ', why: '顎/頬骨 {jw} — ベース型の基準（0.82以上）。うねる曲線が顎線の角をやわらかくほぐします。', short: 'カールの曲線が顎線の角をやわらげます' },
        2: { name: 'サイドボリュームのミディアムレイヤー', why: '顎/頬骨 {jw} — サイドのボリュームが顎より上を広げ、強い顎の角から目をそらします。', short: 'サイドのボリュームが顎の角をやわらかく隠します' },
        3: { name: '横に流す前髪', why: '分け目と横に流す前髪が、縦の線と曲線を同時に足して角張った印象を和らげます。', short: '横に流して曲線と縦の線を足します' }
      },
      long: {
        1: { name: 'シースルーバング・チョッピーバング', why: '縦/横 {hw} — 面長の基準（1.50以上）。前髪が長い縦を分け、顔が短く見えます。', short: '前髪が長い縦を分け、短く見えます' },
        2: { name: 'サイドボリュームのウェーブミディアム', why: '縦/横 {hw}の長い比率を横＋で補います — サイドのボリュームで横を広げ、比率を整えます。', short: 'サイドのボリュームで横を＋します' },
        3: { name: '頭頂ボリュームは低めに（根元パーマは控えめに）', why: '縦/横 {hw}なので頭頂をふくらませず縦を−、顎/頬骨 {jw}の整った下顔を活かします。', short: '頭頂を低くして縦を−します' }
      }
    },
    avoid: {
      oval: { name: '顔をすっぽり覆う重いストレート前髪', why: '卵型の長所である整ったおでこ・頬の輪郭が隠れてしまいます。', short: '整った輪郭が隠れて長所が消えます' },
      round: { name: '横に広がるボブ・重いストレート前髪', why: 'サイドのボリュームとストレート前髪が横をさらに広げ、丸さが強まります。', short: '横が広がって丸さが強まります' },
      square: { name: 'サイドをピタッとつけたオールバック・角をそのまま見せるスタイル', why: '顎/頬骨 {jw}で顎線の角がそのまま出て、より硬く見えます。', short: '顎線の角がそのまま出ます' },
      long: { name: '頭頂の高いボリューム・長いストレートヘア', why: '縦/横 {hw}の長い縦がさらに長く見え、顔がもっと長くなります。', short: '縦がさらに長く見えます' }
    },
    band: {
      hw: { long: '1.50以上', oval: '1.24〜1.50', round: '1.24未満' },
      jw: { square: '0.82以上', normal: '0.82未満' }
    },
    verdict: { text: '判定：<b>{shape}</b> — 縦/横 {hw}（{hwBand}）、顎/頬骨 {jw}（{jwBand}）' },
    metric: {
      example: 'サンプル値',
      measured: '測定値',
      hw: {
        label: '縦 / 横 比率',
        range: '面長 1.50以上 · 卵型 1.24〜1.50 · 丸顔 1.24未満',
        formula: '縦（10↔152）÷ 横（234↔454）— 1に近いほど短く丸い顔'
      },
      jw: {
        label: '顎線の幅比率',
        range: 'ベース型 0.82以上 · それ以外 0.82未満（縦/横 1.50以上は面長を先に判定）',
        formula: '顎（172↔397）÷ 頬骨（234↔454）— 1に近いほど顎線が広く角ばった顔'
      }
    },
    sec: {
      measure: '顔型の測定詳細',
      measureSmall: '縦/横・顎線の比率ゲージ',
      recs: '似合うヘア 3',
      recsSmall: 'なぜ — 測定した比率の根拠',
      avoid: '避けたいヘア'
    },
    badge: { demo: 'サンプル数値のプレビュー · 実際の写真測定ではありません', photo: '写真測定 · 端末内だけで処理' },
    srcline: {
      demo: '写真なしでサンプルの顔型・サンプル数値で見たヘアのおすすめです',
      photo: '顔の特徴点 {n} 個をブラウザ内だけで数えました'
    },
    demo: { banner: 'この結果は写真なしで、サンプルの顔型とサンプル数値（卵型 1.33/0.74 · 丸顔 1.18/0.80 · ベース型 1.30/0.86 · 面長 1.62/0.75）で見るプレビューです。実際の写真を上げると、その顔の比率で改めてお伝えします。' },
    who: { demo: 'サンプルの顔型から見たヘアのおすすめ', photo: '写真で測った顔型のヘアのおすすめ' },
    herocard: { kicker: 'あなたの顔型' },
    method: {
      title: '測定方法',
      body: 'MediaPipe Face Landmarker の478個の顔ランドマーク間の座標距離の比率で計算 · ブラウザ内のみ · サーバー送信0件。測定値は写真の顔の比率を測った実際の数値で、ヘアのおすすめはその数値をもとにしたスタイル参考ガイドです。特定の研究結果を引用した主張ではありません。'
    },

    ba: {
      title: 'ビフォー → アフター例',
      notice: 'サンプル · AI生成の仮想人物（実在の人物ではありません）',
      before: 'ビフォー',
      after: 'アフター',
      foot: '※ 上の写真はAIで作った仮想人物の例で、実際の写真分析の結果ではありません。同じ顔型でも、顔の比率や髪の量によって似合うヘアは変わることがあります。',
      oval: {
        before: '重いストレート前髪＋元気のないストレート髪',
        after: 'サイド分け＋シースルーカーテンバング＋レイヤーの肩丈',
        line: 'バランスの良い顔型は、おでこを少し見せて動きを出すとより引き立ちます。',
        alt: 'AIで作った仮想人物の例 — 卵型のビフォー・アフター：左は重いストレート前髪とストレート髪、右はサイド分けとシースルーカーテンバングのレイヤー肩丈'
      },
      round: {
        before: '横に広がるボブ＋重いストレート前髪',
        after: '7:3 サイド分け＋頭頂ボリューム＋肩より下のレイヤー',
        line: 'サイドのボリュームを抑えて縦の線を活かし、横と縦の比率を長く見せるスタイルです。',
        alt: 'AIで作った仮想人物の例 — 丸顔のビフォー・アフター：左は横に広がるボブとストレート前髪、右は7:3サイド分けと頭頂ボリュームの肩下レイヤー'
      },
      square: {
        before: 'きつめのオールバック',
        after: 'サイドボリュームのあるやわらかなウェーブ＋横に流す前髪',
        line: '顎線の角を曲線とサイドのボリュームでやわらかくほぐします。',
        alt: 'AIで作った仮想人物の例 — ベース型のビフォー・アフター：左はきつめのオールバック、右はサイドボリュームのあるやわらかなウェーブと横に流す前髪'
      },
      long: {
        before: '頭頂の高いボリューム＋長いストレート髪',
        after: 'シースルーバング＋サイドボリュームのウェーブミディアム',
        line: '前髪で縦を短く見せ、頭頂のボリュームを低くして縦の比率を補います。',
        alt: 'AIで作った仮想人物の例 — 面長のビフォー・アフター：左は頭頂ボリュームの高い長いストレート髪、右はシースルーバングとサイドボリュームのウェーブミディアム'
      }
    },

    btn: { card: '私の髪カードを保存 (PNG)', again: '別の写真を見る', funall: 'おみくじ一覧', themes: 'テーマ四柱を見る' },
    toast: { cardfail: 'カードを作れませんでした。もう一度押してください。' },
    items: {
      ad: '［広告］・Coupangパートナーズ',
      title: '今日のヘアアレンジアイテム',
      lead: 'おすすめのヘアに合わせて使いたい実用的なアイテム3つです。価格・在庫は変わる場合があります。',
      btn: 'Coupangで見る →',
      ship: 'ロケット配送',
      note: '価格・在庫は2026年12月23日時点で、変わることがあります。アイテムはアレンジを助ける選択肢であり、特定の効果を保証するものではありません。',
      disc: 'この投稿はCoupangパートナーズ活動の一環として、一定額の手数料を受け取っています。',
      aria: '今日のヘアアレンジアイテム（広告）',
      volume_brush: {
        tag: '頭頂・前髪のボリューム',
        name: 'グロスアンドグロウ ボリュームパクパク 根元ボリューム ロールブラシ 1号 11パイ',
        desc: '根元に差し込んでドライヤーの熱を伝えやすい11パイのロールブラシ。頭頂・前髪・分け目のボリュームを立てるのに使います。'
      },
      hair_serum: {
        tag: 'まとまり・ツヤ',
        name: 'ミジャンセン パーフェクトオリジナル ヘアセラム 80ml',
        desc: '軽くのばして髪のまとまりを整えるヘアセラム。サイドボリュームのウェーブやシースルーバングの毛先を落ち着かせます。'
      },
      hair_spray: {
        tag: 'ボリューム・前髪キープ',
        name: 'JSOOP フィトコラーゲン ヒーリングフィクサー ヘアスプレー 200ml',
        desc: '立てたボリュームと前髪をキープするフィクサースプレー。軽くひと吹きして仕上げるのに良いです。'
      }
    },
    disclaimer: 'この髪のおすすめは娯楽・参考用です。写真の顔の比率から測った顔型に合わせてお見せするスタイル案内であり、外見を評価したり点数をつけたりするものではありません。医療・美容施術の根拠として使わないでください。',

    status: {
      filetype: '写真ファイル（JPG・PNGなど）だけアップロードできます。',
      toobig: '写真が大きすぎます。30MB以下の写真でお試しください。',
      reading: '写真を確かめています… 写真はこの端末の外へ出ません。',
      waking: '顔型を見る目を開いています… 最初の一回だけ少し時間がかかります。',
      measuring: '顔の比率を測っています…',
      noface: '写真から顔を見つけられませんでした。正面を向き、明るい場所で、マスク・サングラス・帽子を外した写真でもう一度お試しください。',
      manyfaces: '写真に顔が二人以上写っています。一人だけ写った写真でお試しください。',
      tilted: '写真の首が大きく傾いています。正面を向いた写真でお試しください。',
      badmetrics: '顔の比率を測れませんでした。正面の写真でお試しください。',
      modelfail: '顔型を見る目（分析モデル）を読み込めませんでした。インターネット接続を確認して再度お試しください。アップロードした写真はどこにも送っていません。',
      imgfail: 'この写真はブラウザで開けません。JPG・PNGの写真でお試しください。'
    },

    card: {
      pill: '髪一枚',
      brand: '四柱一枚 · 髪一枚',
      metricLabel: '測定比率',
      metric: '縦/横 {hw} · 顎/頬骨 {jw}',
      demoTag: 'サンプル',
      recs: '似合うヘア 3',
      recsSub: 'なぜ — 測定比率の根拠',
      avoid: '避けたいヘア',
      foot: '写真は端末内だけで測定 · 娯楽・参考用',
      footDemo: 'サンプル数値 · 実際の写真測定ではありません · 娯楽・参考用',
      foot2: '写真イラストなし · MediaPipe 478ランドマーク比率 · サーバー送信0件',
      footerNote: '娯楽・参考用 · 端末内だけで測定 · 医療の根拠ではありません'
    }
  };

  /* ============================================================
     CHINESE (Simplified)
     ============================================================ */
  var ZH = {
    title: '发型一张 — 用照片看适合你脸型的发型 | 四柱一张',
    desc: '一张照片只测脸型，以一张卡片告诉你适合的 3 种发型和 1 种最好避开的发型。纵向/横向与下颌线比例只在浏览器内测量，照片不会发送到服务器。免费、无需登录，仅供娱乐参考。',
    ogtitle: '发型一张 — 脸型适合的发型推荐 | 四柱一张',
    ogdesc: '上传或拍一张照片，我只测脸型，告诉你适合的 3 种发型和 1 种最好避开的发型。照片不会离开你的设备。',
    skip: '跳到发型一张正文',

    hero: {
      eyebrow: '四柱一张 · 发型一张',
      name: '月儿',
      line: '知道脸型，适合的头发就看得出来。上传或拍一张照片吧——我只测脸型，告诉你适合的 3 种发型和 1 种最好避开的发型。照片不会离开这台设备，请放心。',
      title: '发型一张',
      lede: '用脸的纵向、横向和下颌线比例只测脸型，<br>告诉你适合的 3 种发型与 1 种最好避开的发型。'
    },
    points: {
      aria: '发型一张包含什么',
      1: '拍照或选照片',
      2: '只在设备内测量',
      3: '4 种脸型判定',
      4: '纵横·下颌线比例',
      5: '推荐 3 + 避开 1',
      6: '保存卡片 PNG'
    },
    upload: { title: '一张脸部清晰的正面照片' },
    privacy: {
      top: '<b>上传的照片不会离开这台设备 · 不向服务器发送。</b><br>照片只在浏览器里用于测量脸型比例，不会被保存或发送到任何地方。',
      under: '照片不会离开这台设备 · 不向服务器发送'
    },
    cam: { label: '拍一张照片', sub: '直接用手机相机拍摄' },
    file: { label: '选择照片', sub: '从设备中选择照片' },
    tips: '如果没有检测到脸，请正面面向镜头，在明亮处，摘下口罩、墨镜和帽子再试一次。',
    samples: {
      title: '不用照片，先看示例',
      sub: '选一个脸型，用示例数值预览发型推荐。',
      aria: '选择示例脸型',
      note: '※ 示例是展示你看的预览，使用示例脸型和示例数值（例如 鹅蛋脸 1.33 / 0.74），与真实照片测量值不同。',
      note2: '※ 测量是真实的面部比例数值，但发型推荐只是造型参考指南 · 仅供娱乐参考。'
    },
    shape: { oval: '鹅蛋脸', round: '圆脸', square: '方脸', long: '长脸' },
    noscript: '查看发型推荐请在浏览器中开启 JavaScript。',
    cross: {
      aria: '接着读正合适的八字',
      gwansang: { title: '朝鲜观相一张', sub: '用照片看面相 →' },
      newyear: { title: '2027 新年八字', sub: '十二个月的走势 →' },
      saju: { title: '主题八字 6种', sub: '房产主·币圈·姻缘·离职等 6 种 →' }
    },
    result: { label: '发型一张结果' },
    footer: {
      disclaimer: '本发型推荐仅供娱乐与参考。它是根据测得的脸部比例给出的造型参考指南，不评价外貌、不打分，也不作为医疗或美容手术的依据。',
      meta: '照片只在设备内测量·不保存 · 面部测量 MediaPipe (Apache 2.0) · 今日发型造型小物为 Coupang Partners 推广链接（已标注推广说明） · 访问统计 Google Analytics · © 四柱一张'
    },

    face: {
      oval: {
        sub: '比例匀称，几乎什么发型都合适的脸',
        desc: '纵向和横向比例均衡，下颌线柔和收窄。几乎什么发型都合适，不太容易出错的类型。'
      },
      round: {
        sub: '减少两侧体积、拉高头顶和纵向线条，脸就会显长的脸',
        desc: '纵向比横向短，下颌线柔和圆润。两侧收紧、头顶增加体积，脸看起来会长出一掌。'
      },
      square: {
        sub: '适合用柔和曲线和两侧体积来柔化下颌角的棱角的',
        desc: '下颌比颧骨宽，棱角分明。比起直线，柔和的曲线与两侧体积更能柔化下颌角。'
      },
      long: {
        sub: '适合能缩短纵向的刘海与两侧体积的脸',
        desc: '纵向比横向长，轮廓端正。用刘海分割纵向、在两侧增加体积，脸部比例会显得更匀称。'
      }
    },
    closing: {
      name: '月儿的一句话',
      oval: '鹅蛋脸是几乎什么发型都不会大错的万能型。2027 年不妨试试你一直犹豫的分缝或刘海。',
      round: '圆脸最见效的就是把纵向拉长一掌的发型。2027 年把两侧收紧、头顶挺起来，看起来会瘦一圈。',
      square: '方脸的关键在于把下颌角的棱角柔化多少。2027 年用曲线和两侧体积，让印象更柔和吧。',
      long: '长脸的关键在于怎么分割纵向。2027 年用刘海和两侧体积分开纵向，让脸部比例更均衡。'
    },
    why: { label: '为什么' },

    rec: {
      oval: {
        1: { name: '分缝烫', why: '纵向/横向 {hw} · 下颌/颧骨 {jw} — 正好在鹅蛋脸区间（1.24–1.50）中间，比例均衡，分缝稍有变化也依然匀称。', short: '比例均衡，怎么分缝都自然' },
        2: { name: '空气刘海', why: '纵向/横向 {hw} — 纵向不短，稍微遮住额头也不会显得沉闷。', short: '稍微遮住额头也不显沉闷' },
        3: { name: '层次中长发 · 短发裁剪', why: '下颌/颧骨 {jw} — 下颌线柔和收窄，剪短或留长都很稳妥。', short: '剪短或留长都很稳妥' }
      },
      round: {
        1: { name: '7:3 侧分', why: '纵向/横向 {hw} — 圆脸标准（低于 1.24）。侧分会产生纵向线条，让脸显得更长。', short: '侧分增加纵向线条，脸更显长' },
        2: { name: '头顶体积烫', why: '为 {hw} 偏短的纵向做 + — 在头顶增加体积，把纵向/横向比例拉向 1.24。', short: '头顶体积给纵向做 +' },
        3: { name: '刘海斜向一侧的层次发', why: '下颌/颧骨 {jw} — 收紧两侧体积，把刘海拨向一侧给横向做 −。', short: '减少两侧体积给横向做 −' }
      },
      square: {
        1: { name: '柔和波浪卷', why: '下颌/颧骨 {jw} — 方脸标准（0.82 以上）。起伏的曲线能柔化下颌线的棱角。', short: '波浪曲线柔化下颌的棱角' },
        2: { name: '两侧有体积的中长层次', why: '下颌/颧骨 {jw} — 两侧体积让下颌上方更宽，把视线从硬朗的下颌角移开。', short: '两侧体积柔和地遮住下颌角' },
        3: { name: '斜拨刘海', why: '分缝加斜拨的刘海同时加上纵向线条与曲线，减轻方正感。', short: '斜拨增添曲线和纵向线条' }
      },
      long: {
        1: { name: '空气刘海 · 狗啃刘海', why: '纵向/横向 {hw} — 长脸标准（1.50 以上）。刘海分割较长的纵向，脸显得更短。', short: '刘海分割纵向，显得更短' },
        2: { name: '两侧体积波浪中长发', why: '用横向 + 弥补 {hw} 偏长的比例 — 两侧体积加宽横向，让比例更均衡。', short: '两侧体积给横向做 +' },
        3: { name: '头顶体积放低（慎做发根烫）', why: '纵向/横向 {hw}，头顶不要蓬起，给纵向做 −，突出下颌/颧骨 {jw} 的端正下庭。', short: '放低头顶给纵向做 −' }
      }
    },
    avoid: {
      oval: { name: '厚重齐刘海把脸完全盖住', why: '会遮住鹅蛋脸长处——匀称的额头与脸颊轮廓。', short: '遮住匀称轮廓，长处就消失了' },
      round: { name: '向外蓬的短发 · 厚重齐刘海', why: '两侧蓬松与齐刘海会把横向撑得更宽，圆感更强。', short: '横向更宽，圆感更强' },
      square: { name: '两侧贴紧的大背头 · 把棱角完全露出的发型', why: '下颌/颧骨 {jw}，下颌角的棱角全部露出，显得更硬朗。', short: '下颌角的棱角全部露出' },
      long: { name: '头顶高体积 · 长直发', why: '纵向/横向 {hw} 已经很长的纵向会显得更长。', short: '纵向显得更长' }
    },
    band: {
      hw: { long: '1.50 以上', oval: '1.24–1.50', round: '低于 1.24' },
      jw: { square: '0.82 以上', normal: '低于 0.82' }
    },
    verdict: { text: '判定：<b>{shape}</b> — 纵向/横向 {hw}（{hwBand}），下颌/颧骨 {jw}（{jwBand}）' },
    metric: {
      example: '示例值',
      measured: '测量值',
      hw: {
        label: '纵向 / 横向 比例',
        range: '长脸 1.50 以上 · 鹅蛋脸 1.24–1.50 · 圆脸 低于 1.24',
        formula: '纵向（10↔152）÷ 横向（234↔454）— 越接近 1，脸越短越圆'
      },
      jw: {
        label: '下颌线宽度比例',
        range: '方脸 0.82 以上 · 其他 低于 0.82（纵向/横向 1.50 以上先判长脸）',
        formula: '下颌（172↔397）÷ 颧骨（234↔454）— 越接近 1，下颌线越宽越方'
      }
    },
    sec: {
      measure: '脸型测量详情',
      measureSmall: '纵/横 · 下颌线比例量表',
      recs: '推荐发型 3',
      recsSmall: '为什么 — 测量比例依据',
      avoid: '最好避开的发型'
    },
    badge: { demo: '示例数值预览 · 不是真实照片测量', photo: '照片测量 · 只在设备内处理' },
    srcline: {
      demo: '不用照片，用示例脸型和示例数值预览的发型推荐',
      photo: '脸部特征点 {n} 个，只在浏览器内测算'
    },
    demo: { banner: '本结果是无需照片、用示例脸型与示例数值（鹅蛋脸 1.33/0.74 · 圆脸 1.18/0.80 · 方脸 1.30/0.86 · 长脸 1.62/0.75）预览的示例。上传真实照片后，会按那张脸的比例重新告诉你。' },
    who: { demo: '用示例脸型看的发型推荐', photo: '按照片测出的脸型给出的发型推荐' },
    herocard: { kicker: '你的脸型' },
    method: {
      title: '测量方法',
      body: '以 MediaPipe Face Landmarker 478 个脸部特征点的坐标距离比例计算 · 只在浏览器内 · 服务器发送 0 条。测量值是照片中脸部比例的真实数值，发型推荐是基于该数值的造型参考指南，并非引用某项研究结果的主张。'
    },

    ba: {
      title: '之前 → 之后 示例',
      notice: '示例 · AI 生成虚拟人物（非真实人物）',
      before: '之前',
      after: '之后',
      foot: '※ 上图是 AI 生成的虚拟人物示例，不是真实照片分析结果。即使是同一脸型，适合的发型也会因具体比例和发量而不同。',
      oval: {
        before: '厚重齐刘海 + 无精打采的直发',
        after: '侧分 + 空气法式刘海 + 层次肩长',
        line: '比例匀称的脸型，露出一点额头并加上层次感，就更显精神。',
        alt: 'AI 生成虚拟人物示例 — 鹅蛋脸之前之后：左为厚重齐刘海和直发，右为侧分与空气法式刘海的层次肩长发'
      },
      round: {
        before: '向外蓬的短发 + 厚重齐刘海',
        after: '7:3 侧分 + 头顶体积 + 肩下层次长发',
        line: '减少两侧体积、拉出纵向线条，让横纵比例显得更长。',
        alt: 'AI 生成虚拟人物示例 — 圆脸之前之后：左为外蓬短发和齐刘海，右为 7:3 侧分、头顶体积的肩下层次卷发'
      },
      square: {
        before: '紧绷的大背头',
        after: '两侧有体积的柔和波浪卷 + 斜拨刘海',
        line: '用曲线和两侧体积柔和地柔化下颌角的棱角。',
        alt: 'AI 生成虚拟人物示例 — 方脸之前之后：左为紧绷的大背头，右为两侧有体积的柔和波浪卷和斜拨刘海'
      },
      long: {
        before: '头顶高体积 + 长直发',
        after: '空气刘海 + 两侧体积波浪中长发',
        line: '用刘海缩短纵向，降低头顶体积来弥补纵向比例。',
        alt: 'AI 生成虚拟人物示例 — 长脸之前之后：左为头顶高体积的长直发，右为空气刘海与两侧体积的波浪中长发'
      }
    },

    btn: { card: '保存我的发型卡片 (PNG)', again: '换张照片看看', funall: '全部趣味运势', themes: '查看主题八字' },
    toast: { cardfail: '没能生成卡片，请再按一次。' },
    items: {
      ad: '［广告］・Coupang Partners',
      title: '今日发型造型小物',
      lead: '搭配上面的推荐发型时可以用到的三件实用小物。价格和库存可能会变动。',
      btn: '在 Coupang 查看 →',
      ship: '火箭配送',
      note: '价格和库存以 2026 年 12 月 23 日为准，可能会变动。这些小物只是帮助造型的选择，并不保证特定效果。',
      disc: '本帖是 Coupang Partners 活动的一部分，我们会按成交获得一定比例的佣金。',
      aria: '今日发型造型小物（广告）',
      volume_brush: {
        tag: '头顶·刘海蓬松',
        name: 'GLOSS&GLOW 蓬松根根 发根蓬松卷发梳 1号 11mm',
        desc: '11 毫米的卷发梳，插在发根处更容易接住吹风机的热量。适合撑起头顶、刘海和发缝的蓬松度。'
      },
      hair_serum: {
        tag: '顺滑·光泽',
        name: 'mise en scène 完美原版护发精华 80ml',
        desc: '轻轻一涂就能整理发丝的护发精华。帮侧分卷发和空气刘海发尾收得服帖。'
      },
      hair_spray: {
        tag: '蓬松·刘海定型',
        name: 'JSOOP 植物胶原 修护定型喷雾 200ml',
        desc: '固定撑起的蓬松度和刘海的定型喷雾。轻轻一喷就能收尾。'
      }
    },
    disclaimer: '本发型推荐仅供娱乐与参考。它是按照片中脸部比例测出的脸型给出的造型参考指南，不评价外貌、不打分。请不要作为医疗或美容手术的依据。',

    status: {
      filetype: '只能上传照片文件（JPG、PNG 等）。',
      toobig: '照片太大了，请用 30MB 以下的照片再试一次。',
      reading: '正在查看照片… 照片不会离开这台设备。',
      waking: '正在睁开看脸型的眼睛… 只有第一次会稍微久一点。',
      measuring: '正在测量脸部比例…',
      noface: '没有在照片中找到脸。请正面面向镜头，在明亮处，摘下口罩、墨镜和帽子后再试一次。',
      manyfaces: '照片里有两张以上的脸。请用只有一个人的照片再试一次。',
      tilted: '照片中头部倾斜得比较多。请用正面平视的照片再试一次。',
      badmetrics: '没能测出脸部比例。请用正面照片再试一次。',
      modelfail: '没能加载看脸型的眼睛（分析模型）。请检查网络连接后再试一次。上传的照片没有发送到任何地方。',
      imgfail: '浏览器打不开这张照片。请用 JPG 或 PNG 照片再试一次。'
    },

    card: {
      pill: '发型一张',
      brand: '四柱一张 · 发型一张',
      metricLabel: '测量比例',
      metric: '纵/横 {hw} · 下颌/颧骨 {jw}',
      demoTag: '示例',
      recs: '推荐发型 3',
      recsSub: '为什么 — 测量比例依据',
      avoid: '最好避开的发型',
      foot: '照片只在设备内测量 · 仅供娱乐参考',
      footDemo: '示例数值 · 不是真实照片测量 · 仅供娱乐参考',
      foot2: '无照片插画 · MediaPipe 478 特征点比例 · 服务器发送 0 条',
      footerNote: '仅供娱乐参考 · 只在设备内测量 · 不作为医疗依据'
    }
  };

  /* 물꼬 배너(funnel.js) — hair 페이지에서 쓰는 ny.funnel.* 키 */
  var FUNNEL_EN = {
    aria: 'Read next — a saju that fits',
    kicker: 'Saju Han Jang · What to read next',
    copy: 'Found your hairstyle? Now see your face reading and your 2027 saju',
    cta: 'See your 2027 New Year Saju free →',
    t: { gwansang: 'One Joseon Face Reading', newyear: '2027 New Year Saju', saju: 'Theme Saju · 6 kinds' },
    s: { gwansang: 'Face reading from a photo →', newyear: 'The year ahead, twelve months →', saju: 'Landlord, Crypto, Love — 6 kinds →' }
  };
  var FUNNEL_JA = {
    aria: '次に読むとぴったりの四柱',
    kicker: '四柱一枚 · 次に読むおすすめ',
    copy: '似合う髪が見つかったら、次は顔の観相と2027年の四柱まで',
    cta: '2027 新年四柱を無料で見る →',
    t: { gwansang: '朝鮮観相 一枚', newyear: '2027 新年四柱', saju: 'テーマ四柱 6種' },
    s: { gwansang: '写真で見る顔の観相 →', newyear: '十二か月の流れ →', saju: '大家・コイン・ご縁など6種 →' }
  };
  var FUNNEL_ZH = {
    aria: '接着读正合适的八字',
    kicker: '四柱一张 · 接下来推荐',
    copy: '找到适合的发型了？再看看脸部观相和 2027 年八字',
    cta: '免费看 2027 新年八字 →',
    t: { gwansang: '朝鲜观相一张', newyear: '2027 新年八字', saju: '主题八字 6种' },
    s: { gwansang: '用照片看面相 →', newyear: '十二个月的走势 →', saju: '房产主·币圈·姻缘等 6 种 →' }
  };

  window.SajuI18n.addDict({
    en: { hr: EN, ny: { funnel: FUNNEL_EN } },
    ja: { hr: JA, ny: { funnel: FUNNEL_JA } },
    zh: { hr: ZH, ny: { funnel: FUNNEL_ZH } }
  });
})();
