/* 사주 한 장 — 조선풍 3D 히어로 씬 (Three.js r160, vendor/three.min.js 로컬 로드)
   달 · 겹겹이 쌓인 산 · 한옥 기와 처마 · 천천히 도는 팔괘·오행 원반 · 꽃잎 입자
   WebGL을 못 쓰면 CSS/SVG 폴백(.sky-fallback)을 그대로 둔다.                   */
(function () {
  'use strict';

  var canvas = document.getElementById('scene');
  if (!canvas || !window.THREE) return;
  var THREE = window.THREE;

  var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var isMobile = /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');
  var isTouch = 'ontouchstart' in window || (navigator.maxTouchPoints || 0) > 0;

  var renderer, scene, camera, moonLight, warmLight;
  var isSajuPage = document.body.classList.contains('page-saju');
  var world = {
    moon: null, halo: null, disc: null, stars: null,
    layers: [], petals: [], glows: [], lanterns: [],
    hanok: null, pavilion: null, lady: null,
    moonBase: [1.2, 7.0, -14.2],
    time: 0
  };
  var clock0 = 0;
  var scrollSmooth = 0;
  var running = false;
  var lastNow = 0;
  var started = false;

  /* ---------- 절차적 텍스처 ---------- */
  function canvasTex(w, h, draw) {
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    var t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  function makeGlowTexture() {
    return canvasTex(256, 256, function (g, w, h) {
      var grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
      grad.addColorStop(0, 'rgba(255,242,205,0.95)');
      grad.addColorStop(0.25, 'rgba(255,226,160,0.42)');
      grad.addColorStop(0.6, 'rgba(255,210,130,0.12)');
      grad.addColorStop(1, 'rgba(255,200,120,0)');
      g.fillStyle = grad;
      g.fillRect(0, 0, w, h);
    });
  }

  function makeMoonTexture() {
    return canvasTex(512, 256, function (g, w, h) {
      g.fillStyle = '#f3e6c4';
      g.fillRect(0, 0, w, h);
      var blobs = [
        [80, 90, 70, 0.24], [150, 140, 90, 0.18], [300, 80, 60, 0.16],
        [360, 150, 100, 0.22], [440, 90, 50, 0.14], [220, 60, 40, 0.12],
        [50, 180, 60, 0.14], [300, 200, 70, 0.15], [470, 200, 50, 0.12]
      ];
      blobs.forEach(function (b) {
        var grd = g.createRadialGradient(b[0], b[1], 0, b[0], b[1], b[2]);
        grd.addColorStop(0, 'rgba(188,166,118,' + b[3] + ')');
        grd.addColorStop(1, 'rgba(188,166,118,0)');
        g.fillStyle = grd;
        g.beginPath();
        g.arc(b[0], b[1], b[2], 0, Math.PI * 2);
        g.fill();
      });
      for (var i = 0; i < 700; i++) {
        var x = Math.random() * w, y = Math.random() * h, r = Math.random() * 1.6 + 0.3;
        g.fillStyle = 'rgba(160,140,100,' + (Math.random() * 0.12) + ')';
        g.beginPath();
        g.arc(x, y, r, 0, Math.PI * 2);
        g.fill();
      }
    });
  }

  function makePetalTexture() {
    return canvasTex(64, 64, function (g) {
      var grad = g.createRadialGradient(32, 36, 2, 32, 36, 30);
      grad.addColorStop(0, 'rgba(255,246,238,0.98)');
      grad.addColorStop(0.55, 'rgba(250,214,208,0.9)');
      grad.addColorStop(1, 'rgba(244,190,186,0)');
      g.fillStyle = grad;
      g.beginPath();
      g.ellipse(32, 34, 15, 26, 0, 0, Math.PI * 2);
      g.fill();
    });
  }

  function makeStarTexture() {
    return canvasTex(32, 32, function (g) {
      var grad = g.createRadialGradient(16, 16, 0, 16, 16, 16);
      grad.addColorStop(0, 'rgba(255,255,255,1)');
      grad.addColorStop(0.35, 'rgba(220,230,255,0.55)');
      grad.addColorStop(1, 'rgba(200,215,255,0)');
      g.fillStyle = grad;
      g.fillRect(0, 0, 32, 32);
    });
  }

  function makeLatticeTexture() {
    return canvasTex(128, 160, function (g, w, h) {
      var bg = g.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#ffdc92');
      bg.addColorStop(1, '#f0a548');
      g.fillStyle = bg;
      g.fillRect(0, 0, w, h);
      g.strokeStyle = '#2a1708';
      g.lineWidth = 7;
      g.strokeRect(3.5, 3.5, w - 7, h - 7);
      g.lineWidth = 4;
      [32, 64, 96].forEach(function (x) {
        g.beginPath(); g.moveTo(x, 4); g.lineTo(x, h - 4); g.stroke();
      });
      [40, 80, 120].forEach(function (y) {
        g.beginPath(); g.moveTo(4, y); g.lineTo(w - 4, y); g.stroke();
      });
    });
  }

  /* ---------- 씬 구성 ---------- */
  function buildStars() {
    var tex = makeStarTexture();
    var n = isMobile ? 300 : 560;
    var pos = new Float32Array(n * 3);
    var spanX = isMobile ? 26 : 74;
    for (var i = 0; i < n; i++) {
      pos[i * 3] = (Math.random() - 0.5) * spanX;
      pos[i * 3 + 1] = -4 + Math.random() * 40;
      pos[i * 3 + 2] = -44 + Math.random() * 18;
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    var mat = new THREE.PointsMaterial({
      map: tex, color: 0xdfe6ff, size: 0.34, sizeAttenuation: true,
      transparent: true, opacity: 0.9, depthWrite: false,
      blending: THREE.AdditiveBlending, fog: false
    });
    var stars = new THREE.Points(geo, mat);
    scene.add(stars);
    world.stars = stars;
  }

  function buildMoonAndDisc() {
    var glowTex = makeGlowTexture();
    var moonTex = makeMoonTexture();

    // 보름달
    var moonMat = new THREE.MeshStandardMaterial({
      map: moonTex, color: 0xfff3d1, emissive: 0xffdf9e, emissiveMap: moonTex,
      emissiveIntensity: 0.78, roughness: 1, metalness: 0, fog: false
    });
    var moon = new THREE.Mesh(new THREE.SphereGeometry(1.5, 48, 32), moonMat);
    scene.add(moon);
    world.moon = moon;

    // 달빛 후광
    var haloMat = new THREE.SpriteMaterial({
      map: glowTex, color: 0xffe3a8, transparent: true, opacity: 0.72,
      depthWrite: false, blending: THREE.AdditiveBlending, fog: false
    });
    var halo = new THREE.Sprite(haloMat);
    halo.scale.set(15, 15, 1);
    scene.add(halo);
    world.halo = halo;
    world.haloMat = haloMat;

    // 팔괘 · 오행 원반
    var disc = new THREE.Group();
    var goldMat = new THREE.MeshStandardMaterial({
      color: 0xd9b15f, emissive: 0x8a6a2a, emissiveIntensity: 0.7,
      metalness: 0.7, roughness: 0.3, fog: false
    });

    var outer = new THREE.Mesh(new THREE.TorusGeometry(5.15, 0.035, 8, 140), goldMat);
    disc.add(outer);
    var outer2 = new THREE.Mesh(new THREE.TorusGeometry(5.48, 0.014, 6, 140), goldMat);
    outer2.material = goldMat.clone();
    outer2.material.transparent = true;
    outer2.material.opacity = 0.55;
    disc.add(outer2);
    var inner = new THREE.Mesh(new THREE.TorusGeometry(2.45, 0.028, 8, 110), goldMat);
    disc.add(inner);

    // 오행 호(弧) 5개: 목(청록) 화(주홍) 토(황토) 금(금·백) 수(쪽)
    var wxColors = [0x38b09e, 0xe2543a, 0xd39a45, 0xece5d2, 0x4a72d4];
    var arcLen = Math.PI * 2 / 5 - 0.2;
    for (var a = 0; a < 5; a++) {
      var mat = new THREE.MeshStandardMaterial({
        color: wxColors[a], emissive: wxColors[a], emissiveIntensity: 0.62,
        metalness: 0.35, roughness: 0.4, fog: false
      });
      var arc = new THREE.Mesh(new THREE.TorusGeometry(3.25, 0.075, 10, 28, arcLen), mat);
      arc.rotation.z = a * (Math.PI * 2 / 5) + 0.1;
      disc.add(arc);
    }

    // 팔괘 8괘 (아래→위: 1=양(실선), 0=음(끊긴 선))
    var trigrams = [
      [1, 1, 1], [1, 1, 0], [1, 0, 1], [1, 0, 0],
      [0, 1, 1], [0, 1, 0], [0, 0, 1], [0, 0, 0]
    ];
    var solidGeo = new THREE.BoxGeometry(0.56, 0.078, 0.06);
    var halfGeo = new THREE.BoxGeometry(0.22, 0.078, 0.06);
    for (var t = 0; t < 8; t++) {
      var tg = new THREE.Group();
      var ang = t * Math.PI / 4;
      tg.position.set(Math.cos(ang) * 4.35, Math.sin(ang) * 4.35, 0);
      tg.rotation.z = ang + Math.PI / 2;
      for (var k = 0; k < 3; k++) {
        var y = (k - 1) * 0.155;
        if (trigrams[t][k] === 1) {
          var bar = new THREE.Mesh(solidGeo, goldMat);
          bar.position.set(0, y, 0);
          tg.add(bar);
        } else {
          var l = new THREE.Mesh(halfGeo, goldMat);
          l.position.set(-0.17, y, 0);
          var r = new THREE.Mesh(halfGeo, goldMat);
          r.position.set(0.17, y, 0);
          tg.add(l); tg.add(r);
        }
      }
      disc.add(tg);
    }
    disc.rotation.x = -0.16;
    disc.rotation.y = 0.1;
    scene.add(disc);
    world.disc = disc;
  }

  function ridgeGeometry(seed, base, amp) {
    var shape = new THREE.Shape();
    shape.moveTo(-46, -20);
    for (var x = -46; x <= 46; x += 0.7) {
      var y = base + amp * (
        0.55 * Math.abs(Math.sin(x * 0.15 + seed)) +
        0.30 * Math.abs(Math.sin(x * 0.31 + seed * 1.9)) +
        0.15 * Math.sin(x * 0.105 + seed * 0.7)
      );
      shape.lineTo(x, y);
    }
    shape.lineTo(46, -20);
    shape.closePath();
    return new THREE.ShapeGeometry(shape);
  }

  function buildMountains() {
    var cfg = [
      { z: -13.2, color: 0x2c3f7a, base: -0.5, amp: 3.9, seed: 0.6 },
      { z: -10.6, color: 0x1d2d60, base: -1.4, amp: 3.3, seed: 2.3 },
      { z: -8.0, color: 0x121c48, base: -2.5, amp: 2.65, seed: 4.0 },
      { z: -5.8, color: 0x0a1233, base: -4.1, amp: 2.0, seed: 5.7 }
    ];
    cfg.forEach(function (c, i) {
      var mat = new THREE.MeshBasicMaterial({ color: c.color, fog: true });
      var mesh = new THREE.Mesh(ridgeGeometry(c.seed, c.base, c.amp), mat);
      mesh.position.z = c.z;
      scene.add(mesh);
      world.layers.push({ mesh: mesh, i: i });
    });
  }

  function makeHanok(latticeTex, glowTex, scale) {
    var g = new THREE.Group();
    var dark = new THREE.MeshBasicMaterial({ color: 0x070c22, fog: false });
    var dark2 = new THREE.MeshBasicMaterial({ color: 0x0c1431, fog: false });

    // 기와지붕 실루엣 (처마 끝이 살짝 들린 곡선)
    var roof = new THREE.Shape();
    roof.moveTo(-5.6, 0.28);
    roof.quadraticCurveTo(-2.8, 0.45, -1.0, 1.02);
    roof.lineTo(1.0, 1.02);
    roof.quadraticCurveTo(2.8, 0.45, 5.6, 0.28);
    roof.quadraticCurveTo(4.3, -0.32, 3.0, -0.52);
    roof.lineTo(3.0, -0.78);
    roof.lineTo(-3.0, -0.78);
    roof.lineTo(-3.0, -0.52);
    roof.quadraticCurveTo(-4.3, -0.32, -5.6, 0.28);
    var roofMesh = new THREE.Mesh(new THREE.ShapeGeometry(roof, 16), dark);
    g.add(roofMesh);

    // 용마루 끝 장식
    [-1.0, 1.0].forEach(function (x) {
      var orn = new THREE.Mesh(new THREE.CircleGeometry(0.15, 16), dark);
      orn.position.set(x, 1.07, 0);
      g.add(orn);
    });

    // 달빛에 비친 지붕 윗선
    var rimPts = [
      new THREE.Vector3(-5.6, 0.28, 0.02), new THREE.Vector3(-2.8, 0.45, 0.02),
      new THREE.Vector3(-1.0, 1.02, 0.02), new THREE.Vector3(1.0, 1.02, 0.02),
      new THREE.Vector3(2.8, 0.45, 0.02), new THREE.Vector3(5.6, 0.28, 0.02)
    ];
    var rim = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(rimPts),
      new THREE.LineBasicMaterial({ color: 0x6278b8, transparent: true, opacity: 0.55, fog: false })
    );
    g.add(rim);

    // 몸체(벽) + 기둥
    var wall = new THREE.Mesh(new THREE.BoxGeometry(5.2, 2.9, 0.3), dark2);
    wall.position.set(0, -2.2, 0);
    g.add(wall);
    [-2.45, 2.45].forEach(function (x) {
      var col = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.95, 0.38), dark);
      col.position.set(x, -2.2, 0.02);
      g.add(col);
    });

    // 창호(한지 창) — 따뜻한 불빛
    var winMat = new THREE.MeshBasicMaterial({ map: latticeTex, fog: false });
    var w1 = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 1.85), winMat);
    w1.position.set(0.15, -1.72, 0.16);
    g.add(w1);
    var w2 = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.25), winMat);
    w2.position.set(-1.72, -1.95, 0.16);
    g.add(w2);

    // 창문 빛 번짐
    var glowMat = new THREE.SpriteMaterial({
      map: glowTex, color: 0xffb765, transparent: true, opacity: 0.5,
      depthWrite: false, blending: THREE.AdditiveBlending, fog: false
    });
    var glow = new THREE.Sprite(glowMat);
    glow.position.set(0.1, -1.75, 0.34);
    glow.scale.set(4.2, 3.6, 1);
    g.add(glow);
    world.glows.push({ mat: glowMat, base: 0.5, phase: Math.random() * 6.28 });

    // 처마 끝 매다는 등롱
    var lantern = new THREE.Mesh(
      new THREE.SphereGeometry(0.17, 14, 12),
      new THREE.MeshBasicMaterial({ color: 0xffb85c, fog: false })
    );
    lantern.position.set(-3.7, -0.98, 0.35);
    g.add(lantern);
    var cord = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(-3.7, -0.42, 0.35), new THREE.Vector3(-3.7, -0.83, 0.35)
      ]),
      new THREE.LineBasicMaterial({ color: 0x070c22, fog: false })
    );
    g.add(cord);
    var lMat = new THREE.SpriteMaterial({
      map: glowTex, color: 0xffb765, transparent: true, opacity: 0.55,
      depthWrite: false, blending: THREE.AdditiveBlending, fog: false
    });
    var lGlow = new THREE.Sprite(lMat);
    lGlow.position.set(-3.7, -0.98, 0.4);
    lGlow.scale.set(2.2, 2.2, 1);
    g.add(lGlow);
    world.glows.push({ mat: lMat, base: 0.55, phase: Math.random() * 6.28 });

    g.scale.setScalar(scale);
    return g;
  }

  function buildHanoks() {
    var latticeTex = makeLatticeTexture();
    var glowTex = makeGlowTexture();
    // 앞쪽 한옥 한 채만 둔다 (멀리 있는 지붕은 산 능선에 걸려 떠 보여서 뺐다)
    world.hanok = makeHanok(latticeTex, glowTex, 0.5);
    scene.add(world.hanok);
  }

  function buildPetals() {
    var tex = makePetalTexture();
    var count = isMobile ? 46 : 84;
    var spanX = isMobile ? 6.5 : 15;
    for (var i = 0; i < count; i++) {
      var mat = new THREE.SpriteMaterial({
        map: tex, transparent: true, opacity: 0.34 + Math.random() * 0.3,
        depthWrite: false, fog: false,
        color: Math.random() > 0.35 ? 0xffffff : 0xffe0d6
      });
      var sp = new THREE.Sprite(mat);
      var s = 0.12 + Math.random() * 0.2;
      sp.scale.set(s, s * 1.35, 1);
      sp.position.set(
        (Math.random() - 0.5) * spanX * 2,
        13 - Math.random() * 24,
        -7 + Math.random() * 9
      );
      scene.add(sp);
      world.petals.push({
        sp: sp, mat: mat,
        x0: sp.position.x, y0: sp.position.y,
        vy: 0.22 + Math.random() * 0.4,
        sway: 0.5 + Math.random() * 0.9,
        phase: Math.random() * 6.28,
        spin: (Math.random() - 0.5) * 1.2,
        baseOpacity: mat.opacity
      });
    }
  }

  /* ---------- 조선 아가씨 마스코트 (절차적 low-poly) ---------- */
  function buildLady() {
    function mat(color, emissive, ei, opts) {
      var m = new THREE.MeshStandardMaterial({
        color: color, emissive: emissive === undefined ? color : emissive,
        emissiveIntensity: ei === undefined ? 0.32 : ei,
        roughness: 0.82, metalness: 0, fog: false
      });
      if (opts) { for (var k in opts) m[k] = opts[k]; }
      return m;
    }
    var matSkin = mat(0xf7dcc6, 0xf3cdb0, 0.42);
    var matHair = mat(0x1c1626, 0x241c33, 0.3);
    var matJeo = mat(0xf3ead2, 0xe8dcc0, 0.36);
    var matSkirt = mat(0xc4452f, 0x9c3322, 0.36);
    var matRed = mat(0xb93a2b, 0x8f2a1e, 0.4);
    var matGold = mat(0xd8b15f, 0xa97f34, 0.45);
    var matGoldMetal = mat(0xe6c070, 0x9a7430, 0.5, { metalness: 0.55, roughness: 0.35 });
    var matWhite = mat(0xfffaf0, 0xf2e9d6, 0.42);
    var matBlush = mat(0xe9897e, 0xd9736a, 0.35);
    var matEye = mat(0x241a16, 0x0f0b0a, 0.1);
    var matMouth = mat(0xb8402f, 0x8f2c20, 0.35);
    var matShoe = mat(0xf3ead2, 0xd8ccb0, 0.35);

    var root = new THREE.Group();
    var body = new THREE.Group();
    root.add(body);

    // 치마 (원뿔대) + 단청 금빛 끝단 + 허리띠
    var skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 1.25, 1.85, 20, 1), matSkirt);
    skirt.position.y = 0.95;
    body.add(skirt);
    var hem = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.03, 6, 28), matGold);
    hem.rotation.x = Math.PI / 2;
    hem.position.y = 0.07;
    body.add(hem);
    var belt = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.055, 8, 22), matRed);
    belt.rotation.x = Math.PI / 2;
    belt.position.y = 1.86;
    body.add(belt);

    // 저고리 (짧은 상의) + 어깨
    var torso = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.55, 0.72, 18), matJeo);
    torso.position.y = 2.22;
    body.add(torso);
    var shoulders = new THREE.Mesh(new THREE.SphereGeometry(0.5, 18, 12), matJeo);
    shoulders.scale.set(1.08, 0.55, 0.9);
    shoulders.position.y = 2.52;
    body.add(shoulders);

    // 깃 (흰 V자) + 고름 (주홍 리본)
    var collarL = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.5, 0.05), matWhite);
    collarL.position.set(-0.13, 2.32, 0.44);
    collarL.rotation.z = 0.42; collarL.rotation.x = -0.12;
    body.add(collarL);
    var collarR = collarL.clone();
    collarR.position.x = 0.13;
    collarR.rotation.z = -0.42;
    body.add(collarR);
    var knot = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), matRed);
    knot.position.set(0.02, 2.08, 0.5);
    body.add(knot);
    var goreum = new THREE.Group();
    goreum.position.set(0.02, 2.05, 0.5);
    var g1 = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.55, 0.03), matRed);
    g1.position.set(-0.07, -0.3, 0.02);
    var g2 = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.42, 0.03), matRed);
    g2.position.set(0.08, -0.24, 0.02);
    goreum.add(g1); goreum.add(g2);
    body.add(goreum);

    // 팔 (소매 + 주홍 끝동 + 손)
    function makeArm(side) {
      var pivot = new THREE.Group();
      pivot.position.set(0.5 * side, 2.5, 0.02);
      var sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.25, 0.72, 12), matJeo);
      sleeve.position.y = -0.34;
      pivot.add(sleeve);
      var cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.26, 0.09, 12), matRed);
      cuff.position.y = -0.7;
      pivot.add(cuff);
      var hand = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), matSkin);
      hand.position.y = -0.81;
      pivot.add(hand);
      pivot.rotation.z = 0.35 * side;
      return pivot;
    }
    var armR = makeArm(1);
    var armL = makeArm(-1);
    body.add(armR); body.add(armL);

    // 왼손에 든 작은 부채
    var fan = new THREE.Group();
    fan.position.set(-0.86, 1.5, 0.34);
    var fanLeaf = new THREE.Mesh(new THREE.CircleGeometry(0.3, 20), matJeo);
    fanLeaf.material = matJeo.clone();
    fanLeaf.material.side = THREE.DoubleSide;
    fanLeaf.material.emissiveIntensity = 0.45;
    fan.add(fanLeaf);
    var fanRim = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.025, 6, 20), matRed);
    fanRim.material = new THREE.MeshStandardMaterial({ color: 0xb93a2b, emissive: 0x8f2a1e, emissiveIntensity: 0.4, roughness: 0.8, fog: false });
    fan.add(fanRim);
    var fanStick = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.36, 8), matGold);
    fanStick.position.y = -0.42;
    fan.add(fanStick);
    fan.rotation.set(-0.15, 0.35, 0.15);
    body.add(fan);

    // 목 + 머리 그룹
    var neck = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.2, 10), matSkin);
    neck.position.y = 2.76;
    body.add(neck);
    var head = new THREE.Group();
    head.position.y = 3.3;
    body.add(head);

    // 얼굴 + 머리카락 캡 + 앞머리 가르마
    var face = new THREE.Mesh(new THREE.SphereGeometry(0.6, 26, 22), matSkin);
    face.scale.set(1.0, 1.02, 0.95);
    face.position.z = 0.1;
    head.add(face);
    var hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.65, 26, 22), matHair);
    hairCap.position.set(0, 0.06, -0.1);
    head.add(hairCap);
    var fringeL = new THREE.Mesh(new THREE.SphereGeometry(0.25, 14, 12), matHair);
    fringeL.scale.set(1.0, 0.6, 0.5);
    fringeL.position.set(-0.27, 0.44, 0.42);
    fringeL.rotation.z = 0.36;
    head.add(fringeL);
    var fringeR = new THREE.Mesh(new THREE.SphereGeometry(0.25, 14, 12), matHair);
    fringeR.scale.set(1.0, 0.6, 0.5);
    fringeR.position.set(0.27, 0.44, 0.42);
    fringeR.rotation.z = -0.36;
    head.add(fringeR);

    // 쪽머리 (뒤쪽 큰 빵) + 비녀 + 댕기
    var bun = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 14), matHair);
    bun.scale.set(1.25, 0.9, 0.9);
    bun.position.set(0, -0.2, -0.62);
    head.add(bun);
    var binyeo = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.2, 10), matGoldMetal);
    binyeo.rotation.z = Math.PI / 2;
    binyeo.position.set(0.06, -0.14, -0.62);
    head.add(binyeo);
    var binyeoTip = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), matGoldMetal);
    binyeoTip.position.set(0.68, -0.14, -0.62);
    head.add(binyeoTip);
    var danggi = new THREE.Group();
    danggi.position.set(-0.22, -0.18, -0.72);
    var rib1 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.9, 0.02), matGold);
    rib1.position.y = -0.45;
    danggi.add(rib1);
    var rib2 = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.7, 0.02), matRed);
    rib2.position.set(0.15, -0.36, 0.01);
    danggi.add(rib2);
    head.add(danggi);

    // 이목구비
    var eyeGeo = new THREE.SphereGeometry(0.085, 16, 14);
    var eyeL = new THREE.Mesh(eyeGeo, matEye);
    eyeL.scale.set(1, 1.25, 0.45);
    eyeL.position.set(-0.215, 0.07, 0.585);
    head.add(eyeL);
    var eyeR = new THREE.Mesh(eyeGeo, matEye);
    eyeR.scale.set(1, 1.25, 0.45);
    eyeR.position.set(0.215, 0.07, 0.585);
    head.add(eyeR);
    var glintG = new THREE.SphereGeometry(0.028, 8, 8);
    var glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false });
    var glL = new THREE.Mesh(glintG, glintMat);
    glL.position.set(-0.185, 0.115, 0.62);
    head.add(glL);
    var glR = new THREE.Mesh(glintG, glintMat);
    glR.position.set(0.245, 0.115, 0.62);
    head.add(glR);
    var browGeo = new THREE.BoxGeometry(0.14, 0.03, 0.02);
    var browL = new THREE.Mesh(browGeo, matHair);
    browL.position.set(-0.22, 0.25, 0.575);
    browL.rotation.z = 0.12;
    head.add(browL);
    var browR = new THREE.Mesh(browGeo, matHair);
    browR.position.set(0.22, 0.25, 0.575);
    browR.rotation.z = -0.12;
    head.add(browR);
    var cheekGeo = new THREE.SphereGeometry(0.09, 12, 10);
    var cheekL = new THREE.Mesh(cheekGeo, matBlush);
    cheekL.scale.set(1, 0.72, 0.25);
    cheekL.position.set(-0.345, -0.1, 0.515);
    head.add(cheekL);
    var cheekR = new THREE.Mesh(cheekGeo, matBlush);
    cheekR.scale.set(1, 0.72, 0.25);
    cheekR.position.set(0.345, -0.1, 0.515);
    head.add(cheekR);
    var nose = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), mat(0xf0c8ac, 0xe0b090, 0.35));
    nose.position.set(0, -0.03, 0.675);
    head.add(nose);
    // 입: 웃는 입꼬리(토러스) + 립싱크용 벌리는 입(어두운 타원)
    var mouthOpen = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 12), mat(0x5e1712, 0x3a0f0c, 0.25));
    mouthOpen.scale.set(1, 0.2, 0.5);
    mouthOpen.position.set(0, -0.125, 0.615);
    head.add(mouthOpen);
    var mouth = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.02, 6, 14, Math.PI), matMouth);
    mouth.rotation.z = Math.PI;
    mouth.position.set(0, -0.13, 0.635);
    head.add(mouth);

    // 고무신 (치마 끝 앞쪽으로 살짝)
    var shoeGeo = new THREE.SphereGeometry(0.2, 12, 10);
    var shoeL = new THREE.Mesh(shoeGeo, matShoe);
    shoeL.scale.set(1, 0.42, 1.5);
    shoeL.position.set(-0.26, 0.07, 1.12);
    body.add(shoeL);
    var shoeR = new THREE.Mesh(shoeGeo, matShoe);
    shoeR.scale.set(1, 0.42, 1.5);
    shoeR.position.set(0.26, 0.07, 1.12);
    body.add(shoeR);

    scene.add(root);
    world.lady = {
      root: root, body: body, head: head, armL: armL, armR: armR,
      danggi: danggi, goreum: goreum, fan: fan, eyeL: eyeL, eyeR: eyeR,
      mouth: mouth, mouthOpen: mouthOpen, mouthCur: 0, wasTalking: false, lastSpeakEdge: -9,
      basePos: new THREE.Vector3(4.55, -3.3, 1.5), baseScale: 0.72,
      greetStart: -1, nextGreet: 2.4, blinkAt: -1, blinkT: -1, visible: true
    };
    window.addEventListener('mascot-greet', function () {
      if (world.lady && !reduceMotion) world.lady.greetStart = world.time;
    });
  }

  function updateLady(t, dt, scrollNorm) {
    var L = world.lady;
    if (!L) return;
    var appear = reduceMotion ? 1 : Math.min(1, Math.max(0, (t - 0.2) / 1.25));
    var ease = 1 - Math.pow(1 - appear, 3);
    var bob = reduceMotion ? 0 : Math.sin(t * 1.7) * 0.035;
    L.root.position.set(L.basePos.x, L.basePos.y - (1 - ease) * 2.6 + bob, L.basePos.z);
    // 히어로를 지나 스크롤하면(카드·두루마리 뒤로 비치지 않게) 잠시 숨긴다
    var scrolledAway = scrollNorm !== undefined && scrollNorm > 0.22;
    L.root.visible = L.visible && !scrolledAway && (reduceMotion || appear > 0.001);

    if (reduceMotion) {
      L.body.rotation.set(0, 0, 0);
      L.head.rotation.set(0, 0, 0.05);
      L.armL.rotation.set(0, 0, -0.35);
      L.armR.rotation.set(0, 0, 0.35);
      L.danggi.rotation.x = 0.12;
      L.goreum.rotation.x = 0;
      if (L.mouthOpen) L.mouthOpen.scale.y = 0.2;
      if (L.mouth) L.mouth.scale.setScalar(1);
      return;
    }

    L.body.rotation.y = Math.sin(t * 0.55) * 0.07;
    L.head.rotation.z = Math.sin(t * 0.85) * 0.07 + 0.04;
    L.head.rotation.y = Math.sin(t * 0.45 + 1) * 0.1;
    L.danggi.rotation.x = 0.12 + Math.sin(t * 1.5) * 0.2;
    L.danggi.rotation.z = Math.sin(t * 1.1 + 0.6) * 0.08;
    L.goreum.rotation.x = Math.sin(t * 1.9 + 0.5) * 0.08;
    L.fan.rotation.z = 0.15 + Math.sin(t * 1.4) * 0.06;

    // 눈 깜빡임
    if (L.blinkAt < 0) L.blinkAt = t + 1.4 + Math.random() * 2.6;
    if (t > L.blinkAt && L.blinkT < 0) { L.blinkT = 0; L.blinkAt = t + 2.4 + Math.random() * 3.0; }
    var eyeY = 1.25;
    if (L.blinkT >= 0) {
      L.blinkT += dt;
      var p = L.blinkT / 0.16;
      if (p >= 1) { L.blinkT = -1; } else { eyeY = 1.25 * (1 - Math.sin(Math.PI * p) * 0.9); }
    }
    L.eyeL.scale.y = eyeY;
    L.eyeR.scale.y = eyeY;

    // 립싱크: 말은 말풍선(타이핑)으로만 하니, 타이핑 중에 입이 여닫히게
    var VS = window.SajuVoice || { talkUntil: 0 };
    var nowMs = (window.performance && performance.now) ? performance.now() : Date.now();
    var talking = false, target = 0;
    if (nowMs < (VS.talkUntil || 0)) { talking = true; target = 0.3 + 0.3 * Math.abs(Math.sin(t * 13)); }
    L.mouthCur += ((talking ? target : 0) - L.mouthCur) * Math.min(1, dt * 16);
    if (L.mouthOpen) L.mouthOpen.scale.y = 0.2 + L.mouthCur * 1.55;
    if (L.mouth) L.mouth.scale.setScalar(1 - L.mouthCur * 0.3);
    if (talking) L.fan.rotation.x = -0.15 + Math.sin(t * 3.1) * 0.09;
    else L.fan.rotation.x = -0.15;
    // 말을 시작할 때 살짝 고개 숙이며 손을 든다
    if (talking && !L.wasTalking && (t - L.lastSpeakEdge) > 2.0) {
      L.greetStart = t;
      L.lastSpeakEdge = t;
      if (L.nextGreet < t + 4) L.nextGreet = t + 7.5;
    }
    L.wasTalking = talking;

    // 주기적 손 흔들기 + 클릭 시 공수 인사
    if (L.greetStart < 0 && t > L.nextGreet) {
      L.greetStart = t;
      L.nextGreet = t + 9.5;
    }
    var gt = L.greetStart >= 0 ? t - L.greetStart : -1;
    var bow = 0, wave = 0;
    if (gt >= 0 && gt < 1.1) bow = Math.sin(Math.PI * (gt / 1.1));
    if (gt >= 1.0 && gt < 3.4) {
      var w = gt - 1.0;
      wave = Math.min(1, w / 0.25) * Math.min(1, (3.4 - gt) / 0.3);
    }
    if (gt >= 3.6) L.greetStart = -1;

    L.body.rotation.x = bow * 0.28;
    var talkHand = (talking && wave === 0 && bow === 0) ? 0.28 + Math.sin(t * 3.4) * 0.1 : 0;
    L.armR.rotation.z = 0.35 - bow * 0.55 + wave * (1.95 + Math.sin(t * 11) * 0.22) + talkHand;
    L.armL.rotation.z = -0.35 + bow * 0.55;
    L.armR.rotation.x = -bow * 0.85;
    L.armL.rotation.x = -bow * 0.85;
  }

  /* ---------- 레이아웃 ---------- */
  function applyLayout() {
    var W = window.innerWidth;
    var H = window.innerHeight;
    var aspect = W / Math.max(1, H);
    var camZ, moonPos, hanokPos, hanokScale, pavPos, pavScale;

    if (aspect < 0.8) {
      camZ = 17;
      moonPos = [1.05, 7.0, -14.2];
      hanokPos = [1.95, -3.5, -4.3]; hanokScale = 0.5;
      pavPos = [-3.3, -1.7, -8.6]; pavScale = 0.3;
    } else if (aspect < 1.25) {
      camZ = 14;
      moonPos = [1.4, 6.3, -14.2];
      hanokPos = [3.0, -3.5, -4.3]; hanokScale = 0.58;
      pavPos = [-4.6, -1.5, -8.6]; pavScale = 0.4;
    } else {
      camZ = 11.5;
      moonPos = [2.2, 5.7, -14.2];
      hanokPos = [5.0, -3.3, -4.3]; hanokScale = 0.68;
      pavPos = [-7.2, -1.4, -8.6]; pavScale = 0.5;
    }

    // 레이아웃 클래스 (말풍선 위치 등 CSS 분기용)
    document.body.classList.remove('layout-narrow', 'layout-mid', 'layout-wide');
    document.body.classList.add(aspect < 0.8 ? 'layout-narrow' : aspect < 1.25 ? 'layout-mid' : 'layout-wide');

    camera.aspect = aspect;
    camera.position.set(0, 0, camZ);
    camera.lookAt(0, 0, -10);
    camera.updateProjectionMatrix();

    world.moonBase = moonPos;
    if (world.moon) world.moon.position.set(moonPos[0], moonPos[1], moonPos[2]);
    if (world.halo) world.halo.position.set(moonPos[0], moonPos[1], moonPos[2] - 0.7);
    if (world.disc) world.disc.position.set(moonPos[0], moonPos[1], moonPos[2] - 1.7);
    if (world.hanok) {
      world.hanok.position.set(hanokPos[0], hanokPos[1], hanokPos[2]);
      world.hanok.scale.setScalar(hanokScale);
    }
    if (world.lady) {
      if (!isSajuPage) {
        world.lady.visible = true;
        if (aspect < 0.8) { world.lady.basePos.set(2.2, -5.97, 1.5); world.lady.baseScale = 0.45; }
        else if (aspect < 1.25) { world.lady.basePos.set(3.0, -4.66, 1.5); world.lady.baseScale = 0.62; }
        else { world.lady.basePos.set(4.78, -3.3, 1.5); world.lady.baseScale = 0.72; }
      } else if (aspect < 1.25) {
        world.lady.visible = false; // 테마 페이지의 좁은 화면에서는 폼을 가리지 않게 숨김
      } else {
        world.lady.visible = true;
        world.lady.basePos.set(5.3, -3.75, 1.2);
        world.lady.baseScale = 0.76;
      }
      world.lady.root.scale.setScalar(world.lady.baseScale);
    }
    if (world.pavilion) {
      world.pavilion.position.set(pavPos[0], pavPos[1], pavPos[2]);
      world.pavilion.scale.setScalar(pavScale);
    }
    void pavPos; void pavScale;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile || isTouch ? 1.5 : 2));
    renderer.setSize(W, H, false);
  }

  /* ---------- 애니메이션 ---------- */
  function update(t, dt, scrollNorm) {
    world.time = t;
    var mb = world.moonBase;
    var bob = Math.sin(t * 0.42) * 0.12;
    updateLady(t, dt, scrollNorm);

    if (world.moon) world.moon.rotation.y = t * 0.03;
    if (world.moon) world.moon.position.y = mb[1] + bob * 0.5;
    if (world.halo) {
      world.halo.position.y = mb[1] + bob * 0.5;
      world.haloMat.opacity = 0.66 + 0.08 * Math.sin(t * 0.8);
    }
    if (world.disc) {
      world.disc.position.y = mb[1] + bob;
      world.disc.rotation.z = t * 0.055;
      world.disc.rotation.x = -0.16 + Math.sin(t * 0.25) * 0.035;
      world.disc.rotation.y = 0.1 + Math.sin(t * 0.19) * 0.04;
    }
    if (world.stars) {
      world.stars.rotation.z = t * 0.004;
      world.stars.material.opacity = 0.78 + 0.18 * Math.sin(t * 0.7);
    }
    world.layers.forEach(function (l) {
      l.mesh.position.x = Math.sin(t * 0.03 + l.i * 1.7) * (0.45 + l.i * 0.3) - scrollNorm * (0.25 + l.i * 0.3);
      l.mesh.position.y = -scrollNorm * (0.1 + l.i * 0.12);
    });
    world.petals.forEach(function (p) {
      p.sp.position.y -= p.vy * dt;
      p.sp.position.x = p.x0 + Math.sin(t * p.sway + p.phase) * 0.9;
      p.sp.position.z += Math.sin(t * 0.3 + p.phase) * dt * 0.05;
      if (p.sp.position.y < -12) {
        p.sp.position.y = 13;
        p.x0 = p.sp.position.x = (Math.random() - 0.5) * (isMobile ? 12 : 28);
      }
      p.mat.rotation += p.spin * dt;
      p.mat.opacity = p.baseOpacity * (0.82 + 0.18 * Math.sin(t * 1.2 + p.phase));
    });
    world.glows.forEach(function (g) {
      g.mat.opacity = g.base + 0.05 * Math.sin(t * 2.3 + g.phase);
    });
  }

  function frame(now) {
    if (!running) return;
    window.requestAnimationFrame(frame);
    if (document.hidden) return;
    if (!lastNow) lastNow = now;
    var dt = Math.min(0.05, (now - lastNow) / 1000);
    lastNow = now;
    var t = (now - clock0) / 1000;

    var maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    var targetScroll = Math.min(1.6, window.scrollY / maxScroll * 1.6);
    scrollSmooth += (targetScroll - scrollSmooth) * 0.07;
    if (camera) camera.position.y = scrollSmooth * 1.1;

    update(t, dt, scrollSmooth);
    renderer.render(scene, camera);
  }

  function renderStill() {
    if (!renderer) return;
    update(0, 0, 0);
    camera.position.y = 0;
    renderer.render(scene, camera);
  }

  function start() {
    if (started) return;
    started = true;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas: canvas, antialias: !isMobile, alpha: false,
        powerPreference: 'high-performance'
      });
    } catch (e) {
      renderer = null;
      return;
    }
    if (!renderer || !renderer.getContext()) { renderer = null; return; }

    renderer.setClearColor(0x070c22, 1);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;

    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0b1436, 0.0155);
    camera = new THREE.PerspectiveCamera(45, 1, 0.1, 220);

    scene.add(new THREE.AmbientLight(0x6d7fbf, 1.35));
    moonLight = new THREE.DirectionalLight(0xffe6b0, 2.2);
    moonLight.position.set(2, 9, 5);
    scene.add(moonLight);
    warmLight = new THREE.PointLight(0xffb266, 45, 22, 2);
    warmLight.position.set(2.2, -3.0, -3.2);
    scene.add(warmLight);

    buildStars();
    buildMoonAndDisc();
    buildMountains();
    buildHanoks();
    buildPetals();
    buildLady();

    applyLayout();
    clock0 = performance.now();

    renderStill();
    document.body.classList.add('webgl');

    if (!reduceMotion) {
      running = true;
      lastNow = 0;
      window.requestAnimationFrame(frame);
    }

    var resizeTimer = null;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        if (!renderer) return;
        applyLayout();
        if (reduceMotion) renderStill();
      }, 120);
    });
    window.addEventListener('orientationchange', function () {
      setTimeout(function () { if (renderer) { applyLayout(); if (reduceMotion) renderStill(); } }, 200);
    });
  }

  // 첫 화면이 그려진 뒤 시작 (초기 렌더 블로킹 최소화)
  if (document.readyState === 'complete') {
    setTimeout(start, 30);
  } else {
    window.addEventListener('load', function () { setTimeout(start, 30); });
  }
})();
