// @ts-nocheck
// Ícones 3D dos serviços: cada ferramenta gira enquanto o mouse ou o foco estão no item e volta suave ao repouso.
// Um único renderer desenha para o canvas de cada item. Retorna a função que desmonta tudo.
export async function iniciarFerramentas(): Promise<() => void> {
  const root = document.documentElement
  if (root.classList.contains('no-gl')) return () => {}
  let THREE
  try { THREE = await import('three') } catch (e) { return () => {} }
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const icos = [...document.querySelectorAll('.ico[data-tool]')];
  if (!icos.length) return () => {};
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { return () => {}; }
  const SZ = 240; renderer.setPixelRatio(1); renderer.setSize(SZ, SZ, false); renderer.setClearColor(0, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.5;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26, 1, .1, 50); camera.position.set(0, 0, 8.5);

  const envS = new THREE.Scene();
  envS.add(new THREE.Mesh(new THREE.BoxGeometry(20, 20, 20), new THREE.MeshBasicMaterial({ color: 0x14130f, side: THREE.BackSide })));
  [[0, 8, 3, 9, .3, 4, [10, 8, 6]], [-8, 1, 2, .3, 6, 6, [5, 4, 3]], [8, 0, 3, .3, 6, 6, [3, 4, 7]], [0, -7, 2, 8, .3, 4, [3, 2.4, 1.6]]].forEach(([x, y, z, w, h, d, c]) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(c[0], c[1], c[2]) })); m.position.set(x, y, z); envS.add(m);
  });
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(envS, .03).texture;
  const key = new THREE.DirectionalLight(0xfff0d6, 3.4); key.position.set(-3, 4, 5); scene.add(key);
  const fill = new THREE.DirectionalLight(0x6f94d8, 1.1); fill.position.set(4, -1, 3); scene.add(fill);
  scene.add(new THREE.AmbientLight(0xffffff, .7));

  const M = {
    chrome: new THREE.MeshPhysicalMaterial({ color: 0xf2f0ea, metalness: 1, roughness: .2, envMapIntensity: 2.6 }),
    gold: new THREE.MeshPhysicalMaterial({ color: 0xd4af62, metalness: 1, roughness: .28, envMapIntensity: 1.8 }),
    ebony: new THREE.MeshPhysicalMaterial({ color: 0x1b1410, metalness: .05, roughness: .32, clearcoat: .8, clearcoatRoughness: .2 }),
    cream: new THREE.MeshPhysicalMaterial({ color: 0xe6dac0, metalness: 0, roughness: .42, clearcoat: .5 }),
    bristle: new THREE.MeshStandardMaterial({ color: 0xcdb685, roughness: .95 }),
    red: new THREE.MeshPhysicalMaterial({ color: 0xb3202a, metalness: .1, roughness: .35, clearcoat: .7 })
  };
  function rr(w, h, r) {
    const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
  }
  const ext = (shape, depth, bev, mat) => { const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 4, curveSegments: 14 }); g.translate(0, 0, -depth / 2); return new THREE.Mesh(g, mat); };
  const box = (w, h, d, mat) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  const cy = (r, h, mat, seg = 32) => new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), mat);
  const lathe = (pts, mat) => new THREE.Mesh(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 40), mat);

  function scissors() {
    const g = new THREE.Group();
    const tube = (pts, r, mat) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), 28, r, 14, false), mat);
    [1, -1].forEach(sg => {
      const a = new THREE.Group(); a.rotation.z = sg * .17; a.position.z = sg * .05;
      // lâmina afilada, fio reto por dentro e dorso curvo por fora
      const sh = new THREE.Shape();
      sh.moveTo(-.4, -.02 * sg); sh.lineTo(2.05, -.01 * sg);
      sh.quadraticCurveTo(1.15, .2 * sg, .1, .2 * sg); sh.lineTo(-.4, .13 * sg); sh.closePath();
      const blade = ext(sh, .03, .016, M.chrome); a.add(blade);
      // friso polido ao longo da lâmina
      const rib = new THREE.Shape();
      rib.moveTo(.1, .05 * sg); rib.lineTo(1.7, .02 * sg); rib.quadraticCurveTo(1.0, .1 * sg, .1, .1 * sg); rib.closePath();
      const ribM = ext(rib, .05, .006, M.chrome); a.add(ribM);
      // haste curva até o anel (cabo deslocado)
      a.add(tube([[-.3, .04 * sg, 0], [-.65, -.04 * sg, 0], [-.98, -.2 * sg, 0]], .055, M.gold));
      const ring = new THREE.Mesh(new THREE.TorusGeometry(.3, .06, 20, 56), M.gold);
      ring.scale.set(.95, 1.22, 1); ring.position.set(-1.28, -.22 * sg, 0); a.add(ring);
      // descanso do dedo numa das metades
      if (sg === 1) {
        a.add(tube([[-1.4, -.56, 0], [-1.68, -.76, 0], [-1.95, -.74, 0]], .045, M.gold));
        const tip = new THREE.Mesh(new THREE.SphereGeometry(.07, 18, 14), M.gold); tip.position.set(-1.96, -.74, 0); a.add(tip);
      }
      g.add(a);
    });
    // parafuso do eixo: cabeça dourada com fenda
    [1, -1].forEach(z => {
      const head = cy(.15, .035, M.gold, 40); head.rotation.x = Math.PI / 2; head.position.z = z * .125; g.add(head);
      const slit = box(.2, .03, .012, M.ebony); slit.position.z = z * .146; slit.rotation.z = .5; g.add(slit);
    });
    const pin = cy(.08, .25, M.gold); pin.rotation.x = Math.PI / 2; g.add(pin);
    g.rotation.z = -.75; return g;
  }
  function clipper() {
    const g = new THREE.Group();
    g.add(ext(rr(.95, 1.8, .3), .55, .07, M.ebony));
    const head = box(.92, .2, .34, M.chrome); head.position.y = -1.0; g.add(head);
    for (let i = 0; i < 12; i++) { const t = box(.04, .14, .3, M.chrome); t.position.set(-.45 + i * .082, -1.17, 0); g.add(t); }
    const st = box(.97, .07, .58, M.gold); st.position.y = -.6; g.add(st);
    const b = cy(.11, .08, M.red); b.rotation.x = Math.PI / 2; b.position.set(0, .7, .32); g.add(b);
    for (let i = 0; i < 4; i++) { const l = box(.5, .035, .02, M.chrome); l.position.set(0, .05 - i * .12, .31); g.add(l); }
    g.rotation.z = .35; return g;
  }
  function razor() {
    const g = new THREE.Group();
    const bs = new THREE.Shape(); bs.moveTo(0, -.12); bs.lineTo(1.5, -.12); bs.quadraticCurveTo(1.78, -.12, 1.75, -.02); bs.lineTo(1.7, .13); bs.lineTo(0, .13); bs.closePath();
    const blade = ext(bs, .035, .012, M.chrome); blade.position.y = .02; g.add(blade);
    const spine = box(1.6, .06, .06, M.gold); spine.position.set(.8, .15, 0); g.add(spine);
    const hd = new THREE.Group(); hd.rotation.z = Math.PI + .18;
    const h1 = ext(rr(1.35, .26, .1), .05, .02, M.ebony); h1.position.set(.7, 0, .06); const h2 = h1.clone(); h2.position.z = -.06; hd.add(h1, h2);
    g.add(hd);
    const pin = cy(.08, .24, M.gold); pin.rotation.x = Math.PI / 2; g.add(pin);
    const pin2 = cy(.05, .24, M.gold); pin2.rotation.x = Math.PI / 2; pin2.position.set(-1.28, -.1, 0); g.add(pin2);
    g.position.x = -.4; const w = new THREE.Group(); w.add(g); w.rotation.z = .5; return w;
  }
  function comb() {
    const g = new THREE.Group();
    g.add(ext(rr(2.2, .4, .09), .08, .025, M.cream));
    for (let i = 0; i < 26; i++) {
      const fine = i > 13, x = -1.02 + i * (fine ? .062 : .085) + (fine ? .1 : 0); if (x > 1.02) break;
      const t = box(fine ? .026 : .04, .62, .07, M.cream); t.position.set(x, -.46, 0); g.add(t);
    }
    const st = box(2.2, .035, .1, M.gold); st.position.y = .12; g.add(st);
    g.rotation.z = -.32; return g;
  }
  function brush() {
    const g = new THREE.Group();
    g.add(lathe([[0, -1.7], [.13, -1.7], [.22, -1.4], [.3, -.9], [.24, -.4], [.18, -.15], [.18, 0]], M.ebony));
    const fe = cy(.27, .3, M.gold); fe.position.y = .14; g.add(fe);
    g.add(lathe([[0, .28], [.3, .28], [.5, .6], [.5, 1.0], [.34, 1.35], [0, 1.45]], M.bristle));
    g.rotation.z = -.2; g.position.y = -.1; return g;
  }
  function combo() {
    const g = new THREE.Group();
    const a = scissors(); a.scale.setScalar(.8); a.position.x = -.8; const b = brush(); b.scale.setScalar(.75); b.position.x = 1.15;
    g.add(a, b); return g;
  }
  const build = { tesoura: scissors, maquina: clipper, navalha: razor, pente: comb, pincel: brush, combo };

  const models = {};
  Object.entries(build).forEach(([k, f]) => {
    const g = f(); const bx = new THREE.Box3().setFromObject(g); const sz = bx.getSize(new THREE.Vector3()), c = bx.getCenter(new THREE.Vector3());
    g.position.sub(c); const w = new THREE.Group(); w.add(g); w.scale.setScalar(3.5 / Math.max(sz.x, sz.y)); w.visible = false; w.userData.rest = { x: .12, y: -.22 };
    scene.add(w); models[k] = w;
  });
  function draw(ico, ry = 0) {
    const m = models[ico.dataset.tool] ?? models.tesoura, cv = ico.querySelector('canvas');
    Object.values(models).forEach(o => o.visible = false); m.visible = true;
    m.rotation.set(m.userData.rest.x, m.userData.rest.y + ry, 0);
    renderer.render(scene, camera);
    const c = cv.getContext('2d'); c.clearRect(0, 0, SZ, SZ); c.drawImage(renderer.domElement, 0, 0, SZ, SZ);
  }
  icos.forEach(i => draw(i));
  root.classList.add('tools3d');
  const limpar = [];
  const fim = () => { limpar.forEach(f => f()); root.classList.remove('tools3d'); renderer.dispose(); };
  if (reduce) return fim;

  icos.forEach(ico => {
    const item = ico.closest('.item'); let raf = 0, last = 0, ang = 0, spinning = false, from = 0, to = 0, tS = 0;
    const TAU = Math.PI * 2, BACK = 800;
    const tick = t => {
      if (spinning) { if (last) ang += (t - last) / 1000 * 2.2; last = t; draw(ico, ang); raf = requestAnimationFrame(tick); return; }
      const k = Math.min(1, (t - tS) / BACK), e = 1 - Math.pow(1 - k, 3);
      ang = from + (to - from) * e; draw(ico, ang);
      if (k < 1) raf = requestAnimationFrame(tick); else { raf = 0; ang = 0; draw(ico, 0); }
    };
    const on = () => { if (spinning) return; spinning = true; last = 0; if (!raf) raf = requestAnimationFrame(tick); };
    const off = () => {
      if (!spinning) return; spinning = false;
      from = ang; to = Math.ceil(ang / TAU) * TAU; if (to - from < .6) to += TAU;
      tS = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
    };
    item.addEventListener('mouseenter', on); item.addEventListener('focus', on);
    item.addEventListener('mouseleave', off); item.addEventListener('blur', off);
    // Celular não tem hover: o ícone gira enquanto o item está na faixa central da tela.
    let vigia: IntersectionObserver | undefined;
    if (matchMedia('(hover: none)').matches && 'IntersectionObserver' in window) {
      vigia = new IntersectionObserver(([e]) => (e.isIntersecting ? on() : off()), { rootMargin: '-42% 0px -42% 0px' });
      vigia.observe(item);
    }
    limpar.push(() => { vigia?.disconnect(); cancelAnimationFrame(raf); item.removeEventListener('mouseenter', on); item.removeEventListener('focus', on); item.removeEventListener('mouseleave', off); item.removeEventListener('blur', off); });
  });
  return fim;
}
