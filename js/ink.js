/* KRAFT — the ink drop in the hero.
   A sphere whose surface is pushed around by 3D noise, shaded like
   wet ink: deep blue body, a brass glint on the rim. It follows the
   pointer a little, pauses when off screen, and renders a single
   still frame when the visitor prefers reduced motion. */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Mesh, IcosahedronGeometry,
  ShaderMaterial, Color, Vector2
} from "../vendor/three.module.min.js";

const canvas = document.getElementById("ink");
const holder = canvas && canvas.parentElement;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function fail() { document.documentElement.classList.add("no-webgl"); }

if (canvas) {
  try { start(); } catch (e) { fail(); }
}

function start() {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const camera = new PerspectiveCamera(32, 1, 0.1, 20);
  camera.position.set(0, 0, 6.2);

  const small = Math.min(window.innerWidth, window.innerHeight) < 600;
  const geometry = new IcosahedronGeometry(1.35, small ? 48 : 96);

  const material = new ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPointer: { value: new Vector2() },
      uInk: { value: new Color("#1F3A6E") },
      uDeep: { value: new Color("#13234A") },
      uLit: { value: new Color("#5A7CC0") },
      uBrass: { value: new Color("#C9A15E") },
      uPaper: { value: new Color("#F1ECE2") }
    },
    vertexShader: /* glsl */`
      uniform float uTime;
      uniform vec2 uPointer;
      varying vec3 vNormal;
      varying vec3 vView;
      varying float vBump;

      // Ashima simplex noise (MIT)
      vec4 permute(vec4 x){ return mod(((x*34.0)+1.0)*x, 289.0); }
      vec4 taylorInvSqrt(vec4 r){ return 1.79284291400159 - 0.85373472095314 * r; }
      float snoise(vec3 v){
        const vec2 C = vec2(1.0/6.0, 1.0/3.0);
        const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
        vec3 i = floor(v + dot(v, C.yyy));
        vec3 x0 = v - i + dot(i, C.xxx);
        vec3 g = step(x0.yzx, x0.xyz);
        vec3 l = 1.0 - g;
        vec3 i1 = min(g.xyz, l.zxy);
        vec3 i2 = max(g.xyz, l.zxy);
        vec3 x1 = x0 - i1 + C.xxx;
        vec3 x2 = x0 - i2 + 2.0 * C.xxx;
        vec3 x3 = x0 - 1.0 + 3.0 * C.xxx;
        i = mod(i, 289.0);
        vec4 p = permute(permute(permute(
          i.z + vec4(0.0, i1.z, i2.z, 1.0))
          + i.y + vec4(0.0, i1.y, i2.y, 1.0))
          + i.x + vec4(0.0, i1.x, i2.x, 1.0));
        float n_ = 1.0/7.0;
        vec3 ns = n_ * D.wyz - D.xzx;
        vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
        vec4 x_ = floor(j * ns.z);
        vec4 y_ = floor(j - 7.0 * x_);
        vec4 x = x_ * ns.x + ns.yyyy;
        vec4 y = y_ * ns.x + ns.yyyy;
        vec4 h = 1.0 - abs(x) - abs(y);
        vec4 b0 = vec4(x.xy, y.xy);
        vec4 b1 = vec4(x.zw, y.zw);
        vec4 s0 = floor(b0)*2.0 + 1.0;
        vec4 s1 = floor(b1)*2.0 + 1.0;
        vec4 sh = -step(h, vec4(0.0));
        vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy;
        vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;
        vec3 p0 = vec3(a0.xy, h.x);
        vec3 p1 = vec3(a0.zw, h.y);
        vec3 p2 = vec3(a1.xy, h.z);
        vec3 p3 = vec3(a1.zw, h.w);
        vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
        p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
        vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
        m = m * m;
        return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
      }

      float field(vec3 p){
        float t = uTime * 0.18;
        float n = snoise(p * 0.62 + vec3(t, t * 0.6, -t)) * 0.26;
        n += snoise(p * 1.25 - vec3(t * 0.7)) * 0.05;
        // the side facing the pointer swells a little
        float toward = max(dot(normalize(p), normalize(vec3(uPointer, 0.9))), 0.0);
        return n + toward * toward * 0.12 * length(uPointer);
      }

      void main(){
        vec3 p = position;
        float d = field(p);
        vec3 displaced = p + normal * d;

        // recompute the normal from two nearby points on the surface
        float e = 0.01;
        vec3 tangent = normalize(cross(normal, vec3(0.0, 1.0, 0.001)));
        vec3 bitangent = normalize(cross(normal, tangent));
        vec3 pa = p + tangent * e;   pa += normalize(pa) * field(pa);
        vec3 pb = p + bitangent * e; pb += normalize(pb) * field(pb);
        vec3 n = normalize(cross(pa - displaced, pb - displaced));
        if (dot(n, normal) < 0.0) n = -n;

        vNormal = normalize(normalMatrix * n);
        vec4 mv = modelViewMatrix * vec4(displaced, 1.0);
        vView = normalize(-mv.xyz);
        vBump = d;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */`
      uniform vec3 uInk;
      uniform vec3 uDeep;
      uniform vec3 uBrass;
      uniform vec3 uLit;
      uniform vec3 uPaper;
      varying vec3 vNormal;
      varying vec3 vView;
      varying float vBump;

      void main(){
        vec3 n = normalize(vNormal);
        vec3 light = normalize(vec3(-0.5, 0.8, 0.6));
        float diff = clamp(dot(n, light), 0.0, 1.0);
        float rim = pow(1.0 - clamp(dot(n, vView), 0.0, 1.0), 2.6);

        vec3 col = mix(uDeep, uInk, smoothstep(0.0, 0.6, diff));
        col = mix(col, uLit, smoothstep(0.55, 1.0, diff) * 0.55);   // light catching the top
        col += vBump * 0.25 * uLit;                                  // thicker ink reads lighter
        col = mix(col, uBrass, smoothstep(0.4, 1.0, rim) * 0.6);     // brass glint on the edge
        vec3 h = normalize(light + vView);
        col += pow(max(dot(n, h), 0.0), 28.0) * 0.6 * uPaper;        // wet highlight
        gl_FragColor = vec4(col, 1.0);
      }
    `
  });

  const drop = new Mesh(geometry, material);
  scene.add(drop);

  /* sizing */
  function resize() {
    const w = holder.clientWidth;
    const h = holder.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    render(lastT);
  }

  /* pointer, eased */
  const target = new Vector2();
  const pointer = material.uniforms.uPointer.value;
  window.addEventListener("pointermove", (e) => {
    const r = holder.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 2 - 1;
    const y = -(((e.clientY - r.top) / r.height) * 2 - 1);
    target.set(Math.max(-1.5, Math.min(1.5, x)), Math.max(-1.5, Math.min(1.5, y)));
  }, { passive: true });

  let lastT = 0;
  function render(t) {
    material.uniforms.uTime.value = t;
    pointer.lerp(target, 0.05);
    drop.rotation.y = t * 0.05 + pointer.x * 0.25;
    drop.rotation.x = -pointer.y * 0.18;
    renderer.render(scene, camera);
  }

  /* loop that sleeps when nobody can see it */
  let raf = 0, visible = true, running = false;
  const t0 = performance.now();
  function frame(now) {
    lastT = (now - t0) / 1000;
    render(lastT);
    raf = requestAnimationFrame(frame);
  }
  function play() {
    if (running || reduceMotion.matches || !visible || document.hidden) return;
    running = true;
    raf = requestAnimationFrame(frame);
  }
  function pause() { running = false; cancelAnimationFrame(raf); }

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    visible ? play() : pause();
  }).observe(holder);
  document.addEventListener("visibilitychange", () => (document.hidden ? pause() : play()));
  reduceMotion.addEventListener("change", () => {
    if (reduceMotion.matches) { pause(); render(4); } else { play(); }
  });

  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); pause(); fail(); });

  new ResizeObserver(resize).observe(holder);
  resize();
  if (reduceMotion.matches) render(4); else play();
}
