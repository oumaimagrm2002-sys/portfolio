import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import {
  Billboard,
  ContactShadows,
  Environment,
  Html,
  Lightformer,
  RoundedBox,
  Sparkles,
  Stars,
} from "@react-three/drei";
import * as THREE from "three";
import Office from "./Office.jsx";

/* ==========================================================================
   Shared GLSL noise
   ========================================================================== */
const NOISE = `
  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }
  float noise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i + vec3(0, 0, 0)), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
      mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y),
      f.z);
  }
  float fbm(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 6; i++) {
      v += a * noise(p);
      p = p * 2.03 + vec3(1.7, 9.2, 3.1);
      a *= 0.5;
    }
    return v;
  }
`;

const SUN = new THREE.Vector3(0.8, 0.35, 0.45).normalize();

/* ---------- Space backdrop: milky way + nebulas ---------- */
function Sky({ colors }) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uPrimary: { value: new THREE.Color(colors.primary) },
          uAccent: { value: new THREE.Color(colors.accent) },
        },
        vertexShader: `
          varying vec3 vDir;
          void main() {
            vDir = normalize(position);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uTime;
          uniform vec3 uPrimary;
          uniform vec3 uAccent;
          varying vec3 vDir;
          ${NOISE}
          void main() {
            vec3 d = normalize(vDir);
            vec3 col = vec3(0.004, 0.006, 0.018);

            vec3 axis = normalize(vec3(0.25, 1.0, 0.35));
            float band = exp(-pow(dot(d, axis) * 3.2, 2.0));
            float dust = fbm(d * 4.0 + vec3(0.0, 0.0, uTime * 0.004));
            float lanes = smoothstep(0.45, 0.75, fbm(d * 9.0 + 4.0));
            vec3 milky = mix(vec3(0.55, 0.6, 0.85), vec3(1.0, 0.86, 0.72), dust);
            col += milky * band * (0.1 + 0.4 * dust) * (1.0 - 0.75 * lanes);

            float n1 = fbm(d * 2.2 + vec3(3.0, 1.0, uTime * 0.003));
            float n2 = fbm(d * 3.1 - vec3(2.0, 5.0, uTime * 0.002));
            float cloudA = smoothstep(0.45, 0.9, n1);
            float cloudB = smoothstep(0.48, 0.92, n2);
            float filaments = smoothstep(0.5, 0.8, fbm(d * 12.0));
            col += uPrimary * cloudA * 0.65 * (0.6 + 0.4 * filaments);
            col += uAccent * cloudB * 0.45 * (0.6 + 0.4 * filaments);
            col += vec3(0.1, 0.35, 0.6) * cloudA * cloudB * 0.6;

            float sun = max(dot(d, normalize(vec3(${SUN.x.toFixed(3)}, ${SUN.y.toFixed(3)}, ${SUN.z.toFixed(3)}))), 0.0);
            col += vec3(1.0, 0.85, 0.65) * pow(sun, 60.0) * 0.6 + vec3(1.0, 0.7, 0.5) * pow(sun, 8.0) * 0.05;

            // city light pollution near the horizon
            col += vec3(0.32, 0.2, 0.42) * 0.35 * exp(-abs(d.y + 0.03) * 10.0);

            gl_FragColor = vec4(col, 1.0);
          }
        `,
      }),
    [colors.primary, colors.accent]
  );

  useFrame(state => {
    material.uniforms.uTime.value = state.clock.elapsedTime;
  });

  return (
    <mesh renderOrder={-10} material={material}>
      <sphereGeometry args={[80, 64, 32]} />
    </mesh>
  );
}

/* ---------- Textures for the night sky ---------- */
function useSpaceTexture(url) {
  const tex = useLoader(THREE.TextureLoader, url);
  tex.anisotropy = 8;
  return tex;
}

/* ---------- Moon: real lunar map with a soft terminator and earthshine ---------- */
function Moon() {
  const ref = useRef(null);
  const map = useSpaceTexture("/textures/moon.jpg");

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uSun: { value: SUN }, uMap: { value: map }, uTexel: { value: new THREE.Vector2(1 / 2048, 1 / 1024) } },
        vertexShader: `
          varying vec2 vUv;
          varying vec3 vNormalW;
          varying vec3 vTangentW;
          void main() {
            vUv = uv;
            vNormalW = normalize(mat3(modelMatrix) * normal);
            // tangent along longitude, used for the relief bump
            vec3 t = normalize(vec3(-position.z, 0.0, position.x) + 1e-5);
            vTangentW = normalize(mat3(modelMatrix) * t);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform vec3 uSun;
          uniform sampler2D uMap;
          uniform vec2 uTexel;
          varying vec2 vUv;
          varying vec3 vNormalW;
          varying vec3 vTangentW;
          float lum(vec2 uv) { return dot(texture2D(uMap, uv).rgb, vec3(0.299, 0.587, 0.114)); }
          void main() {
            vec3 n = normalize(vNormalW);
            vec3 t = normalize(vTangentW - n * dot(vTangentW, n));
            vec3 b = cross(n, t);
            // bump from the albedo: craters and rims catch the light
            float h = lum(vUv);
            float dx = lum(vUv + vec2(uTexel.x * 2.0, 0.0)) - h;
            float dy = lum(vUv + vec2(0.0, uTexel.y * 2.0)) - h;
            vec3 bn = normalize(n - (t * dx + b * dy) * 6.0);
            vec3 col = texture2D(uMap, vUv).rgb;
            float day = smoothstep(-0.02, 0.22, dot(bn, uSun));
            float earthshine = 0.025;
            gl_FragColor = vec4(col * (earthshine + day * 1.25), 1.0);
          }
        `,
      }),
    [map]
  );

  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += 0.01 * delta;
  });

  return (
    <mesh ref={ref} position={[5.5, 6.2, -62]} rotation={[0.1, -1.2, 0]} material={material}>
      <sphereGeometry args={[3.6, 128, 64]} />
    </mesh>
  );
}

/* ---------- Shooting stars streaking across the sky ---------- */
const METEOR_COUNT = 5;

function ShootingStars() {
  const refs = useRef([]);
  const state = useRef([]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { uOpacity: { value: 1 } },
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uOpacity;
          varying vec2 vUv;
          void main() {
            float across = 1.0 - abs(vUv.y - 0.5) * 2.0;
            float tail = pow(vUv.x, 2.2);
            float head = smoothstep(0.9, 1.0, vUv.x);
            float a = (tail * pow(across, 3.0) + head * pow(across, 1.5) * 0.8) * uOpacity;
            vec3 col = mix(vec3(0.55, 0.7, 1.0), vec3(1.0), vUv.x);
            gl_FragColor = vec4(col * a * 1.6, a);
          }
        `,
      }),
    []
  );

  const materials = useMemo(() => Array.from({ length: METEOR_COUNT }, () => material.clone()), [material]);
  // anchored at the head: the tail extends behind (towards -x)
  const geometry = useMemo(() => new THREE.PlaneGeometry(1, 0.3).translate(-0.5, 0, 0), []);

  const spawn = (m, now) => {
    const angle = -0.45 - Math.random() * 0.5; // heading down-left or down-right
    const dir = Math.random() < 0.5 ? 1 : -1;
    m.start = now + 0.5 + Math.random() * 6;
    m.duration = 0.7 + Math.random() * 0.6;
    m.from = new THREE.Vector3(-dir * (5 + Math.random() * 45), 5 + Math.random() * 9, -75 - Math.random() * 10);
    m.dir = new THREE.Vector3(Math.cos(angle) * dir, Math.sin(angle), 0).normalize();
    m.speed = 45 + Math.random() * 35;
    m.length = 12 + Math.random() * 10;
  };

  useFrame(({ clock }) => {
    const now = clock.elapsedTime;
    for (let i = 0; i < METEOR_COUNT; i++) {
      const mesh = refs.current[i];
      if (!mesh) continue;
      let m = state.current[i];
      if (!m) {
        m = state.current[i] = {};
        spawn(m, now);
      }
      const t = (now - m.start) / m.duration;
      if (t < 0) {
        mesh.visible = false;
        continue;
      }
      if (t > 1) {
        spawn(m, now);
        mesh.visible = false;
        continue;
      }
      mesh.visible = true;
      const travelled = m.speed * m.duration * t;
      mesh.position.copy(m.from).addScaledVector(m.dir, travelled);
      mesh.rotation.z = Math.atan2(m.dir.y, m.dir.x);
      mesh.scale.set(m.length * Math.min(1, t * 4), 1, 1);
      materials[i].uniforms.uOpacity.value = Math.sin(Math.PI * t);
    }
  });

  return (
    <group>
      {materials.map((mat, i) => (
        <mesh key={i} ref={el => (refs.current[i] = el)} geometry={geometry} material={mat} visible={false} />
      ))}
    </group>
  );
}

/* ---------- Daytime: clear blue sky, drifting clouds and a glowing sun ---------- */
const SUN_POS = new THREE.Vector3(5.5, 7, -62);
const SUN_DIR = SUN_POS.clone().normalize();

function DaySky() {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: { uTime: { value: 0 }, uSun: { value: SUN_DIR } },
        vertexShader: `
          varying vec3 vDir;
          void main() {
            vDir = normalize(position);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uTime;
          uniform vec3 uSun;
          varying vec3 vDir;
          ${NOISE}
          void main() {
            vec3 d = normalize(vDir);
            float h = max(d.y, 0.0);
            // zenith deep blue -> pale horizon
            vec3 zenith = vec3(0.1, 0.36, 0.84);
            vec3 horizon = vec3(0.5, 0.72, 0.96);
            vec3 col = mix(horizon, zenith, pow(h, 0.4));
            // below the horizon: soft haze
            col = mix(col, vec3(0.78, 0.86, 0.94), smoothstep(0.0, -0.15, d.y));

            // sun halo
            float s = max(dot(d, uSun), 0.0);
            col += vec3(1.0, 0.92, 0.7) * pow(s, 400.0) * 1.5;
            col += vec3(1.0, 0.88, 0.6) * pow(s, 24.0) * 0.35;
            col += vec3(1.0, 0.95, 0.85) * pow(s, 4.0) * 0.12;

            // fluffy clouds projected on a dome, drifting slowly
            if (d.y > 0.0) {
              vec2 p = d.xz / (d.y + 0.12) * 1.4 + vec2(uTime * 0.012, uTime * 0.004);
              float c = fbm(vec3(p, 0.0));
              float cover = smoothstep(0.5, 0.78, c) * smoothstep(0.0, 0.12, d.y);
              vec3 cloud = mix(vec3(0.82, 0.86, 0.93), vec3(1.0), smoothstep(0.55, 0.9, c));
              cloud += vec3(1.0, 0.9, 0.7) * pow(s, 8.0) * 0.25;
              col = mix(col, cloud, cover * 0.9);
            }
            gl_FragColor = vec4(col, 1.0);
          }
        `,
      }),
    []
  );

  useFrame(state => {
    material.uniforms.uTime.value = state.clock.elapsedTime;
  });

  return (
    <mesh renderOrder={-10} material={material}>
      <sphereGeometry args={[80, 64, 32]} />
    </mesh>
  );
}

function Sun() {
  const glow = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        toneMapped: false,
        vertexShader: `
          varying vec2 vUv;
          void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
        `,
        fragmentShader: `
          varying vec2 vUv;
          void main() {
            float r = length(vUv - 0.5) * 2.0;
            float core = smoothstep(0.17, 0.15, r);
            float rim = smoothstep(0.24, 0.15, r);
            float halo = pow(max(1.0 - r, 0.0), 2.2);
            vec3 col = mix(vec3(1.0, 0.8, 0.35), vec3(1.0, 0.92, 0.6), rim);
            col = mix(col, vec3(1.0, 0.99, 0.92), core);
            float a = max(core, max(rim * 0.9, halo * 0.55));
            gl_FragColor = vec4(col, a);
          }
        `,
      }),
    []
  );
  return (
    <Billboard position={SUN_POS.toArray()}>
      <mesh material={glow}>
        <planeGeometry args={[22, 22]} />
      </mesh>
    </Billboard>
  );
}

function Space({ colors }) {
  // light theme = sunny day, dark theme = starry night
  if (!colors.dark) {
    return (
      <group>
        <DaySky />
        <Sun />
      </group>
    );
  }
  return (
    <group>
      <Sky colors={colors} />
      <Suspense fallback={null}>
        <Moon />
      </Suspense>
      <ShootingStars />
      <Stars radius={100} depth={30} count={5000} factor={5} saturation={0.4} fade speed={0.6} />
    </group>
  );
}

/* ==========================================================================
   Layout, camera & intro timeline
   ========================================================================== */
const SPOTS = {
  about: { pos: [0, 0, 0.3], focus: [0, 0.75, 0.2], offset: [0, 1.1, 3.6] },
  experience: { pos: [-3.7, 0, 1.55], focus: [-3.7, 0.45, 1.55], offset: [0.9, 1.3, 2.9] },
  education: { pos: [-3.75, 0, -1.05], focus: [-3.75, 0.55, -1.05], offset: [0.9, 1.4, 2.9] },
  certifications: { pos: [3.75, 0, -1.1], focus: [3.3, 0.75, -1.1], offset: [-3.3, 1.7, 0.7] },
  skills: { pos: [3.55, 0, 1.4], focus: [3.55, 1.05, 1.4], offset: [-0.8, 0.9, 3] },
  projects: { pos: [0, 0, -2.45], focus: [1.3, 2.0, -2.45], offset: [0, 2.4, 10.2], fit: 3.4 },
  contact: { pos: [2.05, 0, 2.25], focus: [2.05, 0.45, 2.25], offset: [0.2, 1, 2.4] },
};

const OVERVIEW = { pos: new THREE.Vector3(0, 4.3, 9.8), look: new THREE.Vector3(0, 1.7, 0) };
const START = { pos: new THREE.Vector3(0, 1.35, 3.1), look: new THREE.Vector3(0, 0.7, -0.2) };
const LID_OPEN = [0.15, 1.7];
const PULL_BACK = [1.25, 4.45];
export const INTRO_LENGTH = 4.5;

const intro = { start: -1, skipped: false };

function introTime(elapsed) {
  if (intro.skipped) return 99;
  if (intro.start < 0) intro.start = elapsed + Math.max(0.25, 1.9 - performance.now() / 1000);
  return Math.max(0, elapsed - intro.start);
}

const easeInOutCubic = x => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const easeOutBack = x => 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2);
const progress = (t, [a, b]) => THREE.MathUtils.clamp((t - a) / (b - a), 0, 1);

/* Draws on a 2D canvas and exposes it as a texture (redrawn once fonts load). */
function useCanvasTexture(width, height, draw, deps) {
  const canvas = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = width;
    c.height = height;
    return c;
  }, [width, height]);

  const texture = useMemo(() => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  }, [canvas]);

  useEffect(() => {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const paint = () => {
      ctx.clearRect(0, 0, width, height);
      draw(ctx);
      texture.needsUpdate = true;
    };
    paint();
    document.fonts?.ready.then(paint);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

function brandGradient(ctx, colors, w, h) {
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, colors.primary);
  g.addColorStop(0.5, colors.mid);
  g.addColorStop(1, colors.accent);
  return g;
}

function roundRect(ctx, x, y, w, h, r) {
  if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
  else ctx.rect(x, y, w, h);
}

/* ---------- Clickable desk object with pop-in + floating label ---------- */
function Spot({ id, active, onSelect, label, labelY, appearAt, children }) {
  const group = useRef(null);
  const inner = useRef(null);
  const [hovered, setHovered] = useState(false);
  const [showLabel, setShowLabel] = useState(false);
  const isActive = active === id;

  useFrame((state, delta) => {
    if (!group.current) return;
    const t = introTime(state.clock.elapsedTime);
    if (inner.current) {
      const p = progress(t, [appearAt, appearAt + 0.75]);
      inner.current.scale.setScalar(p >= 1 ? 1 : Math.max(1e-4, easeOutBack(p)));
    }
    if (!showLabel && t >= 4.3) setShowLabel(true);
    const target = hovered || isActive ? 1.08 : 1;
    group.current.scale.setScalar(THREE.MathUtils.damp(group.current.scale.x, target, 8, delta));
    group.current.position.y = SPOTS[id].pos[1] + (hovered ? 0.08 : 0);
  });

  useEffect(() => {
    document.body.style.cursor = hovered ? "pointer" : "";
    return () => {
      document.body.style.cursor = "";
    };
  }, [hovered]);

  return (
    <group
      ref={group}
      position={SPOTS[id].pos}
      onClick={e => {
        e.stopPropagation();
        onSelect(id);
      }}
      onPointerOver={e => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    >
      <group ref={inner}>{children}</group>
      {!active && showLabel && (
        <Html position={[0, labelY, 0]} center zIndexRange={[30, 0]}>
          <button
            type="button"
            className={`s3d-label ${hovered ? "is-hover" : ""}`}
            onClick={() => onSelect(id)}
            onPointerEnter={() => setHovered(true)}
            onPointerLeave={() => setHovered(false)}
          >
            {label}
          </button>
        </Html>
      )}
    </group>
  );
}

/* ---------- About: laptop whose screen shows the profile ---------- */
const HALF_PI = Math.PI / 2;

function Laptop({ colors, text }) {
  const lid = useRef(null);
  const [photo, setPhoto] = useState(null);

  useEffect(() => {
    const img = new Image();
    img.onload = () => setPhoto(img);
    img.src = text.photo;
  }, [text.photo]);

  const screen = useCanvasTexture(
    1280,
    800,
    ctx => {
      ctx.fillStyle = colors.dark ? "#0A0F1C" : "#FFFFFF";
      ctx.fillRect(0, 0, 1280, 800);
      const glow = ctx.createRadialGradient(1024, 160, 0, 1024, 160, 768);
      glow.addColorStop(0, colors.primary);
      glow.addColorStop(1, "transparent");
      ctx.globalAlpha = colors.dark ? 0.35 : 0.2;
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, 1280, 800);
      ctx.globalAlpha = 1;

      ctx.fillStyle = colors.dark ? "rgba(255,255,255,0.06)" : "rgba(15,23,42,0.05)";
      ctx.fillRect(0, 0, 1280, 56);
      ["#FF5F57", "#FEBC2E", "#28C840"].forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(36 + 30 * i, 28, 9, 0, 2 * Math.PI);
        ctx.fill();
      });

      ctx.fillStyle = brandGradient(ctx, colors, 300, 300);
      // round gradient ring around the round photo
      ctx.beginPath();
      ctx.arc(260, 350, 158, 0, 2 * Math.PI);
      ctx.fill();
      if (photo) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(260, 350, 150, 0, 2 * Math.PI);
        ctx.clip();
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(110, 200, 300, 300);
        // cover-fit the photo in the square
        const s = Math.max(300 / photo.width, 300 / photo.height);
        const w = photo.width * s;
        const h = photo.height * s;
        ctx.drawImage(photo, 110 + (300 - w) / 2, 200 + (300 - h) / 2, w, h);
        ctx.restore();
      }

      ctx.fillStyle = colors.dark ? "#FFFFFF" : "#0F172A";
      let size = 92;
      ctx.font = `700 ${size}px ${colors.font}`;
      while (ctx.measureText(text.name).width > 760 && size > 48) {
        size -= 4;
        ctx.font = `700 ${size}px ${colors.font}`;
      }
      ctx.fillText(text.name, 470, 330);
      ctx.fillStyle = brandGradient(ctx, colors, 900, 0);
      ctx.font = `600 46px ${colors.font}`;
      ctx.fillText(text.role, 474, 400);

      ctx.fillStyle = colors.primary;
      ctx.beginPath();
      roundRect(ctx, 474, 450, 420, 70, 35);
      ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      ctx.font = `600 28px ${colors.font}`;
      ctx.textAlign = "center";
      ctx.fillText(text.explore, 684, 495);
      ctx.textAlign = "left";
    },
    [colors, text, photo]
  );

  useFrame(state => {
    const p = easeInOutCubic(progress(introTime(state.clock.elapsedTime), LID_OPEN));
    if (lid.current) lid.current.rotation.x = THREE.MathUtils.lerp(HALF_PI, -0.14, p);
  });

  const shell = colors.dark ? "#5A6478" : "#D5D9E2";
  const keys = useMemo(() => {
    const k = [];
    for (let row = 0; row < 5; row++)
      for (let col = 0; col < 14; col++) k.push([(col - 6.5) * 0.196, 0.132, -0.78 + 0.196 * row]);
    return k;
  }, []);

  return (
    <group scale={0.78}>
      <RoundedBox args={[3.2, 0.12, 2.2]} radius={0.05} smoothness={4} position={[0, 0.06, 0]}>
        <meshStandardMaterial color={shell} metalness={0.5} roughness={0.35} />
      </RoundedBox>
      {keys.map((p, i) => (
        <mesh key={i} position={p}>
          <boxGeometry args={[0.17, 0.02, 0.17]} />
          <meshStandardMaterial color={colors.dark ? "#262D3E" : "#F4F5F8"} roughness={0.7} />
        </mesh>
      ))}
      <mesh position={[0, 0.122, 0.62]} rotation={[-HALF_PI, 0, 0]}>
        <planeGeometry args={[1.1, 0.62]} />
        <meshStandardMaterial color={colors.dark ? "#4A5366" : "#C9CED8"} roughness={0.3} />
      </mesh>
      <group ref={lid} position={[0, 0.12, -1.1]} rotation={[HALF_PI, 0, 0]}>
        <RoundedBox args={[3.2, 2.1, 0.08]} radius={0.04} smoothness={4} position={[0, 1.05, 0]}>
          <meshStandardMaterial color={shell} metalness={0.5} roughness={0.35} />
        </RoundedBox>
        <mesh position={[0, 1.08, 0.042]}>
          <planeGeometry args={[2.92, 1.825]} />
          <meshBasicMaterial map={screen} toneMapped={false} />
        </mesh>
        <pointLight position={[0, 1, 0.7]} intensity={2} distance={3} color={colors.primary} />
      </group>
    </group>
  );
}

/* ---------- Experience: modern laptop bag ---------- */
function Briefcase({ colors }) {
  const fabric = colors.dark ? "#2a2e37" : "#323844";
  const pocket = colors.dark ? "#353a45" : "#3d4452";
  const trim = "#1b1e25";
  const metal = { color: "#c9ced8", metalness: 0.9, roughness: 0.25 };
  return (
    <group rotation={[0, 0.5, 0]}>
      {/* padded body */}
      <RoundedBox args={[1.45, 0.98, 0.3]} radius={0.11} smoothness={6} position={[0, 0.5, 0]}>
        <meshStandardMaterial color={fabric} roughness={0.92} />
      </RoundedBox>
      {/* rubberised base */}
      <RoundedBox args={[1.47, 0.08, 0.32]} radius={0.03} smoothness={3} position={[0, 0.04, 0]}>
        <meshStandardMaterial color={trim} roughness={0.7} />
      </RoundedBox>
      {/* main zipper running over the top */}
      <mesh position={[0, 0.985, 0]}>
        <boxGeometry args={[1.18, 0.018, 0.05]} />
        <meshStandardMaterial color={trim} roughness={0.5} />
      </mesh>
      {[-0.42, 0.38].map(x => (
        <group key={x} position={[x, 0.99, 0.04]}>
          <mesh>
            <boxGeometry args={[0.07, 0.025, 0.05]} />
            <meshStandardMaterial {...metal} />
          </mesh>
          <mesh position={[0, -0.02, 0.05]} rotation={[0.3, 0, 0]}>
            <boxGeometry args={[0.035, 0.09, 0.012]} />
            <meshStandardMaterial color={trim} roughness={0.6} />
          </mesh>
        </group>
      ))}
      {/* front zip pocket */}
      <RoundedBox args={[1.12, 0.52, 0.06]} radius={0.05} smoothness={4} position={[0, 0.4, 0.165]}>
        <meshStandardMaterial color={pocket} roughness={0.9} />
      </RoundedBox>
      <mesh position={[0, 0.63, 0.198]}>
        <boxGeometry args={[1.0, 0.014, 0.008]} />
        <meshStandardMaterial color={trim} roughness={0.5} />
      </mesh>
      <group position={[0.42, 0.615, 0.205]}>
        <mesh>
          <boxGeometry args={[0.05, 0.03, 0.02]} />
          <meshStandardMaterial {...metal} />
        </mesh>
        <mesh position={[0, -0.05, 0.005]}>
          <boxGeometry args={[0.03, 0.08, 0.01]} />
          <meshStandardMaterial color={colors.primary} roughness={0.5} />
        </mesh>
      </group>
      {/* brand patch */}
      <RoundedBox args={[0.22, 0.08, 0.012]} radius={0.02} smoothness={2} position={[0, 0.36, 0.2]}>
        <meshStandardMaterial color={colors.primary} roughness={0.4} metalness={0.2} />
      </RoundedBox>
      {/* padded carry handle */}
      <mesh position={[0, 1.0, 0]} rotation={[0, 0, 0]}>
        <torusGeometry args={[0.2, 0.035, 12, 32, Math.PI]} />
        <meshStandardMaterial color={trim} roughness={0.75} />
      </mesh>
      <mesh position={[0, 1.2, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.05, 0.05, 0.2, 16]} />
        <meshStandardMaterial color={trim} roughness={0.8} />
      </mesh>
      {/* shoulder-strap D-rings */}
      {[-0.74, 0.74].map(x => (
        <mesh key={x} position={[x, 0.86, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.05, 0.012, 8, 20]} />
          <meshStandardMaterial {...metal} />
        </mesh>
      ))}
    </group>
  );
}

/* ---------- Education: stack of books + graduation cap ---------- */
function Books({ colors }) {
  const books = [
    { size: [1.2, 0.18, 0.85], color: colors.primary, rot: 0.1 },
    { size: [1.1, 0.16, 0.8], color: colors.accent, rot: -0.15 },
    { size: [1.15, 0.2, 0.82], color: colors.mid, rot: 0.25 },
  ];
  let top = 0;
  const placed = books.map(b => {
    const y = top + b.size[1] / 2;
    top += b.size[1];
    return { ...b, y };
  });

  return (
    <group>
      {placed.map((b, i) => (
        <group key={i} position={[0, b.y, 0]} rotation={[0, b.rot, 0]}>
          <RoundedBox args={b.size} radius={0.02} smoothness={3}>
            <meshStandardMaterial color={b.color} roughness={0.5} />
          </RoundedBox>
          <mesh position={[0.02, 0, 0]}>
            <boxGeometry args={[b.size[0] - 0.02, b.size[1] - 0.05, b.size[2] + 0.004]} />
            <meshStandardMaterial color="#F8F5EC" roughness={0.9} />
          </mesh>
        </group>
      ))}
      <group position={[0, top + 0.08, 0]} rotation={[0, 0.6, 0]}>
        <mesh>
          <cylinderGeometry args={[0.28, 0.3, 0.16, 24]} />
          <meshStandardMaterial color="#1E2433" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.1, 0]} rotation={[0, Math.PI / 4, 0]}>
          <boxGeometry args={[0.8, 0.03, 0.8]} />
          <meshStandardMaterial color="#1E2433" roughness={0.6} />
        </mesh>
        <mesh position={[0.3, 0.02, 0.15]}>
          <cylinderGeometry args={[0.015, 0.015, 0.2, 8]} />
          <meshStandardMaterial color="#E7C56A" metalness={0.8} roughness={0.25} />
        </mesh>
      </group>
    </group>
  );
}

/* ---------- Certifications: trophy ---------- */
function Trophy() {
  const cup = useMemo(() => {
    const pts = [
      [0, 0], [0.32, 0], [0.32, 0.06], [0.1, 0.12], [0.07, 0.45], [0.12, 0.55],
      [0.38, 0.75], [0.42, 1.15], [0.38, 1.15], [0.34, 0.8], [0, 0.62],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.LatheGeometry(pts, 48);
  }, []);

  return (
    <group>
      <RoundedBox args={[0.8, 0.22, 0.8]} radius={0.03} smoothness={3} position={[0, 0.11, 0]}>
        <meshStandardMaterial color="#1E2433" roughness={0.5} />
      </RoundedBox>
      <mesh geometry={cup} position={[0, 0.22, 0]}>
        <meshStandardMaterial color="#F2C14E" metalness={0.9} roughness={0.2} side={THREE.DoubleSide} />
      </mesh>
      {[-1, 1].map(s => (
        <mesh key={s} position={[0.45 * s, 1.12, 0]} rotation={[0, 0, -0.2 * s]}>
          <torusGeometry args={[0.15, 0.03, 12, 32]} />
          <meshStandardMaterial color="#F2C14E" metalness={0.9} roughness={0.2} />
        </mesh>
      ))}
    </group>
  );
}

/* ---------- Skills: pedestal with orbiting skill cubes ---------- */
function SkillCube({ label, colors, index, total }) {
  const ref = useRef(null);
  const tex = useCanvasTexture(
    256,
    256,
    ctx => {
      ctx.fillStyle = brandGradient(ctx, colors, 256, 256);
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "rgba(255,255,255,0.15)";
      ctx.fillRect(12, 12, 232, 232);
      ctx.fillStyle = "#FFFFFF";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      let size = 56;
      ctx.font = `700 ${size}px ${colors.font}`;
      while (ctx.measureText(label).width > 220 && size > 22) {
        size -= 4;
        ctx.font = `700 ${size}px ${colors.font}`;
      }
      ctx.fillText(label, 128, 128);
    },
    [colors, label]
  );

  useFrame(state => {
    const a = 0.45 * state.clock.elapsedTime + (index / total) * Math.PI * 2;
    if (ref.current) {
      ref.current.position.set(0.75 * Math.cos(a), 1 + 0.18 * Math.sin(2 * a), 0.75 * Math.sin(a));
      ref.current.rotation.set(0.6 * a, a, 0);
    }
  });

  return (
    <mesh ref={ref}>
      <boxGeometry args={[0.38, 0.38, 0.38]} />
      <meshStandardMaterial map={tex} roughness={0.35} />
    </mesh>
  );
}

function SkillsOrbit({ colors, skills }) {
  return (
    <group>
      <mesh position={[0, 0.08, 0]}>
        <cylinderGeometry args={[0.5, 0.6, 0.16, 32]} />
        <meshStandardMaterial color={colors.dark ? "#3A4256" : "#CBD0DA"} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.17, 0]}>
        <torusGeometry args={[0.45, 0.02, 12, 48]} />
        <meshBasicMaterial color={colors.primary} toneMapped={false} />
      </mesh>
      <mesh position={[0, 1, 0]}>
        <icosahedronGeometry args={[0.28, 0]} />
        <meshStandardMaterial color={colors.accent} emissive={colors.accent} emissiveIntensity={0.5} wireframe />
      </mesh>
      {skills.map((s, i) => (
        <SkillCube key={s} label={s} colors={colors} index={i} total={skills.length} />
      ))}
    </group>
  );
}

/* ---------- Projects: three floating screens ---------- */
function ProjectScreen({ colors, title, tech, image, position, rotation }) {
  const ref = useRef(null);
  const [img, setImg] = useState(null);

  useEffect(() => {
    if (!image) return;
    const el = new Image();
    el.onload = () => setImg(el);
    el.src = image;
  }, [image]);

  // Drawn at 2x (1280x840) for a sharp screenshot; coordinates below are in 640x420 units
  const tex = useCanvasTexture(
    1280,
    840,
    ctx => {
      ctx.save();
      ctx.scale(2, 2);
      ctx.fillStyle = colors.dark ? "#111729" : "#FFFFFF";
      ctx.fillRect(0, 0, 640, 420);

      // Header: project screenshot (cover, aligned to the top), gradient while loading
      const H = 250;
      if (img) {
        const k = Math.max(640 / img.width, H / img.height);
        const w = img.width * k;
        const h = img.height * k;
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, 640, H);
        ctx.clip();
        ctx.drawImage(img, (640 - w) / 2, 0, w, h);
        ctx.restore();
        // thin brand line under the image
        ctx.fillStyle = brandGradient(ctx, colors, 640, 0);
        ctx.fillRect(0, H - 5, 640, 5);
      } else {
        ctx.fillStyle = brandGradient(ctx, colors, 640, 200);
        ctx.fillRect(0, 0, 640, H);
        ctx.fillStyle = "rgba(255,255,255,0.9)";
        ctx.font = `700 34px ${colors.font}`;
        ctx.fillText("</>", 34, 140);
      }

      // Title (up to 2 lines) + tech
      ctx.fillStyle = colors.dark ? "#FFFFFF" : "#0F172A";
      ctx.font = `700 32px ${colors.font}`;
      let line = "";
      let y = 298;
      for (const word of title.split(" ")) {
        const next = line ? `${line} ${word}` : word;
        if (ctx.measureText(next).width > 580 && line) {
          ctx.fillText(line, 30, y);
          line = word;
          y += 38;
        } else line = next;
      }
      ctx.fillText(line, 30, y);
      ctx.fillStyle = colors.primary;
      ctx.font = `600 22px ${colors.font}`;
      ctx.fillText(tech, 30, Math.min(y + 44, 402));
      ctx.restore();
    },
    [colors, title, tech, img]
  );

  // Monitor on a stand; the screen shows the project page
  const SW = 2.0;
  const SH = 1.31;
  const screenY = 2.0;
  const frame = colors.dark ? "#14171f" : "#1c2029";
  const metal = colors.dark ? "#4a5160" : "#b9bfca";

  return (
    <group ref={ref} position={position} rotation={[0, rotation, 0]}>
      {/* base + stand */}
      <RoundedBox args={[0.7, 0.04, 0.46]} radius={0.02} smoothness={3} position={[0, 0.02, -0.05]}>
        <meshStandardMaterial color={metal} metalness={0.8} roughness={0.3} />
      </RoundedBox>
      <mesh position={[0, screenY / 2 - 0.1, -0.12]}>
        <boxGeometry args={[0.12, screenY - 0.15, 0.06]} />
        <meshStandardMaterial color={metal} metalness={0.8} roughness={0.3} />
      </mesh>
      {/* monitor body */}
      <group position={[0, screenY, 0]}>
        <RoundedBox args={[SW + 0.08, SH + 0.08, 0.07]} radius={0.025} smoothness={3}>
          <meshStandardMaterial color={frame} roughness={0.35} metalness={0.3} />
        </RoundedBox>
        <RoundedBox args={[SW * 0.6, SH * 0.6, 0.08]} radius={0.04} smoothness={3} position={[0, 0, -0.06]}>
          <meshStandardMaterial color={frame} roughness={0.5} metalness={0.3} />
        </RoundedBox>
        <mesh position={[0, 0, 0.037]}>
          <planeGeometry args={[SW, SH]} />
          <meshBasicMaterial map={tex} toneMapped={false} />
        </mesh>
        {/* power LED */}
        <mesh position={[SW / 2 - 0.06, -SH / 2 - 0.025, 0.037]}>
          <circleGeometry args={[0.012, 12]} />
          <meshBasicMaterial color="#4ade80" toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}

/* ---------- Projects: triple-monitor PC setup at the back of the desk ---------- */
function ProjectScreens({ colors, projects }) {
  const layout = [
    { pos: [-2.15, 0, 0.42], rot: 0.4 },
    { pos: [0, 0, 0], rot: 0 },
    { pos: [2.15, 0, 0.42], rot: -0.4 },
  ];
  // centre screen shows the first project
  const order = [1, 0, 2];
  const list = projects.slice(0, 3);
  return (
    <group>
      {order.map((idx, slot) => {
        const p = list[idx];
        if (!p) return null;
        return (
          <ProjectScreen
            key={p.title}
            colors={colors}
            title={p.title}
            tech={p.tech}
            image={p.image}
            position={layout[slot].pos}
            rotation={layout[slot].rot}
          />
        );
      })}
      {/* keyboard + mouse in front of the monitors */}
      <RoundedBox args={[1.5, 0.04, 0.45]} radius={0.015} smoothness={2} position={[0, 0.02, 1.05]} rotation={[0, 0, 0]}>
        <meshStandardMaterial color={colors.dark ? "#1b1f29" : "#e4e6eb"} roughness={0.5} />
      </RoundedBox>
    </group>
  );
}

/* ---------- Contact: phone on a stand ---------- */
function Phone({ colors, label }) {
  const tex = useCanvasTexture(
    300,
    600,
    ctx => {
      ctx.fillStyle = brandGradient(ctx, colors, 300, 600);
      ctx.fillRect(0, 0, 300, 600);
      ctx.fillStyle = "rgba(255,255,255,0.95)";
      ctx.textAlign = "center";
      ctx.font = `700 150px ${colors.font}`;
      ctx.fillText("@", 150, 300);
      ctx.font = `600 40px ${colors.font}`;
      ctx.fillText(label, 150, 400);
    },
    [colors, label]
  );

  return (
    <group rotation={[0, -0.4, 0]}>
      <mesh position={[0, 0.05, -0.05]}>
        <boxGeometry args={[0.55, 0.1, 0.4]} />
        <meshStandardMaterial color={colors.dark ? "#3A4256" : "#CBD0DA"} roughness={0.4} />
      </mesh>
      <group position={[0, 0.55, 0]} rotation={[-0.25, 0, 0]}>
        <RoundedBox args={[0.5, 0.98, 0.05]} radius={0.05} smoothness={4}>
          <meshStandardMaterial color="#0B0E14" roughness={0.3} />
        </RoundedBox>
        <mesh position={[0, 0, 0.027]}>
          <planeGeometry args={[0.44, 0.9]} />
          <meshBasicMaterial map={tex} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}

/* ---------- Decorations: pink coffee cup on its saucer, with steam ---------- */
function Steam({ phase }) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { uTime: { value: 0 }, uPhase: { value: phase } },
        vertexShader: `
          varying vec2 vUv;
          void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
        `,
        fragmentShader: `
          uniform float uTime;
          uniform float uPhase;
          varying vec2 vUv;
          void main() {
            float y = vUv.y;
            float x = 0.5 + sin(y * 7.0 - uTime * 1.6 + uPhase) * 0.18 * y;
            float d = abs(vUv.x - x);
            float a = smoothstep(0.12, 0.0, d) * smoothstep(0.0, 0.15, y) * smoothstep(1.0, 0.45, y);
            gl_FragColor = vec4(vec3(1.0), a * 0.35);
          }
        `,
      }),
    [phase]
  );
  useFrame(({ clock }) => {
    material.uniforms.uTime.value = clock.elapsedTime;
  });
  return (
    <Billboard>
      <mesh material={material} position={[0, 0.35, 0]}>
        <planeGeometry args={[0.28, 0.7]} />
      </mesh>
    </Billboard>
  );
}

function Mug() {
  const pink = "#f4a3c4";
  const cup = useMemo(
    () =>
      new THREE.LatheGeometry(
        [
          [0, 0.0], [0.12, 0.0], [0.145, 0.02], [0.16, 0.08], [0.18, 0.26], [0.19, 0.4],
          [0.178, 0.4], [0.168, 0.26], [0.148, 0.09], [0.13, 0.045], [0, 0.045],
        ].map(([x, y]) => new THREE.Vector2(x, y)),
        48
      ),
    []
  );
  const saucer = useMemo(
    () =>
      new THREE.LatheGeometry(
        [[0, 0], [0.22, 0], [0.3, 0.025], [0.34, 0.05], [0.33, 0.058], [0.27, 0.035], [0.2, 0.025], [0, 0.025]].map(
          ([x, y]) => new THREE.Vector2(x, y)
        ),
        48
      ),
    []
  );

  return (
    <group position={[-2.05, 0, 2.35]}>
      <mesh geometry={saucer}>
        <meshStandardMaterial color="#fbd3e3" roughness={0.25} side={THREE.DoubleSide} />
      </mesh>
      <group position={[0, 0.028, 0]}>
        <mesh geometry={cup}>
          <meshStandardMaterial color={pink} roughness={0.22} metalness={0.05} side={THREE.DoubleSide} />
        </mesh>
        {/* handle */}
        <mesh position={[0.2, 0.22, 0]} rotation={[0, 0, 0]}>
          <torusGeometry args={[0.085, 0.024, 12, 28]} />
          <meshStandardMaterial color={pink} roughness={0.22} />
        </mesh>
        {/* coffee + crema ring */}
        <mesh position={[0, 0.345, 0]} rotation={[-HALF_PI, 0, 0]}>
          <circleGeometry args={[0.172, 40]} />
          <meshStandardMaterial color="#4a2a17" roughness={0.15} />
        </mesh>
        <mesh position={[0, 0.346, 0]} rotation={[-HALF_PI, 0, 0]}>
          <ringGeometry args={[0.13, 0.172, 40]} />
          <meshStandardMaterial color="#b07a4f" roughness={0.3} />
        </mesh>
        {/* little heart latte art */}
        <mesh position={[0, 0.347, 0.01]} rotation={[-HALF_PI, 0, 0]}>
          <circleGeometry args={[0.045, 24]} />
          <meshStandardMaterial color="#e9cfa9" roughness={0.3} />
        </mesh>
        <group position={[0, 0.4, 0]}>
          <Steam phase={0} />
          <group position={[0.06, 0.02, 0]}>
            <Steam phase={2.1} />
          </group>
        </group>
      </group>
    </group>
  );
}

function Plant() {
  const leaves = [
    [0, 0.75, 0],
    [0.18, 0.62, 0.08],
    [-0.16, 0.65, -0.06],
    [0.05, 0.9, -0.12],
    [-0.08, 0.85, 0.14],
  ];
  return (
    <group position={[4.05, 0, -2.65]}>
      <mesh position={[0, 0.25, 0]}>
        <cylinderGeometry args={[0.28, 0.2, 0.5, 24]} />
        <meshStandardMaterial color="#F1EDE4" roughness={0.6} />
      </mesh>
      {leaves.map((p, i) => (
        <mesh key={i} position={p}>
          <icosahedronGeometry args={[0.2, 1]} />
          <meshStandardMaterial color={i % 2 ? "#3FA36B" : "#2E8B57"} roughness={0.7} flatShading />
        </mesh>
      ))}
    </group>
  );
}

/* ---------- Office desk: wooden top, metal frame, drawer pedestal ---------- */
const DESK = { w: 9.2, d: 6.4, top: 0.14, legH: 2.8 };
const FLOOR_Y = -DESK.top - DESK.legH;

function useWoodTexture(dark) {
  const tex = useCanvasTexture(
    2048,
    1024,
    ctx => {
      const base = dark ? ["#5b3a26", "#6e4630", "#4d3020"] : ["#c79a6b", "#d4aa7d", "#b88a5c"];
      const g = ctx.createLinearGradient(0, 0, 2048, 1024);
      g.addColorStop(0, base[0]);
      g.addColorStop(0.5, base[1]);
      g.addColorStop(1, base[2]);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 2048, 1024);
      // long wavy grain lines along the width
      let seed = 7;
      const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
      for (let i = 0; i < 260; i++) {
        const y0 = rnd() * 1024;
        const amp = 4 + rnd() * 14;
        const freq = 0.002 + rnd() * 0.004;
        const phase = rnd() * 10;
        ctx.strokeStyle = dark
          ? `rgba(30, 16, 8, ${0.08 + rnd() * 0.22})`
          : `rgba(110, 70, 35, ${0.06 + rnd() * 0.18})`;
        ctx.lineWidth = 0.6 + rnd() * 2.4;
        ctx.beginPath();
        for (let x = 0; x <= 2048; x += 16) {
          const y = y0 + Math.sin(x * freq + phase) * amp + Math.sin(x * freq * 3.1 + phase) * amp * 0.25;
          x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.stroke();
      }
      // a couple of soft knots
      for (let k = 0; k < 3; k++) {
        const x = 300 + rnd() * 1450;
        const y = 150 + rnd() * 720;
        const r = ctx.createRadialGradient(x, y, 0, x, y, 40 + rnd() * 30);
        r.addColorStop(0, dark ? "rgba(25,12,6,0.45)" : "rgba(95,58,28,0.35)");
        r.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = r;
        ctx.beginPath();
        ctx.ellipse(x, y, 90, 30, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      // subtle satin highlight
      const sheen = ctx.createLinearGradient(0, 0, 0, 1024);
      sheen.addColorStop(0, "rgba(255,255,255,0.06)");
      sheen.addColorStop(0.5, "rgba(255,255,255,0)");
      sheen.addColorStop(1, "rgba(255,255,255,0.04)");
      ctx.fillStyle = sheen;
      ctx.fillRect(0, 0, 2048, 1024);
    },
    [dark]
  );
  return tex;
}

function Desk({ colors }) {
  const wood = useWoodTexture(colors.dark);
  const metal = colors.dark ? "#2a2f3a" : "#3a404c";
  const panel = colors.dark ? "#1f2430" : "#e6e8ee";
  const { w, d, top, legH } = DESK;
  const legX = w / 2 - 0.35;
  const legZ = d / 2 - 0.3;
  const legY = -top - legH / 2;

  return (
    <group>
      {/* Desk top */}
      <RoundedBox args={[w, top, d]} radius={0.04} smoothness={4} position={[0, -top / 2, 0]} receiveShadow>
        <meshStandardMaterial map={wood} roughness={0.45} metalness={0.05} />
      </RoundedBox>

      {/* Metal frame: two side frames (posts + foot + top rail) */}
      {[-1, 1].map(side => (
        <group key={side} position={[side * legX, 0, 0]}>
          {[-1, 1].map(z => (
            <mesh key={z} position={[0, legY, z * legZ]}>
              <boxGeometry args={[0.12, legH, 0.12]} />
              <meshStandardMaterial color={metal} metalness={0.8} roughness={0.35} />
            </mesh>
          ))}
          <mesh position={[0, FLOOR_Y + 0.05, 0]}>
            <boxGeometry args={[0.16, 0.1, d - 0.3]} />
            <meshStandardMaterial color={metal} metalness={0.8} roughness={0.35} />
          </mesh>
          <mesh position={[0, -top - 0.06, 0]}>
            <boxGeometry args={[0.1, 0.12, d - 0.5]} />
            <meshStandardMaterial color={metal} metalness={0.8} roughness={0.35} />
          </mesh>
          {/* levelling feet */}
          {[-1, 1].map(z => (
            <mesh key={`f${z}`} position={[0, FLOOR_Y + 0.01, z * (d / 2 - 0.2)]}>
              <cylinderGeometry args={[0.09, 0.09, 0.03, 16]} />
              <meshStandardMaterial color="#111318" roughness={0.6} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Back cross-beam + modesty panel */}
      <mesh position={[0, -top - 0.18, -legZ]}>
        <boxGeometry args={[legX * 2, 0.12, 0.1]} />
        <meshStandardMaterial color={metal} metalness={0.8} roughness={0.35} />
      </mesh>
      <mesh position={[0, -top - 0.85, -legZ + 0.02]}>
        <boxGeometry args={[legX * 2 - 0.3, 1.2, 0.04]} />
        <meshStandardMaterial color={panel} roughness={0.7} metalness={0.1} />
      </mesh>

      {/* Drawer pedestal under the right side */}
      <group position={[2.75, 0, 1.0]}>
        <RoundedBox args={[1.5, legH - 0.25, 2.6]} radius={0.03} smoothness={3} position={[0, -top - (legH - 0.25) / 2 - 0.02, 0]}>
          <meshStandardMaterial color={panel} roughness={0.55} metalness={0.1} />
        </RoundedBox>
        {[0, 1, 2].map(i => {
          const h = i === 2 ? 1.05 : 0.62;
          const y = -top - 0.12 - [0.31, 0.98, 1.88][i];
          return (
            <group key={i} position={[0, y, 1.31]}>
              <RoundedBox args={[1.38, h, 0.04]} radius={0.015} smoothness={2}>
                <meshStandardMaterial color={colors.dark ? "#262c3a" : "#f3f4f7"} roughness={0.45} />
              </RoundedBox>
              <mesh position={[0, h / 2 - 0.12, 0.04]}>
                <boxGeometry args={[0.5, 0.035, 0.035]} />
                <meshStandardMaterial color="#c9ced8" metalness={0.9} roughness={0.2} />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* Felt desk mat under the laptop + a mouse */}
      <RoundedBox args={[3.1, 0.02, 2.15]} radius={0.01} smoothness={2} position={[0, 0.01, 0.35]}>
        <meshStandardMaterial color={colors.dark ? "#1b1f29" : "#3b4252"} roughness={0.95} />
      </RoundedBox>
      <group position={[1.62, 0.07, 1.2]} rotation={[0, -0.2, 0]}>
        <mesh scale={[0.13, 0.055, 0.2]}>
          <sphereGeometry args={[1, 32, 16]} />
          <meshStandardMaterial color={colors.dark ? "#d7dbe3" : "#2a2f3a"} roughness={0.35} metalness={0.2} />
        </mesh>
        <mesh position={[0, 0.045, -0.08]}>
          <boxGeometry args={[0.006, 0.02, 0.12]} />
          <meshBasicMaterial color={colors.primary} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}

/* ---------- Responsive framing ----------
   On narrow / portrait screens, widen the field of view a little and move the
   camera back just enough to fit the whole desk, while staying inside the room. */
const BASE_FOV = 40;
const DESK_HALF_WIDTH = 5.3;
const OVERVIEW_DIST = OVERVIEW.pos.distanceTo(OVERVIEW.look);

function overviewFov(aspect) {
  return THREE.MathUtils.clamp(BASE_FOV + (1.25 - aspect) * 40, BASE_FOV, 66);
}

function overviewPosition(out, aspect) {
  const fov = overviewFov(aspect);
  const halfH = Math.tan(THREE.MathUtils.degToRad(fov / 2));
  const fit = DESK_HALF_WIDTH / (halfH * aspect);
  const k = THREE.MathUtils.clamp(fit / OVERVIEW_DIST, 1, 2);
  return out.copy(OVERVIEW.pos).sub(OVERVIEW.look).multiplyScalar(k).add(OVERVIEW.look);
}

/* ---------- Camera rig: intro fly-out, then follow the selected object ---------- */
function setFov(camera, fov) {
  if (Math.abs(camera.fov - fov) < 1e-3) return;
  camera.fov = fov;
  camera.updateProjectionMatrix();
}

function CameraRig({ active, layout, skipIntro }) {
  const { camera, pointer, size } = useThree();
  const look = useMemo(() => START.look.clone(), []);
  const targetPos = useMemo(() => new THREE.Vector3(), []);
  const targetLook = useMemo(() => new THREE.Vector3(), []);
  const overview = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    intro.start = -1;
    intro.skipped = false;
    camera.position.copy(START.pos);
    camera.lookAt(START.look);
  }, [camera]);

  useEffect(() => {
    if (skipIntro) intro.skipped = true;
  }, [skipIntro]);

  useFrame((state, delta) => {
    const aspect = size.width / size.height;
    const t = introTime(state.clock.elapsedTime);

    if (t < PULL_BACK[1] && !active) {
      const p = easeInOutCubic(progress(t, PULL_BACK));
      overviewPosition(overview, aspect);
      setFov(camera, BASE_FOV + (overviewFov(aspect) - BASE_FOV) * p);
      const push = 1 - 0.06 * Math.sin(Math.min(1, t / PULL_BACK[0]) * Math.PI * 0.5);
      camera.position.copy(START.pos).multiplyScalar(push).lerp(overview, p);
      camera.position.x += 1.2 * Math.sin(p * Math.PI);
      look.copy(START.look).lerp(OVERVIEW.look, p);
      camera.lookAt(look);
      return;
    }

    if (active) {
      const spot = SPOTS[active];
      targetLook.set(...spot.focus);
      let k = 1;
      if (layout === "side") targetLook.x += 1;
      else {
        // Panel covers the lower part of the screen: centre the object and
        // frame it in the visible strip above the panel.
        targetLook.x = spot.fit ? spot.pos[0] : targetLook.x;
        const offLen = Math.hypot(...spot.offset);
        const halfH = Math.tan(THREE.MathUtils.degToRad(BASE_FOV / 2));
        const fitK = (spot.fit || 1.15) / (halfH * aspect) / offLen;
        k = THREE.MathUtils.clamp(Math.max(1.35, fitK), 1.35, 2.4);
        targetLook.y -= 0.47 * halfH * offLen * k;
      }
      targetPos.set(
        targetLook.x + spot.offset[0] * k,
        targetLook.y + spot.offset[1] * k,
        targetLook.z + spot.offset[2] * k
      );
    } else {
      overviewPosition(targetPos, aspect);
      targetLook.copy(OVERVIEW.look);
      targetPos.x += 0.8 * pointer.x;
      targetPos.y += 0.4 * pointer.y;
    }

    const speed = active ? 2.6 : 1.8;
    // close-ups use the normal lens; the wide lens is only for the overview
    setFov(camera, THREE.MathUtils.damp(camera.fov, active ? BASE_FOV : overviewFov(aspect), speed, delta));
    camera.position.x = THREE.MathUtils.damp(camera.position.x, targetPos.x, speed, delta);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, targetPos.y, speed, delta);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, targetPos.z, speed, delta);
    look.x = THREE.MathUtils.damp(look.x, targetLook.x, speed, delta);
    look.y = THREE.MathUtils.damp(look.y, targetLook.y, speed, delta);
    look.z = THREE.MathUtils.damp(look.z, targetLook.z, speed, delta);
    camera.lookAt(look);
  });

  return null;
}

const APPEAR_AT = {
  about: -1,
  experience: 1.9,
  education: 2.1,
  projects: 2.3,
  certifications: 2.5,
  skills: 2.7,
  contact: 2.9,
};

function Workspace({ colors, text, active, onSelect }) {
  const spot = (id, labelY, child) => (
    <Spot
      id={id}
      active={active}
      onSelect={onSelect}
      label={text.labels[id]}
      labelY={labelY}
      appearAt={APPEAR_AT[id]}
    >
      {child}
    </Spot>
  );

  return (
    <group>
      <Desk colors={colors} />
      {spot("about", 2.05, <Laptop colors={colors} text={text} />)}
      {spot("experience", 1.35, <Briefcase colors={colors} />)}
      {spot("education", 1.25, <Books colors={colors} />)}
      {spot("certifications", 1.65, <Trophy />)}
      {spot("skills", 1.85, <SkillsOrbit colors={colors} skills={text.skills} />)}
      {spot("projects", 3.05, <ProjectScreens colors={colors} projects={text.projects} />)}
      {spot("contact", 1.3, <Phone colors={colors} label={text.labels.contact} />)}
      <Mug />
      <Plant />
    </group>
  );
}

export default function DeskScene(props) {
  const { colors } = props;
  return (
    <Canvas dpr={[1, 1.75]} camera={{ fov: 40, near: 0.1, far: 200 }} gl={{ antialias: true, alpha: true }}>
      <ambientLight intensity={colors.dark ? 0.8 : 0.9} />
      <hemisphereLight args={[colors.primary, "#0B0F1E", colors.dark ? 0.9 : 0.25]} />
      <directionalLight position={[5, 8, 6]} intensity={colors.dark ? 1.8 : 1.7} />
      <directionalLight position={[-6, 4, -4]} intensity={0.7} color={colors.accent} />
      <Environment resolution={128}>
        <Lightformer intensity={2} position={[0, 5, 5]} scale={[10, 4, 1]} />
        <Lightformer intensity={1.2} color={colors.primary} position={[-5, 2, 0]} scale={[4, 4, 1]} />
        <Lightformer intensity={1.2} color={colors.accent} position={[5, 2, 0]} scale={[4, 4, 1]} />
      </Environment>
      <CameraRig active={props.active} layout={props.layout} skipIntro={props.skipIntro} />
      <Workspace {...props} />
      <Office floorY={FLOOR_Y} colors={colors} signLabel={`<${props.text.name.split(" ")[0]} />`} />
      <ContactShadows position={[0, FLOOR_Y + 0.01, 0]} opacity={colors.dark ? 0.55 : 0.3} scale={16} blur={2.6} far={3.2} />
      <Space colors={colors} />
      <Sparkles count={40} scale={[16, 8, 12]} position={[0, 2, 0]} size={1.6} speed={0.25} opacity={0.5} color={colors.primary} />
    </Canvas>
  );
}
