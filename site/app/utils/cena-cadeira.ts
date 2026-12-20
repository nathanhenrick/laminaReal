// @ts-nocheck
// Cena 3D da cadeira (three.js). Porte direto da prévia: a cadeira entra girando, acende com a rolagem e some na névoa.
// Retorna a função que desmonta tudo (rAF, listeners, renderer e canvas).
export async function iniciarCena(): Promise<() => void> {
  const root = document.documentElement
  const heroArt = document.querySelector('.hero-art')
  const sec = document.getElementById('cadeira')
  if (!heroArt || !sec) return () => {}

  let THREE
  try { THREE = await import('three') }
  catch (e) { root.classList.add('no-gl', 'static'); return () => {} }

  const isStatic = root.classList.contains('static')
  const canvas = document.createElement('canvas')
  canvas.id = 'cena'
  canvas.setAttribute('aria-hidden', 'true')
  if (isStatic) heroArt.appendChild(canvas)
  else (document.querySelector('.site') ?? document.body).prepend(canvas)

  function limpar() { renderer?.dispose(); canvas.remove() }


  let renderer;
  // Celular: menos pixels e sem sombra suave/antialias, para a rolagem não travar.
  const movel = matchMedia('(pointer: coarse)').matches || innerWidth < 820;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
  catch (e) { root.classList.add('no-gl', 'static'); canvas.remove(); return () => {}; }
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(devicePixelRatio, movel ? 1.75 : 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x0b0b0d, 0.04);
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 60);
  camera.position.set(0, 1.45, 6.4);
  camera.lookAt(0, 0.95, 0);

  /* ambiente procedural para o metal refletir algo (sem arquivos externos) */
  const envScene = new THREE.Scene();
  envScene.add(new THREE.Mesh(new THREE.BoxGeometry(20, 20, 20), new THREE.MeshBasicMaterial({ color: 0x0b0907, side: THREE.BackSide })));
  [[0, 8, 2, 8, .3, 3, [9, 6.5, 4]], [-8, 2, 0, .3, 5, 6, [4, 2.5, 1.4]], [8, 3, -2, .3, 4, 5, [3, 2.4, 2]]].forEach(([x, y, z, w, h, d, c]) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(c[0], c[1], c[2]) }));
    m.position.set(x, y, z); envScene.add(m);
  });
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(envScene, 0.04).texture;

  /* materiais PBR */
  function grain(size, rep) {
    const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d');
    const d = g.createImageData(size, size);
    for (let i = 0; i < d.data.length; i += 4) { const v = 110 + Math.random() * 110; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
    g.putImageData(d, 0, 0); g.globalAlpha = .5; g.filter = 'blur(1.2px)'; g.drawImage(c, 0, 0);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); return t;
  }
  const gr = grain(256, 3), brush = grain(256, 2);
  const leather = new THREE.MeshPhysicalMaterial({ color: 0x2a1710, roughness: 0.46, metalness: 0.02, bumpMap: gr, bumpScale: 1.2, clearcoat: 0.35, clearcoatRoughness: 0.4, sheen: 0.6, sheenColor: new THREE.Color(0x6a432a), sheenRoughness: 0.5 });
  const chrome = new THREE.MeshPhysicalMaterial({ color: 0xe6e3dc, roughness: 0.12, metalness: 1 });
  const metal = new THREE.MeshPhysicalMaterial({ color: 0xbdb9b0, roughness: 0.36, metalness: 1, anisotropy: 0.6, bumpMap: brush, bumpScale: .15 });
  const rubber = new THREE.MeshStandardMaterial({ color: 0x0c0a09, roughness: 0.8 });
  const floorMat = new THREE.MeshStandardMaterial({ color: 0x140f0b, roughness: 0.85, metalness: 0 });
  const mats = [leather, chrome, metal];

  /* helpers */
  function rrect(w, h, r) {
    const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
  }
  /* almofada: w (x), h (y), d (z); bordas arredondadas e bojudas */
  function pillow(w, h, d, r, bev, mat) {
    const g = new THREE.ExtrudeGeometry(rrect(w - bev * 2, h - bev * 2, Math.max(.01, r - bev)), { depth: Math.max(.001, d - bev * 2), bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 8, curveSegments: 16 });
    g.center(); const m = new THREE.Mesh(g, mat); return m;
  }
  const cyl = (rt, rb, h, mat, seg = 48) => new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
  const at = (o, x, y, z) => (o.position.set(x, y, z), o);
  function tube(a, b, r, mat) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), len = A.distanceTo(B);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 24), mat);
    m.position.copy(A).add(B).multiplyScalar(.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); return m;
  }
  const ball = (r, mat) => new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), mat);

  /* cadeira (frente = +z) */
  const chair = new THREE.Group();
  // base fundida (torneada) em cromo
  const prof = [[0, 0], [.5, 0], [.53, .012], [.53, .035], [.5, .055], [.4, .07], [.3, .09], [.23, .14], [.19, .2], [.17, .27], [.2, .3], [.2, .34], [.16, .36]].map(([x, y]) => new THREE.Vector2(x, y));
  chair.add(new THREE.Mesh(new THREE.LatheGeometry(prof, 72), chrome));
  chair.add(at(cyl(.115, .115, .34, chrome), 0, .52, 0));          // bomba hidráulica
  [.42, .5, .58].forEach(y => { const t = new THREE.Mesh(new THREE.TorusGeometry(.118, .01, 12, 48), metal); t.rotation.x = Math.PI / 2; chair.add(at(t, 0, y, 0)); });
  chair.add(at(cyl(.17, .17, .09, chrome), 0, .72, 0.02));        // anel sob o assento
  // mecanismo e chapa do assento
  chair.add(at(new THREE.Mesh(new THREE.BoxGeometry(.62, .07, .56), metal), 0, .78, .04));
  // assento (almofada deitada)
  const seat = pillow(.78, .72, .17, .14, .05, leather); seat.rotation.x = -Math.PI / 2; chair.add(at(seat, 0, .88, .05));
  const roll = new THREE.Mesh(new THREE.CapsuleGeometry(.075, .6, 10, 24), leather); roll.rotation.z = Math.PI / 2; chair.add(at(roll, 0, .87, .4)); // borda frontal enrolada
  // encosto com canais
  const back = new THREE.Group(); back.position.set(0, 1.42, -.36); back.rotation.x = -.17;
  back.add(at(pillow(.84, 1.0, .11, .16, .04, leather), 0, 0, -.03));
  for (let i = -2; i <= 2; i++) back.add(at(pillow(.13, .8, .12, .06, .045, leather), i * .145, -.02, .06));
  const head = at(pillow(.42, .24, .12, .09, .045, leather), 0, .73, -.02); back.add(head);
  [-.1, .1].forEach(x => back.add(tube([x, .5, -.03], [x, .62, -.03], .016, chrome)));
  chair.add(back);
  // dobradiça cromada do encosto
  const hinge = cyl(.03, .03, .86, chrome, 24); hinge.rotation.z = Math.PI / 2; chair.add(at(hinge, 0, .86, -.34));
  // braços
  [-1, 1].forEach(s => {
    const x = s * .47;
    chair.add(at(new THREE.Mesh(new THREE.BoxGeometry(.05, .16, .3), chrome), s * .43, .82, -.12));
    chair.add(tube([x, .86, -.12], [x, 1.1, -.12], .026, chrome));
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(.055, .46, 10, 20), leather); arm.rotation.x = Math.PI / 2; arm.scale.set(1, 1, .7);
    chair.add(at(arm, x, 1.13, -.04));
    chair.add(at(ball(.03, chrome), x, 1.1, -.12));
  });
  // apoio de pés
  chair.add(tube([0, .34, .1], [0, .2, .46], .032, chrome));
  chair.add(tube([0, .2, .46], [0, .15, .62], .032, chrome));
  const plate = at(new THREE.Mesh(new THREE.BoxGeometry(.62, .035, .3), chrome), 0, .14, .74); plate.rotation.x = -.2; chair.add(plate);
  for (let i = -2; i <= 2; i++) { const st = at(new THREE.Mesh(new THREE.BoxGeometry(.07, .012, .24), rubber), i * .11, .16, .74); st.rotation.x = -.2; chair.add(st); }
  chair.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  const rig = new THREE.Group(); rig.add(chair); scene.add(rig);
  const gold = new THREE.MeshPhysicalMaterial({ color: 0xc9a45c, roughness: 0.3, metalness: 1 });
  mats.push(gold);

  /* piso xadrez com borda que some no escuro */
  const fc = document.createElement('canvas'); fc.width = fc.height = 256;
  const fg = fc.getContext('2d'), fgr = fg.createRadialGradient(128, 128, 0, 128, 128, 128);
  fgr.addColorStop(0, '#fff'); fgr.addColorStop(.5, '#aaa'); fgr.addColorStop(1, '#000');
  fg.fillStyle = fgr; fg.fillRect(0, 0, 256, 256);
  const kc = document.createElement('canvas'); kc.width = kc.height = 256; const kg = kc.getContext('2d');
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { kg.fillStyle = (i + j) % 2 ? '#2b2824' : '#121110'; kg.fillRect(i * 64, j * 64, 64, 64); }
  const check = new THREE.CanvasTexture(kc); check.wrapS = check.wrapT = THREE.RepeatWrapping; check.repeat.set(3, 3); check.anisotropy = 4; check.colorSpace = THREE.SRGBColorSpace;
  floorMat.map = check; floorMat.roughness = .35; floorMat.color.set(0xffffff);
  floorMat.alphaMap = new THREE.CanvasTexture(fc); floorMat.transparent = true; floorMat.depthWrite = false;
  const floor = new THREE.Mesh(new THREE.CircleGeometry(2.7, 64), floorMat);
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; rig.add(floor);

  /* poste de barbeiro: listras acompanham a rolagem */
  const pc = document.createElement('canvas'); pc.width = pc.height = 128; const pg = pc.getContext('2d');
  pg.fillStyle = '#efe9dc'; pg.fillRect(0, 0, 128, 128);
  const band = 128 / 4;
  for (let k = -8; k < 8; k++) {
    if (k % 4 === 1 || k % 4 === -3 || k % 4 === 3 || k % 4 === -1) continue;
    pg.fillStyle = (k % 4 === 0 || k % 4 === -4) ? '#b3202a' : '#1c3a8c';
    const y = k * band;
    pg.beginPath(); pg.moveTo(0, y); pg.lineTo(128, y + 2 * band); pg.lineTo(128, y + 3 * band); pg.lineTo(0, y + band); pg.closePath(); pg.fill();
  }
  const poleTex = new THREE.CanvasTexture(pc); poleTex.wrapS = poleTex.wrapT = THREE.RepeatWrapping; poleTex.repeat.set(1, 2); poleTex.colorSpace = THREE.SRGBColorSpace;
  const poleMat = new THREE.MeshPhysicalMaterial({ map: poleTex, roughness: .22, metalness: 0, clearcoat: 1, clearcoatRoughness: .08 });
  mats.push(poleMat);
  const pole = new THREE.Group(); pole.position.set(1.05, 1.75, -1.42);
  pole.add(at(cyl(.1, .1, 1.0, poleMat, 48), 0, 0, 0));
  pole.add(at(cyl(.14, .14, .06, gold), 0, .53, 0));
  pole.add(at(cyl(.14, .14, .06, gold), 0, -.53, 0));
  pole.add(at(ball(.07, gold), 0, .62, 0));
  pole.add(at(ball(.05, gold), 0, -.6, 0));
  const poleGlass = at(cyl(.118, .118, 1.0, new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .04, metalness: 0, transparent: true, opacity: .13 }), 48), 0, 0, 0);
  pole.add(poleGlass);
  pole.traverse(o => { if (o.isMesh) { o.castShadow = o !== poleGlass; o.receiveShadow = true; } });
  rig.add(pole);

  /* parede ao fundo + poste de barbeiro fixado nela */
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x1b1916, roughness: .92, metalness: 0 });
  mats.push(wallMat);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(26, 16), wallMat); wall.position.set(0, 8, -1.7); rig.add(wall);
  const base = new THREE.Mesh(new THREE.BoxGeometry(26, .16, .05), new THREE.MeshStandardMaterial({ color: 0x0e0d0c, roughness: .6 })); base.position.set(0, .08, -1.675); rig.add(base);
  [.5, -.5].forEach(dy => {
    const br = at(cyl(.025, .025, .2, gold), 1.05, 1.75 + dy * 1.0, -1.58); br.rotation.x = Math.PI / 2; rig.add(br);
    const pl = at(cyl(.06, .06, .02, gold), 1.05, 1.75 + dy * 1.0, -1.68); pl.rotation.x = Math.PI / 2; rig.add(pl);
  });

  /* luzes */
  scene.add(new THREE.AmbientLight(0xffe2c0, 0.04));
  const spot = new THREE.SpotLight(0xffd6a0, 0, 0, 0.2, 0.65, 2);
  spot.position.set(1.6, 6.2, 2.4); spot.target.position.set(0, .7, 0);
  spot.castShadow = true; spot.shadow.mapSize.set(movel ? 512 : 1024, movel ? 512 : 1024); spot.shadow.bias = -0.0004; spot.shadow.radius = 5;
  scene.add(spot, spot.target);
  const rim = new THREE.PointLight(0x5a82c8, 22, 0, 2); rim.position.set(-2.4, 2.2, -2.2); scene.add(rim);

  /* utilidades de rolagem */
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const lerp = (a, b, t) => a + (b - a) * t;
  const rad = d => d * Math.PI / 180;
  let rimK = 1, W = 1, H = 1, heroX = 0, heroY = 0, heroS = 1, secY = 0, secS = 1, secTop = 0, secLen = 1, secEnd = 1;

  function measure() {
    if (isStatic) { W = heroArt.clientWidth || innerWidth / 2; H = heroArt.clientHeight || innerHeight; }
    else { W = innerWidth; H = innerHeight; }
    renderer.setSize(W, H, false);
    camera.aspect = W / H; camera.updateProjectionMatrix();
    const halfH = 6.4 * Math.tan(rad(16)), halfW = halfH * (innerWidth / innerHeight);
    if (innerWidth / innerHeight > 1.05) { heroX = halfW * .4; heroY = 0; heroS = 1; secY = 0; secS = 1; rimK = 1; }
    else { heroX = 0; heroY = -.8; heroS = .56; secY = .1; secS = .8; rimK = 1; }
    // Em tela vertical, desce a cena até o topo do poste/cadeira ficar abaixo do texto do início.
    if (!(innerWidth / innerHeight > 1.05) && !isStatic) {
      const txt = document.querySelector('.hero-txt');
      const alvo = txt ? txt.getBoundingClientRect().bottom + scrollY + 24 : 0;
      const topo = new THREE.Vector3();
      const abaixo = (y) => {
        camera.updateMatrixWorld(true); rig.position.set(0, y, 0); rig.scale.setScalar(heroS); rig.updateMatrixWorld(true);
        const b = new THREE.Box3().setFromObject(chair).union(new THREE.Box3().setFromObject(pole));
        topo.set(0, b.max.y, 0).project(camera);
        return (1 - topo.y) / 2 * H >= alvo;
      };
      let y = heroY;
      while (!abaixo(y) && y > -6) y -= .1;
      heroY = y;
    }
    // Poste de barbeiro: em telas estreitas, puxa para dentro para não ser cortado na borda.
    const larguraNoPoste = 7.82 * Math.tan(rad(16)) * camera.aspect;
    pole.position.x = Math.min(1.05, (.6 * larguraNoPoste) / (innerWidth / innerHeight > 1.05 ? 1 : .8));
    const r = sec.getBoundingClientRect();
    secTop = r.top + scrollY; secLen = Math.max(1, sec.offsetHeight - innerHeight); secEnd = secTop + secLen;
  }

  let intro = isStatic ? 1 : 0, introT0 = 0, loaded = document.readyState === 'complete';
  if (!loaded) addEventListener('load', () => setTimeout(() => { loaded = true; }, 150), { once: true });
  function apply(p, heroT) {
    const ie = 1 - Math.pow(1 - intro, 3);
    const lit = smooth(0, .3, p), fogT = smooth(.72, 1, p), k = 1 - heroT * heroT * (3 - 2 * heroT);
    spot.intensity = 260 * lit * (1 - .55 * fogT) * ie;
    spot.angle = .15 + .42 * lit;
    scene.fog.density = .04 + .95 * fogT * fogT;
    mats.forEach(m => { m.envMapIntensity = .1 + .6 * lit; });
    rim.intensity = 16 * rimK * (1 - lit * .6);
    chair.rotation.y = rad(-22 + 40 * clamp(p / .9) + 200 * (1 - ie));
    const rx = heroX * k;
    rig.position.set(rx, lerp(secY, heroY, k) - 1.4 * (1 - ie), 0);
    rig.scale.setScalar(lerp(secS, heroS, k) * (.65 + .35 * ie));
    spot.position.set(1.6 + rx, 6.2, 2.4); spot.target.position.set(rx, .7, 0);
    poleTex.offset.y = -scrollY / 650;
  }

  if (isStatic) {
    floor.scale.setScalar(.5);
    measure(); apply(.42, 1);
    rig.position.set(0, secY, 0); rig.scale.setScalar(secS); chair.rotation.y = rad(-18);
    spot.position.set(1.6, 6.2, 2.4); spot.target.position.set(0, .7, 0); poleTex.offset.y = 0;
    scene.fog.density = .03;
    renderer.render(scene, camera);
    const aoRedimensionar = () => { measure(); rig.position.set(0, secY, 0); rig.scale.setScalar(secS); renderer.render(scene, camera); };
    addEventListener('resize', aoRedimensionar);
    return () => { removeEventListener('resize', aoRedimensionar); limpar(); };
  }

  let curP = -1, curH = -1, dirty = true, raf = 0, parado = false;
  let largAntes = innerWidth, altAntes = innerHeight, quadro = 0;
  const aoRedimensionar = () => {
    // A barra de endereço do celular aparece e some ao rolar e dispara "resize": não refaz a cena por isso.
    if (innerWidth === largAntes && Math.abs(innerHeight - altAntes) < 200) return;
    largAntes = innerWidth; altAntes = innerHeight;
    cancelAnimationFrame(quadro);
    quadro = requestAnimationFrame(() => { measure(); dirty = true; });
  };
  addEventListener('resize', aoRedimensionar);
  const aoCarregar = () => { measure(); dirty = true; };
  addEventListener('load', aoCarregar);
  measure();
  let ultimoQuadro = 0, somaQuadros = 0, nQuadros = 0;
  function frame(agora = 0) {
    // Resolução adaptativa: começa nítida e só baixa (até 1x) se o aparelho não acompanhar.
    if (movel && ultimoQuadro) {
      const dt = agora - ultimoQuadro;
      if (dt < 120) { somaQuadros += dt; nQuadros++; }
      if (nQuadros >= 40) {
        const media = somaQuadros / nQuadros;
        somaQuadros = 0; nQuadros = 0;
        const pr = renderer.getPixelRatio();
        if (media > 26 && pr > 1) { renderer.setPixelRatio(Math.max(1, pr - .25)); measure(); dirty = true; }
      }
    }
    ultimoQuadro = agora;
    const y = scrollY;
    if (y > secEnd + 40) { canvas.style.visibility = 'hidden'; }
    else {
      canvas.style.visibility = 'visible';
      if (intro < 1 && loaded) { if (!introT0) { introT0 = performance.now(); canvas.classList.add('on'); }  intro = clamp((performance.now() - introT0) / 2200); dirty = true; }
      const tp = clamp((y - secTop) / secLen), th = clamp(y / Math.max(1, secTop));
      if (curP < 0) { curP = tp; curH = th; }
      curP = lerp(curP, tp, .12); curH = lerp(curH, th, .12);
      if (Math.abs(curP - tp) < 1e-4) curP = tp;
      if (Math.abs(curH - th) < 1e-4) curH = th;
      if (dirty || curP !== tp || curH !== th) { apply(curP, curH); renderer.render(scene, camera); dirty = false; }
    }
    if (!parado) raf = requestAnimationFrame(frame);
  }
  frame();
  return () => { parado = true; cancelAnimationFrame(raf); removeEventListener('resize', aoRedimensionar); removeEventListener('load', aoCarregar); limpar(); };
}
