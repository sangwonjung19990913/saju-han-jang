/* 사주 한 장 — 조선풍 3D 히어로 씬 (Three.js r160, vendor/three.min.js 로컬 로드)
   한지 낮 풍경: 밝은 미색 하늘 · 수묵 담채 겹산 · 한옥 처마 실루엣 · 은은한 먹선 팔괘 원반 · 매화 꽃잎·안개
   WebGL을 못 쓰면 CSS/SVG 폴백(.sky-fallback 한지 배경)을 그대로 둔다.          */
(function () {
  'use strict';

  var canvas = document.getElementById('scene');
  if (!canvas || !window.THREE) return;
  var THREE = window.THREE;

  var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var isMobile = /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');
  var isTouch = 'ontouchstart' in window || (navigator.maxTouchPoints || 0) > 0;

  var renderer, scene, camera, moonLight, warmLight;
  var world = {
    moon: null, halo: null, disc: null, stars: null,
    layers: [], petals: [], glows: [], mists: [], lanterns: [],
    hanok: null, pavilion: null,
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
      grad.addColorStop(0, 'rgba(255,250,238,0.55)');
      grad.addColorStop(0.25, 'rgba(255,244,224,0.22)');
      grad.addColorStop(0.6, 'rgba(255,240,215,0.06)');
      grad.addColorStop(1, 'rgba(255,240,215,0)');
      g.fillStyle = grad;
      g.fillRect(0, 0, w, h);
    });
  }

  function makeMoonTexture() {
    return canvasTex(512, 256, function (g, w, h) {
      g.fillStyle = '#fbf3e0';
      g.fillRect(0, 0, w, h);
      var blobs = [
        [80, 90, 70, 0.24], [150, 140, 90, 0.18], [300, 80, 60, 0.16],
        [360, 150, 100, 0.22], [440, 90, 50, 0.14], [220, 60, 40, 0.12],
        [50, 180, 60, 0.14], [300, 200, 70, 0.15], [470, 200, 50, 0.12]
      ];
      blobs.forEach(function (b) {
        var grd = g.createRadialGradient(b[0], b[1], 0, b[0], b[1], b[2]);
        grd.addColorStop(0, 'rgba(196,178,142,' + (b[3] * 0.8) + ')');
        grd.addColorStop(1, 'rgba(196,178,142,0)');
        g.fillStyle = grd;
        g.beginPath();
        g.arc(b[0], b[1], b[2], 0, Math.PI * 2);
        g.fill();
      });
      for (var i = 0; i < 700; i++) {
        var x = Math.random() * w, y = Math.random() * h, r = Math.random() * 1.6 + 0.3;
        g.fillStyle = 'rgba(170,150,112,' + (Math.random() * 0.1) + ')';
        g.beginPath();
        g.arc(x, y, r, 0, Math.PI * 2);
        g.fill();
      }
    });
  }

  function makePetalTexture() {
    return canvasTex(64, 64, function (g) {
      var grad = g.createRadialGradient(32, 36, 2, 32, 36, 30);
      grad.addColorStop(0, 'rgba(255,248,244,0.96)');
      grad.addColorStop(0.55, 'rgba(238,188,180,0.88)');
      grad.addColorStop(1, 'rgba(226,166,158,0)');
      g.fillStyle = grad;
      g.beginPath();
      g.ellipse(32, 34, 15, 26, 0, 0, Math.PI * 2);
      g.fill();
    });
  }

  function makeSkyTexture() {
    var c = document.createElement('canvas');
    c.width = 4; c.height = 512;
    var g = c.getContext('2d');
    var grd = g.createLinearGradient(0, 0, 0, 512);
    grd.addColorStop(0, '#fbf7ef');
    grd.addColorStop(0.45, '#f5eddd');
    grd.addColorStop(1, '#e9ddc7');
    g.fillStyle = grd;
    g.fillRect(0, 0, 4, 512);
    var t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  /* 안개·구름 — 산 사이에 떠도는 밝은 수증기 (부드러운 흰 스프라이트) */
  function buildMist() {
    var mistTex = canvasTex(256, 128, function (g, w, h) {
      var grd = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
      grd.addColorStop(0, 'rgba(252,248,240,0.72)');
      grd.addColorStop(0.55, 'rgba(250,245,235,0.3)');
      grd.addColorStop(1, 'rgba(250,245,235,0)');
      g.fillStyle = grd;
      g.fillRect(0, 0, w, h);
    });
    var n = isMobile ? 5 : 8;
    for (var i = 0; i < n; i++) {
      var mat = new THREE.SpriteMaterial({
        map: mistTex, transparent: true, opacity: 0.32 + Math.random() * 0.18,
        depthWrite: false, fog: false, color: 0xfdfaf3
      });
      var sp = new THREE.Sprite(mat);
      var sw = 16 + Math.random() * 16;
      sp.scale.set(sw, sw * 0.32, 1);
      sp.position.set((Math.random() - 0.5) * 30, -5.5 + Math.random() * 4.2, -11 + Math.random() * 5);
      scene.add(sp);
      world.mists.push({ sp: sp, mat: mat, x0: sp.position.x, phase: Math.random() * 6.28, speed: 0.12 + Math.random() * 0.16, base: mat.opacity });
    }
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
      bg.addColorStop(0, '#fbf1d8');
      bg.addColorStop(1, '#ecd9b6');
      g.fillStyle = bg;
      g.fillRect(0, 0, w, h);
      g.strokeStyle = '#54452f';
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
    var moonMat = new THREE.MeshBasicMaterial({
      map: moonTex, color: 0xfffaf0, fog: false, transparent: true, opacity: 0.92
    });
    var moon = new THREE.Mesh(new THREE.SphereGeometry(1.5, 48, 32), moonMat);
    scene.add(moon);
    world.moon = moon;

    // 달빛 후광
    var haloMat = new THREE.SpriteMaterial({
      map: glowTex, color: 0xfff3df, transparent: true, opacity: 0.4,
      depthWrite: false, blending: THREE.NormalBlending, fog: false
    });
    var halo = new THREE.Sprite(haloMat);
    halo.scale.set(15, 15, 1);
    scene.add(halo);
    world.halo = halo;
    world.haloMat = haloMat;

    // 팔괘 · 오행 원반
    var disc = new THREE.Group();
    // 은은한 먹·놋쇠 선 (발광 없음)
    var goldMat = new THREE.MeshBasicMaterial({
      color: 0x8a6a34, transparent: true, opacity: 0.28, fog: false
    });

    var outer = new THREE.Mesh(new THREE.TorusGeometry(5.15, 0.035, 8, 140), goldMat);
    disc.add(outer);
    var outer2 = new THREE.Mesh(new THREE.TorusGeometry(5.48, 0.014, 6, 140), goldMat);
    outer2.material = goldMat.clone();
    outer2.material.transparent = true;
    outer2.material.opacity = 0.24;
    disc.add(outer2);
    var inner = new THREE.Mesh(new THREE.TorusGeometry(2.45, 0.028, 8, 110), goldMat);
    disc.add(inner);

    // 오행 호(弧) 5개: 목(청록) 화(주홍) 토(황토) 금(금·백) 수(쪽)
    var wxColors = [0x3a6e66, 0xa93a2b, 0x8a6a34, 0x676259, 0x3a5a8c];
    var arcLen = Math.PI * 2 / 5 - 0.2;
    for (var a = 0; a < 5; a++) {
      var mat = new THREE.MeshBasicMaterial({
        color: wxColors[a], transparent: true, opacity: 0.3, fog: false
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
    // 수묵 담채 겹산 — 멀수록 종이빛에 녹아드는 먹빛
    var cfg = [
      { z: -13.2, color: 0xe6ded0, base: -0.5, amp: 3.9, seed: 0.6 },
      { z: -10.6, color: 0xd8ccb9, base: -1.4, amp: 3.3, seed: 2.3 },
      { z: -8.0, color: 0xc4b6a0, base: -2.5, amp: 2.65, seed: 4.0 },
      { z: -5.8, color: 0xa8987f, base: -4.1, amp: 2.0, seed: 5.7 }
    ];
    cfg.forEach(function (c, i) {
      var mat = new THREE.MeshBasicMaterial({ color: c.color, fog: true, transparent: true, opacity: 0.94, toneMapped: false });
      var mesh = new THREE.Mesh(ridgeGeometry(c.seed, c.base, c.amp), mat);
      mesh.position.z = c.z;
      scene.add(mesh);
      world.layers.push({ mesh: mesh, i: i });
    });
  }

  function makeHanok(latticeTex, glowTex, scale) {
    var g = new THREE.Group();
    // 처마·기둥 실루엣을 따뜻한 먹빛으로
    var dark = new THREE.MeshBasicMaterial({ color: 0x5c4e3a, fog: false, toneMapped: false });
    var dark2 = new THREE.MeshBasicMaterial({ color: 0x6b5b44, fog: false, toneMapped: false });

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
      new THREE.LineBasicMaterial({ color: 0x9a8a6e, transparent: true, opacity: 0.55, fog: false })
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
    var winMat = new THREE.MeshBasicMaterial({ map: latticeTex, fog: false, transparent: true, opacity: 0.94 });
    var w1 = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 1.85), winMat);
    w1.position.set(0.15, -1.72, 0.16);
    g.add(w1);
    var w2 = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.25), winMat);
    w2.position.set(-1.72, -1.95, 0.16);
    g.add(w2);

    // 창문 빛 번짐
    var glowMat = new THREE.SpriteMaterial({
      map: glowTex, color: 0xfff0d4, transparent: true, opacity: 0.22,
      depthWrite: false, blending: THREE.NormalBlending, fog: false
    });
    var glow = new THREE.Sprite(glowMat);
    glow.position.set(0.1, -1.75, 0.34);
    glow.scale.set(4.2, 3.6, 1);
    g.add(glow);
    world.glows.push({ mat: glowMat, base: 0.22, phase: Math.random() * 6.28 });

    // 처마 끝 매다는 등롱
    var lantern = new THREE.Mesh(
      new THREE.SphereGeometry(0.17, 14, 12),
      new THREE.MeshBasicMaterial({ color: 0xa93a2b, fog: false, transparent: true, opacity: 0.86 })
    );
    lantern.position.set(-3.7, -0.98, 0.35);
    g.add(lantern);
    var cord = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(-3.7, -0.42, 0.35), new THREE.Vector3(-3.7, -0.83, 0.35)
      ]),
      new THREE.LineBasicMaterial({ color: 0x5c4e3a, fog: false })
    );
    g.add(cord);
    var lMat = new THREE.SpriteMaterial({
      map: glowTex, color: 0xd9705c, transparent: true, opacity: 0.18,
      depthWrite: false, blending: THREE.NormalBlending, fog: false
    });
    var lGlow = new THREE.Sprite(lMat);
    lGlow.position.set(-3.7, -0.98, 0.4);
    lGlow.scale.set(2.2, 2.2, 1);
    g.add(lGlow);
    world.glows.push({ mat: lMat, base: 0.18, phase: Math.random() * 6.28 });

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
        map: tex, transparent: true, opacity: 0.5 + Math.random() * 0.3,
        depthWrite: false, fog: false,
        color: Math.random() > 0.4 ? 0xf6d6cf : 0xfdf4ee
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

    if (world.moon) world.moon.rotation.y = t * 0.03;
    if (world.moon) world.moon.position.y = mb[1] + bob * 0.5;
    if (world.halo) {
      world.halo.position.y = mb[1] + bob * 0.5;
      world.haloMat.opacity = 0.36 + 0.05 * Math.sin(t * 0.8);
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
    world.mists.forEach(function (m) {
      m.sp.position.x = m.x0 + Math.sin(t * m.speed + m.phase) * 4.5;
      m.mat.opacity = m.base * (0.85 + 0.15 * Math.sin(t * 0.5 + m.phase));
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

    renderer.setClearColor(0xf6f1e7, 1);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;

    scene = new THREE.Scene();
    scene.background = makeSkyTexture();
    scene.fog = new THREE.FogExp2(0xf3ead9, 0.0155);
    camera = new THREE.PerspectiveCamera(45, 1, 0.1, 220);

    scene.add(new THREE.AmbientLight(0xfff8ec, 1.5));
    moonLight = new THREE.DirectionalLight(0xfff4e0, 1.4);
    moonLight.position.set(2, 9, 5);
    scene.add(moonLight);
    warmLight = new THREE.PointLight(0xffe2bd, 10, 22, 2);
    warmLight.position.set(2.2, -3.0, -3.2);
    scene.add(warmLight);

    buildMoonAndDisc();
    buildMountains();
    buildMist();
    buildHanoks();
    buildPetals();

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
