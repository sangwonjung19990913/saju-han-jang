/* 사주 한 장 — 2027 신년사주(newyear.html) 다국어 사전 (EN / JA / ZH)
 * i18n.js 뒤에 defer 로 불러온다. 한국어는 newyear.js / HTML 의 원문을 fallback 으로 쓴다.
 */
(function () {
  'use strict';
  if (!window.SajuI18n) return;

  var EN = {
    title: '2027 New Year Saju with Dari — Saju Han Jang',
    desc: '2027 Jeongmi (Red Goat) New Year Saju special. Dari reads your 2027 money, work and love, and all twelve months from your eight characters. Free, no login required (optional Google sign-in to save to My records), for entertainment and reference only.',
    ogtitle: '2027 New Year Saju with Dari — Saju Han Jang',
    ogdesc: '2027, the year of the red goat — Dari reads the year ahead in one scroll.',
    skip: 'Skip to the New Year Saju',
    'landing.eyebrow': '2027 丁未 · New Year Saju Special',
    'hero.name': 'Dari',
    'hero.line': 'A new year comes. From which quarter the wind of 2027 blows, I shall read for you from your eight characters.',
    'hero.title': '2027 New Year Saju<br>with Dari',
    'hero.lede': '2027 is the year of the red goat, 丁未 (Jeongmi).<br>Dari unrolls next year\'s money, work, love and the flow of all twelve months in one scroll.',
    'hero.cta': 'Scroll down to take a look first',
    'intro.eyebrow': 'A new calendar doesn\'t change the heart',
    'intro.title': 'Will 2027 be a little different?',
    'intro.sub': 'As the year closes and a new calendar hangs, the questions on your mind stay the same.',
    'intro.q1': '“Will I actually save some money next year?”',
    'intro.q2': '“Should I keep at this job another year?”',
    'intro.q3': '“Will someone new come next year?”',
    'intro.q4': '“Of the twelve months, which one should I make my move in?”',
    'intro.body': 'Laying the energy of 2027 Jeongmi over your eight characters, I\'ll write a story you can keep beside your calendar — instead of a vague “it\'ll be fine”.',
    'overview.title': '2027 Jeongmi, read in four parts',
    'ov.1.tag': 'Money', 'ov.1.title': 'When money comes in, when it goes out',
    'ov.1.p': 'Where your income and spending move in 2027, and which relationships to handle with care around money.',
    'ov.2.tag': 'Work', 'ov.2.title': 'This seat, a new seat',
    'ov.2.p': 'Which months open opportunities at work, and what to watch when you move — read for the work you do now.',
    'ov.3.tag': 'Love', 'ov.3.title': 'New bonds, bonds beside you',
    'ov.3.p': 'If you\'re alone, the encounters ahead; if someone is beside you, the wind blowing between you two.',
    'ov.4.tag': 'Twelve months', 'ov.4.title': 'January through December',
    'ov.4.p': 'Not just the year\'s overall reading — each month\'s pillar, openings and cautions, on one scroll.',
    'ctabox.label': 'Start the New Year reading',
    'ctabox.line': 'Just tell me your birth date and time, and I\'ll unroll your 2027 overall reading and the first three months, free.',
    'ctabox.btn': 'See my New Year reading',
    'ctabox.note': 'Free · No login required · For entertainment and reference',
    'flow.label': '2027 New Year Saju questions',
    'flow.back': '← Back',
    'flow.custom.label': 'What work do you do?',
    'flow.custom.opt': 'Type it in',
    'flow.custom.ph': 'e.g. café part-time, freelance translator',
    'flow.next': 'Next',
    'flow.form.label': 'Enter your basic details',
    'flow.name.label': 'Name', 'flow.name.opt': 'Required',
    'flow.name.ph': 'Enter your name',
    'flow.name.help': 'What is your name? I need it to open your reading.',
    'flow.gender.label': 'Gender', 'flow.gender.opt': 'Optional',
    'flow.gender.none': 'Prefer not to say', 'flow.gender.f': 'Female', 'flow.gender.m': 'Male',
    'flow.cal.label': 'Solar · Lunar',
    'flow.cal.solar': 'Solar', 'flow.cal.lunar': 'Lunar',
    'flow.birth.label': 'Date of birth', 'flow.birth.solaropt': 'Solar',
    'flow.birth.label2': 'Date of birth', 'flow.birth.lunaropt': 'Lunar',
    'flow.lunar.y': 'Lunar year', 'flow.lunar.m': 'Lunar month', 'flow.lunar.d': 'Lunar day',
    'flow.unit.year': 'year', 'flow.unit.month': 'month', 'flow.unit.day': 'day',
    'flow.leap': 'Leap month',
    'flow.lunar.help': 'Pick the lunar date as it is on your lunar birthday. (e.g. lunar 1999-08-04)',
    'flow.hour.label': 'Time of birth',
    'flow.hour.help': 'Knowing the hour of birth makes it more precise. If you don\'t know, choose “Hour unknown”. (On the hour)',
    'flow.submit': 'Unroll my 2027 scroll',
    'result.label': '2027 New Year Saju result',
    'modal.eyebrow': 'Not open just yet',
    'modal.title': 'Full reading: April–December',
    'modal.text': 'Payment isn\'t open yet. Thanks to everyone who tapped first, I\'ll open the full April–December reading soon.',
    'modal.auth': 'Once payment opens, sign in with Google and you can reopen what you buy in My records on any device. Sign in now and we can keep this reading for you too.',
    'modal.login': 'Sign in with Google and save this reading',
    'modal.feedback': 'Notify me when it opens → Leave feedback',
    'modal.close': 'Close',
    noscript: 'Saju Han Jang calculates in JavaScript. Please enable JavaScript in your browser.',

    'step.q1': 'What are you most curious about in 2027?',
    'step.q2': 'Before reading your bonds, what relationship are you in now?',
    'step.q3': 'Before reading your work, what do you do now?',
    'step.q4': 'What is your name? I need it to open your reading.',
    'step.s1': 'Pick the one that weighs on you most. I\'ll unfold the reading for it.',
    'step.s2': 'The reading changes with the bond you choose. Pick the one that fits you now.',
    'step.s3': 'I\'ll point out 2027\'s openings differently depending on the work you choose.',
    'step.s4': 'Write as much of your birth date and time as you know. Not knowing the hour is fine.',

    worry: {
      money: { label: 'I want to know when money gathers', short: 'Money', title: '2027: Where does money gather?' },
      love: { label: 'I wonder if a new bond will find me', short: 'Love', title: '2027: Where does love come from?' },
      work: { label: 'I want to seize an opportunity at work', short: 'Work', title: '2027: When do work opportunities come?' },
      study: { label: 'I want to prepare well for study and exams', short: 'Study', title: '2027: How do study and exams flow?' },
      year: { label: 'I\'m curious about all twelve months', short: '12 Months', title: '2027: The shape of all twelve months' }
    },
    rel: {
      none: { label: 'Prefer not to say' },
      single: { label: 'Single' },
      dating: { label: 'Dating' },
      married: { label: 'Married' },
      after: { label: 'After a breakup or divorce' }
    },
    job: {
      none: { label: 'Prefer not to say' },
      office: { label: 'Employed' },
      seeking: { label: 'Job hunting / job change' },
      biz: { label: 'Business / self-employed' },
      free: { label: 'Freelancer' },
      study: { label: 'Student / exams' },
      care: { label: 'Homemaking / caregiving' },
      rest: { label: 'Taking a break' },
      custom: { label: 'Type it in' }
    },
    'job.custompref': 'Custom: {x}',
    relctx: {
      none: 'You didn\'t choose a relationship, so I looked at your bonds open to every direction.',
      single: 'You are on your own now. In 2027, keep a wide space open for a new bond to enter.',
      dating: 'You have a partner now. Next year brings more months for aligning your two speeds and directions.',
      married: 'You have already made a home. Next year, the rhythm of daily life and trust — more than butterflies — become the ground of your bond.',
      after: 'You have tied off a bond. Take your time — tending your own heart first becomes the fertilizer for next year.'
    },
    jobctx: {
      none: 'You didn\'t specify your work, so I looked at the flow of work broadly.',
      office: 'You work at a job. I looked at how you are evaluated in your post and at the new chances alongside.',
      seeking: 'You are job hunting or looking to move. The first months of next year are a good time to read the signals you need for choosing a seat.',
      biz: 'You run a business or work for yourself. I focused on the rhythm of sales and your relations with clients and colleagues.',
      free: 'You work freelance. I looked at when projects close and the next contract follows.',
      study: 'You are studying or preparing for exams. I sorted the months when focus lasts from the ones when it wavers.',
      care: 'You spend your time on homemaking and caregiving. Next year, tending others and your own share together is what matters.',
      rest: 'You are resting for now. I looked at how to connect this time of recharging to the flow of work.',
      custom: 'You wrote “{x}” — I set the flow of that work against the energy of 2027. I can\'t know the fine details of your field, so I read leaning on the year\'s broad energy.'
    },
    nudge: {
      money: 'Next year\'s money stays in the hand that holds longer, not the hand that rushes.',
      love: 'Open your heart without hurry, and the bond finds you in its own time.',
      work: 'When you see a chance, raise your hand a step ahead — but put promises in writing.',
      study: 'The one question you solve today makes next year\'s pass.',
      year: 'Hang the calendar on the wall and mark the month you will move.'
    },
    el: { '목': 'Wood', '화': 'Fire', '토': 'Earth', '금': 'Metal', '수': 'Water' },
    zhi: { '子': 'Rat', '丑': 'Ox', '寅': 'Tiger', '卯': 'Rabbit', '辰': 'Dragon', '巳': 'Snake', '午': 'Horse', '未': 'Goat', '申': 'Monkey', '酉': 'Rooster', '戌': 'Dog', '亥': 'Pig' },
    zodiac: { '子': 'Rat', '丑': 'Ox', '寅': 'Tiger', '卯': 'Rabbit', '辰': 'Dragon', '巳': 'Snake', '午': 'Horse', '未': 'Goat', '申': 'Monkey', '酉': 'Rooster', '戌': 'Dog', '亥': 'Pig' },
    weekday: { '0': 'Sun', '1': 'Mon', '2': 'Tue', '3': 'Wed', '4': 'Thu', '5': 'Fri', '6': 'Sat' },
    hour: {
      unknown: 'hour unknown',
      opt: '{h}:00 ({z} hour)',
      'select.unknown': 'Hour unknown · view without hour pillar'
    },
    'unit.count': '',
    monthname: {
      '1': 'January', '2': 'February', '3': 'March', '4': 'April', '5': 'May', '6': 'June',
      '7': 'July', '8': 'August', '9': 'September', '10': 'October', '11': 'November', '12': 'December'
    },
    term: {
      '小寒': 'Sohan (Minor Cold)', '立春': 'Ipchun (Start of Spring)', '惊蛰': 'Gyeongchip (Awakening of Insects)',
      '清明': 'Cheongmyeong (Clear and Bright)', '立夏': 'Ipha (Start of Summer)', '芒种': 'Mangjong (Grain in Ear)',
      '小暑': 'Soseo (Minor Heat)', '立秋': 'Ipchu (Start of Autumn)', '白露': 'Baekro (White Dew)',
      '寒露': 'Hanro (Cold Dew)', '立冬': 'Ipdong (Start of Winter)', '大雪': 'Daeseol (Major Snow)',
      from: '{name} · from about {m}/{d} {h}:00',
      approx: 'around {name}'
    },
    month: {
      '1': { kw: 'Tidy & prepare', intro: 'A month to tie off last year at the threshold and clean the bowl for the new one. Better to refine plans than to launch too much.' },
      '2': { kw: 'Start & plan', intro: 'The month when new energy sprouts as Ipchun passes. A good time to pick one small start and take the first step.' },
      '3': { kw: 'Growth & unfold', intro: 'Spring energy rises and people and chances knock together. Don\'t take an encounter lightly.' },
      '4': { kw: 'Expand & tune', teaser: 'A month the door widens — the one who tunes before expanding wins.' },
      '5': { kw: 'Express & stand out', teaser: 'A good month to put your story out — say too much and it becomes a flaw.' },
      '6': { kw: 'Heat & drive', teaser: 'Midsummer momentum — the one who governs the pace is left standing.' },
      '7': { kw: 'Review & center', teaser: 'The month sharing the year\'s pillar — looking back at yourself sets the year\'s direction.' },
      '8': { kw: 'Decide & harvest', teaser: 'A good month to close what you\'ve delayed — don\'t cut losses in haste.' },
      '9': { kw: 'Gather & polish', teaser: 'A good month to gather in and polish — don\'t rush.' },
      '10': { kw: 'Value & settle', teaser: 'A month your proven skill gets its price — humility itself is wealth.' },
      '11': { kw: 'Rest & recharge', teaser: 'A month in which the next year\'s picture is drawn while you rest.' },
      '12': { kw: 'Settle & new door', teaser: 'A month to close the year and open next year\'s door.' }
    },
    ss: {
      '비겁': {
        opp: 'A good month to join forces with colleagues and friends. Opportunity comes where you work together — don\'t push only your own share.',
        cau: 'If rivalry over greed and pride goes too far, the real gain slips away. You\'ll need the wisdom to step back.'
      },
      '식상': {
        opp: 'A good month to put your ideas out in the open. Presentations, proposals and new attempts get through — raise your hand.',
        cau: 'Watch for misunderstandings that run ahead of your words. Hear once more before you speak.'
      },
      '재성': {
        opp: 'A month when money and practical matters move. Keep your eyes wide on income, contracts and deals — don\'t miss the chance.',
        cau: 'No excited spending or reckless promises. Keep the gauge on your wallet.'
      },
      '관성': {
        opp: 'A month when responsibility and position shift. A good time to take opportunities with superiors, exams and titles.',
        cau: 'Rules and duties press heavily — leave margin in your schedule.'
      },
      '인성': {
        opp: 'A month when learning and preparation give you strength. A good time to focus on study, paperwork and qualifications.',
        cau: 'Don\'t let thinking deepen while action lags.'
      }
    },
    ssname: {
      '比肩': 'Friend', '劫财': 'Rob Wealth', '食神': 'Eating God', '伤官': 'Hurting Officer', '偏财': 'Indirect Wealth',
      '正财': 'Direct Wealth', '七杀': 'Seven Killings', '正官': 'Direct Officer', '偏印': 'Indirect Resource', '正印': 'Direct Resource'
    },
    ssgroup: { '비겁': 'Peers', '식상': 'Output', '재성': 'Wealth', '관성': 'Authority', '인성': 'Resource' },
    gantag: {
      '甲': 'a tall tree growing straight', '乙': 'a supple, winding vine', '丙': 'the sun that lights the world',
      '丁': 'a candle that lights the dark', '戊': 'an unshakable mountain', '己': 'field soil that nurtures all things',
      '庚': 'steel being tempered', '辛': 'a finely shining jewel', '壬': 'the sea that receives every river', '癸': 'a quiet, seeping drizzle'
    },
    day: {
      '甲': {
        p1: 'For a 甲 Wood day master, 2027 Jeongmi is a Hurting Officer year — the year to bring the thoughts and talents inside you out into the world. 丁 Fire shines on your words and fingertips like a candle lighting the dark, and 未 Earth as Direct Wealth helps that seed bear its proper fruit. The door of next year opens where you learn something new and show it to others.',
        p2: 'Yet the Hurting Officer\'s momentum is strong, and words tend to run ahead — a humility that knows how to bow the head will guard this year\'s wealth. Just as a great tree grows straight without dodging the wind, pick one small beginning in February or March and take the first step, and the year\'s direction will take shape.',
        key: 'The more you bring out what\'s within, the more the road opens.',
        close: 'A great tree does not blame the wind; it sinks its roots deep.'
      },
      '乙': {
        p1: 'For a 乙 Wood day master, 2027 Jeongmi is an Eating God year — a soft winding vine meeting a candle. 丁 Fire lights your delicate senses, and 未 Earth as Indirect Wealth opens places for unexpected income and connection. Wealth follows where you spend long hours enjoying what you love and showing it, so riding the current serves better than forcing your way.',
        p2: 'Indirect Wealth comes and goes easily, so recording even small sums will make next year\'s household firm. In February and March, new people and new work knock lightly at the door — don\'t fear the bond; let one meeting last a long while.',
        key: 'Ride the current, and unexpected wealth and bonds follow.',
        close: 'A vine climbs highest when it chooses its support well.'
      },
      '丙': {
        p1: 'For a 丙 Fire day master, 2027 Jeongmi is a year when the noon sun meets a candle and the energy of Rob Wealth comes and goes. Colleagues and rivals draw close, and 未 Earth as Hurting Officer turns that heat into expression and results. Opportunity grows precisely where you share the light you carry.',
        p2: 'Still, if the wish to win together goes too far, the real gain can slip — set aside your share to give and your share to keep beforehand. Finishing well is worth more than showing off momentum. Heat peaks in May and June, so govern the pace of midsummer yourself.',
        key: 'The more you share, the greater it grows; the more you know how to give, the more remains.',
        close: 'The sun seems to set, yet rises again the next day.'
      },
      '丁': {
        p1: 'For a 丁 Fire day master, 2027 Jeongmi is a Friend year — a flame like your own comes blowing back. The year\'s heavenly stem matches your day master, so this is the year you become your own ally. 未 Earth as Eating God feeds and grows that energy — don\'t hold back from stepping forward yourself.',
        p2: 'Friends can turn stubborn, so knowing how to hear half of what others say will carry you farther. With the mind of one small candle kept lit for a long time, don\'t rush what you begin in February and March — let it ripen.',
        key: 'Fortune opens where you step up yourself.',
        close: 'Even a small candle lights a whole room if kept lit long enough.'
      },
      '戊': {
        p1: 'For a 戊 Earth day master, 2027 Jeongmi is a Direct Resource year — a warm candlelight falling on a great mountain. Learning, credentials and the help of elders become your allies, and 未 Earth as Rob Wealth widens the land and brings more people to share it with. Trust built by finishing what you take on returns to you as a book of merit.',
        p2: 'Still, you\'ll often share what you have with those around you — don\'t let the gauge of your own household slip. From February into March the fruit of learning leads to your first seat and income; a good year to take up the study or certificate you\'ve been putting off.',
        key: 'Learning holds up your household in this year.',
        close: 'A great mountain need not move; people come to it anyway.'
      },
      '己': {
        p1: 'For a 己 Earth day master, 2027 Jeongmi is an Indirect Resource year — field soil receiving a candle. A distinctive sense and quiet talents become something you can hold in hand, so look for income in fields others rarely touch. 未 Earth as Friend firms your ground, and the power to hold steady without wavering is itself your property.',
        p2: 'Only see that thought doesn\'t run ahead while your hands lag behind. If you put the plan you\'ve only drawn in your head onto paper in February and March, a time to harvest will surely come.',
        key: 'Quietly accumulating through unusual talents.',
        close: 'Good soil rests a year so the next year is abundant.'
      },
      '庚': {
        p1: 'For a 庚 Metal day master, 2027 Jeongmi is a Direct Officer year — steel tempered by candlelight. Position, responsibility and the official stage stand before you, and 未 Earth as Direct Resource firmly supports that name. With the fine pairing of Officer and Resource, the road opens when you walk the formal path — exams, credentials, promotion, contracts.',
        p2: 'Only don\'t carry responsibility alone; borrow the counsel of knowledgeable elders. In February and March the official door opens — prepare with paperwork and appointments carefully in order.',
        key: 'Your name rises on the formal road and in seats of responsibility.',
        close: 'Steel grows firmer the more it is tempered, but tempering takes time.'
      },
      '辛': {
        p1: 'For a 辛 Metal day master, 2027 Jeongmi is a Seven Killings year — a jewel polishing its light before a candle. There is pressure and rivalry, but it is a year that hardens you inside them; the scarier the seat, the less you should avoid it. 未 Earth as Indirect Resource gives you knack and instinct even in a crisis.',
        p2: 'Yet Seven Killings tires body and mind easily — keep sleep and meals, and hold your rhythm. Pressure peaks in May and June; the more it does, the less you should bear it alone — lean on someone beside you.',
        key: 'Polished by pressure into a shining year.',
        close: 'A jewel, though small, sparkles most where it knows its own light.'
      },
      '壬': {
        p1: 'For a 壬 Water day master, 2027 Jeongmi is a Direct Wealth year — great water meeting a candle. Money and tangible fruit come into view, and 未 Earth as Direct Officer turns that money into position and responsibility. With the fine pairing of Wealth nurturing Officer, it is a good year to move toward roles that earn, manage and take charge of money.',
        p2: 'Yet water that overflows breaks the bank — govern your spending and your pace yourself. When a new source appears in February and March, write it down however small; and in July, the seventh month, look back on the first half of the year.',
        key: 'Flowing money builds your seat.',
        close: 'The sea receives every river, yet never loses its own vessel.'
      },
      '癸': {
        p1: 'For a 癸 Water day master, 2027 Jeongmi is an Indirect Wealth year — a fine drizzle meeting a candle. Beyond a fixed salary, small windfalls and side-hustle chances seep in, and 未 Earth as Seven Killings brings that chance as pressure that tempers you.',
        p2: 'Since it is a year that gains easily, the key is keeping — check contracts and promises with your own eyes. As dew beads gather to wet the morning grass, gather small income steadily from January and you\'ll see the first fruit around March.',
        key: 'Holding on to the chances that seep in.',
        close: 'When the dew beads gather, they wet the whole morning field.'
      }
    },
    wxworry: {
      '목': {
        money: 'In 2027 your money comes from “a seed newly planted and tended”. With 丁 Fire as Hurting Officer giving birth to 未 Earth as Direct Wealth, the year of Output feeding Wealth, showing others the skill you\'ve learned becomes income. Put your hand to what you start in February and March, and after April that seed will grow little by little.',
        love: 'In 2027 your bond is found in “someone who grows alongside you”. 丁 Fire as Hurting Officer lets you say your feelings honestly, and 未 Earth as Direct Wealth turns those words into meetings in real life. A bond sprouts where you open your heart in February and March — approach before you calculate.',
        work: 'In 2027 the stage to “bring out your talent” opens for your work. 丁 Fire as Hurting Officer brings the energy of planning and presenting, and 未 Earth as Direct Wealth ties the result into income. When the work you wanted comes before you in February and March, don\'t hesitate to raise your hand.',
        study: 'In 2027 your study becomes skill “when you bring out what you\'ve learned in speech and writing”. 丁 Fire as Hurting Officer awakens expression and application, and 未 Earth as Direct Wealth makes the result visible. Build the basics in February and March, then move to practice after April.',
        year: 'Your 2027 flows in the order “learn, show, harvest”. Settle things in January, plant new seeds in February and March, show them with the momentum of 丁 Fire Hurting Officer through spring and summer, and harvest with 未 Earth Direct Wealth in autumn. Govern only the giddy pace of May and June, and the year will be full.'
      },
      '화': {
        money: 'In 2027 your money comes from the side of “the more you share, the more it grows”. With 未 Earth as Output turning the heat of 丁 Fire Rob Wealth into results, income follows when you share what you express and make with colleagues. But spending rises too in May and June — decide beforehand what share to give and what share to keep.',
        love: 'In 2027 your bond is found in “someone who shines beside you”. 丁 Fire as Rob Wealth brings friends and colleagues closer, and 未 Earth as Output conveys your heart as much as you express it. In May and June, though, heat tends to rush the pace — match your partner\'s step.',
        work: 'In 2027 opportunity comes to your work “where you produce results with colleagues”. 丁 Fire as Rob Wealth brings people to join you rather than rivals, and what you make with 未 Earth as Output is evaluated. Keep the mind to tie one knot in July after the heat of May and June.',
        study: 'In 2027 your study shines “when you meet someone to study with”. 丁 Fire as Rob Wealth gives you a colleague who stimulates you, and 未 Earth as Output hardens your skill as you explain what you understand to others. Focus wavers in May and June — pin exam dates onto the calendar early.',
        year: 'Your 2027 flows in the order “gather together, produce results”. Tie off last year in January, meet people and join forces in February and March, pass the heat around June, and let results remain in autumn. Rest in November and December and draw next year.'
      },
      '토': {
        money: 'In 2027 your money comes from “the seat where you hold steady”. 丁 Fire as Direct Resource supports you and 未 Earth as Rob Wealth widens the ground — the trust in your present place becomes income itself. Avoid only paying or guaranteeing others\' money, and what you learn in February and March comes back as first fruit.',
        love: 'In 2027 your bond is found in “someone who gives you trust”. 丁 Fire as Direct Resource warmly supports your heart and 未 Earth as Rob Wealth brings more people beside you — a new feeling can sprout with someone you\'ve known long. Go to one more gathering in February and March.',
        work: 'In 2027 your work turns “the trust of finishing whatever you take on” into opportunity. 丁 Fire as Direct Resource supports you with learning and credentials and 未 Earth as Rob Wealth widens the scope of work — a good year to be recognized where you are. Take up a new certificate or course in February and March, and it will be strength all year.',
        study: 'In 2027 the greatest weapon for your study is “the power to sit steadily”. 丁 Fire as Direct Resource opens the door of learning and 未 Earth as Rob Wealth gives an unshaken foundation — rather than cramming in haste, pile a little each day. The study rhythm you set in February and March steers the whole year.',
        year: 'Your 2027 flows in the order “lay the foundation and widen it”. Look over your household in January, invest in learning and credentials in February and March, and the help of 丁 Fire Direct Resource and the people of 未 Earth Rob Wealth stay with you all year. Only watch and adjust how you share wealth.'
      },
      '금': {
        money: 'In 2027 your money comes from the side of “name and position being worth something”. 丁 Fire as Direct Officer gives the seat and 未 Earth as Direct Resource supports it — the pairing of Officer and Resource — so income grows on the formal road of promotion, credentials and contracts. Prepare paperwork in February and March, and the year\'s household grows firm.',
        love: 'In 2027 your bond connects with “someone who respects each other\'s place”. 丁 Fire as Direct Officer makes the name and promises of the relationship clear, and 未 Earth as Direct Resource generously supports the space between you. A bond opens well at formal occasions or introductions in February and March — don\'t fear a meeting with some formality.',
        work: 'In 2027 opportunity comes to your work on “the official stage”. 丁 Fire as Direct Officer gives responsibility and title and 未 Earth as Direct Resource supports the name — a good year for exams, promotion, contracts and job moves, all better along the formal path. Finish preparations in February and March.',
        study: 'In 2027 your study bears fruit in “formal exams and credentials”. 丁 Fire as Direct Officer opens the exam door and 未 Earth as Direct Resource supports the ability to pass it — good for certificates, tests and interviews, seats with formality. Decide where to apply in February and March and prepare your papers.',
        year: 'Your 2027 flows in the order “prepare and open the official door”. Settle in January, get paperwork and credentials in February and March, and the stage of 丁 Fire Direct Officer opens in spring and summer, with the fruit of 未 Earth Direct Resource remaining in autumn. Don\'t hurry; keep the order.'
      },
      '수': {
        money: 'In 2027 your money comes from the side of “flowing into place”. 丁 Fire as Direct Wealth brings fruit right before you and 未 Earth as Direct Officer carries that money into responsibility and position — caring for what you earn matters as much as earning it. When the channel of new income appears in February and March, record it however small.',
        love: 'In 2027 your bond connects with “someone who takes care of reality together with you”. 丁 Fire as Direct Wealth meets the heart in a practical place and 未 Earth as Direct Officer grows it into a responsible meeting. In February and March, a sign of a bond may show in someone you grow close to through work or study.',
        work: 'In 2027 opportunity comes to your work “where money moves”. 丁 Fire as Direct Wealth shows a place where pay rises, and 未 Earth as Direct Officer turns it into a position with a responsible name. When an offer or contract comes in February and March, check the terms with your own eyes and accept.',
        study: 'In 2027 your study bears results in “study tied to practical work”. 丁 Fire as Direct Wealth connects what you learn to money or outcomes, and 未 Earth as Direct Officer gives a responsible seat. Work through practical problems in February and March to sharpen your instincts.',
        year: 'Your 2027 flows in the order “money comes in and the seat is set”. Tie off your household in January, open the channel of new income in February and March, pass the heat of summer, and carry a responsible name into autumn. Govern only spending and pace, and the year is generous.'
      }
    },
    res: {
      eyebrow: 'Saju Han Jang · 2027 New Year Saju',
      theme: '2027 New Year Saju · 丁未',
      who: '{name}\'s 2027',
      'date.solar': 'Solar · {mn} {d}, {y} ({wd})',
      'date.lunar': 'Lunar · {mn} {d}, {y}{lw}',
      'date.leapword': ' (leap month)',
      'leapchar': '',
      zodiac: 'Zodiac {z} ({hz})',
      'pillars.aria': 'Four pillars: Year, Month, Day, Hour',
      ilgan: 'Day Master',
      'saeun.label': '2027 Annual Luck',
      stem: 'Stem', branch: 'Branch',
      'sec.total': '2027 Overall Reading',
      'sec.total.small': '丁未 總運',
      'sec.balance': 'Balance of the Five Elements',
      'sec.balance.small': '五行',
      'sec.worry': 'Reading for Your Question',
      'sec.worry.small': 'For You',
      'sec.m123': 'First Three Months (Jan–Mar) · Free',
      'sec.m123.small': 'by solar terms',
      'sec.m412': 'April–December Flow',
      'sec.m412.small': 'Full Apr–Dec reading',
      'balance.filled': 'The 2027 luck pillar 丁未 fills in the missing {els} energy, letting breath into what was blocked. ',
      'balance.top1': 'With 丁 (Yin Fire) and 未 (Yin Earth) added, the strongest energy of the year becomes {els} — the momentum is strong, so restraint is precious.',
      'balance.top2': 'Even with 丁 (Yin Fire) and 未 (Yin Earth) added, the strongest energy is still {els} — draw on your innate energy and add a touch of Fire and Earth.',
      'balance.six': ' (Read from six characters because the hour is unknown — adding the hour pillar may change the nuance slightly.)',
      'worry.pill': 'Your question · {short}',
      'rel.title': 'Current bond · {label}',
      'job.title': 'Current work · {label}',
      'qa.question': 'Your question',
      'qa.saeun': 'Annual luck',
      'saeun.plain': '{gz} — stem {g} ({ge}) {ss} ({sh}) · branch {z} ({ze}) {ssz} ({shz})',
      'saeun.tag': 'Stem {c} ({we}) · {ss} ({hn})',
      'saeun.tagz': 'Branch {c} ({we}) · {ss} ({hn})',
      'm123.note': 'From January to March 2027, each month divided by solar terms, with its pillar and its openings and cautions. A month\'s pillar changes when that month\'s solar term begins.',
      'm412.note': 'From April to December, only each month\'s pillar and one-line title are shown for now. The full text is blurred.',
      'lock.aria': 'Locked: full April–December 2027 reading',
      'lock.eyebrow': '2027 丁未 · April–December',
      'lock.title': '2027 Full Reading: April–December',
      'lock.sub': 'Money, work and love: which months bring them · months to be careful · when to act on your question',
      'lock.price.orig': 'Regular ₩9,900',
      'lock.price.now': 'Launch price ₩3,900',
      'lock.cta': 'Unlock all with ₩3,900',
      'lock.note': 'No payment yet. Tapping the button shows a notice that it\'s still being prepared.',
      'lock.auth': 'When payment opens, sign in with Google to buy — then reopen it anytime from My records on any device.',
      'closing.name': 'A word from Dari',
      'btn.copy': 'Copy result link',
      'btn.card': 'Save result card',
      'btn.again': 'Try again',
      'btn.home': 'Home',
      disclaimer: 'This reading is for entertainment and reference only. Do not use it as a basis for important decisions such as medical, legal or investment matters.',
      'month.no': '{mn}',
      'month.term': 'Solar term · {term}',
      'month.opp': 'Opening',
      'month.cau': 'Caution',
      'month.aria': '{m} · {gz} · {kw}',
      'teaser.aria': '{m} — {kw} (text locked)',
      'teaser.badge': 'Locked',
      'teaser.kw': '{mn} — {kw}',
      'pillar.unknown.aria': 'Hour pillar unknown',
      'pillar.unknown.tag': 'Unknown',
      'pillar.me': 'Me',
      'pillar.label.year': 'Year', 'pillar.label.month': 'Month', 'pillar.label.day': 'Day', 'pillar.label.time': 'Hour',
      'pillar.aria': '{label} {gz} (stem {se}, branch {ze})',
      'pillar.aria.me': ', day master {gan} (me)'
    },
    card: {
      pill: '2027 New Year Saju',
      name: '{name}\'s 2027',
      noname: 'Under the moon, 2027',
      'dateline.solar': 'Solar · {y}-{m}-{d} ({wd})',
      'dateline.lunar': 'Lunar {y}-{l}{m}-{d}',
      'gender.m': ' · Male',
      'gender.f': ' · Female',
      unknown: 'Unknown',
      word: 'A word from Dari',
      ctx: 'Question · {w}   |   Bond · {r}   |   Work · {j}',
      se: 'Day Master {g}   ·   2027 {gz} — {ss} · {ssz}',
      footer: 'For entertainment and reference only · Not a basis for medical, legal or investment decisions'
    },
    err: {
      'date.range': 'Please choose a birth date between 1900 and 2100.',
      'date.invalid': 'That date isn\'t on the calendar. Please check your birth date.',
      'lunar.range': 'For the lunar calendar, please choose between 1900 and 2100.',
      'lunar.month': 'Please choose the lunar month again.',
      'lunar.noleap': 'There is no leap month in {y}. Please uncheck “Leap month”.',
      'lunar.leapmonth': 'The leap month of {y} is leap month {lm}. Please choose again.',
      'lunar.missing': 'There is no month {m} in lunar year {y}. Please choose again.',
      'lunar.day': 'Please choose the lunar date again.',
      'lunar.dayrange': 'Lunar {y}, month {l}{m} has only {days} days. Please choose again.',
      'lunar.unknown': 'Couldn\'t verify the lunar date. Please choose again.',
      hour: 'Please choose the birth hour again.',
      'solar.required': 'Please choose your birth date (solar).',
      'job.custom': 'Please write one line about the work you do.',
      calc: 'Couldn\'t calculate the chart. Please check the date again.'
    },
    toast: {
      'copy.ok': 'Result link copied!',
      'copy.fail': 'Couldn\'t copy the link. Please copy the address from the address bar.',
      'card.ok': 'Card image saved!',
      'card.share': 'Share sheet opened!',
      'card.fail': 'Couldn\'t create the card. Please tap again.'
    },
    'talk.result': 'All eight characters are unfolded. I hope one line opens the door to your 2027.',
    'share.title': '2027 New Year Saju with Dari — Saju Han Jang',
    'share.text': '2027 New Year Saju · Saju Han Jang',
    funnel: {
      aria: 'More sajus to read next',
      kicker: 'Saju Han Jang · What to read next',
      copy: 'You\'ve seen 2027\'s big flow — now your life, work and bonds',
      t: { daeun: '10-Year Daeun', business: 'Business Saju', gwansang: 'Joseon Face Reading' },
      s: { daeun: 'The big flow of ten years →', business: '2027 business flow →', gwansang: 'Face reading from a photo →' }
    }
  };

  var JA = {
    title: '2027 丁未年 ダリの新年四柱 — 四柱一枚',
    desc: '2027 丁未年（赤い羊の年）新年四柱特集。ダリが生年月日時から、2027年のお金・仕事・ご縁と十二か月の流れを一枚の巻物に読み解きます。無料・ログイン不要（Google ログインは記録保存用に任意）・娯楽参考用。',
    ogtitle: '2027 丁未年 ダリの新年四柱 — 四柱一枚',
    ogdesc: '2027年、赤い羊の年。来年の流れをダリが一枚に読みます。',
    skip: '新年四柱の本文へスキップ',
    'landing.eyebrow': '2027 丁未年・新年四柱特集',
    'hero.name': 'ダリ',
    'hero.line': '新年がまいります。2027年の風がどちらから吹くのか、あなたの八字で読んでみせましょう。',
    'hero.title': '2027 丁未年<br>ダリの新年四柱',
    'hero.lede': '2027年は赤い羊の年、丁未（ていび）。<br>来年のお金と仕事、ご縁、十二か月の流れを、ダリが一枚の巻物にひらきます。',
    'hero.cta': 'まず下までスクロールしてご覧ください',
    'intro.eyebrow': '暦が変わっても、心は変わりません',
    'intro.title': '2027年は少し違ってくる？',
    'intro.sub': '一年が暮れ、新しい暦を掛けても、心に残る問いはそのままです。',
    'intro.q1': '「来年はお金が少し貯まるかな？」',
    'intro.q2': '「この仕事、もう少し続けてもいいかな？」',
    'intro.q3': '「来年、新しい人に出会えるかな？」',
    'intro.q4': '「十二か月のうち、私が動くべき月はいつ？」',
    'intro.body': '生年月日時の八字に2027丁未年の気を重ね、漠然とした「きっと大丈夫」ではなく、暦のそばに置いて見返せる物語を綴ります。',
    'overview.title': '2027 丁未年、四つの切り口で読みます',
    'ov.1.tag': 'お金', 'ov.1.title': '入るとき、出るとき',
    'ov.1.p': '2027年の収入と支出が動く場面、お金の前で気をつけたい人間関係を指摘します。',
    'ov.2.tag': '仕事', 'ov.2.title': 'いまの場所、新しい場所',
    'ov.2.p': '仕事で機会がひらく月と、移るときに気をつける点を、いまの仕事に合わせて読みます。',
    'ov.3.tag': 'ご縁', 'ov.3.title': '新しいご縁、そばのご縁',
    'ov.3.p': '一人ならこれから訪れる出会いを、そばに人がいるなら二人の間に吹く風を眺めます。',
    'ov.4.tag': '十二か月の流れ', 'ov.4.title': '1月から12月まで',
    'ov.4.p': '一年の総運だけでなく、月ごとの干支と機会・注意を一枚に収めました。',
    'ctabox.label': '新年占いを始める',
    'ctabox.line': '生年月日時を教えていただければ、2027年の総運と最初の三か月の流れを無料でひらきます。',
    'ctabox.btn': '自分の新年運を確認する',
    'ctabox.note': '無料・ログイン不要（任意）・結果は娯楽参考用',
    'flow.label': '2027 新年四柱の質問',
    'flow.back': '← 戻る',
    'flow.custom.label': 'どんな仕事をしていますか？',
    'flow.custom.opt': '直接入力',
    'flow.custom.ph': '例：カフェのアルバイト、翻訳フリーランス',
    'flow.next': '次へ',
    'flow.form.label': '基本情報の入力',
    'flow.name.label': 'お名前', 'flow.name.opt': '必須',
    'flow.name.ph': 'お名前をご記入ください',
    'flow.name.help': 'お名前は何とおっしゃいますか？名前は明かしていただきます。',
    'flow.gender.label': '性別', 'flow.gender.opt': '任意',
    'flow.gender.none': '選択しない', 'flow.gender.f': '女性', 'flow.gender.m': '男性',
    'flow.cal.label': '新暦・旧暦',
    'flow.cal.solar': '新暦', 'flow.cal.lunar': '旧暦',
    'flow.birth.label': '生まれた日', 'flow.birth.solaropt': '新暦',
    'flow.birth.label2': '生まれた日', 'flow.birth.lunaropt': '旧暦',
    'flow.lunar.y': '旧暦の年', 'flow.lunar.m': '旧暦の月', 'flow.lunar.d': '旧暦の日',
    'flow.unit.year': '年', 'flow.unit.month': '月', 'flow.unit.day': '日',
    'flow.leap': '閏月です',
    'flow.lunar.help': '旧暦の誕生日は旧暦の日付をそのまま選んでください。（例：旧暦1999年8月4日）',
    'flow.hour.label': '生まれた時刻',
    'flow.hour.help': '何時に生まれたか分かると、より正確に読めます。分からなければ「時刻不明」を選んでください。（正時基準）',
    'flow.submit': '2027年の巻物をひらく',
    'result.label': '2027 新年四柱の結果',
    'modal.eyebrow': 'まだ準備中です',
    'modal.title': '4〜12月の全体読み解き',
    'modal.text': 'まだ決済の公開準備中です。先に押してくださった方々の関心のおかげで、4〜12月の全体読み解きを間もなくひらきます。',
    'modal.auth': '決済がひらいたら、Google ログインで購入した読み解きをどの端末からでも「マイ記録」で開けます。今ログインしておくと、この結果も保存しておけます。',
    'modal.login': 'Google でログインしてこの結果を保存',
    'modal.feedback': '公開されたら教えてください → ご意見を残す',
    'modal.close': '閉じる',
    noscript: '四柱一枚はJavaScriptで計算します。ブラウザでJavaScriptを有効にしてください。',

    'step.q1': '2027年、いちばん気になるのは何ですか？',
    'step.q2': 'ご縁の流れを読む前に、いまどんな関係にありますか？',
    'step.q3': '仕事の流れを読む前に、いまどんな仕事をしていますか？',
    'step.q4': 'お名前は何とおっしゃいますか？名前は明かしていただきます。',
    'step.s1': 'いちばん気にかかるものを一つ選んでください。それに合わせて読み解きます。',
    'step.s2': '選んだ関係によってご縁の読み解きが変わります。いまの自分に合うものを一つ選んでください。',
    'step.s3': '選んだ仕事によって2027年の機会の読み方が変わります。',
    'step.s4': '生まれた日と時刻を、分かる分だけ書いてください。時刻が分からなくても大丈夫です。',

    worry: {
      money: { label: 'お金が貯まる時期が気になります', short: 'お金', title: '2027年、お金はどこから集まるのか' },
      love: { label: '新しいご縁が来るか気になります', short: 'ご縁', title: '2027年、ご縁はどこから来るのか' },
      work: { label: '仕事でチャンスをつかみたい', short: '仕事', title: '2027年、仕事のチャンスはいつなのか' },
      study: { label: '勉強と試験をしっかり準備したい', short: '勉強', title: '2027年、勉強と試験はどう流れるのか' },
      year: { label: '十二か月の流れが知りたい', short: '十二か月', title: '2027年、十二か月の大きな流れ' }
    },
    rel: {
      none: { label: '選択しない' },
      single: { label: '独身' },
      dating: { label: '恋人中' },
      married: { label: '既婚' },
      after: { label: '別れ・離婚のあと' }
    },
    job: {
      none: { label: '選択しない' },
      office: { label: '会社員' },
      seeking: { label: '求職・転職' },
      biz: { label: '事業・自営業' },
      free: { label: 'フリーランス' },
      study: { label: '学業・試験' },
      care: { label: '家事・介護' },
      rest: { label: '休憩中' },
      custom: { label: '直接入力' }
    },
    'job.custompref': '直接入力：{x}',
    relctx: {
      none: '関係を特に選ばれなかったので、人とのご縁はどの方向にも開いたまま見ました。',
      single: 'いまはお一人です。2027年は新しいご縁を受け入れる場所を広く開いておいてください。',
      dating: 'いまは恋人がいる身です。来年は二人の速度と方向を合わせてみる月が増えます。',
      married: 'すでに家庭を築いた身です。来年はときめきよりも、暮らしのリズムと信頼がご縁の土台になります。',
      after: '一度のご縁に区切りをつけたところです。急がず、まず自分の心をいたわる時間が来年の肥やしになります。'
    },
    jobctx: {
      none: '仕事を特に書かれなかったので、仕事の流れは広く見ました。',
      office: '会社に勤めていますね。任された場所での評価と新しい機会を合わせて見ました。',
      seeking: '求職・転職中ですね。来年の最初の数か月は、場所を選ぶのに必要なサインを読むのに良いときです。',
      biz: '事業・自営業をされていますね。売上のリズムと取引先・同僚との関係を中心に見ました。',
      free: 'フリーランスで働いていますね。仕事の区切りと次の契約が続く時期を調べました。',
      study: '学業・試験の場にいますね。集中が長く続く月と揺らぐ月を分けて見ました。',
      care: '家事・介護に時間を使っていますね。来年は人をいたわることと自分の分を併せて整えることが大切です。',
      rest: 'いまは休んでいる最中ですね。充電の時間を仕事の流れへつなげる方法を見ました。',
      custom: 'ご自身で書かれた「{x}」— その仕事の流れを2027年の気に照らしてみました。書かれた分野の細かな事情までは分からないので、一年の大きな気に寄りかかって読みました。'
    },
    nudge: {
      money: '来年のお金は、急ぐ手よりも長く握る手にとどまります。',
      love: '心を開きつつ焦らなければ、ご縁はその時に訪れます。',
      work: '機会が見えたら一歩先に手を挙げ、約束は文字に残してください。',
      study: '今日解いた一問が、来年の合格を作ります。',
      year: '暦を壁に掛け、自分が動く月に印をつけておいてください。'
    },
    el: { '목': '木', '화': '火', '토': '土', '금': '金', '수': '水' },
    zhi: { '子': '子', '丑': '丑', '寅': '寅', '卯': '卯', '辰': '辰', '巳': '巳', '午': '午', '未': '未', '申': '申', '酉': '酉', '戌': '戌', '亥': '亥' },
    zodiac: { '子': 'ねずみ', '丑': 'うし', '寅': 'とら', '卯': 'うさぎ', '辰': 'たつ', '巳': 'へび', '午': 'うま', '未': 'ひつじ', '申': 'さる', '酉': 'とり', '戌': 'いぬ', '亥': 'いのしし' },
    weekday: { '0': '日', '1': '月', '2': '火', '3': '水', '4': '木', '5': '金', '6': '土' },
    hour: {
      unknown: '時刻不明',
      opt: '{h}時（{z}の刻）',
      'select.unknown': '時刻不明・時柱なしで見る'
    },
    'unit.count': '個',
    monthname: {
      '1': '1月', '2': '2月', '3': '3月', '4': '4月', '5': '5月', '6': '6月',
      '7': '7月', '8': '8月', '9': '9月', '10': '10月', '11': '11月', '12': '12月'
    },
    term: {
      '小寒': '小寒（しょうかん）', '立春': '立春（りっしゅん）', '惊蛰': '啓蟄（けいちつ）',
      '清明': '清明（せいめい）', '立夏': '立夏（りっか）', '芒种': '芒種（ぼうしゅ）',
      '小暑': '小暑（しょうしょ）', '立秋': '立秋（りっしゅう）', '白露': '白露（はくろ）',
      '寒露': '寒露（かんろ）', '立冬': '立冬（りっとう）', '大雪': '大雪（たいせつ）',
      from: '{name}・{m}月{d}日{h}時ごろ',
      approx: '{name}ごろ'
    },
    month: {
      '1': { kw: '整理と準備', intro: '一年の境目で前年を締めくくり、新年の器を洗う月。無理に広げるより、計画を整えるほうが吉です。' },
      '2': { kw: '出発と企画', intro: '立春を過ぎ、新しい気が芽生える月。小さな始まりを一つ選び、最初の一歩を踏み出すのに良いときです。' },
      '3': { kw: '成長と展開', intro: '春の気が高まり、人と機会がともに戸を叩く月。出会いの場を軽んじてはいけません。' },
      '4': { kw: '拡大と調整', teaser: '門が広がる月 — 広げる前に調える者が勝ちます。' },
      '5': { kw: '表現と注目', teaser: '自分の話を出しやすい月 — 言葉が過ぎると瑕になります。' },
      '6': { kw: '熱気と推進', teaser: '真夏の勢い — 速度を制する者が残る月です。' },
      '7': { kw: '点検と中心', teaser: '歳運と同じ干支の月 — 自分を振り返ると一年の方向が定まります。' },
      '8': { kw: '決断と収穫', teaser: '先延ばしを締めくくるのに良い月 — 慌てた損切りは禁物です。' },
      '9': { kw: '整理と手直し', teaser: '収め、整えるのに良い月 — 急がないでください。' },
      '10': { kw: '評価と安定', teaser: '実力が値になる月 — 謙虚さこそが財です。' },
      '11': { kw: '休息と充電', teaser: '休むなかで来年の絵が描かれる月です。' },
      '12': { kw: '決算と新しい扉', teaser: '一年を締めくくり、新年の扉を開く月です。' }
    },
    ss: {
      '비겁': {
        opp: '同僚や友人と力を合わせるのに良い月。一緒の場に機会が訪れるので、自分の取り分ばかりを前に出さないでください。',
        cau: '欲と自尊心の競り合いが過ぎると実が入りません。一歩引く知恵が必要です。'
      },
      '식상': {
        opp: '自分の考えを外に出すのに良い月。発表・提案・新しい試みが通りますから、手を挙げてください。',
        cau: '言葉が先走って生じる誤解に注意。もう一度聞いてから話してください。'
      },
      '재성': {
        opp: 'お金と実務が動く月。収入・契約・取引に目を大きく見開き、機会を逃さないでください。',
        cau: '浮かれた出費と無理な約束は禁物。財布の目盛りを守ってください。'
      },
      '관성': {
        opp: '責任と立場が行き交う月。目上の人・試験・役職の機会をつかみやすいときです。',
        cau: '規則と責任が重くのしかかりますから、予定に余裕を。'
      },
      '인성': {
        opp: '学びと準備が力になる月。勉強・書類・資格に集中しやすいときです。',
        cau: '考えばかり深まって実行が遅れないように。'
      }
    },
    ssname: {
      '比肩': '比肩', '劫财': '劫財', '食神': '食神', '伤官': '傷官', '偏财': '偏財',
      '正财': '正財', '七杀': '七殺', '正官': '正官', '偏印': '偏印', '正印': '正印'
    },
    ssgroup: { '비겁': '比劫', '식상': '食傷', '재성': '財星', '관성': '官星', '인성': '印星' },
    gantag: {
      '甲': 'まっすぐ育つ大木', '乙': 'しなやかに絡む蔓', '丙': '世を照らす太陽',
      '丁': '闇を照らす灯火', '戊': '揺るぎない大山', '己': '万物を育む畑の土',
      '庚': '鍛え上げられる鋼', '辛': '精巧に輝く宝石', '壬': 'すべての川を受ける海', '癸': '静かにしみ込む霧雨'
    },
    day: {
      '甲': {
        p1: '甲木の日主にとって2027丁未年は、内なる思いと才を世に差し出す傷官の年です。丁火は闇を照らす灯火のようにあなたの言葉と指先を照らし、未土は正財としてその種がふさわしい実を結ぶのを助けます。何かを新しく学び、人に見せる場で来年の扉が開きます。',
        p2: 'ただ傷官は勢いが良いだけに言葉が先に走りやすいので、頭を垂れる謙虚さが来年の財を守ってくれるでしょう。大木がまっすぐ育ちながら風を避けないように、2月と3月に小さな始まりを一つ選んで最初の一歩を踏み出せば、一年の方向が定まります。',
        key: '内にあるものを差し出すほど、道が開ける年。',
        close: '大木は風を恨まず、自らの根を深く張ります。'
      },
      '乙': {
        p1: '乙木の日主にとって2027丁未年は、やわらかく絡む蔓が灯火に出会う食神の年です。丁火があなたの繊細な感覚を照らし、未土は偏財として思いがけない収入とご縁の場を作ってくれます。好きなことを長く楽しみ、それを見せる場で財がついてきますから、無理に押すより流れに乗るほうが吉です。',
        p2: '偏財は来ては去りやすいので、小さなお金も記録に残しておくと来年の暮らしが固まります。2月と3月に新しい人と新しい仕事が軽く戸を叩きますから、ご縁を恐れず、一度の出会いを長く続けてみてください。',
        key: '流れに乗れば、思いがけない財とご縁がついてくる年。',
        close: '蔓は寄りかかる場所をうまく選んだとき、いちばん高く登ります。'
      },
      '丙': {
        p1: '丙火の日主にとって2027丁未年は、真昼の太陽が灯火に出会い、劫財の気が行き交う年です。同僚や競争相手が身近になり、未土は傷官としてその熱気を表現と結果に変えていきます。自分の持つ光を分かち合う場でこそ機会が大きくなります。',
        p2: 'ただ共に勝ちたい気持ちが過ぎると実が入りません。分ける分と守る分をあらかじめ決めておいてください。勢いを誇るより、きれいに締めくくる場が尊ばれます。5月と6月は熱気が最も高まるので、真夏の速度を自分で治めてください。',
        key: '共にするほど大きく、分けるほど残る年。',
        close: '太陽は沈むようでも、次の日また昇ります。'
      },
      '丁': {
        p1: '丁火の日主にとって2027丁未年は、自分と同じ炎がまた吹いてくる比肩の年です。歳運の天干が日干と同じ気なので、自分が自分の味方になってくれる年。未土は食神としてその気を食べさせ育てるので、自分から前に出る場を惜しまないでください。',
        p2: '比肩は意地を張りやすいので、人の話を半分聞くことを知ればもっと遠くへ行けます。小さな灯火を長く灯す心で、2月と3月に始めたことを焦らずに馴染ませてください。',
        key: '自分が前に出る場で運が開く年。',
        close: '小さな灯火も長く灯せば、部屋が一つ明るくなります。'
      },
      '戊': {
        p1: '戊土の日主にとって2027丁未年は、大きな山に温かな灯火が差す正印の年です。学びと資格、目上の人の助けが味方になり、未土は劫財として大地が広がり分かち合う人が増えます。一度引き受けたことを最後までやり遂げる信頼が、勲章となって返ってきます。',
        p2: 'ただ周囲と財を分けることが多くなるので、自分の暮らしの目盛りを乱さないでください。2月から3月に学びの実りが最初の席と収入へつながります。先延ばしにしていた勉強や資格に手をつけるのに良い年です。',
        key: '学びが自分の暮らしを支えてくれる年。',
        close: '大きな山は動かなくても、人が山を訪ねてきます。'
      },
      '己': {
        p1: '己土の日主にとって2027丁未年は、畑の土が灯火を受けて偏印が生じる年です。人と違う感覚と静かな才が手に取れる気なので、人があまり触れない分野で収入を探すのに向いています。未土は比肩として自分の大地を固め、揺れずに耐える力そのものが財産になります。',
        p2: 'ただ、考えが先走って手が遅れないように。心の中だけで描いてきた計画を2月と3月に紙の上へ出して書けば、必ず収穫の時が訪れます。',
        key: '人と違う才で静かに積み上がる年。',
        close: '良い畑は一年寝かせてこそ、翌年は豊作になります。'
      },
      '庚': {
        p1: '庚金の日主にとって2027丁未年は、鋼が灯火に鍛えられる正官の年です。立場と責任、公式の舞台があなたの前に立ち、未土は正印としてその名をしっかり支えます。官印相生の良い結びで、試験・資格・昇進・契約という公式の道を進めば開けます。',
        p2: 'ただ責任を一人で抱えず、心得た目上の人や年長者の助言を借りてください。2月と3月に公式の扉が開くので、書類と約束を丁寧に整えて備えましょう。',
        key: '公式の道と責任の場で名が上がる年。',
        close: '鋼は鍛えるほど強くなるが、鍛えるには時間がかかります。'
      },
      '辛': {
        p1: '辛金の日主にとって2027丁未年は、宝石が灯火の前で輝きを磨く七殺の年です。圧力と競争はありますが、その中で硬くなる年ですから、怖い場ほど避けずにぶつかってください。未土は偏印として、危機の中でも要領と感覚を与えます。',
        p2: 'ただ七殺は心身を疲れさせやすいので、睡眠と食事を整えリズムを守ってください。5月と6月に圧力が最も大きいので、その時ほど一人で耐えず、そばの人に寄りかかってください。',
        key: '圧力を磨き上げて輝く年。',
        close: '宝石は小さくても、自分の輝きを知る場所で最も光ります。'
      },
      '壬': {
        p1: '壬水の日主にとって2027丁未年は、大きな水が灯火に出会い正財が流れる年です。お金と現実的な実りが目の前に現れ、未土は正官としてそのお金を立場と責任へつなげます。財が官を生む良い結びなので、お金を稼いで管理し、責任を負う場へ進むのに向いています。',
        p2: 'ただ水は溢れれば堤を崩すので、支出と速度は自分で調整してください。2月と3月に新しい源が見えたら、小さくても記録に残し、7月には一年の半分を振り返ってみてください。',
        key: '流れるお金が自分の席を作ってくれる年。',
        close: '海はすべての川を受けても、自分の器を失いません。'
      },
      '癸': {
        p1: '癸水の日主にとって2027丁未年は、霧雨が灯火に出会い偏財が生じる年です。固定給の向こうから小さな臨時収入や副業の機会がにじみ入り、未土は七殺としてその機会が自分を鍛える圧力として迫ってきます。',
        p2: '得やすい年だけに、守ることが肝心です。契約書と約束は目で確かめてください。露のしずくが集まって朝の草原を濡らすように、小さな収入を1月からこつこつ集めれば、3月ごろに最初の実りが見えます。',
        key: 'にじみ入る機会を守り抜く年。',
        close: '露のしずくが集まれば、朝の草原すべてを濡らします。'
      }
    },
    wxworry: {
      '목': {
        money: '2027年のあなたのお金は「新しく蒔いて育てた種」から来ます。丁火の傷官が未土の正財を生む食傷生財の年ですから、学んだ才を人に見せる仕事がそのまま収入になります。2月と3月に新しく始めたことに手をつければ、4月以降その種は少しずつ膨らみます。',
        love: '2027年のあなたのご縁は「一緒に育つ人」から見つかります。丁火の傷官が自分の気持ちを正直に表現させ、未土の正財がその言葉を現実の出会いへつなげます。2月と3月に心を開いて見せた場でご縁が芽生えますから、計算より先に近づいてください。',
        work: '2027年のあなたの仕事には「自分の才を差し出す舞台」が開きます。丁火の傷官が企画と発表の気を与え、未土の正財がその結果を収入として結びます。2月と3月に任されたい仕事が目の前に来たら、ためらわず手を挙げてください。',
        study: '2027年のあなたの勉強は「学んだことを言葉と文字で差し出すとき」実力になります。丁火の傷官が表現力と応用力を活かし、未土の正財が結果を目に見える形に結びます。2月と3月に基礎を固め、4月以降に実践へ移すと良いでしょう。',
        year: '2027年のあなたの一年は「学び、見せ、収める」順に流れます。1月に整理し、2〜3月に新しい種を蒔けば、春と夏に丁火の傷官の勢いで差し出し、秋に未土の正財で収める絵になります。5月と6月の浮かれた速度だけ治めれば、一年が充実します。'
      },
      '화': {
        money: '2027年のあなたのお金は「分かち合うほど大きくなる」側から来ます。未土の食傷が丁火の劫財の熱気を成果に変える年ですから、自分が表現して作ったものを同僚と分かち合うとき収入がついてきます。ただし5月と6月は支出も一緒に大きくなるので、分ける分と守る分をあらかじめ決めておいてください。',
        love: '2027年のあなたのご縁は「そばで一緒に輝く人」から見つかります。丁火の劫財で友人・同僚との距離が近くなり、未土の食傷で表現するだけ心が伝わる年です。ただし5月と6月は熱気が先走って速度を急がせやすいので、相手の歩みに合わせてください。',
        work: '2027年のあなたの仕事は「同僚と一緒に成果を出す場」に機会が来ます。丁火の劫財で競争相手ではなく一緒にやる人が近くなり、未土の食傷で作り出した結果が評価される年です。5月と6月の熱気を越えて7月に一度結び直す心構えが大切です。',
        study: '2027年のあなたの勉強は「一緒に勉強する人」に出会うとき光ります。丁火の劫財で刺激を与える同僚が生まれ、未土の食傷で理解したことを人に説明しながら実力が固まる年です。5月と6月は集中力が揺らぐので、試験の日程を早めにカレンダーに書き込んでください。',
        year: '2027年のあなたの一年は「一緒に集まり結果を出す」順に流れます。1月に昨年を結び、2〜3月に人と出会って力を合わせれば、6月前後の熱気を越えて秋に成果が残る年です。11月と12月は休みながら来年を描いてください。'
      },
      '토': {
        money: '2027年のあなたのお金は「耐える場から出る」側です。丁火の正印が自分を支え、未土の劫財が大地を広げる年ですから、いまの場所での信頼がそのまま収入になります。人のお金を立て替えたり保証人になったりするのだけ避ければ、2月と3月に学んだことが最初の実りとなって返ってきます。',
        love: '2027年のあなたのご縁は「信頼を与える人」から見つかります。丁火の正印が自分の心を温かく支え、未土の劫財でそばの人が増える年ですから、長く知る間柄から新しい気持ちが芽生えやすいです。2月と3月に集まりの場にもう一度足を運んでみてください。',
        work: '2027年のあなたの仕事は「一度引き受けたら最後までやり遂げる信頼」が機会に変わります。丁火の正印が学びと資格で自分を支え、未土の劫財で仕事の幅が広がる年ですから、いまの場所で認められやすいです。2月と3月に新しい資格や講座に手をつければ、一年中力になります。',
        study: '2027年のあなたの勉強は「こつこつ座り続ける力」が最大の武器です。丁火の正印が学びの扉を開き、未土の劫財で揺らがない土台を与える年ですから、慌てて詰め込むより毎日少しずつ積み上げてください。2月と3月に作った勉強のリズムが一年を左右します。',
        year: '2027年のあなたの一年は「土台を固めて広げる」順に流れます。1月に暮らしを点検し、2〜3月に学びと資格へ投資すれば、一年中に丁火の正印の助けと未土の劫財の人々が残る年です。財を分けることだけ見直して調整してください。'
      },
      '금': {
        money: '2027年のあなたのお金は「名と立場が値になる」側から来ます。丁火の正官が立場を与え、未土の正印がそれを支える官印相生の年ですから、昇進・資格・契約という公式の道で収入が育ちます。2月と3月に書類と準備を整えれば、一年の暮らしが固くなります。',
        love: '2027年のあなたのご縁は「互いの立場を尊重する人」とつながります。丁火の正官が関係の名と約束をはっきりさせ、未土の正印がその間をゆったり支えます。2月と3月に公式の場や紹介でご縁が開きやすいので、格式ある出会いを恐れないでください。',
        work: '2027年のあなたの仕事は「公式の舞台」に機会が来ます。丁火の正官が責任と役職を与え、未土の正印がその名を支える官印相生の年ですから、試験・昇進・契約・転職はどれも公式の道を行くほどしっくりきます。2月と3月に準備を終えてください。',
        study: '2027年のあなたの勉強は「公式の試験と資格」で実りを見ます。丁火の正官が試験の扉を開き、未土の正印がその扉を通る実力を支える年ですから、資格証・試験・面接のような格式ある場に良いです。2月と3月に応募先を決め、書類を整えてください。',
        year: '2027年のあなたの一年は「準備し、公式の扉を開く」順に流れます。1月に整理し、2〜3月に書類と資格を整えれば、春と夏に丁火の正官の舞台が開き、秋に未土の正印の実りが残る年です。急がず順を守ってください。'
      },
      '수': {
        money: '2027年のあなたのお金は「流れながら場を定める」側から来ます。丁火の正財が目の前に実りとして入り、未土の正官がそのお金を責任と立場へつなげる年ですから、稼ぐ以上に管理が大事です。2月と3月に新しい収入の水路が見えたら、小さくても記録に残してください。',
        love: '2027年のあなたのご縁は「現実を一緒に整える人」とつながります。丁火の正財で心が現実的な場で出会い、未土の正官で責任ある交際へ育ちます。2月と3月に仕事や勉強を通じて近くなった人からご縁の気配が見えます。',
        work: '2027年のあなたの仕事は「お金が動く場」に機会が来ます。丁火の正財で報酬が上がる場が見え、未土の正官でその場が責任ある名へ変わる年です。2月と3月に提案や契約が来たら、条件を目で確かめて受け入れてください。',
        study: '2027年のあなたの勉強は「実務とつながった勉強」で成果が出ます。丁火の正財で学んだことがお金や結果へつながり、未土の正官で責任ある立場を与える年です。2月と3月に実践的な問題を解いて感覚を身につけてください。',
        year: '2027年のあなたの一年は「お金が入り、立場が定まる」順に流れます。1月に暮らしを結び、2〜3月に新しい収入の水路を開けば、夏の熱気を越えて秋に責任ある名がつく年です。支出と速度だけ整えれば、一年はゆったりします。'
      }
    },
    res: {
      eyebrow: '四柱一枚・2027 新年四柱',
      theme: '2027 丁未年 新年四柱',
      who: '{name}さんの2027',
      'date.solar': '新暦 {y}年{m}月{d}日（{wd}）',
      'date.lunar': '旧暦 {y}年{l}{m}月{d}日',
      'date.leapword': '（閏月）',
      'leapchar': '閏',
      zodiac: '干支 {z}（{hz}）',
      'pillars.aria': '四柱：年柱・月柱・日柱・時柱',
      ilgan: '日干',
      'saeun.label': '2027年 歳運',
      stem: '天干', branch: '地支',
      'sec.total': '2027 丁未年 総運',
      'sec.total.small': '丁未 總運',
      'sec.balance': '五行のバランス',
      'sec.balance.small': '五行',
      'sec.worry': '選んだお悩みに合わせた読み解き',
      'sec.worry.small': 'オーダーメイド',
      'sec.m123': '最初の三か月（1〜3月）無料の流れ',
      'sec.m123.small': '節気基準',
      'sec.m412': '4〜12月の流れ',
      'sec.m412.small': '4〜12月の全体読み解き',
      'balance.filled': '歳運の丁未が、欠けていた{els}の気を補い、詰まっていたところに息が通ります。',
      'balance.top1': '丁（ていか）と未（びと）が加わり、{els}の気がいちばん豊かになる年です。勢いが良いだけに、節度が大切です。',
      'balance.top2': '丁（ていか）と未（びと）が加わっても、{els}の気がいちばん豊かです。生まれ持った気をそのまま活かし、火・土の息吹を添えてください。',
      'balance.six': '（時刻が分からないため六文字で見ています。時柱が加わると、少し趣が変わるかもしれません。）',
      'worry.pill': '気になること・{short}',
      'rel.title': 'いまの関係・{label}',
      'job.title': 'いまの仕事・{label}',
      'qa.question': '選んだ質問',
      'qa.saeun': '歳運',
      'saeun.plain': '{gz} — 天干 {g}（{ge}）{ss}・地支 {z}（{ze}）{ssz}',
      'saeun.tag': '天干 {c}（{we}）・{ss}',
      'saeun.tagz': '地支 {c}（{we}）・{ss}',
      'm123.note': '2027年1月から3月まで、節気で分けた月ごとの干支と機会・注意を記しています。月の干支はその月の節気が始まるときに変わります。',
      'm412.note': '4月から12月まで、節気で分けた月ごとの干支と一行タイトルだけを先にお見せします。本文の読み解きはぼかしてあります。',
      'lock.aria': '2027 丁未年 4〜12月の全体読み解き ロックの案内',
      'lock.eyebrow': '2027 丁未年・4〜12月',
      'lock.title': '2027 丁未年 4〜12月の全体読み解き',
      'lock.sub': 'お金・仕事・ご縁が来る月・気をつける月・お悩みの行動タイミング',
      'lock.price.orig': '定価 9,900ウォン',
      'lock.price.now': '発売予定 3,900ウォン',
      'lock.cta': '3,900ウォンで全部ひらく',
      'lock.note': 'まだ決済の前です。ボタンを押すと準備中のご案内を表示します。',
      'lock.auth': '決済がひらいたら Google ログインで購入し、どの端末からでも「マイ記録」で再び開けます。',
      'closing.name': 'ダリのひとこと',
      'btn.copy': '結果リンクをコピー',
      'btn.card': '結果カードを保存',
      'btn.again': 'もう一度見る',
      'btn.home': 'ホームへ',
      disclaimer: 'この読み解きは娯楽・参考用です。医療・法律・投資など重要な判断の根拠にしないでください。',
      'month.no': '{m}月',
      'month.term': '節気・{term}',
      'month.opp': '機会',
      'month.cau': '注意',
      'month.aria': '{m}月 {gz} {kw}',
      'teaser.aria': '{m}月 {kw} — 本文はロック中',
      'teaser.badge': 'ロック',
      'teaser.kw': '{m}月 — {kw}',
      'pillar.unknown.aria': '時柱 不明',
      'pillar.unknown.tag': '不明',
      'pillar.me': '私',
      'pillar.label.year': '年柱', 'pillar.label.month': '月柱', 'pillar.label.day': '日柱', 'pillar.label.time': '時柱',
      'pillar.aria': '{label} {gz}（天干 {se}、地支 {ze}）',
      'pillar.aria.me': '、日干 {gan}（私）'
    },
    card: {
      pill: '2027 丁未年 新年四柱',
      name: '{name}さんの 2027 丁未年',
      noname: '月の下、2027 丁未年',
      'dateline.solar': '新暦 {y}·{m}·{d}（{wd}）',
      'dateline.lunar': '旧暦 {y}·{l}{m}·{d}',
      'gender.m': '・男性',
      'gender.f': '・女性',
      unknown: '不明',
      word: 'ダリのひとこと',
      ctx: '気になること・{w}　｜　関係・{r}　｜　仕事・{j}',
      se: '日干 {g}　・　2027 {gz} — {ss}・{ssz}',
      footer: '娯楽・参考用・医療・法律・投資など重要な判断の根拠ではありません'
    },
    err: {
      'date.range': '生まれた日は1900年から2100年の間で選んでください。',
      'date.invalid': 'カレンダーにない日付です。生まれた日をもう一度確認してください。',
      'lunar.range': '旧暦は1900年から2100年の間で選んでください。',
      'lunar.month': '旧暦の月をもう一度選んでください。',
      'lunar.noleap': '{y}年は閏月のない年です。「閏月です」のチェックを外してください。',
      'lunar.leapmonth': '{y}年の閏月は閏{lm}月です。月をもう一度選んでください。',
      'lunar.missing': '旧暦{y}年には{m}月がありません。月をもう一度選んでください。',
      'lunar.day': '旧暦の日付をもう一度選んでください。',
      'lunar.dayrange': '旧暦{y}年{l}{m}月は{days}日までです。日付をもう一度選んでください。',
      'lunar.unknown': '旧暦の日付を確認できませんでした。もう一度選んでください。',
      hour: '生まれた時刻をもう一度選んでください。',
      'solar.required': '生まれた日（新暦）を選んでください。',
      'job.custom': 'どんな仕事をしているか、一行で書いてください。',
      calc: '四柱を計算できませんでした。日付をもう一度確認してください。'
    },
    toast: {
      'copy.ok': '結果リンクをコピーしました！',
      'copy.fail': 'リンクをコピーできませんでした。アドレスバーのURLをコピーしてください。',
      'card.ok': 'カード画像を保存しました！',
      'card.share': '共有画面を開きました！',
      'card.fail': 'カードを作れませんでした。もう一度押してください。'
    },
    'talk.result': '八字、すべてひらきました。2027年の扉を開く一行がありますように。',
    'share.title': '2027 丁未年 ダリの新年四柱 — 四柱一枚',
    'share.text': '2027 丁未年 新年四柱・四柱一枚',
    funnel: {
      aria: '次に読むおすすめの四柱',
      kicker: '四柱一枚 · 次に読むおすすめ',
      copy: '2027年の大きな流れを見たなら、一生・仕事・ご縁まで',
      t: { daeun: '10年大運', business: '事業運 一枚', gwansang: '朝鮮観相 一枚' },
      s: { daeun: '十年ごとの大きな流れ →', business: '2027年の事業の流れ →', gwansang: '写真で見る顔の観相 →' }
    }
  };

  var ZH = {
    title: '2027 丁未年 达丽的新年八字 — 四柱一张',
    desc: '2027 丁未年（红羊年）新年八字特辑。达丽以你的出生年月日时，把 2027 年的金钱、事业、姻缘与十二个月走势读成一卷命书。免费、无需登录（Google 登录可选，仅用于保存记录），仅供娱乐参考。',
    ogtitle: '2027 丁未年 达丽的新年八字 — 四柱一张',
    ogdesc: '2027 红羊之年，达丽一张为你解读来年走势。',
    skip: '跳到新年八字正文',
    'landing.eyebrow': '2027 丁未年 · 新年八字特辑',
    'hero.name': '达丽',
    'hero.line': '新岁将至。2027 年的风从哪个方向吹来，就由我依你的八字为你解读。',
    'hero.title': '2027 丁未年<br>达丽的新年八字',
    'hero.lede': '2027 年是红羊之年——丁未。<br>来年的金钱、事业、姻缘与十二个月走势，达丽为你展成一卷。',
    'hero.cta': '向下滑动，先看一看',
    'intro.eyebrow': '日历翻过，心事未必翻篇',
    'intro.title': '2027 年会不一样吗？',
    'intro.sub': '一年将尽、新历挂起，留在心里的问题却依然如故。',
    'intro.q1': '“明年能多攒点钱吗？”',
    'intro.q2': '“这份工作，还能再干下去吗？”',
    'intro.q3': '“明年会遇到新的人吗？”',
    'intro.q4': '“十二个月里，哪个月才是我该行动的时候？”',
    'intro.body': '把你的出生八字叠上 2027 丁未年的气运，写给一卷不必靠一句空泛的“会好的”、而是能放在日历旁随手翻看的故事。',
    'overview.title': '2027 丁未年，分四个方向为你解读',
    'ov.1.tag': '金钱', 'ov.1.title': '进账之时，支出之时',
    'ov.1.p': '指出 2027 年你收入与支出流动的位置，以及在金钱面前需谨慎的关系。',
    'ov.2.tag': '事业', 'ov.2.title': '现在的位置，新的位置',
    'ov.2.p': '哪个月事业机会打开、换工作时该注意什么，依你如今的工作来读。',
    'ov.3.tag': '姻缘', 'ov.3.title': '新的缘分，身边的缘分',
    'ov.3.p': '独自一人，看将到的相遇；身边有人，看两人之间吹起的风。',
    'ov.4.tag': '十二个月走势', 'ov.4.title': '从一月到十二月',
    'ov.4.p': '不止一年的总运，每个月的干支与机会、注意事项都收在一张里。',
    'ctabox.label': '开始新年运势',
    'ctabox.line': '只要告诉我出生年月日时，就免费为你展开 2027 年总运与头三个月的走势。',
    'ctabox.btn': '查看我的新年运势',
    'ctabox.note': '免费 · 无需登录（登录可选）· 结果仅供娱乐参考',
    'flow.label': '2027 新年八字提问',
    'flow.back': '← 返回',
    'flow.custom.label': '你在做什么工作？',
    'flow.custom.opt': '手动输入',
    'flow.custom.ph': '例：咖啡店兼职、自由译者',
    'flow.next': '下一步',
    'flow.form.label': '填写基本信息',
    'flow.name.label': '姓名', 'flow.name.opt': '必填',
    'flow.name.ph': '请填写姓名',
    'flow.name.help': '请问尊姓大名？姓名是必须告知的。',
    'flow.gender.label': '性别', 'flow.gender.opt': '选填',
    'flow.gender.none': '不填', 'flow.gender.f': '女', 'flow.gender.m': '男',
    'flow.cal.label': '公历 · 农历',
    'flow.cal.solar': '公历', 'flow.cal.lunar': '农历',
    'flow.birth.label': '出生日期', 'flow.birth.solaropt': '公历',
    'flow.birth.label2': '出生日期', 'flow.birth.lunaropt': '农历',
    'flow.lunar.y': '农历年', 'flow.lunar.m': '农历月', 'flow.lunar.d': '农历日',
    'flow.unit.year': '年', 'flow.unit.month': '月', 'flow.unit.day': '日',
    'flow.leap': '是闰月',
    'flow.lunar.help': '农历生日请直接选择农历日期。（例：农历 1999 年 8 月 4 日）',
    'flow.hour.label': '出生时辰',
    'flow.hour.help': '知道出生时辰会更精准。若不清楚，请选“时辰未知”。（以整点为准）',
    'flow.submit': '展开我的 2027 卷轴',
    'result.label': '2027 新年八字结果',
    'modal.eyebrow': '仍在筹备中',
    'modal.title': '4~12 月完整解读',
    'modal.text': '支付尚未开放。多亏先点的各位关心，4~12 月的完整解读很快就会与你见面。',
    'modal.auth': '支付开放后，用 Google 登录购买，即可在任何设备的「我的记录」中重新查看。现在登录，也可以把这个结果存下来。',
    'modal.login': '用 Google 登录并保存这个结果',
    'modal.feedback': '开放时请告诉我 → 留下意见',
    'modal.close': '关闭',
    noscript: '四柱一张使用 JavaScript 进行计算，请在浏览器中开启 JavaScript。',

    'step.q1': '2027 年，你最想知道什么？',
    'step.q2': '在解读姻缘之前，你目前处于哪种关系？',
    'step.q3': '在解读事业之前，你目前在做哪一类工作？',
    'step.q4': '请问尊姓大名？姓名是必须告知的。',
    'step.s1': '请选一个最挂心的。我会据此展开解读。',
    'step.s2': '所选关系不同，姻缘解读也不同。请选一个最符合你现状的。',
    'step.s3': '所选工作不同，2027 年的机会也各有侧重。',
    'step.s4': '出生日期与时辰，知道多少填多少。不知道时辰也没关系。',

    worry: {
      money: { label: '想知道钱财何时聚集', short: '金钱', title: '2027 年，钱从哪里来' },
      love: { label: '想知道会有新的缘分吗', short: '姻缘', title: '2027 年，缘分从何而来' },
      work: { label: '想在事业上抓住机会', short: '事业', title: '2027 年，事业机会在何时' },
      study: { label: '想好好准备学习和考试', short: '学业', title: '2027 年，学业与考试走势如何' },
      year: { label: '想知道十二个月的走势', short: '十二个月', title: '2027 年，十二个月的大走势' }
    },
    rel: {
      none: { label: '不选' },
      single: { label: '单身' },
      dating: { label: '恋爱中' },
      married: { label: '已婚' },
      after: { label: '分手或离婚后' }
    },
    job: {
      none: { label: '不选' },
      office: { label: '上班族' },
      seeking: { label: '求职·跳槽' },
      biz: { label: '创业·个体经营' },
      free: { label: '自由职业' },
      study: { label: '学生·考试' },
      care: { label: '家务·照护' },
      rest: { label: '休息中' },
      custom: { label: '手动输入' }
    },
    'job.custompref': '手动输入：{x}',
    relctx: {
      none: '你没有特别选择关系，所以把人际缘分向各个方向敞开来看。',
      single: '你现在是独自一人。2027 年，把接纳新缘分的位置放宽一些。',
      dating: '你目前有恋人。来年会多出一些让两人调好速度与方向的月份。',
      married: '你已经成家。来年，比起心动，生活的节奏与信任更是缘分的底子。',
      after: '你为一段缘分画上了句点。不必着急，先照顾好自己心的时间，会成为来年的养分。'
    },
    jobctx: {
      none: '你没有特别写明工作，所以把事业走势放宽来看。',
      office: '你在公司上班。我把你所在岗位的评价与新的机会一并看了。',
      seeking: '你正在求职或考虑跳槽。来年的头几个月，适合读出择位所需的信号。',
      biz: '你在经营事业或个体生意。我以收入的节奏和与客户、同行的关系为重点来看。',
      free: '你是自由职业者。我看了项目收尾与下一份合同接上的时机。',
      study: '你正处在学业或考试的位置。我分了分哪些月专注持久、哪些月容易动摇。',
      care: '你正把时间花在家务与照护上。来年，照顾他人与顾好自己那一份，同样重要。',
      rest: '你正在休息。我看了如何把充电的时间接到事业的流势上。',
      custom: '你亲手写下的“{x}”——我把那件事的走势对照了 2027 年的气。你所写领域的细部情况我无从知晓，只能依着一年的整体气运来读。'
    },
    nudge: {
      money: '来年的钱，留在握得久的手里，而不是急的那只手。',
      love: '敞开心门而不急不躁，缘分自会按时到来。',
      work: '见到机会就先一步举手，但约定一定要落到文字上。',
      study: '今天解出的一道题，会造就明年的合格。',
      year: '把日历挂上墙，标出你要行动的那个月。'
    },
    el: { '목': '木', '화': '火', '토': '土', '금': '金', '수': '水' },
    zhi: { '子': '子', '丑': '丑', '寅': '寅', '卯': '卯', '辰': '辰', '巳': '巳', '午': '午', '未': '未', '申': '申', '酉': '酉', '戌': '戌', '亥': '亥' },
    zodiac: { '子': '鼠', '丑': '牛', '寅': '虎', '卯': '兔', '辰': '龙', '巳': '蛇', '午': '马', '未': '羊', '申': '猴', '酉': '鸡', '戌': '狗', '亥': '猪' },
    weekday: { '0': '周日', '1': '周一', '2': '周二', '3': '周三', '4': '周四', '5': '周五', '6': '周六' },
    hour: {
      unknown: '时辰未知',
      opt: '{h}时（{z}时）',
      'select.unknown': '时辰未知 · 不看时柱'
    },
    'unit.count': '个',
    monthname: {
      '1': '1月', '2': '2月', '3': '3月', '4': '4月', '5': '5月', '6': '6月',
      '7': '7月', '8': '8月', '9': '9月', '10': '10月', '11': '11月', '12': '12月'
    },
    term: {
      '小寒': '小寒', '立春': '立春', '惊蛰': '惊蛰',
      '清明': '清明', '立夏': '立夏', '芒种': '芒种',
      '小暑': '小暑', '立秋': '立秋', '白露': '白露',
      '寒露': '寒露', '立冬': '立冬', '大雪': '大雪',
      from: '{name} · 自 {m}月{d}日{h}时左右',
      approx: '{name} 前后'
    },
    month: {
      '1': { kw: '整理与准备', intro: '在一年门槛上收束旧岁、洗净新年器皿的月份。与其贸然扩张，不如细细打磨计划。' },
      '2': { kw: '启程与规划', intro: '立春过后，新气萌芽的月份。适合挑一个小的开始，迈出第一步。' },
      '3': { kw: '成长与舒展', intro: '春意上升，人与机会一同敲门的月份。别轻看每一次相聚。' },
      '4': { kw: '扩张与调和', teaser: '门扉变宽的月份——先调好节奏再扩张的人会赢。' },
      '5': { kw: '表达与瞩目', teaser: '适合把自己的故事说出口的月份——话说过头就成了瑕疵。' },
      '6': { kw: '热情与推进', teaser: '盛夏之势——能管住速度的人才留得下来。' },
      '7': { kw: '检视与重心', teaser: '与流年同干支的月份——回望自己，便能定下一年的方向。' },
      '8': { kw: '决断与收获', teaser: '适合了结拖延之事的月份——切忌仓促止损。' },
      '9': { kw: '收整与打磨', teaser: '适合收拢与打磨的月份——不必着急。' },
      '10': { kw: '评价与安稳', teaser: '显出的本事被定价的月份——谦逊便是财。' },
      '11': { kw: '休息与充电', teaser: '在休憩中勾画来年蓝图的月份。' },
      '12': { kw: '结算与新门', teaser: '为一整年收尾、打开新年之门的月份。' }
    },
    ss: {
      '비겁': {
        opp: '适合与同事、朋友合力同心的一月。机会在同行之中到来，别只顾自己那一份。',
        cau: '因贪心与自尊的较劲过了头，实惠便会漏掉。需要退后一步的智慧。'
      },
      '식상': {
        opp: '适合把想法摆到台面上的月份。发表、提案、新的尝试都行得通，请举手。',
        cau: '小心话抢在前头惹出的误会。多听一遍再开口。'
      },
      '재성': {
        opp: '钱财与实务流动的月份。对收入、合同、交易睁大眼睛，别错过机会。',
        cau: '切忌冲动消费与勉强许诺。守好钱包的刻度。'
      },
      '관성': {
        opp: '责任与位置你来我往的月份。适合抓住上级、考试、职务上的机会。',
        cau: '规则与责任压得较重，日程请留有余地。'
      },
      '인성': {
        opp: '学习与准备化为力量的月份。适合专心于学习、文件、资格证。',
        cau: '别让思虑越来越深、行动却越来越迟。'
      }
    },
    ssname: {
      '比肩': '比肩', '劫财': '劫财', '食神': '食神', '伤官': '伤官', '偏财': '偏财',
      '正财': '正财', '七杀': '七杀', '正官': '正官', '偏印': '偏印', '正印': '正印'
    },
    ssgroup: { '비겁': '比劫', '식상': '食伤', '재성': '财星', '관성': '官星', '인성': '印星' },
    gantag: {
      '甲': '笔直生长的大树', '乙': '柔韧缠绕的藤蔓', '丙': '照亮世界的太阳',
      '丁': '照亮黑暗的烛火', '戊': '岿然不动的大山', '己': '养育万物的田土',
      '庚': '正在被打磨的钢铁', '辛': '精致闪耀的宝石', '壬': '容纳百川的大海', '癸': '悄然渗入的细雨'
    },
    day: {
      '甲': {
        p1: '对于甲木日主来说，2027 丁未年是伤官之年——把你内心的想法与才华拿出来展示给世界的一年。丁火如照亮黑暗的烛光，映照你的言语与指尖；未土为正财，助那颗种子结出合宜的果实。在学一门新本事并展示给他人的地方，来年的门会打开。',
        p2: '不过伤官气势虽旺，言语也容易跑在前头——懂得低头的谦逊，会守住来年的财。就像大树挺直生长却不避风雨，2、3 月里挑一个小小的开始迈出第一步，一年的方向便定下来了。',
        key: '越把内在的东西拿出来，路越开。',
        close: '大树不怨风，只把根深深扎下。'
      },
      '乙': {
        p1: '对于乙木日主来说，2027 丁未年是食神之年——柔韧缠绕的藤蔓遇见烛光的一年。丁火照亮你细腻的感知，未土为偏财，为你带来意料之外的收入与缘分的位子。在你长久享受所爱之物并展示出来的地方，财会随之而来；与其硬推，不如顺势而行。',
        p2: '偏财易来易去，连小钱也记下来，来年的家底才会坚实。2、3 月里新的人与新的事会轻轻敲门——别怕这缘分，让一次相遇长久延续下去。',
        key: '顺着流势走，意外的财与缘会跟着来。',
        close: '藤蔓最懂得择木而栖时，才爬得最高。'
      },
      '丙': {
        p1: '对于丙火日主来说，2027 丁未年是正午的太阳遇见烛光、劫财之气往来的一年。同事与竞争靠近，未土为伤官，把那股热气化为表达与成果。在你与他人分享自己光芒的地方，机会反而会变大。',
        p2: '只是共同争胜的心过盛，实惠就可能溜走——先分好要分出去的、要守住的那一份。比起炫耀势头，把收尾做得漂亮的位置更珍贵。5、6 月热气最高，盛夏的步调要自己管住。',
        key: '越一起越大，越懂分享越有留存的一年。',
        close: '太阳看似落下了，第二天仍会升起。'
      },
      '丁': {
        p1: '对于丁火日主来说，2027 丁未年是比肩之年——与你相同的火焰再度吹来。流年的天干与你的日主同气，这是你自己成为自己人的一年。未土为食神，让那股气有得吃、得以生长，所以该你亲自站出来的位置，不要吝惜。',
        p2: '比肩易生固执，懂得把别人的话听进一半，反而走得更远。怀着让一盏小烛长久亮着的心，2、3 月开始的事不必着急，慢慢把它养熟。',
        key: '你自己站出来的地方，运势会打开。',
        close: '小烛久点，也能照亮一间屋。'
      },
      '戊': {
        p1: '对于戊土日主来说，2027 丁未年是正印之年——温暖的烛光照在大山之上。学习、资格与长辈的帮扶成为你的助力；未土为劫财，土地变宽，可分享的人也增多。接下的事坚持做到底所攒下的信任，会像书卷一样回到你手里。',
        p2: '只是与身边人分享财物的情形常会变多，别乱了自己家底的刻度。从 2 月到 3 月，学习的果实会化为第一个位子与收入——正是着手搁置已久的学业或资格的好年份。',
        key: '学习撑起你这一年家底的一年。',
        close: '大山不动，人自会来。'
      },
      '己': {
        p1: '对于己土日主来说，2027 丁未年是偏印之年——田土承接烛光。与众不同的感觉与安静的本事变得抓得住，适合在别人少碰的领域里找收入。未土为比肩，让你的土地更结实，不动摇、能撑住的力量本身就是财产。',
        p2: '只是别让念头跑在前头、手却慢了半拍。把只在心里画过的计划在 2、3 月里拿出来写在纸上，收获的时节一定会到。',
        key: '凭与众不同的本事悄悄积累的一年。',
        close: '好田歇一季，来年才丰收。'
      },
      '庚': {
        p1: '对于庚金日主来说，2027 丁未年是正官之年——钢铁受烛火锤炼。位置、责任与正式的舞台站到你面前，未土为正印，稳稳托住那份名分。官印相生的好搭配，走考试、资格、晋升、合同这类正式之路，便会开阔。',
        p2: '只是别独自扛责，多借重懂行的前辈与长者的建议。2、3 月里正式之门打开，请把文件与约定仔细备齐。',
        key: '在正式之路与责任之位上扬名的一年。',
        close: '钢铁越炼越坚，可锤炼总需要时间。'
      },
      '辛': {
        p1: '对于辛金日主来说，2027 丁未年是七杀之年——宝石在烛光前打磨光芒。有压力也有竞争，但正是在其中变硬的一年；越是让人发怵的位置，越不要躲。未土为偏印，让你在危机中也有巧劲与直觉。',
        p2: '只因七杀容易耗损身心，请顾好睡眠与饮食，守住节奏。5、6 月压力最大，越是那时越别独自硬撑，靠一靠身边的人。',
        key: '把压力磨成光的一年。',
        close: '宝石虽小，在懂得自身光芒的位置才最闪亮。'
      },
      '壬': {
        p1: '对于壬水日主来说，2027 丁未年是正财之年——大水遇见烛光。钱财与现实的果实来到眼前，未土为正官，让这些钱走向位子与责任。财生官的好搭配，适合走向赚钱、管钱并担起责任的岗位。',
        p2: '只是水满则溃堤，支出与速度要自己调节。2、3 月若见到新的源头，哪怕再小也记下来；7 月里回望这一年的上半程。',
        key: '流动的钱，为你造出位子的一年。',
        close: '大海纳百川，却不失自己的器量。'
      },
      '癸': {
        p1: '对于癸水日主来说，2027 丁未年是偏财之年——细雨遇见烛光。固定工资之外，小小的横财与副业机会会悄悄渗入；未土为七杀，让这机会变成磨炼你的压力。',
        p2: '既然是好得的一年，守得住才是关键——合同与约定请亲眼确认。像露珠汇聚、打湿清晨的草地一样，从 1 月起把小笔收入一点点攒起，3 月前后就能见到第一颗果实。',
        key: '守住渗入之机会的一年。',
        close: '露珠聚齐，清晨的草地都被打湿。'
      }
    },
    wxworry: {
      '목': {
        money: '2027 年你的钱来自“新种下并养大的种子”。丁火伤官生未土正财，是食伤生财之年——把你学到的本事展示给别人，这件事本身就是收入。2、3 月里新开始的事只要动手去做，4 月以后那颗种子就会一点点长大。',
        love: '2027 年你的缘分来自“一起成长的人”。丁火伤官让你坦率地说出心意，未土正财把这些话落到现实的相遇里。2、3 月里你敞开心扉的地方会冒出缘分的芽——先靠近，别先算计。',
        work: '2027 年你的事业会打开“展示本事的舞台”。丁火伤官带来企划与发表的气，未土正财把成果结为收入。2、3 月里想做的工作来到眼前时，别犹豫，举手接住。',
        study: '2027 年你的学业在“把学到的东西用说和写亮出来”时化为实力。丁火伤官激活表达力与应变力，未土正财让结果肉眼可见。2、3 月打基础，4 月以后转入实战正好。',
        year: '2027 年的一年按“学、秀、收”的次序流动。1 月整理，2~3 月播下新的种子；春夏以丁火伤官之势拿出来展示，秋天以未土正财收成。只要管住 5、6 月轻浮的节奏，这一年就充实了。'
      },
      '화': {
        money: '2027 年你的钱来自“越分享越大”的那一边。未土食伤把丁火劫财的热气变成成果，是把你表达并做出来的东西与同事分享时，收入随之而来的年份。只是 5、6 月支出也会一起变大——先定好要分的份额和要守的份额。',
        love: '2027 年你的缘分来自“在身旁一起发光的人”。丁火劫财让朋友、同事的距离变近，未土食伤让你表达多少，心意就传出去多少。不过 5、6 月热气容易催快节奏——请配合对方的步伐。',
        work: '2027 年你的事业机会在“与同事一起出成果的位置”。丁火劫财带来的是同路人而非竞争者，未土食伤做出的成果会被评价。越过 5、6 月的热劲后，在 7 月打一次结的心态很重要。',
        study: '2027 年你的学业在“遇到一起学习的人”时发亮。丁火劫财带来刺激你的同伴，未土食伤让你把理解的东西讲给别人、实力由此变硬。5、6 月专注力会晃——请早点把考试日程钉进日历。',
        year: '2027 年的一年按“聚在一起、做出成果”的次序流动。1 月为去年收尾，2~3 月见人合力，越过 6 月前后的热气，秋天留下成果。11、12 月一边休息一边勾画来年。'
      },
      '토': {
        money: '2027 年你的钱来自“撑得住的位置”。丁火正印托着你，未土劫财拓宽土地——眼下位置上的信任就是收入。只要避开替人付钱或做担保，2、3 月学到的会化作第一颗果实回来。',
        love: '2027 年你的缘分来自“给你信任的人”。丁火正印温暖地托住你的心，未土劫财让身边的人变多——认识很久的人之间容易冒出新的心意。2、3 月里再去一次聚会吧。',
        work: '2027 年你的事业会把“接下就做到底的信任”变成机会。丁火正印以学习与资格托住你，未土劫财让事业的幅面变宽——在现在的位置上容易得到认可。2、3 月里着手新的资格或课程，会成为一整年的力气。',
        study: '2027 年你学业最大的武器是“能坐得住的力量”。丁火正印打开学习之门，未土劫财给你不摇的底子——与其临时猛补，不如每天一点点垒起来。2、3 月养成的学习节奏会左右一整年。',
        year: '2027 年的一年按“打底、拓宽”的次序流动。1 月照看家底，2~3 月投资学习与资格，一整年里丁火正印的帮扶和未土劫财带来的人都会留下。只要留意并调节分享财物这一件事。'
      },
      '금': {
        money: '2027 年你的钱来自“名分与位置值钱”的那一边。丁火正官给位置，未土正印托住它——官印相生之年，收入在晋升、资格、合同这类正式之路上生长。2、3 月把文件与准备备齐，一年的家底会变结实。',
        love: '2027 年你的缘分与“彼此尊重位置的人”相连。丁火正官把关系的名分与约定说清，未土正印宽宽地托住两人之间。2、3 月里在正式场合或介绍中缘分容易打开——别怕带点仪式感的相遇。',
        work: '2027 年你的事业机会在“正式的舞台”上。丁火正官给责任与职位，未土正印托住名分——官印相生之年，考试、晋升、合同、跳槽都适合走正式之路。2、3 月把准备收尾。',
        study: '2027 年你的学业在“正式考试与资格”上结果。丁火正官打开考试之门，未土正印托住过关的实力——适合资格证、考试、面试这类讲规矩的位置。2、3 月定好报考之处并备好材料。',
        year: '2027 年的一年按“准备、打开正式之门”的次序流动。1 月整理，2~3 月备好文件与资格，春夏丁火正官的舞台打开，秋天留下未土正印的果实。别着急，守住次序。'
      },
      '수': {
        money: '2027 年你的钱来自“流动中落位”的那一边。丁火正财把果实送到眼前，未土正官把钱接向责任与位置——赚得多少，管得好更重要。2、3 月见到新收入的源头，哪怕再小也记下来。',
        love: '2027 年你的缘分与“一起照看现实的人”相连。丁火正财让心在现实的场合相遇，未土正官把它养成长久的交往。2、3 月里，通过工作或学习走近的人身上会看出缘分的端倪。',
        work: '2027 年你的事业机会在“钱在流动的位置”。丁火正财显出报酬上升的位置，未土正官把它变成有责任的名分。2、3 月里来了提议或合同，请亲眼核对条件再接受。',
        study: '2027 年你的学业在“与实务相连的学习”上见成果。丁火正财把学到的东西接到钱或结果上，未土正官给一个负责任的位子。2、3 月做做实战题，把手感练熟。',
        year: '2027 年的一年按“钱进来、位置定下”的次序流动。1 月给家底收尾，2~3 月开新收入的源头，越过夏天的热劲，秋天挂上有责任的名字。只要管好支出与速度，这一年就宽裕。'
      }
    },
    res: {
      eyebrow: '四柱一张 · 2027 新年八字',
      theme: '2027 丁未年 新年八字',
      who: '{name} 的 2027',
      'date.solar': '公历 {y}年{m}月{d}日（{wd}）',
      'date.lunar': '农历 {y}年{l}{m}月{d}日',
      'date.leapword': '（闰月）',
      'leapchar': '闰',
      zodiac: '生肖 {z}（{hz}）',
      'pillars.aria': '八字四柱：年柱、月柱、日柱、时柱',
      ilgan: '日主',
      'saeun.label': '2027 流年',
      stem: '天干', branch: '地支',
      'sec.total': '2027 丁未年 总运',
      'sec.total.small': '丁未 總運',
      'sec.balance': '五行平衡',
      'sec.balance.small': '五行',
      'sec.worry': '针对所选烦恼的解读',
      'sec.worry.small': '专属',
      'sec.m123': '头三个月（1~3月）免费走势',
      'sec.m123.small': '按节气',
      'sec.m412': '4~12 月走势',
      'sec.m412.small': '4~12 月完整解读',
      'balance.filled': '流年 丁未 补上原本空缺的{els}之气，让淤堵之处透了口气。',
      'balance.top1': '丁（阴火）与 未（阴土）相加，{els}之气成为全年最旺——势头虽好，节制更可贵。',
      'balance.top2': '即使丁（阴火）与 未（阴土）相加，仍是{els}之气最旺——请顺用天生的气，再添些火与土的气息。',
      'balance.six': '（因不知时辰，仅以六个字来看——若补上时柱，细节会稍有不同。）',
      'worry.pill': '所问 · {short}',
      'rel.title': '当前关系 · {label}',
      'job.title': '当前工作 · {label}',
      'qa.question': '所选问题',
      'qa.saeun': '流年',
      'saeun.plain': '{gz} — 天干 {g}（{ge}）{ss} · 地支 {z}（{ze}）{ssz}',
      'saeun.tag': '天干 {c}（{we}）· {ss}',
      'saeun.tagz': '地支 {c}（{we}）· {ss}',
      'm123.note': '从 2027 年 1 月到 3 月，按节气分月，逐一解开每个月的干支与机会、注意事项。月份干支在当月节气开始之时更换。',
      'm412.note': '4 月到 12 月，先只展示按节气分月的干支与一行标题。正文解读已作模糊处理。',
      'lock.aria': '2027 丁未年 4~12 月完整解读锁定说明',
      'lock.eyebrow': '2027 丁未年 · 4~12 月',
      'lock.title': '2027 丁未年 4~12 月完整解读',
      'lock.sub': '金钱·事业·姻缘进来的月份 · 需小心的月份 · 针对烦恼的行动时机',
      'lock.price.orig': '原价 9,900 韩元',
      'lock.price.now': '上线预定价 3,900 韩元',
      'lock.cta': '3,900 韩元解锁全部',
      'lock.note': '尚未开放支付。点击按钮会显示筹备中的提示。',
      'lock.auth': '支付开放后用 Google 登录购买，即可在任何设备的「我的记录」中再次查看。',
      'closing.name': '达丽的一句话',
      'btn.copy': '复制结果链接',
      'btn.card': '保存结果卡片',
      'btn.again': '再看一次',
      'btn.home': '返回首页',
      disclaimer: '本解读仅供娱乐与参考，请勿作为医疗、法律、投资等重要决定的依据。',
      'month.no': '{m}月',
      'month.term': '节气 · {term}',
      'month.opp': '机会',
      'month.cau': '注意',
      'month.aria': '{m}月 {gz} {kw}',
      'teaser.aria': '{m}月 {kw} — 正文已锁定',
      'teaser.badge': '锁定',
      'teaser.kw': '{m}月 — {kw}',
      'pillar.unknown.aria': '时柱未知',
      'pillar.unknown.tag': '未知',
      'pillar.me': '我',
      'pillar.label.year': '年柱', 'pillar.label.month': '月柱', 'pillar.label.day': '日柱', 'pillar.label.time': '时柱',
      'pillar.aria': '{label} {gz}（天干 {se}，地支 {ze}）',
      'pillar.aria.me': '，日主 {gan}（我）'
    },
    card: {
      pill: '2027 丁未年 新年八字',
      name: '{name} 的 2027 丁未年',
      noname: '月光之下，2027 丁未年',
      'dateline.solar': '公历 {y}·{m}·{d}（{wd}）',
      'dateline.lunar': '农历 {y}·{l}{m}·{d}',
      'gender.m': '· 男',
      'gender.f': '· 女',
      unknown: '未知',
      word: '达丽的一句话',
      ctx: '所问 · {w}　|　关系 · {r}　|　工作 · {j}',
      se: '日主 {g}　·　2027 {gz} — {ss}·{ssz}',
      footer: '仅供娱乐参考 · 不作为医疗、法律、投资等重要决定的依据'
    },
    err: {
      'date.range': '请选择 1900 年至 2100 年之间的出生日期。',
      'date.invalid': '日历上没有这个日期，请再确认出生日期。',
      'lunar.range': '农历请选择 1900 年至 2100 年之间。',
      'lunar.month': '请重新选择农历月份。',
      'lunar.noleap': '{y} 年没有闰月，请取消勾选“是闰月”。',
      'lunar.leapmonth': '{y} 年的闰月是闰 {lm} 月，请重新选择。',
      'lunar.missing': '农历 {y} 年没有 {m} 月，请重新选择。',
      'lunar.day': '请重新选择农历日期。',
      'lunar.dayrange': '农历 {y} 年{l}{m}月只有 {days} 天，请重新选择日期。',
      'lunar.unknown': '无法确认农历日期，请重新选择。',
      hour: '请重新选择出生时辰。',
      'solar.required': '请选择出生日期（公历）。',
      'job.custom': '请用一行写写你在做什么工作。',
      calc: '无法计算八字，请再确认日期。'
    },
    toast: {
      'copy.ok': '已复制结果链接！',
      'copy.fail': '无法复制链接，请复制地址栏中的网址。',
      'card.ok': '已保存卡片图片！',
      'card.share': '已打开分享面板！',
      'card.fail': '无法生成卡片，请再点一次。'
    },
    'talk.result': '八个字都已展开。愿其中有一句能为你打开 2027 年的门。',
    'share.title': '2027 丁未年 达丽的新年八字 — 四柱一张',
    'share.text': '2027 新年八字 · 四柱一张',
    funnel: {
      aria: '接下来推荐的八字',
      kicker: '四柱一张 · 接下来推荐',
      copy: '看过 2027 年的大走势，再看一生、事业与姻缘',
      t: { daeun: '10年大运', business: '事业运一张', gwansang: '朝鲜观相一张' },
      s: { daeun: '十年一段的大走势 →', business: '2027 年事业走势 →', gwansang: '用照片看面相 →' }
    }
  };

  window.SajuI18n.addDict({ en: { ny: EN }, ja: { ny: JA }, zh: { ny: ZH } });
})();
