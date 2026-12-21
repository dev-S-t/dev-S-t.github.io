/* Abhishek's About page in 3D (phase 2 of experimental-assets/plans/abhishek-about.md).
   itomdev.com's mechanics in the Design loop's own lines: a giant sketchbook on a table is the door; open it and the
   corridor drawn on its first page is the world. The gesture walks the camera (GSAP's Observer, through
   ScrollTrigger.observe), never the scrollbar. Doors are the page's sections: the first click faces a door, the second
   opens it and its real HTML text slides in. The corridor ends in double doors under the footer's line, which open
   back onto its start.

   Everything is a line with a little boil (the wobble steps eight times a second, as hand-drawn film does). The logo
   and the tool stickers are the files in assets/img, never redrawn. The whole page underneath is plain HTML, so with
   no WebGL, a phone, reduced motion or "Read it as a page", the plain page is what you get. */

const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';
const root = document.documentElement;

const fallBack = (err) => {
  if (err) console.warn('[about] showing the plain page:', err);
  root.classList.remove('ba-3d', 'ba-in', 'ba-panel');
  document.querySelector('.ba-load')?.remove();
};

if (root.classList.contains('ba-3d')) {
  start().catch(fallBack);
} else if (root.classList.contains('ba-can3d')) {
  // the reader chose the plain page: offer the sketchbook back
  const cover = document.querySelector('.ba-cover');
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'ba-back3d'; b.textContent = 'Open the 3D sketchbook';
  b.addEventListener('click', () => { sessionStorage.removeItem('ba-plain'); location.reload(); });
  cover?.appendChild(b);
}

async function start() {
  const gsap = window.gsap, ST = window.ScrollTrigger;
  if (!gsap || !ST) throw new Error('GSAP missing');
  const probe = document.createElement('canvas');
  if (!(probe.getContext('webgl2') || probe.getContext('webgl'))) throw new Error('no WebGL');

  const T = await import(THREE_URL);
  await Promise.all([document.fonts.load('250 120px Canela'), document.fonts.load('400 60px Outfit'), document.fonts.load('500 60px Outfit')]).catch(() => {});

  const INK = new T.Color('#1F1F1F'), BLUE = new T.Color('#0080FF');
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const TAU = Math.PI * 2;
  const rand = (a, b) => a + Math.random() * (b - a);

  /* ------------------------------------------------------------------ the stage */
  const stage = document.createElement('div');
  stage.className = 'ba-stage';
  stage.setAttribute('aria-hidden', 'true');
  document.body.prepend(stage);
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  stage.appendChild(renderer.domElement);
  const camera = new T.PerspectiveCamera(35, 1, 0.05, 120);
  const resize = () => { renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); };
  resize(); addEventListener('resize', resize);

  /* ------------------------------------------------------------------ materials */
  const mats = [];
  const LINE_V = `
    attribute float aT; attribute float aSeed;
    uniform float uTime; uniform float uWob;
    varying float vT; varying float vD;
    void main() {
      vec3 p = position;
      p += uWob * vec3(sin(uTime * 13.0 + aSeed * 41.0 + position.y * 9.0),
                       sin(uTime * 11.0 + aSeed * 17.0 + position.z * 9.0),
                       sin(uTime * 7.0 + aSeed * 29.0 + position.x * 9.0));
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      vD = -mv.z; vT = aT;
      gl_Position = projectionMatrix * mv;
    }`;
  const LINE_F = `
    uniform float uDraw, uMix, uOpacity, uNear, uFar; uniform vec3 uA, uB;
    varying float vT; varying float vD;
    void main() {
      if (vT > uDraw) discard;
      float f = 1.0 - smoothstep(uNear, uFar, vD);
      gl_FragColor = vec4(mix(uA, uB, uMix), uOpacity * f);
    }`;
  const lineMat = ({ opacity = 1, far = 60, draw = 0, color = INK, wob = 0.008 } = {}) => {
    const m = new T.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uWob: { value: wob }, uDraw: { value: draw }, uA: { value: color.clone() }, uB: { value: BLUE.clone() }, uMix: { value: 0 }, uOpacity: { value: opacity }, uNear: { value: far * 0.45 }, uFar: { value: far } },
      vertexShader: LINE_V, fragmentShader: LINE_F, transparent: true, depthWrite: false,
    });
    mats.push(m); return m;
  };
  // a plane whose texture is only an alpha mask, coloured by the same ink-to-blue mix as the lines
  const tintMat = (tex, { far = 60 } = {}) => new T.ShaderMaterial({
    uniforms: { map: { value: tex }, uA: { value: INK.clone() }, uB: { value: BLUE.clone() }, uMix: { value: 0 }, uOpacity: { value: 0 }, uNear: { value: far * 0.45 }, uFar: { value: far } },
    vertexShader: 'varying vec2 vUv; varying float vD; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position, 1.0); vD = -mv.z; gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform sampler2D map; uniform vec3 uA, uB; uniform float uMix, uOpacity, uNear, uFar; varying vec2 vUv; varying float vD; void main(){ vec4 t = texture2D(map, vUv); float f = 1.0 - smoothstep(uNear, uFar, vD); gl_FragColor = vec4(mix(uA, uB, uMix), t.a * uOpacity * f); }',
    transparent: true, depthWrite: false, side: T.DoubleSide,
  });

  /* ------------------------------------------------------------------ drawing in lines */
  class Sketch {
    constructor() { this.polys = []; }
    poly(pts, closed = false) {
      if (closed) pts = [...pts, pts[0]];
      const out = [pts[0]];
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i], n = Math.ceil(a.distanceTo(b) / 1.5);
        for (let k = 1; k <= n; k++) out.push(a.clone().lerp(b, k / n));
      }
      this.polys.push(out); return this;
    }
    line(a, b) { return this.poly([a, b]); }
    // every stroke twice, the second a little off, so it reads as drawn rather than plotted
    build(mat, { passes = 2, jit = 0.025 } = {}) {
      const pos = [], ts = [], seeds = [];
      for (let pass = 0; pass < passes; pass++) {
        const segs = []; let total = 0;
        for (const pl of this.polys) {
          const s = Math.random();
          const pts = pl.map((p) => pass ? p.clone().add(V(rand(-jit, jit), rand(-jit, jit), rand(-jit, jit))) : p);
          for (let i = 0; i < pts.length - 1; i++) { const len = pts[i].distanceTo(pts[i + 1]); segs.push([pts[i], pts[i + 1], s, len]); total += len; }
        }
        let acc = 0;
        for (const [a, b, s, len] of segs) {
          pos.push(a.x, a.y, a.z, b.x, b.y, b.z);
          ts.push(acc / total, (acc + len) / total); acc += len;
          seeds.push(s, s);
        }
      }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setAttribute('aT', new T.Float32BufferAttribute(ts, 1));
      g.setAttribute('aSeed', new T.Float32BufferAttribute(seeds, 1));
      return new T.LineSegments(g, mat);
    }
    // points spread evenly along the strokes, for the dots to gather on
    samples(n) {
      const segs = []; let total = 0;
      for (const pl of this.polys) for (let i = 0; i < pl.length - 1; i++) { const l = pl[i].distanceTo(pl[i + 1]); segs.push([pl[i], pl[i + 1], l]); total += l; }
      const out = [];
      for (let k = 0; k < n; k++) {
        let d = (k + Math.random() * 0.5) / n * total, j = 0;
        while (j < segs.length - 1 && d > segs[j][2]) { d -= segs[j][2]; j++; }
        const [a, b, l] = segs[j];
        out.push(a.clone().lerp(b, l ? Math.min(1, d / l) : 0));
      }
      return out;
    }
  }
  const circle = (c, r, plane = 'xz', n = 40, a0 = 0, a1 = TAU) => {
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, u = Math.cos(a) * r, v = Math.sin(a) * r;
      pts.push(plane === 'xz' ? V(c.x + u, c.y, c.z + v) : plane === 'xy' ? V(c.x + u, c.y + v, c.z) : V(c.x, c.y + v, c.z + u));
    }
    return pts;
  };
  const box = (sk, w, h, d, c = V(0, 0, 0)) => {
    const x0 = c.x - w / 2, x1 = c.x + w / 2, y0 = c.y - h / 2, y1 = c.y + h / 2, z0 = c.z - d / 2, z1 = c.z + d / 2;
    sk.poly([V(x0, y0, z0), V(x1, y0, z0), V(x1, y0, z1), V(x0, y0, z1)], true);
    sk.poly([V(x0, y1, z0), V(x1, y1, z0), V(x1, y1, z1), V(x0, y1, z1)], true);
    for (const [x, z] of [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]) sk.line(V(x, y0, z), V(x, y1, z));
    return sk;
  };

  /* ------------------------------------------------------------------ text and pictures */
  const textTex = (text, font, { pad = 24 } = {}) => {
    const c = document.createElement('canvas'), x = c.getContext('2d');
    const px = +font.match(/(\d+)px/)[1];
    x.font = font; const w = x.measureText(text).width;
    c.width = Math.ceil(w + pad * 2); c.height = Math.ceil(px * 1.35 + pad * 2);
    x.font = font; x.fillStyle = '#000'; x.textBaseline = 'middle'; x.fillText(text, pad, c.height / 2);
    const t = new T.CanvasTexture(c); t.anisotropy = 8;
    return { tex: t, aspect: c.width / c.height };
  };
  const imgTex = (src, size = 512) => new Promise((ok) => {
    const im = new Image(); im.width = size; im.height = size;
    im.onload = () => { const c = document.createElement('canvas'); c.width = c.height = size; c.getContext('2d').drawImage(im, 0, 0, size, size); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; ok(t); };
    im.onerror = () => ok(null);
    im.src = src;
  });
  const plane = (mat, w, h) => new T.Mesh(new T.PlaneGeometry(w, h), mat);
  const label = (text, font, h, opts) => { const { tex, aspect } = textTex(text, font); const m = tintMat(tex, opts); const mesh = plane(m, h * aspect, h); return { mesh, mat: m, w: h * aspect }; };

  /* ------------------------------------------------------------------ the dots (How I work's, in 3D) */
  class Dust {
    constructor(scene, n, area) {
      this.n = n; this.area = area;
      this.p = new Float32Array(n * 3); this.v = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) this.respawn(i, true);
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(this.p, 3));
      this.mat = new T.ShaderMaterial({
        uniforms: { uColor: { value: BLUE.clone() }, uOpacity: { value: 0 }, uSize: { value: 2.4 * renderer.getPixelRatio() } },
        vertexShader: 'uniform float uSize; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = clamp(uSize * 9.0 / -mv.z, 1.0, uSize * 1.15); gl_Position = projectionMatrix * mv; }',
        fragmentShader: 'uniform vec3 uColor; uniform float uOpacity; void main(){ if (length(gl_PointCoord - 0.5) > 0.5) discard; gl_FragColor = vec4(uColor, uOpacity); }',
        transparent: true, depthWrite: false,
      });
      this.points = new T.Points(g, this.mat); this.points.frustumCulled = false;
      scene.add(this.points);
    }
    respawn(i, any) {
      const a = this.area(), j = i * 3;
      this.p[j] = rand(a.x0, a.x1); this.p[j + 1] = rand(a.y0, a.y1); this.p[j + 2] = any ? rand(a.z0, a.z1) : (Math.random() < 0.5 ? a.z0 : a.z1);
      this.v[j] = this.v[j + 1] = this.v[j + 2] = 0;
    }
    update(targets) {
      const a = this.area(), k = targets ? Math.min(this.n, 460) : 0;
      for (let i = 0; i < this.n; i++) {
        const j = i * 3;
        if (i < k) {
          const t = targets[i % targets.length];
          this.v[j] += (t.x - this.p[j]) * 0.02; this.v[j + 1] += (t.y - this.p[j + 1]) * 0.02; this.v[j + 2] += (t.z - this.p[j + 2]) * 0.02;
          this.v[j] *= 0.86; this.v[j + 1] *= 0.86; this.v[j + 2] *= 0.86;
        } else {
          this.v[j] += rand(-0.0015, 0.0015); this.v[j + 1] += rand(-0.0015, 0.0015); this.v[j + 2] += rand(-0.0015, 0.0015);
          this.v[j] *= 0.985; this.v[j + 1] *= 0.985; this.v[j + 2] *= 0.985;
        }
        this.p[j] += this.v[j]; this.p[j + 1] += this.v[j + 1]; this.p[j + 2] += this.v[j + 2];
        if (i >= k && (this.p[j] < a.x0 - 1 || this.p[j] > a.x1 + 1 || this.p[j + 1] < a.y0 - 1 || this.p[j + 1] > a.y1 + 1 || this.p[j + 2] < a.z0 - 1 || this.p[j + 2] > a.z1 + 1)) this.respawn(i, false);
      }
      this.points.geometry.attributes.position.needsUpdate = true;
    }
  }

  /* ================================================================== the front: a sketchbook on a table */
  const front = new T.Scene();
  const hits = { front: [], corridor: [], room: [] };   // things the pointer can find: { mesh, mats, samples, onHover, onClick, tip }
  const W = 6.4, TH = 0.62, D = 8.6, CT = 0.07;

  // the table: its front edge, a back edge fading out, the grain
  const tableSk = new Sketch();
  tableSk.poly([V(-16, 0, 7.4), V(16, 0, 7.4)]).poly([V(-16, -0.7, 7.4), V(16, -0.7, 7.4)]).poly([V(-16, 0, -9), V(16, 0, -9)]);
  for (let i = 0; i < 9; i++) {
    const z = -7.5 + i * 1.7 + rand(-0.3, 0.3), pts = [];
    for (let x = -16; x <= 16; x += 0.8) pts.push(V(x, 0, z + Math.sin(x * 0.35 + i) * 0.18));
    tableSk.poly(pts);
  }
  const tableMat = lineMat({ opacity: 0.22, far: 40 });
  front.add(tableSk.build(tableMat, { passes: 1 }));

  const book = new T.Group(); front.add(book);
  // the block of pages
  const bodySk = new Sketch();
  box(bodySk, W, TH - CT, D, V(0, (TH - CT) / 2, 0));
  for (let y = 0.08; y < TH - CT - 0.04; y += 0.065) {
    bodySk.line(V(W / 2, y, -D / 2 + 0.08), V(W / 2, y, D / 2 - 0.08));
    bodySk.line(V(-W / 2 + 0.25, y, D / 2), V(W / 2 - 0.05, y, D / 2));
  }
  for (let y = 0.12; y < TH - CT; y += 0.16) bodySk.line(V(-W / 2, y, -D / 2), V(-W / 2, y, D / 2));
  const bodyMat = lineMat({ far: 40 });
  book.add(bodySk.build(bodyMat));

  // the elastic band round the book
  const bandSk = new Sketch(), bx = W / 2 - 0.75;
  bandSk.poly([V(bx, 0.02, -D / 2 - 0.01), V(bx, TH + 0.01, -D / 2 - 0.01), V(bx, TH + 0.01, D / 2 + 0.01), V(bx, 0.02, D / 2 + 0.01)]);
  bandSk.poly([V(bx + 0.06, 0.02, -D / 2 - 0.01), V(bx + 0.06, TH + 0.01, -D / 2 - 0.01), V(bx + 0.06, TH + 0.01, D / 2 + 0.01), V(bx + 0.06, 0.02, D / 2 + 0.01)]);
  const bandMat = lineMat({ far: 40 });
  book.add(bandSk.build(bandMat, { passes: 1 }));

  // the first page: ruled, with the corridor sketched on it in one-point perspective
  const pageY = TH - CT + 0.004;
  const ruleSk = new Sketch();
  for (let z = -D / 2 + 0.7; z < D / 2 - 0.3; z += 0.34) ruleSk.line(V(-W / 2 + 0.3, pageY, z), V(W / 2 - 0.2, pageY, z));
  ruleSk.line(V(-W / 2 + 0.9, pageY, -D / 2 + 0.1), V(-W / 2 + 0.9, pageY, D / 2 - 0.1));
  const ruleMat = lineMat({ opacity: 0.0, far: 40, draw: 1, color: new T.Color('#9CC9FF'), wob: 0 });
  book.add(ruleSk.build(ruleMat, { passes: 1 }));
  const pageSk = new Sketch();
  const o = [-2.3, -3.1, 2.3, 3.2], ii = [-0.55, -0.75, 0.55, 0.35];
  pageSk.poly([V(o[0], pageY, o[1]), V(o[2], pageY, o[1]), V(o[2], pageY, o[3]), V(o[0], pageY, o[3])], true);
  pageSk.poly([V(ii[0], pageY, ii[1]), V(ii[2], pageY, ii[1]), V(ii[2], pageY, ii[3]), V(ii[0], pageY, ii[3])], true);
  for (const [a, b] of [[[o[0], o[1]], [ii[0], ii[1]]], [[o[2], o[1]], [ii[2], ii[1]]], [[o[2], o[3]], [ii[2], ii[3]]], [[o[0], o[3]], [ii[0], ii[3]]]]) pageSk.line(V(a[0], pageY, a[1]), V(b[0], pageY, b[1]));
  for (const t of [0.25, 0.55]) { // two doors on each side wall, drawn as trapezoids
    for (const s of [-1, 1]) {
      const xo = s < 0 ? o[0] : o[2], xi = s < 0 ? ii[0] : ii[2];
      const x0 = xo + (xi - xo) * t, x1 = xo + (xi - xo) * (t + 0.14);
      const z0a = o[1] + (ii[1] - o[1]) * t, z1a = o[3] + (ii[3] - o[3]) * t, z0b = o[1] + (ii[1] - o[1]) * (t + 0.14), z1b = o[3] + (ii[3] - o[3]) * (t + 0.14);
      pageSk.poly([V(x0, pageY, z1a - (z1a - z0a) * 0.05), V(x0, pageY, z1a - (z1a - z0a) * 0.6), V(x1, pageY, z1b - (z1b - z0b) * 0.6), V(x1, pageY, z1b - (z1b - z0b) * 0.05)]);
    }
  }
  const pageMat = lineMat({ far: 40 });
  book.add(pageSk.build(pageMat));

  // the cover, hinged at the spine
  const hinge = new T.Group(); hinge.position.set(-W / 2, TH - CT, 0); book.add(hinge);
  const coverSk = new Sketch();
  box(coverSk, W, CT, D, V(W / 2, CT / 2, 0));
  coverSk.poly([V(0.25, CT + 0.003, -D / 2 + 0.25), V(W - 0.25, CT + 0.003, -D / 2 + 0.25), V(W - 0.25, CT + 0.003, D / 2 - 0.25), V(0.25, CT + 0.003, D / 2 - 0.25)], true);
  const coverMat = lineMat({ far: 40 });
  hinge.add(coverSk.build(coverMat));
  // his name on the cover, inside the dark selection frame from his Framer site
  const nameL = label('abhishek sharma', '250 140px Canela', 0.78, { far: 40 });
  nameL.mesh.rotation.x = -Math.PI / 2; nameL.mesh.position.set(W / 2, CT + 0.006, -0.9);
  hinge.add(nameL.mesh);
  const fw = nameL.w / 2 * 0.86, fz = -0.9, fh = 0.36, frameSk = new Sketch(), fy = CT + 0.006;
  frameSk.poly([V(W / 2 - fw, fy, fz - fh), V(W / 2 + fw, fy, fz - fh), V(W / 2 + fw, fy, fz + fh), V(W / 2 - fw, fy, fz + fh)], true);
  for (const [x, z] of [[W / 2 - fw, fz - fh], [W / 2 + fw, fz - fh], [W / 2 + fw, fz + fh], [W / 2 - fw, fz + fh]]) {
    const q = 0.07; frameSk.poly([V(x - q, fy, z - q), V(x + q, fy, z - q), V(x + q, fy, z + q), V(x - q, fy, z + q)], true);
  }
  const frameMat = lineMat({ far: 40 });
  hinge.add(frameSk.build(frameMat, { passes: 1 }));
  // his tool stickers
  const stickers = [];
  const stickerSpots = [['framer', 1.3, 1.6, 0.3], ['figma', 2.6, 2.4, -0.25], ['notion', 3.9, 1.5, 0.18], ['claude', 5.0, 2.7, -0.4], ['wordpress', 4.6, 0.7, 0.5]];
  await Promise.all(stickerSpots.map(async ([n, x, z, r]) => {
    const t = await imgTex('/assets/img/design/icons/' + n + '.svg', 256); if (!t) return;
    const m = new T.MeshBasicMaterial({ map: t, transparent: true, opacity: 0, depthWrite: false });
    const s = plane(m, 0.85, 0.85); s.rotation.set(-Math.PI / 2, 0, r); s.position.set(x, CT + 0.01, z);
    hinge.add(s); stickers.push(m);
  }));

  // the logo, sitting on the cover: the file itself, never redrawn
  const logoTex = await imgTex('/assets/img/logo.svg', 1024);
  const logoMat = logoTex ? tintMat(logoTex, { far: 40 }) : null;
  const logo = new T.Group(); logo.position.set(1.7, TH + 1.0, -2.7); book.add(logo);
  if (logoMat) { const lm = plane(logoMat, 2.0, 2.0); lm.rotation.x = -0.3; logo.add(lm); }

  // the six things he loves, as props round the book
  const loves = [...document.querySelectorAll('.ba-loves li')].map((li) => ({ name: li.childNodes[0].textContent.trim(), quip: li.querySelector('.quip')?.textContent.trim() || '' }));
  const props = [];
  const addProp = (i, sk, pos, rotY, hitSize) => {
    const g = new T.Group(); g.position.copy(pos); g.rotation.y = rotY; front.add(g);
    const m = lineMat({ far: 40 }); g.add(sk.build(m));
    const hit = new T.Mesh(new T.BoxGeometry(...hitSize), new T.MeshBasicMaterial()); hit.visible = false; hit.position.y = hitSize[1] / 2; g.add(hit);
    g.updateMatrixWorld(true);
    const samples = sk.samples(460).map((p) => p.applyMatrix4(g.matrixWorld));
    const item = { mesh: hit, group: g, mats: [m], samples, tip: loves[i], wiggle: true };
    hits.front.push(item); props.push(item); return item;
  };
  { // coding: a sticky note with braces
    const s = new Sketch(), y = 0.01;
    s.poly([V(-1, y, -1), V(1, y, -1), V(1, y, 0.55), V(0.55, y, 1), V(-1, y, 1)], true);
    s.poly([V(1, y, 0.55), V(0.66, 0.08, 0.66), V(0.55, y, 1)]);
    s.poly([V(-0.3, y, -0.6), V(-0.48, y, -0.52), V(-0.48, y, -0.12), V(-0.62, y, 0), V(-0.48, y, 0.12), V(-0.48, y, 0.52), V(-0.3, y, 0.6)]);
    s.poly([V(0.3, y, -0.6), V(0.48, y, -0.52), V(0.48, y, -0.12), V(0.62, y, 0), V(0.48, y, 0.12), V(0.48, y, 0.52), V(0.3, y, 0.6)]);
    s.line(V(-0.18, y, -0.25), V(0.2, y, -0.25)).line(V(-0.1, y, 0), V(0.14, y, 0)).line(V(-0.18, y, 0.25), V(0.08, y, 0.25));
    addProp(0, s, V(-7.0, 0, 2.3), 0.25, [2.2, 0.4, 2.2]);
  }
  { // designing: a pencil
    const s = new Sketch(), r = 0.17, hex = (x) => [0, 1, 2, 3, 4, 5].map((k) => V(x, Math.cos(k * Math.PI / 3) * r, Math.sin(k * Math.PI / 3) * r));
    for (const x of [-2, -1.72, -1.5, 1.3]) s.poly(hex(x), true);
    const a = hex(-2), b = hex(1.3);
    for (let k = 0; k < 6; k++) { s.line(a[k], b[k]); s.line(b[k], V(2.0, 0, 0)); }
    s.poly(circle(V(1.86, 0, 0), 0.035, 'yz', 10), true);
    const p = addProp(1, s, V(5.4, 0.17, 3.0), -0.55, [4.4, 0.5, 0.6]); p.group.children[1].position.y = 0;
  }
  { // leading a team: a megaphone on its side
    const s = new Sketch();
    const small = circle(V(-0.9, 0, 0), 0.28, 'yz', 32), big = circle(V(0.9, 0, 0), 0.75, 'yz', 32);
    s.poly(small).poly(big);
    for (let k = 0; k < 32; k += 4) s.line(small[k], big[k]);
    const m0 = circle(V(-1.3, 0, 0), 0.17, 'yz', 20), m1 = circle(V(-0.9, 0, 0), 0.17, 'yz', 20);
    s.poly(m0); for (let k = 0; k < 20; k += 5) s.line(m0[k], m1[k]);
    s.poly([V(-0.45, 0.35, 0), V(-0.45, 0.9, 0), V(-0.05, 0.9, 0), V(-0.05, 0.5, 0)]);
    const p = addProp(2, s, V(-8.3, 0.75, -3.3), 0.55, [2.6, 1.6, 1.6]); p.group.children[1].position.y = 0;
  }
  { // organising events: a ticket stub
    const s = new Sketch(), y = 0.01, notch = (x, dir) => circle(V(x, y, 0), 0.2, 'xz', 12, -Math.PI / 2, Math.PI / 2).map((p) => V(x - (p.x - x) * dir, y, p.z));
    s.poly([V(-1.4, y, -0.65), V(1.4, y, -0.65), V(1.4, y, -0.2), ...notch(1.4, 1), V(1.4, y, 0.2), V(1.4, y, 0.65), V(-1.4, y, 0.65), V(-1.4, y, 0.2), ...notch(-1.4, -1).reverse(), V(-1.4, y, -0.2)], true);
    for (let z = -0.6; z < 0.6; z += 0.12) s.line(V(0.75, y, z), V(0.75, y, z + 0.06));
    s.line(V(-1.1, y, -0.3), V(0.4, y, -0.3)).line(V(-1.1, y, 0), V(0.1, y, 0)).line(V(-1.1, y, 0.3), V(0.3, y, 0.3));
    addProp(3, s, V(6.5, 0, -2.4), -0.3, [3, 0.4, 1.5]);
  }
  { // branding: a rubber stamp
    const s = new Sketch();
    box(s, 1.4, 0.32, 0.9, V(0, 0.16, 0));
    const n0 = circle(V(0, 0.32, 0), 0.17, 'xz', 20), n1 = circle(V(0, 0.95, 0), 0.17, 'xz', 20);
    s.poly(n0).poly(n1); for (let k = 0; k < 20; k += 5) s.line(n0[k], n1[k]);
    s.poly(circle(V(0, 1.25, 0), 0.36, 'xz', 32)).poly(circle(V(0, 1.25, 0), 0.36, 'xy', 32)).poly(circle(V(0, 1.25, 0), 0.36, 'yz', 32));
    addProp(4, s, V(7.3, 0, 0.7), -0.35, [1.6, 1.7, 1.1]);
  }
  // making an experience better: the figure in the loop, on the cover
  {
    const hit = new T.Mesh(new T.BoxGeometry(1.9, 1.9, 0.4), new T.MeshBasicMaterial()); hit.visible = false; logo.add(hit);
    logo.updateMatrixWorld(true);
    const samples = []; // the dots trace the loop: a ring through the logo's middle
    for (let i = 0; i < 460; i++) { const a = i / 460 * TAU; samples.push(V(Math.cos(a) * 0.82, Math.sin(a) * 0.82, 0).applyMatrix4(logo.matrixWorld)); }
    const item = { mesh: hit, group: logo, mats: logoMat ? [logoMat] : [], samples, tip: loves[5], wiggle: true };
    hits.front.push(item); props.push(item);
  }

  // Abhishek, waving: a boy drawn in lines beside the book (his own figure, not the logo's, which stays on the cover)
  const boy = new T.Group(); boy.position.set(-4.7, 0, 2.2); boy.rotation.set(-0.22, 0.4, 0, 'YXZ'); boy.scale.setScalar(1.15); front.add(boy);
  const bs = new Sketch(), hy = 2.7;
  bs.poly(circle(V(0, hy, 0), 0.32, 'xy', 30));
  { const hair = []; for (let i = 0; i <= 16; i++) { const a = 0.12 * Math.PI + i / 16 * 0.76 * Math.PI, r = 0.33 + (i % 2 ? 0.07 : 0); hair.push(V(Math.cos(a) * r, hy + Math.sin(a) * r, 0)); } bs.poly(hair); }
  bs.line(V(-0.11, hy + 0.05, 0), V(-0.11, hy - 0.03, 0)).line(V(0.11, hy + 0.05, 0), V(0.11, hy - 0.03, 0));
  bs.poly(circle(V(0, hy - 0.06, 0), 0.13, 'xy', 10, Math.PI * 1.15, Math.PI * 1.85));
  bs.line(V(0, hy - 0.32, 0), V(0, 2.24, 0));
  bs.poly([V(-0.44, 2.22, 0), V(0.44, 2.22, 0), V(0.38, 1.3, 0), V(-0.38, 1.3, 0)], true);
  bs.poly([V(-0.12, 2.22, 0), V(0, 2.06, 0), V(0.12, 2.22, 0)]);
  bs.poly([V(-0.2, 1.3, 0), V(-0.26, 0.08, 0), V(-0.52, 0.04, 0)]).poly([V(0.2, 1.3, 0), V(0.26, 0.08, 0), V(0.52, 0.04, 0)]);
  bs.poly([V(-0.44, 2.18, 0), V(-0.62, 1.72, 0), V(-0.56, 1.3, 0)]);
  bs.line(V(0.44, 2.18, 0), V(0.88, 2.5, 0));
  const boyMat = lineMat({ far: 40 }); boy.add(bs.build(boyMat));
  const fore = new T.Group(); fore.position.set(0.88, 2.5, 0); boy.add(fore);
  const fsk = new Sketch(); fsk.line(V(0, 0, 0), V(0.12, 0.5, 0)).poly(circle(V(0.14, 0.62, 0), 0.1, 'xy', 14));
  for (const a of [-0.55, 0, 0.55]) fsk.line(V(0.14 + Math.sin(a) * 0.1, 0.62 + Math.cos(a) * 0.1, 0), V(0.14 + Math.sin(a) * 0.2, 0.62 + Math.cos(a) * 0.2, 0));
  fore.add(fsk.build(boyMat));
  const boyHit = new T.Mesh(new T.BoxGeometry(1.8, 3.3, 0.5), new T.MeshBasicMaterial()); boyHit.visible = false; boyHit.position.y = 1.65; boy.add(boyHit);
  boy.updateMatrixWorld(true);
  let waveAt = 2.2;
  const boyItem = {
    mesh: boyHit, mats: [boyMat], samples: [...bs.samples(380), ...fsk.samples(80).map((p) => p.add(fore.position))].map((p) => p.applyMatrix4(boy.matrixWorld)),
    tip: { name: 'Abhishek', quip: document.querySelector('.ba-hi')?.textContent.trim() || '' },
    onHover: (on) => { if (on) waveAt = clock?.getElapsedTime() ?? 0; },
    onClick: () => { waveAt = clock.getElapsedTime(); award('wave'); },
  };
  hits.front.push(boyItem);

  // the cover is the door
  const coverHit = new T.Mesh(new T.BoxGeometry(W, TH, D), new T.MeshBasicMaterial()); coverHit.visible = false; coverHit.position.y = TH / 2; book.add(coverHit);
  book.updateMatrixWorld(true);
  const coverSamples = coverSk.samples(460).map((p) => p.applyMatrix4(hinge.matrixWorld));
  const coverItem = {
    mesh: coverHit, mats: [coverMat, frameMat, nameL.mat, bodyMat], samples: coverSamples,
    tip: { name: 'The sketchbook', quip: 'Click to open it.' },
    onHover: (on) => gsap.to(hinge.rotation, { z: on ? 0.09 : 0, x: on ? -0.035 : 0, duration: 0.6, ease: 'power3.out', overwrite: 'auto' }),
    onClick: () => openBook(),
  };
  hits.front.push(coverItem);

  const frontDust = new Dust(front, 620, () => ({ x0: -10, x1: 10, y0: 0.3, y1: 4.5, z0: -7, z1: 7 }));

  /* ================================================================== the corridor, drawn on the page */
  const corridor = new T.Scene();
  const doorSecs = [...document.querySelectorAll('.ba-door')];
  const N = doorSecs.length, SP = 6;
  const doorZ = (k) => -6 - SP * k; // left and right in turn; each door has a photo frame on the wall opposite
  const CW = 3, CH = 4.2, Z0 = 6, END = doorZ(N - 1) - 12;
  const doorSide = (k) => (k % 2 === 0 ? -1 : 1);
  const walkTo = (z) => 4 - z;      // the walk value that puts the camera at z
  const WALK_MAX = walkTo(END + 3);

  const hallSk = new Sketch(), hallLight = new Sketch();
  for (const s of [-1, 1]) {
    hallSk.line(V(s * CW, 0, Z0), V(s * CW, 0, END)).line(V(s * CW, CH, Z0), V(s * CW, CH, END));
    hallLight.line(V(s * CW, 0.28, Z0), V(s * CW, 0.28, END));
    for (let z = Z0 - 2; z > END; z -= 4) {
      if (doorSecs.some((_, k) => Math.abs(z - doorZ(k)) < 1.7)) continue;
      if ([0.5, END + 5].some((fz) => Math.abs(z - fz) < 1.6)) continue;
      hallLight.line(V(s * CW, 0, z), V(s * CW, CH, z));
    }
  }
  for (let x = -CW + 0.6; x < CW; x += 0.6) hallLight.line(V(x, 0, Z0), V(x, 0, END));
  for (let z = -2; z > END + 2; z -= 8) { // lamps
    hallSk.line(V(0, CH, z), V(0, CH - 0.45, z));
    const a = circle(V(0, CH - 0.45, z), 0.36, 'xz', 28), b = circle(V(0, CH - 0.22, z), 0.08, 'xz', 12);
    hallSk.poly(a); for (let k = 0; k < 28; k += 7) hallSk.line(a[k], b[Math.round(k / 28 * 12)]);
  }
  const hallMat = lineMat({ far: 34 }), hallLightMat = lineMat({ far: 30, opacity: 0.3 });
  corridor.add(hallSk.build(hallMat), hallLight.build(hallLightMat, { passes: 1 }));

  // the doors
  const doors = doorSecs.map((sec, k) => {
    const side = doorSide(k), z = doorZ(k), x = side * CW, wd = 1.8, ht = 3;
    const frame = new Sketch();
    frame.poly([V(x, 0, z + wd / 2), V(x, ht, z + wd / 2), V(x, ht, z - wd / 2), V(x, 0, z - wd / 2)]);
    frame.poly([V(x, 0, z + wd / 2 + 0.14), V(x, ht + 0.14, z + wd / 2 + 0.14), V(x, ht + 0.14, z - wd / 2 - 0.14), V(x, 0, z - wd / 2 - 0.14)]);
    const fMat = lineMat({ far: 34 });
    corridor.add(frame.build(fMat));
    // the leaf, hinged at its near edge
    const leaf = new T.Group(); leaf.position.set(x, 0, z + wd / 2); corridor.add(leaf);
    const ls = new Sketch(), lx = -side * 0.01;
    ls.poly([V(lx, 0.02, -0.04), V(lx, ht - 0.03, -0.04), V(lx, ht - 0.03, -wd + 0.04), V(lx, 0.02, -wd + 0.04)], true);
    ls.poly([V(lx, 1.75, -0.3), V(lx, 2.7, -0.3), V(lx, 2.7, -wd + 0.3), V(lx, 1.75, -wd + 0.3)], true);
    ls.poly([V(lx, 0.3, -0.3), V(lx, 1.35, -0.3), V(lx, 1.35, -wd + 0.3), V(lx, 0.3, -wd + 0.3)], true);
    ls.poly(circle(V(lx - side * 0.02, 1.5, -wd + 0.2), 0.07, 'yz', 14));
    const lMat = lineMat({ far: 34 });
    leaf.add(ls.build(lMat));
    // its name, over the door
    const rot = side < 0 ? Math.PI / 2 : -Math.PI / 2;
    const kn = sec.querySelector('.ba-door-n'), when = kn?.querySelector('span')?.textContent.trim() || '';
    const kind = kn ? kn.firstChild.textContent.trim() : '';
    const num = label([kind, when].filter(Boolean).join(', '), '500 64px Outfit', 0.2, { far: 34 });
    num.mesh.rotation.y = rot; num.mesh.position.set(x - side * 0.01, ht + 0.42, z); corridor.add(num.mesh);
    const ttl = label(sec.querySelector('h2').textContent.trim(), '250 140px Canela', 0.46, { far: 34 });
    ttl.mesh.rotation.y = rot; ttl.mesh.position.set(x - side * 0.01, ht + 0.78, z); corridor.add(ttl.mesh);
    // arrows that point at it once it is faced
    const ar = new Sketch(), ax = x - side * 0.02;
    for (const s of [-1, 1]) {
      const zc = z + s * (wd / 2 + 0.55);
      ar.poly([V(ax, 1.75, zc + s * 0.2), V(ax, 1.5, zc - s * 0.05), V(ax, 1.25, zc + s * 0.2)]);
      ar.poly([V(ax, 1.5, zc - s * 0.05), V(ax, 1.5, zc + s * 0.55)]);
    }
    const arMat = lineMat({ far: 34, color: BLUE, draw: 0 });
    corridor.add(ar.build(arMat));
    const hit = new T.Mesh(new T.BoxGeometry(0.3, ht, wd), new T.MeshBasicMaterial()); hit.visible = false; hit.position.set(x, ht / 2, z); corridor.add(hit);
    const item = {
      k, side, z, leaf, arMat, mesh: hit, kind: kind.toLowerCase(), mats: [fMat, lMat, num.mat, ttl.mat], samples: frame.samples(460),
      tip: { name: sec.querySelector('h2').textContent.trim(), quip: when },
      onClick: () => clickDoor(k), sec,
    };
    hits.corridor.push(item);
    return item;
  });

  // photo frames: each door's first photo hangs on the wall opposite; the pictures load as you walk up to them
  // the whole photo, as it was taken: never cropped or zoomed; the frame takes the photo's shape
  const photoTex = (src) => new Promise((ok) => {
    const im = new Image();
    im.onload = () => { const t = new T.Texture(im); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; ok(t); };
    im.onerror = () => ok(null); im.src = src;
  });
  const photoMat = () => new T.ShaderMaterial({
    uniforms: { map: { value: null }, uOpacity: { value: 0 }, uNear: { value: 15 }, uFar: { value: 34 } },
    vertexShader: 'varying vec2 vUv; varying float vD; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position, 1.0); vD = -mv.z; gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform sampler2D map; uniform float uOpacity, uNear, uFar; varying vec2 vUv; varying float vD; void main(){ vec4 t = texture2D(map, vUv); float f = 1.0 - smoothstep(uNear, uFar, vD); gl_FragColor = vec4(t.rgb, uOpacity * f); }',
    transparent: true, depthWrite: false, side: T.DoubleSide,
  });
  // Claude's lines, for Abhishek's review: the frames with no photo yet, and the two pairs at the ends
  const jokes = ['image coming soon. ish.', 'alt="a great photo"', 'still exporting. 99%.', 'Rectangle 47', 'photo_final_v3.webp', 'insert photo here'];
  const frameMats = [], photos = [];
  let jk = 0;
  const wallFrame = (side, z, w, y0, y1) => {
    const x = side * CW - side * 0.005, s = new Sketch();
    s.poly([V(x, y0, z - w), V(x, y1, z - w), V(x, y1, z + w), V(x, y0, z + w)], true);
    s.poly([V(x, y0 + 0.1, z - w + 0.1), V(x, y1 - 0.1, z - w + 0.1), V(x, y1 - 0.1, z + w - 0.1), V(x, y0 + 0.1, z + w - 0.1)], true);
    const m = lineMat({ far: 34 }); corridor.add(s.build(m, { passes: 1 })); frameMats.push(m);
    return { m, s };
  };
  const wallText = (side, z, y, text, font, h) => {
    const t = label(text, font, h, { far: 34 });
    t.mesh.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2; t.mesh.position.set(side * CW - side * 0.012, y, z); corridor.add(t.mesh);
    frameMats.push(t.mat); return t;
  };
  doors.forEach((d) => {
    const side = -d.side, z = d.z, img = d.sec.querySelector('.ba-photos img');
    if (!img) { wallFrame(side, z, 1.2, 1.35, 2.75); wallText(side, z, 2.05, jokes[jk++ % jokes.length], '400 56px Outfit', 0.24); return; }
    const a = (+img.getAttribute('width') || 4) / (+img.getAttribute('height') || 3);
    let pw = 2.3, ph = pw / a; if (ph > 1.8) { ph = 1.8; pw = ph * a; }
    const w = pw / 2 + 0.1, h = ph + 0.2, y0 = 2.0 - h / 2, { m, s } = wallFrame(side, z, w, y0, y0 + h);
    const pm = photoMat(), mesh = plane(pm, pw, ph);
    mesh.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2; mesh.position.set(side * CW - side * 0.01, y0 + h / 2, z); corridor.add(mesh);
    const count = d.sec.querySelectorAll('.ba-photos img').length;
    photos.push({ z, mat: pm, src: img.getAttribute('src'), state: 0 });
    hits.corridor.push({ mesh, mats: [m], samples: s.samples(460), tip: { name: d.tip.name, quip: count + (count === 1 ? ' photo' : ' photos') + ' inside' }, onClick: () => goDoor(d.k) });
  });
  const loadPhotos = (cz) => photos.forEach((p) => {
    if (p.state || Math.abs(cz - p.z) > 30) return;
    p.state = 1;
    photoTex(p.src).then((t) => { if (!t) return; p.mat.uniforms.map.value = t; gsap.to(p.mat.uniforms.uOpacity, { value: 1, duration: 0.8 }); });
  });
  for (const [side, z, text] of [[-1, 0.5, 'v1_final_FINAL_2.fig'], [1, 0.5, 'this wall is a placeholder'], [-1, END + 5, 'ship it. then fix it.'], [1, END + 5, 'Untitled-1 (Copy) (3)']]) {
    wallFrame(side, z, 1.2, 1.35, 2.75); wallText(side, z, 2.05, text, '400 56px Outfit', 0.24);
  }
  // the rooms: behind every door, a small room drawn in lines with one thing in it for what the door holds.
  // Lines hide nothing, so a room only shows while its door is open.
  const thing = (kind) => {
    const k = kind.split(',')[0].trim(), o = new Sketch();
    const table = () => { box(o, 1.6, 0.05, 0.9, V(0, 0.8, 0)); for (const [x, z] of [[-0.7, -0.35], [0.7, -0.35], [0.7, 0.35], [-0.7, 0.35]]) o.line(V(x, 0, z), V(x, 0.78, z)); };
    const bubble = (cx, cy, w, h, tail) => { o.poly([V(cx - w, cy - h, 0), V(cx + w, cy - h, 0), V(cx + w, cy + h, 0), V(cx - w, cy + h, 0)], true); o.poly([V(cx + tail * w * 0.4, cy - h, 0), V(cx + tail * w * 0.7, cy - h - 0.25, 0), V(cx + tail * w * 0.1, cy - h, 0)]); };
    if (k === 'college') { // a mortarboard on a stack of books
      for (let i = 0; i < 3; i++) box(o, 1.3 - i * 0.12, 0.2, 0.9 - i * 0.06, V(i * 0.04, 0.1 + i * 0.2, 0));
      o.poly([V(0, 0.95, -0.7), V(0.7, 0.95, 0), V(0, 0.95, 0.7), V(-0.7, 0.95, 0)], true);
      o.poly(circle(V(0, 0.62, 0), 0.32, 'xz', 20)); o.line(V(0, 0.95, 0), V(0.45, 0.95, 0.25)).line(V(0.45, 0.95, 0.25), V(0.45, 0.55, 0.25));
    } else if (k === 'society') { // a flag
      o.line(V(-0.5, 0, 0), V(-0.5, 2.6, 0)); o.poly(circle(V(-0.5, 0.02, 0), 0.3, 'xz', 16));
      const top = [], bot = []; for (let i = 0; i <= 8; i++) { const x = -0.5 + i * 0.15, w = Math.sin(i * 0.8) * 0.08; top.push(V(x, 2.55 + w, w)); bot.push(V(x, 1.75 + w, w)); }
      o.poly(top).poly(bot).line(top[8], bot[8]);
    } else if (k === 'hackathon') { // a laptop on a table, with a clock
      table(); box(o, 1.0, 0.04, 0.65, V(0, 0.85, 0.05)); o.poly([V(-0.5, 0.87, -0.27), V(-0.5, 1.5, -0.4), V(0.5, 1.5, -0.4), V(0.5, 0.87, -0.27)]);
      o.poly(circle(V(0, 2.3, -1.4), 0.35, 'xy', 28)); o.line(V(0, 2.3, -1.4), V(0, 2.55, -1.4)).line(V(0, 2.3, -1.4), V(0.18, 2.3, -1.4));
    } else if (k === 'bootcamp') { // a tent
      o.poly([V(-1, 0, 0.7), V(0, 1.5, 0.7), V(1, 0, 0.7)]).poly([V(-1, 0, -0.7), V(0, 1.5, -0.7), V(1, 0, -0.7)]).line(V(0, 1.5, 0.7), V(0, 1.5, -0.7));
      o.line(V(-1, 0, 0.7), V(-1, 0, -0.7)).line(V(1, 0, 0.7), V(1, 0, -0.7)).poly([V(-0.3, 0, 0.7), V(0, 0.8, 0.7), V(0.3, 0, 0.7)]);
    } else if (k === 'trip') { // a map pin over a folded map
      o.poly([V(-1, 0.01, -0.6), V(-0.35, 0.01, -0.5), V(0.3, 0.01, -0.6), V(1, 0.01, -0.5), V(1, 0.01, 0.6), V(0.3, 0.01, 0.5), V(-0.35, 0.01, 0.6), V(-1, 0.01, 0.5)], true);
      o.line(V(-0.35, 0.01, -0.5), V(-0.35, 0.01, 0.6)).line(V(0.3, 0.01, -0.6), V(0.3, 0.01, 0.5));
      const pin = circle(V(0, 1.55, 0), 0.38, 'xy', 24, -0.25 * Math.PI, 1.25 * Math.PI); o.poly([V(0, 0.4, 0), ...pin, V(0, 0.4, 0)]); o.poly(circle(V(0, 1.55, 0), 0.13, 'xy', 14));
    } else if (k === 'a call') { // a phone, propped up, talking
      table(); o.poly([V(-0.25, 0.83, 0), V(0.25, 0.83, 0), V(0.25, 1.75, -0.15), V(-0.25, 1.75, -0.15)], true); o.line(V(-0.08, 0.95, -0.02), V(0.08, 0.95, -0.02));
      bubble(0.75, 2.2, 0.4, 0.22, -1);
    } else if (k === 'workshop') { // a VR headset on a stand
      o.line(V(0, 0, 0), V(0, 1.2, 0)); o.poly(circle(V(0, 0.01, 0), 0.35, 'xz', 16));
      box(o, 1.0, 0.45, 0.45, V(0, 1.45, 0)); o.poly(circle(V(-0.22, 1.45, 0.23), 0.13, 'xy', 14)).poly(circle(V(0.22, 1.45, 0.23), 0.13, 'xy', 14));
      o.poly(circle(V(0, 1.5, -0.35), 0.55, 'xz', 24, Math.PI, TAU));
    } else if (k === 'meetup') { // two people talking
      bubble(-0.5, 2.0, 0.35, 0.2, 1); bubble(0.5, 2.5, 0.35, 0.2, -1);
      for (const x of [-0.6, 0.6]) { o.poly(circle(V(x, 1.35, 0), 0.18, 'xy', 18)); o.line(V(x, 1.17, 0), V(x, 0.6, 0)).line(V(x, 0.6, 0), V(x - 0.15, 0, 0)).line(V(x, 0.6, 0), V(x + 0.15, 0, 0)).line(V(x - 0.25, 0.95, 0), V(x + 0.25, 0.95, 0)); }
    } else if (k === 'event') { // a microphone on a stand under a spotlight
      o.poly(circle(V(0, 0.01, 0), 0.35, 'xz', 16)); o.line(V(0, 0, 0), V(0, 1.45, 0)).line(V(0, 1.45, 0), V(0.25, 1.7, 0));
      o.poly(circle(V(0.3, 1.82, 0), 0.12, 'xy', 14)); o.poly(circle(V(0, 0.01, 0), 1.0, 'xz', 32));
      o.line(V(0, CH - 0.05, 0), V(-0.9, 0.01, 0)).line(V(0, CH - 0.05, 0), V(0.9, 0.01, 0));
    } else { // work: a desk with a screen
      table(); o.poly([V(-0.6, 1.05, -0.25), V(0.6, 1.05, -0.25), V(0.6, 1.8, -0.25), V(-0.6, 1.8, -0.25)], true); o.line(V(0, 0.83, -0.25), V(0, 1.05, -0.25));
      o.poly([V(-0.4, 0.84, 0.1), V(0.4, 0.84, 0.1), V(0.4, 0.84, 0.3), V(-0.4, 0.84, 0.3)], true);
      o.poly([V(-0.4, 1.2, -0.24), V(-0.1, 1.5, -0.24), V(0.1, 1.35, -0.24), V(0.4, 1.65, -0.24)]);
    }
    return o;
  };
  // A room you walk into: the door's story is written on pages pinned to the back wall, its photos hang on the side
  // walls in their own shape, and one drawn thing stands in the corner. Built the first time its door opens.
  const DEP = 7.5, RW = 4;
  const PAGE_W = 1000, PAGE_H = 1300, PM = 84;
  const wrap = (x, text, maxW) => {
    const words = text.split(/\s+/), lines = []; let line = '';
    for (const w of words) { const t = line ? line + ' ' + w : w; if (x.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; }
    if (line) lines.push(line); return lines;
  };
  // the section's real text, in order, as blocks to set on paper
  const blocksOf = (sec) => {
    const out = [];
    sec.querySelectorAll('.ba-door-n, h2, h3, p, li, blockquote, .ba-facts > div').forEach((el) => {
      if (el.closest('.ba-photos, .wk-dotmark')) return;
      const isFact = el.matches('.ba-facts > div');
      if (el.tagName !== 'BLOCKQUOTE' && el.parentElement.closest('blockquote')) return;
      if (!isFact && el.parentElement.closest('.ba-facts')) return;
      if (el.matches('.ba-door-n')) out.push({ t: 'kick', a: el.firstChild.textContent.trim().toUpperCase(), b: el.querySelector('span')?.textContent.trim() || '' });
      else if (el.tagName === 'H2') out.push({ t: 'title', a: el.textContent.trim() });
      else if (el.tagName === 'H3') out.push({ t: 'sub', a: el.textContent.trim() });
      else if (el.tagName === 'BLOCKQUOTE') out.push({ t: 'quote', a: el.querySelector('p')?.textContent.trim() || '', b: el.querySelector('cite')?.textContent.trim() || '' });
      else if (el.matches('.ba-facts > div')) out.push({ t: 'fact', a: el.querySelector('dt').textContent.trim(), b: el.querySelector('dd').textContent.trim() });
      else if (el.tagName === 'LI') out.push({ t: 'li', a: el.textContent.trim(), n: el.parentElement.tagName === 'OL' ? [...el.parentElement.children].indexOf(el) + 1 : 0 });
      else if (el.tagName === 'P' && el.textContent.trim()) out.push({ t: 'p', a: el.textContent.trim(), mute: el.matches('.ba-team, .ba-see, .ba-when, .ba-story-end') });
    });
    return out;
  };
  const makePages = (sec) => {
    const pages = []; let c, x, y;
    const page = () => {
      c = document.createElement('canvas'); c.width = PAGE_W; c.height = PAGE_H; x = c.getContext('2d');
      x.fillStyle = '#fff'; x.fillRect(0, 0, PAGE_W, PAGE_H); x.textBaseline = 'alphabetic'; y = PM; pages.push(c);
    };
    const room = (h) => { if (y + h > PAGE_H - PM) page(); };
    const lines = (text, font, lh, color, indent = 0, gapAfter = 0) => {
      x.font = font; for (const l of wrap(x, text, PAGE_W - PM * 2 - indent)) { room(lh); x.font = font; x.fillStyle = color; x.fillText(l, PM + indent, y + lh * 0.78); y += lh; }
      y += gapAfter;
    };
    page();
    for (const bl of blocksOf(sec)) {
      if (bl.t === 'kick') { x.font = '500 22px Outfit'; x.letterSpacing = '3px'; x.fillStyle = '#1F1F1F'; x.fillText(bl.a, PM, y + 22); const w = x.measureText(bl.a).width; x.letterSpacing = '0px'; x.fillRect(PM + w + 18, y + 14, 56, 1.5); x.font = '400 24px Outfit'; x.fillStyle = '#6B6B6B'; x.fillText(bl.b, PM + w + 92, y + 22); y += 56; }
      else if (bl.t === 'title') { room(200); lines(bl.a, '250 80px Canela, Georgia, serif', 86, '#1F1F1F', 0, 34); }
      else if (bl.t === 'sub') { room(140); y += 18; lines(bl.a, '250 46px Canela, Georgia, serif', 54, '#1F1F1F', 0, 14); }
      else if (bl.t === 'p') lines(bl.a, '300 30px Outfit', 47, bl.mute ? '#6B6B6B' : '#2B2B2B', 0, 22);
      else if (bl.t === 'li') {
        room(46); x.fillStyle = '#1F1F1F';
        if (bl.n) { x.strokeStyle = bl.n ? '#1F1F1F' : '#0080FF'; x.lineWidth = 1.5; x.beginPath(); x.arc(PM + 14, y + 22, 14, 0, Math.PI * 2); x.stroke(); x.font = '400 16px Outfit'; x.textAlign = 'center'; x.fillText(String(bl.n), PM + 14, y + 28); x.textAlign = 'left'; }
        else x.fillRect(PM, y + 23, 18, 1.5);
        lines(bl.a, '300 28px Outfit', 44, '#2B2B2B', 46, 10);
      } else if (bl.t === 'quote') {
        y += 10; const y0 = y; lines(bl.a, '250 38px Canela, Georgia, serif', 48, '#1F1F1F', 30, 4); lines(bl.b, '400 21px Outfit', 32, '#6B6B6B', 30, 0);
        x.fillStyle = '#0080FF'; x.fillRect(PM, Math.max(PM, y0), 2, y - Math.max(PM, y0)); y += 30;
      } else if (bl.t === 'fact') {
        room(120); x.fillStyle = '#1F1F1F'; x.fillRect(PM, y, PAGE_W - PM * 2, 1.5); y += 16;
        lines(bl.a, '250 46px Canela, Georgia, serif', 54, '#1F1F1F', 0, 0); lines(bl.b, '300 24px Outfit', 34, '#6B6B6B', 0, 22);
      }
    }
    if (pages.length > 1) pages.forEach((p, i) => { const q = p.getContext('2d'); q.font = '400 20px Outfit'; q.fillStyle = '#9A9A9A'; q.textAlign = 'right'; q.fillText((i + 1) + ' / ' + pages.length, PAGE_W - PM, PAGE_H - 44); });
    return pages;
  };

  const rooms = new Map();
  const buildRoom = (d) => {
    if (rooms.has(d.k)) return rooms.get(d.k);
    const th = -d.side * Math.PI / 2;
    const g = new T.Group(); g.position.set(d.side * CW, 0, d.z); g.rotation.y = th; corridor.add(g);
    const lineMats = [], planeMats = [], items = [];
    const sk = new Sketch(), wd = 0.9;
    // the box: floor, ceiling, the corners, the doorway in the front wall, planks
    sk.poly([V(-RW, 0, 0), V(-RW, 0, -DEP), V(RW, 0, -DEP), V(RW, 0, 0)]).poly([V(-RW, CH, 0), V(-RW, CH, -DEP), V(RW, CH, -DEP), V(RW, CH, 0)]);
    for (const xx of [-RW, RW]) sk.line(V(xx, 0, -DEP), V(xx, CH, -DEP)).line(V(xx, 0, 0), V(xx, CH, 0));
    sk.line(V(-RW, 0, 0), V(-wd, 0, 0)).line(V(wd, 0, 0), V(RW, 0, 0)).line(V(-RW, CH, 0), V(RW, CH, 0));
    sk.poly([V(-wd, 0, 0), V(-wd, 3, 0), V(wd, 3, 0), V(wd, 0, 0)]);
    const lightSk = new Sketch();
    for (let xx = -RW + 0.6; xx < RW; xx += 0.6) lightSk.line(V(xx, 0, 0), V(xx, 0, -DEP));
    { const a = circle(V(0, CH - 0.45, -DEP / 2), 0.36, 'xz', 28), b2 = circle(V(0, CH - 0.22, -DEP / 2), 0.08, 'xz', 12); sk.line(V(0, CH, -DEP / 2), V(0, CH - 0.45, -DEP / 2)).poly(a); for (let k = 0; k < 28; k += 7) sk.line(a[k], b2[Math.round(k / 28 * 12)]); }
    const boxMat = lineMat({ far: 40, opacity: 0, draw: 1 }), lightMat = lineMat({ far: 40, opacity: 0, draw: 1 });
    g.add(sk.build(boxMat), lightSk.build(lightMat, { passes: 1 })); lineMats.push([boxMat, 1], [lightMat, 0.3]);
    // one drawn thing in the near corner, for what this door is
    const om = lineMat({ far: 40, opacity: 0, draw: 1 }), obj = thing(d.kind).build(om);
    obj.position.set(RW - 1.0, 0, -DEP + 1.0); obj.rotation.y = -0.6; obj.scale.setScalar(0.7); g.add(obj); lineMats.push([om, 1]);
    // a pinned item: a plane with a drawn frame round it; clicking it walks you up to it
    const pin = (tex, w, h, pos, rotY, view, tip) => {
      const m = photoMat(); m.uniforms.uFar.value = 40; m.uniforms.uNear.value = 18; if (tex) m.uniforms.map.value = tex;
      const mesh = plane(m, w, h); mesh.position.copy(pos); mesh.rotation.y = rotY; g.add(mesh); planeMats.push([m, tex ? 1 : 0]);
      const fs = new Sketch(), hw = w / 2 + 0.08, hh = h / 2 + 0.08;
      fs.poly([V(-hw, -hh, 0), V(hw, -hh, 0), V(hw, hh, 0), V(-hw, hh, 0)], true);
      const fm = lineMat({ far: 40, opacity: 0, draw: 1 }), fl = fs.build(fm, { passes: 1 }); fl.position.copy(pos); fl.rotation.y = rotY; g.add(fl); lineMats.push([fm, 1]);
      g.updateMatrixWorld(true); fl.updateMatrixWorld(true);
      const item = { mesh, mats: [fm], samples: fs.samples(300).map((p) => p.applyMatrix4(fl.matrixWorld)), tip, view, mat: m, onClick: () => lookAtItem(item) };
      items.push(item); return item;
    };
    // the story, on pages along the back wall
    const pages = makePages(d.sec), n = pages.length;
    const pw0 = 1.75, gap = 0.35, sc = Math.min(1, (RW * 2 - 0.9) / (n * pw0 + (n - 1) * gap)), pw = pw0 * sc, ph = pw * PAGE_H / PAGE_W;
    pages.forEach((cv, i) => {
      const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
      const px = (i - (n - 1) / 2) * (pw + gap * sc), py = Math.max(ph / 2 + 0.35, 2.05);
      pin(t, pw, ph, V(px, py, -DEP + 0.02), 0, { p: V(px, py, -DEP + 0.02 + ph * 1.2 + 0.3), y: 0 }, { name: 'Page ' + (i + 1) + (n > 1 ? ' of ' + n : ''), quip: 'Click to read it close up.' });
    });
    // the photos, in their own shape, on the side walls
    const imgs = [...d.sec.querySelectorAll('.ba-photos img')];
    const per = Math.max(1, Math.ceil(imgs.length / 2)), span = DEP - 2.4, step = span / per;
    imgs.forEach((img, i) => {
      const wall = i % 2 ? 1 : -1, j = Math.floor(i / 2), a = (+img.getAttribute('width') || 4) / (+img.getAttribute('height') || 3);
      let w = Math.min(2.1, step - 0.45), h = w / a; if (h > 1.9) { h = 1.9; w = h * a; }
      const zc = -1.6 - step * (j + 0.5), pos = V(wall * (RW - 0.02), 1.95, zc);
      const it = pin(null, w, h, pos, -wall * Math.PI / 2, { p: V(wall * (RW - Math.max(h * 1.2, w * 0.75) - 0.2), 1.95, zc), y: -wall * Math.PI / 2 }, { name: img.getAttribute('alt'), quip: 'Click to look closer.' });
      photoTex(img.getAttribute('src')).then((t) => { if (!t) return; it.mat.uniforms.map.value = t; const e = planeMats.find((q) => q[0] === it.mat); e[1] = 1; if (R.k === d.k) gsap.to(it.mat.uniforms.uOpacity, { value: 1, duration: 0.8 }); });
    });
    if (!imgs.length) for (const wall of [-1, 1]) { // no photos yet: a frame waiting for one
      const zc = -DEP / 2, x0 = wall * (RW - 0.02), fs = new Sketch();
      fs.poly([V(x0, 1.2, zc - 1), V(x0, 2.6, zc - 1), V(x0, 2.6, zc + 1), V(x0, 1.2, zc + 1)], true);
      const fm = lineMat({ far: 40, opacity: 0, draw: 1 }); g.add(fs.build(fm, { passes: 1 })); lineMats.push([fm, 1]);
      const tl = label(jokes[jk++ % jokes.length], '400 56px Outfit', 0.22, { far: 40 }); tl.mesh.position.set(x0 - wall * 0.01, 1.9, zc); tl.mesh.rotation.y = -wall * Math.PI / 2; g.add(tl.mesh); planeMats.push([tl.mat, 1]);
    }
    const r = { d, g, th, lineMats, planeMats, items };
    rooms.set(d.k, r); return r;
  };
  const fadeRoom = (r, on, dur = 0.9) => {
    r.lineMats.forEach(([m, o]) => gsap.to(m.uniforms.uOpacity, { value: on ? o : 0, duration: dur, overwrite: 'auto' }));
    r.planeMats.forEach(([m, o]) => gsap.to(m.uniforms.uOpacity, { value: on ? o : 0, duration: dur, overwrite: 'auto' }));
  };
  const R = { k: -1, p: new T.Vector3(), pT: new T.Vector3(), yaw: 0, yawT: 0, rw: 0, focus: null, pull: 0 };
  function lookAtItem(it) {
    if (R.focus === it) { R.focus = null; return; }
    R.focus = it; hover(null);
  }

  // the years, painted on the floor where each one starts
  let lastYear = '';
  doors.forEach((d) => {
    const y = d.sec.dataset.year || ''; if (!y || y === lastYear) return; lastYear = y;
    const t = label(y === 'now' ? 'Now' : y, '250 160px Canela', 1.3, { far: 34 });
    t.mesh.rotation.x = -Math.PI / 2; t.mesh.position.set(0, 0.012, d.z + 3); corridor.add(t.mesh); frameMats.push(t.mat);
  });

  // the end: double doors under the footer's line, which open back onto the start
  const endSk = new Sketch(), ew = 1.5, eh = 3.2;
  endSk.poly([V(-ew, 0, END), V(-ew, eh, END), V(ew, eh, END), V(ew, 0, END)]);
  endSk.poly([V(-ew - 0.14, 0, END), V(-ew - 0.14, eh + 0.14, END), V(ew + 0.14, eh + 0.14, END), V(ew + 0.14, 0, END)]);
  endSk.line(V(-CW, CH, END), V(CW, CH, END)).line(V(-CW, 0, END), V(-ew - 0.14, 0, END)).line(V(ew + 0.14, 0, END), V(CW, 0, END)).line(V(-CW, 0, END), V(-CW, CH, END)).line(V(CW, 0, END), V(CW, CH, END));
  const endMat = lineMat({ far: 60 }); corridor.add(endSk.build(endMat));
  const endLeaves = [-1, 1].map((s) => {
    const g = new T.Group(); g.position.set(s * ew, 0, END + 0.01); corridor.add(g);
    const l = new Sketch();
    l.poly([V(0, 0.02, 0), V(0, eh - 0.03, 0), V(-s * (ew - 0.03), eh - 0.03, 0), V(-s * (ew - 0.03), 0.02, 0)], true);
    l.poly([V(-s * 0.25, 0.4, 0), V(-s * 0.25, eh - 0.4, 0), V(-s * (ew - 0.3), eh - 0.4, 0), V(-s * (ew - 0.3), 0.4, 0)], true);
    l.line(V(-s * (ew - 0.15), 1.3, 0), V(-s * (ew - 0.15), 1.8, 0));
    const m = lineMat({ far: 60 }); g.add(l.build(m));
    return { g, m, s };
  });
  const codeText = document.querySelector('.ba-loop code')?.textContent.trim() || 'while (designing) { look(); make(); look(); }';
  const code = label(codeText, '400 64px ui-monospace, Consolas, monospace', 0.2, { far: 60 });
  code.mesh.position.set(0, eh + 0.45, END + 0.02); corridor.add(code.mesh);

  const hallDust = new Dust(corridor, 520, () => ({ x0: -CW + 0.2, x1: CW - 0.2, y0: 0.2, y1: CH - 0.3, z0: camera.position.z - 22, z1: camera.position.z + 1 }));
  const corridorMats = [hallMat, hallLightMat, endMat, code.mat, ...doors.flatMap((d) => d.mats), ...frameMats, ...endLeaves.map((l) => l.m)];
  const corridorLines = [hallMat, hallLightMat, endMat, ...doors.flatMap((d) => d.mats.filter((m) => m.uniforms.uDraw)), ...doors.map((d) => d.arMat), ...frameMats.filter((m) => m.uniforms.uDraw), ...endLeaves.map((l) => l.m)];
  const corridorPlanes = () => [code.mat, ...doors.flatMap((d) => d.mats.filter((m) => !m.uniforms.uDraw)), ...frameMats.filter((m) => !m.uniforms.uDraw), ...photos.filter((p) => p.mat.uniforms.map.value).map((p) => p.mat)];
  corridorLines.forEach((m) => { m.userData.o = m.uniforms.uOpacity.value; });
  const fadeCorridor = (on, dur = 0.9) => {
    corridorLines.forEach((m) => gsap.to(m.uniforms.uOpacity, { value: on ? m.userData.o : 0, duration: dur, overwrite: 'auto' }));
    corridorPlanes().forEach((m) => gsap.to(m.uniforms.uOpacity, { value: on ? 1 : 0, duration: dur, overwrite: 'auto' }));
    gsap.to(hallDust.mat.uniforms.uOpacity, { value: on ? 0.4 : 0, duration: dur });
  };

  /* ================================================================== the HUD and the HTML around the world */
  const hud = document.createElement('div');
  hud.className = 'ba-hud';
  hud.innerHTML = '<p class="ba-hint" aria-live="polite"></p><div class="ba-hud-btns"><button type="button" class="ba-hud-btn" data-act="trophies" aria-expanded="false"></button><button type="button" class="ba-hud-btn" data-act="sound" aria-pressed="false">Sound off</button><button type="button" class="ba-hud-btn" data-act="text" hidden>Read it as text</button><button type="button" class="ba-hud-btn" data-act="out" hidden>Back to the corridor</button><button type="button" class="ba-hud-btn" data-act="book" hidden>Close the book</button><button type="button" class="ba-hud-btn" data-act="plain">Read it as a page</button></div><ul class="ba-trophies" hidden></ul>';
  document.body.appendChild(hud);
  const hint = hud.querySelector('.ba-hint');
  const setHint = (t) => { if (hint.textContent !== t) hint.textContent = t; };
  hud.querySelector('[data-act="plain"]').addEventListener('click', () => { sessionStorage.setItem('ba-plain', '1'); location.reload(); });
  hud.querySelector('[data-act="book"]').addEventListener('click', () => closeBook());
  const bookBtn = hud.querySelector('[data-act="book"]');
  const textBtn = hud.querySelector('[data-act="text"]'), outBtn = hud.querySelector('[data-act="out"]');
  textBtn.addEventListener('click', () => showText()); outBtn.addEventListener('click', () => closePanel());
  const roomBtns = (on) => { textBtn.hidden = outBtn.hidden = !on; bookBtn.hidden = on; };

  /* ------------------------------------------------------------------ trophies (Claude's names, for Abhishek's review) */
  const TROPHIES = [
    ['book', 'Opened the sketchbook'],
    ['wave', 'Waved back'],
    ['dragon', 'Met the dragon'],
    ['vr', 'Learned VR in a week'],
    ['404', '404: Trophy Not Found'],
    ['all', 'Opened every door'],
    ['loop', 'Went round the loop'],
  ];
  const opened = new Set();
  let got = new Set(); try { got = new Set(JSON.parse(localStorage.getItem('ba-trophies') || '[]')); } catch (e) {}
  const tBtn = hud.querySelector('[data-act="trophies"]'), tList = hud.querySelector('.ba-trophies');
  const toast = document.createElement('div'); toast.className = 'ba-toast'; toast.setAttribute('role', 'status'); document.body.appendChild(toast);
  const drawTrophies = () => {
    tBtn.textContent = 'Trophies ' + got.size + '/' + TROPHIES.length;
    tList.innerHTML = TROPHIES.map(([id, name]) => '<li class="' + (got.has(id) ? 'is-got' : '') + '">' + (got.has(id) ? name : '? ? ?') + '</li>').join('');
  };
  function award(id) {
    if (got.has(id)) return;
    got.add(id); try { localStorage.setItem('ba-trophies', JSON.stringify([...got])); } catch (e) {}
    drawTrophies(); snd.chime();
    toast.textContent = 'Trophy: ' + TROPHIES.find((t) => t[0] === id)[1];
    gsap.killTweensOf(toast); gsap.fromTo(toast, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' }); gsap.to(toast, { opacity: 0, duration: 0.6, delay: 3 });
  }
  function checkTrophies(d) {
    const id = d.sec.id;
    if (id === 'com') award('dragon');
    if (id === 'sih') award('vr');
    if (id === 'not-found') award('404');
    if (opened.size === doors.length) award('all');
  }
  tBtn.addEventListener('click', () => { const open = tList.hidden; tList.hidden = !open; tBtn.setAttribute('aria-expanded', String(open)); });
  drawTrophies();

  /* ------------------------------------------------------------------ sound: off until asked for, all made here, no files */
  const snd = (() => {
    let ctx = null, on = false, noiseBuf = null;
    try { on = localStorage.getItem('ba-sound') === '1'; } catch (e) {}
    const start = () => {
      if (ctx) return ctx.state === 'suspended' && ctx.resume();
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    };
    const noise = (dur, type, f0, f1, vol) => {
      if (!on || !ctx) return;
      const t = ctx.currentTime, n = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
      n.buffer = noiseBuf; fl.type = type; fl.frequency.setValueAtTime(f0, t); fl.frequency.exponentialRampToValueAtTime(f1, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      n.connect(fl).connect(g).connect(ctx.destination); n.start(t, Math.random() * 0.5); n.stop(t + dur + 0.05);
    };
    const tone = (f, dur, vol, at = 0, type = 'sine', f1) => {
      if (!on || !ctx) return;
      const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur + 0.05);
    };
    const btn = hud.querySelector('[data-act="sound"]');
    const show = () => { btn.textContent = on ? 'Sound on' : 'Sound off'; btn.setAttribute('aria-pressed', String(on)); };
    btn.addEventListener('click', () => { on = !on; try { localStorage.setItem('ba-sound', on ? '1' : '0'); } catch (e) {} if (on) start(); show(); });
    if (on) addEventListener('pointerdown', start, { once: true });
    show();
    return {
      step: () => noise(0.09, 'lowpass', 900, 300, 0.05),                       // a soft footstep on paper
      page: () => noise(0.7, 'bandpass', 2500, 600, 0.08),                      // the cover turning
      door: (shut) => shut ? (tone(90, 0.18, 0.12, 0, 'triangle'), noise(0.12, 'lowpass', 600, 200, 0.06)) : (tone(160, 0.6, 0.03, 0, 'sawtooth', 110), noise(0.5, 'bandpass', 1200, 500, 0.03)),
      whoosh: () => noise(0.8, 'lowpass', 300, 3000, 0.06),
      chime: () => { tone(880, 0.6, 0.06); tone(1320, 0.8, 0.05, 0.12); },
    };
  })();

  const tip = document.createElement('div');
  tip.className = 'ba-tip'; tip.setAttribute('aria-hidden', 'true');
  document.body.appendChild(tip);

  const flash = document.createElement('div');
  flash.className = 'ba-flash'; flash.setAttribute('aria-hidden', 'true');
  document.body.appendChild(flash);

  // each door's text becomes a panel with a close button
  doorSecs.forEach((sec, k) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'ba-close'; b.textContent = 'Back to the room';
    b.addEventListener('click', () => { hideText(); renderer.domElement.focus?.(); });
    sec.prepend(b);
    sec.querySelector('h2').setAttribute('tabindex', '-1');
  });

  /* ================================================================== state and moves */
  const S = { mode: 'front', walk: 0, walkT: 0, yaw: 0, yawT: 0, look: 0, tilt: 0, camX: 0, camXT: 0, focus: -1, open: -1, busy: false, loops: 0, frontPull: 0 };
  const look = new T.Vector3(0, 0, 0.8);
  const camFront = { x: 0, y: 12.5, z: 12.8, lx: 0, ly: 0, lz: 0.9 };
  const pointer = new T.Vector2(-9, -9), ptr = { x: 0, y: 0 }, ps = { x: 0, y: 0 }; // ps: the pointer, smoothed, for the camera
  let scene = front;

  function openBook(then) {
    if (S.mode !== 'front' || S.busy) return;
    S.busy = true; hover(null); snd.page(); award('book');
    const tl = gsap.timeline({ onComplete: () => { S.busy = false; then && then(); } });
    tl.to(hinge.rotation, { z: Math.PI, x: 0, duration: 1.5, ease: 'power2.inOut' }, 0)
      .add(() => root.classList.add('ba-opening'), 0)
      .to([bandMat.uniforms.uOpacity, logoMat?.uniforms.uOpacity, nameL.mat.uniforms.uOpacity, frameMat.uniforms.uOpacity].filter(Boolean), { value: 0, duration: 0.4 }, 0)
      .to(stickers, { opacity: 0, duration: 0.5 }, 0.5)
      .to(ruleMat.uniforms.uOpacity, { value: 0.55, duration: 0.6 }, 0.7)
      .fromTo(pageMat.uniforms.uDraw, { value: 0 }, { value: 1, duration: 1.1, ease: 'power1.inOut' }, 0.8)
      .to(camFront, { x: 0, y: 3.0, z: 1.5, lx: 0, ly: 0, lz: 0.05, duration: 1.4, ease: 'power3.inOut' }, 1.5)
      .to(frontDust.mat.uniforms.uOpacity, { value: 0, duration: 0.6 }, 1.5)
      .to(flash, { opacity: 1, duration: 0.35, ease: 'power1.in' }, 2.6)
      .add(() => enterCorridor(), 2.95)
      .to(flash, { opacity: 0, duration: 0.6, ease: 'power1.out' }, 3.0);
  }

  function enterCorridor() {
    S.mode = 'corridor'; scene = corridor;
    S.walk = S.walkT = 0; S.yaw = S.yawT = 0; S.camX = S.camXT = 0; S.focus = -1;
    root.classList.add('ba-in'); bookBtn.hidden = false;
    corridorMats.forEach((m) => { if (m.uniforms.uDraw) m.uniforms.uDraw.value = 0; else m.uniforms.uOpacity.value = 0; });
    corridorMats.forEach((m, i) => {
      if (m.uniforms.uDraw) gsap.to(m.uniforms.uDraw, { value: 1, duration: 1.6, delay: 0.1 + (i % 6) * 0.08, ease: 'power1.inOut' });
      else gsap.to(m.uniforms.uOpacity, { value: 1, duration: 0.8, delay: 1 });
    });
    gsap.fromTo(hallDust.mat.uniforms.uOpacity, { value: 0 }, { value: 0.4, duration: 1.4, delay: 0.6 });
  }

  function closeBook() {
    if (S.mode !== 'corridor' || S.busy) return;
    closePanel(true);
    S.busy = true;
    gsap.timeline({ onComplete: () => { S.busy = false; } })
      .to(flash, { opacity: 1, duration: 0.3 })
      .add(() => {
        S.mode = 'front'; scene = front; root.classList.remove('ba-in'); bookBtn.hidden = true;
        Object.assign(camFront, { x: 0, y: 3.0, z: 1.5, lx: 0, ly: 0, lz: 0.05 });
      })
      .to(flash, { opacity: 0, duration: 0.5 })
      .to(camFront, { x: 0, y: 12.5, z: 12.8, lx: 0, ly: 0, lz: 0.9, duration: 1.3, ease: 'power3.inOut' }, '<')
      .to(hinge.rotation, { z: 0, duration: 1.3, ease: 'power2.inOut' }, '-=0.6')
      .to(ruleMat.uniforms.uOpacity, { value: 0, duration: 0.4 }, '<')
      .to([bandMat.uniforms.uOpacity, logoMat?.uniforms.uOpacity, nameL.mat.uniforms.uOpacity, frameMat.uniforms.uOpacity].filter(Boolean), { value: 1, duration: 0.5 }, '-=0.3')
      .add(() => root.classList.remove('ba-opening'), '<')
      .to(stickers, { opacity: 1, duration: 0.5 }, '<')
      .to(frontDust.mat.uniforms.uOpacity, { value: 0.5, duration: 0.6 }, '<');
  }

  function faceDoor(k) {
    const d = doors[k];
    S.focus = k;
    S.walkT = walkTo(d.z); S.yawT = -d.side * Math.PI / 2; S.camXT = -d.side * 0.9;
    doors.forEach((o) => gsap.to(o.arMat.uniforms.uDraw, { value: o.k === k ? 1 : 0, duration: o.k === k ? 0.8 : 0.3, delay: o.k === k ? 0.5 : 0 }));
  }
  function unfocus() {
    if (S.focus < 0) return;
    S.focus = -1; S.yawT = 0; S.camXT = 0;
    doors.forEach((o) => gsap.to(o.arMat.uniforms.uDraw, { value: 0, duration: 0.3 }));
  }
  function clickDoor(k) {
    if (S.open >= 0) return;
    if (S.focus === k) openPanel(k); else faceDoor(k);
  }
  // open a door and walk through it into its room
  function openPanel(k) {
    const d = doors[k], r = buildRoom(d);
    S.open = k; R.k = k; R.focus = null; R.pull = 0;
    hover(null); snd.door(); opened.add(k); checkTrophies(d);
    gsap.to(d.leaf.rotation, { y: -d.side * 1.35, duration: 1.1, ease: 'power2.inOut' });
    // start where the corridor camera is, in the room's own frame, and walk in slowly
    r.g.updateMatrixWorld(true);
    R.p.copy(r.g.worldToLocal(camera.position.clone())); R.yaw = (S.yaw + S.look) - r.th; R.yawT = 0; R.rw = -R.p.z; R.rwT = 1.3;
    S.mode = 'room'; hits.room = r.items;
    setTimeout(() => { if (S.open === k) { fadeCorridor(false, 1.2); fadeRoom(r, true, 1.4); } }, 500);
    d.sec.classList.add('is-room'); roomBtns(true);
    setTimeout(() => d.sec.querySelector('h2').focus({ preventScroll: true }), 50);
    setNav(k);
  }
  // step back out into the corridor, facing the door, and shut it
  function closePanel(quiet) {
    if (S.open < 0) return;
    const k = S.open, d = doors[k], r = rooms.get(k);
    hideText(); R.focus = null; S.busy = true; hover(null);
    fadeRoom(r, false, 0.9); fadeCorridor(true, 1.0);
    R.rwT = -(CW + 0.9); R.yawT = 0;
    d.sec.classList.remove('is-room'); roomBtns(false);
    const finish = () => {
      // hand back to the corridor from exactly where the camera is, so nothing jumps
      S.mode = 'corridor'; S.open = -1; S.busy = false; R.k = -1; S.focus = k;
      S.walk = 4 - camera.position.z; S.walkT = walkTo(d.z); S.camX = camera.position.x; S.camXT = -d.side * 0.9;
      S.yaw = camera.rotation.y; S.yawT = -d.side * Math.PI / 2; S.look = 0; S.tilt = 0;
      gsap.to(d.leaf.rotation, { y: 0, duration: 0.8, ease: 'power2.inOut' }); snd.door(true);
      if (!quiet) renderer.domElement.focus?.();
    };
    if (quiet) { fadeRoom(r, false, 0.01); fadeCorridor(true, 0.01); finish(); } else setTimeout(finish, 1700);
  }
  // the same story as plain text, over the room, for anyone who would rather read it that way
  function showText() { if (S.open < 0) return; const d = doors[S.open]; d.sec.classList.add('is-open'); root.classList.add('ba-panel'); d.sec.scrollTop = 0; setTimeout(() => d.sec.querySelector('h2').focus({ preventScroll: true }), 50); }
  function hideText() { doorSecs.forEach((sec) => sec.classList.remove('is-open')); root.classList.remove('ba-panel'); }
  // the header's years walk to that year's first door and open it
  const navLinks = [...document.querySelectorAll('.wk-chapters a')];
  const navAt = navLinks.map((a) => doorSecs.findIndex((sec) => '#' + sec.id === a.getAttribute('href')));
  const setNav = (k) => navLinks.forEach((a, i) => a.classList.toggle('is-on', k >= 0 && navAt[i] <= k && (i === navLinks.length - 1 || k < navAt[i + 1])));
  setNav(-1);
  function goDoor(k) {
    if (k < 0) return;
    const go = () => {
      if (S.open >= 0) closePanel(true);
      const far = Math.abs(S.walk - walkTo(doors[k].z)) > 14;
      const arrive = () => { faceDoor(k); setTimeout(() => { if (S.focus === k && S.open < 0) openPanel(k); }, 1600); };
      if (!far) return arrive();
      gsap.timeline().to(flash, { opacity: 1, duration: 0.35 }).add(() => { faceDoor(k); S.walk = S.walkT; S.yaw = S.yawT; S.camX = S.camXT; }).to(flash, { opacity: 0, duration: 0.5 }).add(() => setTimeout(() => { if (S.focus === k && S.open < 0) openPanel(k); }, 700));
    };
    if (S.mode === 'front') openBook(() => setTimeout(go, 300)); else go();
  }
  navLinks.forEach((a, i) => a.addEventListener('click', (e) => { e.preventDefault(); goDoor(navAt[i]); }));

  /* ------------------------------------------------------------------ the gesture: Observer walks the camera */
  const walk = (dy) => {
    if (S.busy) return;
    if (S.mode === 'front') {
      S.frontPull += dy;
      if (S.frontPull > 260) { S.frontPull = 0; openBook(); }
      return;
    }
    dy = Math.max(-140, Math.min(140, dy));
    if (S.mode === 'room') {
      if (root.classList.contains('ba-panel')) return;
      if (R.focus) { R.focus = null; return; }
      R.rwT = Math.min(DEP - 3.2, R.rwT + dy * 0.004);
      if (R.rwT < 0.6) { R.rwT = 0.6; R.pull -= dy; if (R.pull > 320) { R.pull = 0; closePanel(); } } else R.pull = 0;
      return;
    }
    if (S.open >= 0) return;
    if (S.focus >= 0) unfocus();
    S.walkT = Math.max(0, S.walkT + dy * 0.009); lastWheel = performance.now();
  };
  ST.observe({
    target: window, type: 'wheel', wheelSpeed: 1, tolerance: 4,
    onChange: (self) => { if (self.event.target.closest?.('.ba-door.is-open, .ba-trophies')) return; walk(self.deltaY); },
  });
  addEventListener('keydown', (e) => {
    if (e.target.closest?.('input, textarea')) return;
    if (e.key === 'Escape') { if (root.classList.contains('ba-panel')) hideText(); else if (R.focus) R.focus = null; else if (S.open >= 0) closePanel(); else unfocus(); return; }
    if (S.open >= 0) { if (['ArrowDown', 'PageDown'].includes(e.key)) walk(200); if (['ArrowUp', 'PageUp'].includes(e.key)) walk(-200); return; }
    if (['ArrowDown', 'PageDown', ' '].includes(e.key) && !e.target.closest?.('button, a')) { e.preventDefault(); walk(S.mode === 'front' ? 300 : 260); }
    if (['ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); walk(-260); }
    if (e.key === 'Enter' && S.mode === 'front' && e.target === document.body) openBook();
  });

  /* ------------------------------------------------------------------ the pointer */
  const ray = new T.Raycaster();
  let hovered = null;
  function hover(item) {
    if (item === hovered) return;
    if (hovered) { hovered.mats.forEach((m) => gsap.to(m.uniforms.uMix, { value: 0, duration: 0.5 })); hovered.onHover?.(false); }
    hovered = item;
    if (item) { item.mats.forEach((m) => gsap.to(m.uniforms.uMix, { value: 1, duration: 0.35 })); item.onHover?.(true); }
    renderer.domElement.style.cursor = item ? 'pointer' : '';
    if (item?.tip) { tip.innerHTML = '<b></b><span></span>'; tip.firstChild.textContent = item.tip.name; tip.lastChild.textContent = item.tip.quip; tip.classList.add('is-on'); }
    else tip.classList.remove('is-on');
  }
  addEventListener('pointermove', (e) => {
    pointer.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
    ptr.x = pointer.x; ptr.y = pointer.y;
    if (e.target !== renderer.domElement) pointer.set(-9, -9);
    tip.style.transform = `translate(${e.clientX + 18}px, ${e.clientY + 18}px)`;
  });
  renderer.domElement.addEventListener('pointerleave', () => { pointer.set(-9, -9); hover(null); });
  renderer.domElement.addEventListener('click', () => {
    if (S.busy) return;
    if (S.mode === 'room' && R.focus && !hovered) { R.focus = null; return; }
    if (hovered?.onClick) return hovered.onClick();
    if (hovered?.wiggle && hovered.group) gsap.fromTo(hovered.group.rotation, { z: 0 }, { z: 0.12, duration: 0.12, yoyo: true, repeat: 3, ease: 'sine.inOut', onComplete: () => { hovered && (hovered.group.rotation.z = 0); } });
    else if (S.mode === 'corridor' && S.focus >= 0 && S.open < 0) unfocus();
  });

  /* ------------------------------------------------------------------ the loop */
  let endOpen = false, lastStep = 0, lastWheel = 0;
  const LOOK_MAX = 80 * Math.PI / 180;
  const clock = new T.Clock();
  let raf = 0;
  function frame() {
    raf = requestAnimationFrame(frame);
    const t = clock.getElapsedTime(), boil = Math.floor(t * 8) / 8;
    for (const m of mats) m.uniforms.uTime.value = boil;
    // he waves when you arrive, now and then after, and whenever you point at him
    if (S.mode === 'front') {
      if (t - waveAt > 7) waveAt = t;
      const w = t - waveAt < 2.2 || hovered === boyItem;
      fore.rotation.z = w ? Math.sin((t - waveAt) * 10) * 0.55 : fore.rotation.z * 0.9;
    }

    ps.x += (ptr.x - ps.x) * 0.06; ps.y += (ptr.y - ps.y) * 0.06;
    // a room is seen a little wider than the corridor, eased in slowly as you walk through the door
    { const fovT = S.mode === 'room' ? 52 : 35; if (Math.abs(camera.fov - fovT) > 0.02) { camera.fov += (fovT - camera.fov) * 0.025; camera.updateProjectionMatrix(); } }
    if (S.mode === 'room') {
      const r = rooms.get(R.k);
      // free: stand at the walk depth and look round with the cursor; focused: walk up to the page or photo
      const ax = Math.abs(ps.x), e = Math.min(1, Math.max(0, (ax - 0.3) / 0.6)), turn = -Math.sign(ps.x) * e * e * (3 - 2 * e) * LOOK_MAX;
      R.rw += (R.rwT - R.rw) * 0.035;
      if (R.focus) { R.pT.copy(R.focus.view.p); R.yawT = R.focus.view.y; } else { R.pT.set(0, 1.7, -R.rw); R.yawT = S.busy ? 0 : turn; }
      R.p.lerp(R.pT, 0.035); R.yaw += (R.yawT - R.yaw) * 0.03;
      camera.position.copy(r.g.localToWorld(R.p.clone()));
      camera.rotation.set(R.focus ? 0 : ps.y * 0.05, r.th + R.yaw, 0, 'YXZ');
    } else if (S.mode === 'front') {
      camera.position.set(camFront.x + ps.x * 0.25, camFront.y + ps.y * 0.15, camFront.z);
      look.set(camFront.lx, camFront.ly, camFront.lz);
      camera.lookAt(look);
    } else {
      // turned far to a wall and not scrolling: step back and settle square on the nearest photo or door
      {
        const ax = Math.abs(ps.x), e = Math.min(1, Math.max(0, (ax - 0.3) / 0.6));
        if (S.focus < 0 && S.open < 0 && !S.busy) {
          S.camXT = -Math.sign(ps.x) * 1.8 * e;
          const ang = Math.abs(S.look);
          if (e > 0.55 && ang > 0.6 && performance.now() - lastWheel > 700) {
            const cz = 4 - S.walk, k = Math.max(0, Math.min(doors.length - 1, Math.round((-6 - cz) / SP)));
            const target = walkTo(doors[k].z + (CW + Math.abs(S.camX)) / Math.tan(ang));
            if (Math.abs(target - S.walkT) < SP * 0.75) S.walkT += (target - S.walkT) * 0.02;
          }
        }
      }
      S.walk += (S.walkT - S.walk) * 0.045;
      S.yaw += (S.yawT - S.yaw) * 0.035;
      S.camX += (S.camXT - S.camX) * 0.035;
      // near the end the double doors open; past them the corridor starts again
      const nearEnd = S.walk > WALK_MAX - 7;
      if (nearEnd !== endOpen) { endOpen = nearEnd; endLeaves.forEach((l) => gsap.to(l.g.rotation, { y: endOpen ? l.s * 1.35 : 0, duration: 1, ease: 'power3.out' })); }
      if (S.walk > WALK_MAX - 0.4 && !S.busy) {
        S.busy = true; S.loops++; snd.whoosh(); award('loop');
        gsap.timeline({ onComplete: () => { S.busy = false; } })
          .to(flash, { opacity: 1, duration: 0.25 })
          .add(() => { S.walk = S.walkT = 0; })
          .to(flash, { opacity: 0, duration: 0.6 });
      }
      S.walkT = Math.min(S.walkT, WALK_MAX);
      const z = 4 - S.walk;
      loadPhotos(z);
      if (Math.abs(S.walk - lastStep) > 1.3) { lastStep = S.walk; snd.step(); }
      camera.position.set(S.camX, 1.7, z); // no head bob: it only makes people queasy
      // the cursor turns the head, up to 80 degrees towards either wall, with a still zone in the middle
      const free = S.focus < 0 && S.open < 0 && !S.busy;
      const ax = Math.abs(ps.x), ease = Math.min(1, Math.max(0, (ax - 0.3) / 0.6));
      const lookT = free ? -Math.sign(ps.x) * ease * ease * (3 - 2 * ease) * LOOK_MAX : -ps.x * 0.03;
      S.look += (lookT - S.look) * 0.025; S.tilt += ((free ? ps.y * 0.05 + ease * 0.06 : ps.y * 0.02) - S.tilt) * 0.03;
      camera.rotation.set(S.tilt, S.yaw + S.look, 0, 'YXZ');
    }

    // the pointer finds one thing at a time
    if (!S.busy && (S.open < 0 || (S.mode === 'room' && !R.focus && !root.classList.contains('ba-panel'))) && pointer.x > -2) {
      ray.setFromCamera(pointer, camera);
      const list = hits[S.mode];
      const found = ray.intersectObjects(list.map((h) => h.mesh), false)[0];
      hover(found ? list.find((h) => h.mesh === found.object) : null);
    } else if (hovered) hover(null);

    if (S.mode === 'front') frontDust.update(hovered?.samples); else if (S.mode === 'corridor') hallDust.update(hovered?.samples);

    if (S.mode === 'front') setHint('Click the sketchbook, or scroll, to open it.');
    else if (S.mode === 'room' && R.focus) setHint('Click again, scroll or press Esc to step back.');
    else if (S.mode === 'room') setHint('Scroll to step in. Move the cursor to a side to look round. Click a page or a photo to look closer.');
    else if (S.focus >= 0) setHint('Click the door again to open it.');
    else if (S.loops) setHint('Round the loop ' + (S.loops === 1 ? 'once' : S.loops + ' times') + '. Keep walking, or open a door.');
    else setHint('Scroll to walk. Click a door to face it, again to open it.');

    renderer.render(scene, camera);
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) cancelAnimationFrame(raf); else { clock.getDelta(); raf = requestAnimationFrame(frame); } });

  /* ------------------------------------------------------------------ the first lines */
  root.classList.add('ba-ready');
  raf = requestAnimationFrame(frame);
  const load = document.querySelector('.ba-load');
  if (load) gsap.to(load, { opacity: 0, duration: 0.6, delay: 0.2, onComplete: () => load.remove() });
  const frontMats = [tableMat, bodyMat, bandMat, coverMat, frameMat, boyMat, ...props.flatMap((p) => p.mats.filter((m) => m.uniforms.uDraw))];
  frontMats.forEach((m, i) => gsap.fromTo(m.uniforms.uDraw, { value: 0 }, { value: 1, duration: 2.2, delay: 0.3 + i * 0.09, ease: 'power1.inOut' }));
  gsap.to([nameL.mat.uniforms.uOpacity, logoMat?.uniforms.uOpacity].filter(Boolean), { value: 1, duration: 1, delay: 1.8 });
  gsap.to(stickers, { opacity: 1, duration: 0.8, delay: 2.2, stagger: 0.1 });
  gsap.to(frontDust.mat.uniforms.uOpacity, { value: 0.5, duration: 1.5, delay: 1.5 });
  gsap.fromTo(camFront, { y: 15, z: 16 }, { y: 12.5, z: 12.8, duration: 2.6, ease: 'power3.out' });
}
