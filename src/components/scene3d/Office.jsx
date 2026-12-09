import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";

/* ==========================================================================
   Tech-company open space around the desk
   - back wall: solid slatted section (neon sign + dashboard TV) on the left,
     floor-to-ceiling glass on the right, opening onto the night city
   - server racks, plants, rug, ceiling light strips
   ========================================================================== */
const ROOM = { back: -10, left: -16, right: 16, front: 30, ceiling: 9 };
const GLASS_FROM = -4.5; // x where the glass curtain wall starts

function useCanvas(width, height, draw, deps) {
  const canvas = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = width;
    c.height = height;
    return c;
  }, [width, height]);
  const texture = useMemo(() => {
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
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

/* ---------- Polished concrete floor with large tiles ---------- */
function Floor({ y, dark }) {
  const tex = useCanvas(
    1024,
    1024,
    ctx => {
      ctx.fillStyle = dark ? "#1a1d24" : "#d9dce2";
      ctx.fillRect(0, 0, 1024, 1024);
      let seed = 11;
      const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
      for (let i = 0; i < 2500; i++) {
        ctx.fillStyle = dark ? `rgba(255,255,255,${rnd() * 0.025})` : `rgba(0,0,0,${rnd() * 0.03})`;
        ctx.fillRect(rnd() * 1024, rnd() * 1024, 2 + rnd() * 6, 2 + rnd() * 6);
      }
      ctx.strokeStyle = dark ? "rgba(0,0,0,0.55)" : "rgba(0,0,0,0.12)";
      ctx.lineWidth = 4;
      ctx.strokeRect(0, 0, 1024, 1024);
    },
    [dark]
  );
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(20, 20);

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y, 10]} receiveShadow>
      <planeGeometry args={[80, 80]} />
      <meshStandardMaterial map={tex} roughness={0.32} metalness={0.15} />
    </mesh>
  );
}

function Rug({ y, colors }) {
  return (
    <group position={[0, y + 0.012, 0.6]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[13, 9.5]} />
        <meshStandardMaterial color={colors.dark ? "#232837" : "#b9bfcc"} roughness={1} />
      </mesh>
      {/* thin accent border */}
      {[
        [0, 4.65, 12.7, 0.06],
        [0, -4.65, 12.7, 0.06],
        [6.4, 0, 0.06, 9.2],
        [-6.4, 0, 0.06, 9.2],
      ].map(([x, z, w, d], i) => (
        <mesh key={i} position={[x, 0.004, z]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[w, d]} />
          <meshBasicMaterial color={colors.primary} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

/* ---------- Walls ---------- */
function Walls({ y, colors }) {
  const h = ROOM.ceiling - y;
  const wall = colors.dark ? "#141823" : "#e7e9ef";
  const slatColor = colors.dark ? "#6b4a33" : "#b98d63";
  const solidW = GLASS_FROM - ROOM.left;
  const slats = useMemo(() => {
    const list = [];
    for (let x = ROOM.left + 0.2; x < GLASS_FROM - 0.1; x += 0.32) list.push(x);
    return list;
  }, []);

  return (
    <group>
      {/* back wall, solid part */}
      <mesh position={[ROOM.left + solidW / 2, y + h / 2, ROOM.back - 0.1]}>
        <boxGeometry args={[solidW, h, 0.2]} />
        <meshStandardMaterial color={wall} roughness={0.85} />
      </mesh>
      {/* wooden acoustic slats */}
      {slats.map(x => (
        <mesh key={x} position={[x, y + h / 2, ROOM.back + 0.06]}>
          <boxGeometry args={[0.14, h - 0.2, 0.12]} />
          <meshStandardMaterial color={slatColor} roughness={0.7} />
        </mesh>
      ))}
      {/* side walls */}
      {[ROOM.left, ROOM.right].map(x => (
        <mesh key={x} position={[x, y + h / 2, (ROOM.back + ROOM.front) / 2]}>
          <boxGeometry args={[0.2, h, ROOM.front - ROOM.back]} />
          <meshStandardMaterial color={wall} roughness={0.85} />
        </mesh>
      ))}
      {/* ceiling + linear LED strips */}
      <mesh position={[0, ROOM.ceiling, (ROOM.back + ROOM.front) / 2]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[ROOM.right - ROOM.left, ROOM.front - ROOM.back]} />
        <meshStandardMaterial color={colors.dark ? "#0e1119" : "#f1f2f5"} roughness={0.9} side={THREE.DoubleSide} />
      </mesh>
      {[-6, 0, 6].map(x => (
        <mesh key={x} position={[x, ROOM.ceiling - 0.05, 4]}>
          <boxGeometry args={[0.18, 0.05, 22]} />
          <meshBasicMaterial color="#f4f7ff" toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

/* ---------- Glass curtain wall with mullions ---------- */
function GlassWall({ y, colors }) {
  const h = ROOM.ceiling - y;
  const w = ROOM.right - GLASS_FROM;
  const frame = colors.dark ? "#2b303c" : "#4a505c";
  const mullions = [];
  for (let x = GLASS_FROM; x <= ROOM.right + 0.01; x += w / 6) mullions.push(x);

  return (
    <group position={[0, 0, ROOM.back]}>
      <mesh position={[GLASS_FROM + w / 2, y + h / 2, 0]}>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial color="#8fa6ff" transparent opacity={0.05} depthWrite={false} />
      </mesh>
      {mullions.map(x => (
        <mesh key={x} position={[x, y + h / 2, 0]}>
          <boxGeometry args={[0.14, h, 0.2]} />
          <meshStandardMaterial color={frame} metalness={0.7} roughness={0.35} />
        </mesh>
      ))}
      {[y + 0.15, y + h * 0.62, ROOM.ceiling - 0.1].map((yy, i) => (
        <mesh key={i} position={[GLASS_FROM + w / 2, yy, 0]}>
          <boxGeometry args={[w, i === 0 ? 0.3 : 0.1, 0.2]} />
          <meshStandardMaterial color={frame} metalness={0.7} roughness={0.35} />
        </mesh>
      ))}
    </group>
  );
}

/* ---------- Neon company sign on the slatted wall ---------- */
function NeonSign({ label, colors }) {
  const tex = useCanvas(
    1024,
    256,
    ctx => {
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `700 120px ${colors.font}`;
      const g = ctx.createLinearGradient(150, 0, 874, 0);
      g.addColorStop(0, colors.primary);
      g.addColorStop(0.5, colors.mid);
      g.addColorStop(1, colors.accent);
      for (const blur of [40, 20, 8]) {
        ctx.shadowColor = colors.mid;
        ctx.shadowBlur = blur;
        ctx.fillStyle = g;
        ctx.fillText(label, 512, 128);
      }
      ctx.shadowBlur = 0;
      ctx.fillStyle = "rgba(255,255,255,0.85)";
      ctx.font = `600 120px ${colors.font}`;
      ctx.globalAlpha = 0.35;
      ctx.fillText(label, 512, 128);
      ctx.globalAlpha = 1;
    },
    [label, colors]
  );
  const mat = useRef(null);
  useFrame(({ clock }) => {
    // subtle neon hum
    if (mat.current) mat.current.opacity = 0.92 + Math.sin(clock.elapsedTime * 7) * 0.02 + Math.sin(clock.elapsedTime * 1.3) * 0.03;
  });

  return (
    <group position={[-7.9, 4.25, ROOM.back + 0.2]}>
      <mesh>
        <planeGeometry args={[6, 1.5]} />
        <meshBasicMaterial ref={mat} map={tex} transparent toneMapped={false} depthWrite={false} />
      </mesh>
      <pointLight position={[0, 0, 1.2]} intensity={6} distance={9} color={colors.mid} />
    </group>
  );
}

/* ---------- Wall-mounted dashboard TV ---------- */
function DashboardTV({ colors }) {
  const tex = useCanvas(
    1280,
    720,
    ctx => {
      ctx.fillStyle = "#0b1020";
      ctx.fillRect(0, 0, 1280, 720);
      ctx.fillStyle = "rgba(255,255,255,0.06)";
      ctx.fillRect(0, 0, 1280, 70);
      ctx.fillStyle = "#e2e8f0";
      ctx.font = `700 34px ${colors.font}`;
      ctx.fillText("Sprint dashboard", 40, 46);
      const cards = [
        ["Deployments", "128", colors.primary],
        ["Tests passed", "99.2%", colors.accent],
        ["Uptime", "99.98%", colors.mid],
      ];
      cards.forEach(([t, v, c], i) => {
        const x = 40 + i * 410;
        ctx.fillStyle = "rgba(255,255,255,0.05)";
        ctx.fillRect(x, 100, 380, 150);
        ctx.fillStyle = "#94a3b8";
        ctx.font = `600 26px ${colors.font}`;
        ctx.fillText(t, x + 24, 145);
        ctx.fillStyle = c;
        ctx.font = `800 64px ${colors.font}`;
        ctx.fillText(v, x + 24, 220);
      });
      // bar chart
      ctx.fillStyle = "rgba(255,255,255,0.05)";
      ctx.fillRect(40, 280, 780, 400);
      const bars = [0.4, 0.55, 0.5, 0.7, 0.62, 0.8, 0.75, 0.9, 0.85, 0.95];
      bars.forEach((b, i) => {
        const g = ctx.createLinearGradient(0, 640, 0, 640 - b * 320);
        g.addColorStop(0, colors.primary);
        g.addColorStop(1, colors.accent);
        ctx.fillStyle = g;
        ctx.fillRect(80 + i * 72, 640 - b * 320, 44, b * 320);
      });
      // line chart
      ctx.fillStyle = "rgba(255,255,255,0.05)";
      ctx.fillRect(850, 280, 390, 400);
      ctx.strokeStyle = colors.mid;
      ctx.lineWidth = 6;
      ctx.beginPath();
      [0.3, 0.45, 0.4, 0.6, 0.55, 0.75, 0.7, 0.88].forEach((v, i) => {
        const x = 880 + i * 46;
        const y = 640 - v * 320;
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      });
      ctx.stroke();
    },
    [colors]
  );

  return (
    <group position={[-8.3, 1.45, ROOM.back + 0.25]}>
      <RoundedBox args={[5.4, 3.1, 0.12]} radius={0.04} smoothness={3}>
        <meshStandardMaterial color="#0a0c12" roughness={0.3} metalness={0.4} />
      </RoundedBox>
      <mesh position={[0, 0, 0.065]}>
        <planeGeometry args={[5.2, 2.92]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
    </group>
  );
}

/* ---------- Server racks with blinking status LEDs ---------- */
function ServerRack({ position, seed }) {
  const h = 4.6;
  const led = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        uniforms: { uTime: { value: 0 }, uSeed: { value: seed } },
        vertexShader: `
          varying vec2 vUv;
          void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
        `,
        fragmentShader: `
          uniform float uTime;
          uniform float uSeed;
          varying vec2 vUv;
          float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7)) + uSeed) * 43758.5453); }
          void main() {
            // 14 server units, each with a row of LEDs on the right
            vec2 grid = vec2(10.0, 14.0);
            vec2 cell = floor(vUv * grid);
            vec2 f = fract(vUv * grid);
            float unitLine = smoothstep(0.0, 0.04, f.y) * smoothstep(1.0, 0.96, f.y);
            vec3 col = vec3(0.07, 0.08, 0.11) * unitLine + vec3(0.03);
            if (cell.x >= 6.0) {
              float d = length(f - vec2(0.5, 0.5));
              float r = hash(cell);
              float blink = step(0.5, fract(uTime * (0.6 + r * 2.5) + r * 10.0));
              vec3 c = r < 0.6 ? vec3(0.2, 1.0, 0.45) : (r < 0.85 ? vec3(0.25, 0.6, 1.0) : vec3(1.0, 0.65, 0.2));
              col += c * smoothstep(0.22, 0.05, d) * (0.35 + 0.65 * blink) * 1.6;
            } else {
              // vent pattern
              col += vec3(0.04) * step(0.5, fract(f.x * 6.0));
            }
            gl_FragColor = vec4(col, 1.0);
          }
        `,
      }),
    [seed]
  );
  useFrame(({ clock }) => {
    led.uniforms.uTime.value = clock.elapsedTime;
  });

  return (
    <group position={position}>
      <RoundedBox args={[1.5, h, 1.4]} radius={0.04} smoothness={3} position={[0, h / 2, 0]}>
        <meshStandardMaterial color="#12151c" metalness={0.6} roughness={0.4} />
      </RoundedBox>
      <mesh position={[0, h / 2, 0.71]} material={led}>
        <planeGeometry args={[1.3, h - 0.3]} />
      </mesh>
    </group>
  );
}

/* ---------- Large potted plant (bushy indoor plant) ---------- */
function mulberry32(seed) {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function FloorPlant({ position, scale = 1, seed = 1 }) {
  const { leaves, stems } = useMemo(() => {
    const rnd = mulberry32(seed * 9973);
    const leaves = [];
    const N = 46;
    for (let i = 0; i < N; i++) {
      const t = i / (N - 1);
      const ang = i * 2.39996 + rnd() * 0.4; // golden angle spiral
      const y = 1.35 + t * 1.9 + (rnd() - 0.5) * 0.15;
      const r = 0.2 + Math.sin(Math.PI * Math.min(1, t * 1.1)) * 0.75 + rnd() * 0.12;
      leaves.push({
        pos: [Math.cos(ang) * r, y, Math.sin(ang) * r],
        rotY: -ang,
        tilt: -0.35 - rnd() * 0.5,
        size: 0.85 + rnd() * 0.5,
        shade: rnd(),
      });
    }
    const stems = Array.from({ length: 6 }, (_, i) => {
      const ang = (i / 6) * Math.PI * 2 + rnd();
      return { ang, lean: 0.12 + rnd() * 0.18, h: 1.6 + rnd() * 1.2 };
    });
    return { leaves, stems };
  }, [seed]);

  return (
    <group position={position} scale={scale}>
      {/* pot + soil */}
      <mesh position={[0, 0.55, 0]}>
        <cylinderGeometry args={[0.55, 0.42, 1.1, 32]} />
        <meshStandardMaterial color="#e9e4da" roughness={0.6} />
      </mesh>
      <mesh position={[0, 1.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.52, 32]} />
        <meshStandardMaterial color="#3b2a1d" roughness={1} />
      </mesh>
      {/* stems */}
      {stems.map((st, i) => (
        <mesh
          key={i}
          position={[Math.cos(st.ang) * st.lean * st.h * 0.5, 1.08 + st.h / 2, Math.sin(st.ang) * st.lean * st.h * 0.5]}
          rotation={[Math.sin(st.ang) * st.lean, 0, -Math.cos(st.ang) * st.lean]}
        >
          <cylinderGeometry args={[0.025, 0.035, st.h, 6]} />
          <meshStandardMaterial color="#4f6b2f" roughness={0.8} />
        </mesh>
      ))}
      {/* leaves: flattened ellipsoids pointing outward and drooping */}
      {leaves.map((l, i) => (
        <group key={i} position={l.pos} rotation={[0, l.rotY, 0]}>
          <mesh rotation={[0, 0, l.tilt]} position={[0.16 * l.size, 0, 0]} scale={[0.34 * l.size, 0.035, 0.15 * l.size]}>
            <sphereGeometry args={[1, 12, 8]} />
            <meshStandardMaterial
              color={l.shade < 0.33 ? "#2e7d4f" : l.shade < 0.66 ? "#3a9460" : "#4caf72"}
              roughness={0.6}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* ---------- Night city outside the windows ---------- */
function City({ dark }) {
  const ref = useRef(null);
  const count = 260;

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uTime: { value: 0 }, uDay: { value: dark ? 0 : 1 } },
        vertexShader: `
          varying vec3 vWorld;
          varying vec3 vN;
          varying float vSeed;
          void main() {
            vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
            vWorld = wp.xyz;
            vN = normalize(mat3(modelMatrix * instanceMatrix) * normal);
            vSeed = instanceMatrix[3].x * 0.37 + instanceMatrix[3].z * 0.11;
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: `
          uniform float uTime;
          uniform float uDay;
          varying vec3 vWorld;
          varying vec3 vN;
          varying float vSeed;
          float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7)) + vSeed) * 43758.5453); }
          void main() {
            vec3 n = normalize(vN);
            vec3 col = vec3(0.025, 0.03, 0.05);
            if (abs(n.y) < 0.5) {
              float u = abs(n.z) > 0.5 ? vWorld.x : vWorld.z;
              vec2 cell = floor(vec2(u * 2.2, vWorld.y * 2.6));
              vec2 f = fract(vec2(u * 2.2, vWorld.y * 2.6));
              float win = step(0.18, f.x) * step(f.x, 0.82) * step(0.2, f.y) * step(f.y, 0.75);
              float r = hash(cell);
              float lit = step(0.58, r);
              vec3 warm = vec3(1.0, 0.78, 0.45);
              vec3 cool = vec3(0.55, 0.75, 1.0);
              col += mix(warm, cool, step(0.85, r)) * win * lit * (0.55 + 0.45 * hash(cell + 3.1));
              // a few rooftop aviation lights
            }
            float dist = length(vWorld.xz);
            if (uDay > 0.5) {
              // daytime: sunlit concrete & glass facades, windows reflect the sky
              float tone = fract(vSeed * 7.13);
              vec3 facade = mix(vec3(0.62, 0.66, 0.72), vec3(0.82, 0.8, 0.76), tone);
              float light = abs(n.y) > 0.5 ? 1.05 : (n.x > 0.5 ? 0.95 : (n.z > 0.5 ? 0.85 : 0.7));
              col = facade * light;
              if (abs(n.y) < 0.5) {
                float u = abs(n.z) > 0.5 ? vWorld.x : vWorld.z;
                vec2 f = fract(vec2(u * 2.2, vWorld.y * 2.6));
                float win = step(0.15, f.x) * step(f.x, 0.85) * step(0.18, f.y) * step(f.y, 0.78);
                vec3 glass = mix(vec3(0.3, 0.45, 0.62), vec3(0.6, 0.75, 0.9), fract(vSeed * 3.7));
                col = mix(col, glass * light, win * 0.85);
              }
              col = mix(col, vec3(0.58, 0.74, 0.93), smoothstep(40.0, 120.0, dist) * 0.7);
            } else {
              // night: atmospheric haze with distance
              col = mix(col, vec3(0.07, 0.05, 0.13), smoothstep(45.0, 120.0, dist) * 0.75);
            }
            gl_FragColor = vec4(col, 1.0);
          }
        `,
      }),
    []
  );
  useEffect(() => {
    material.uniforms.uDay.value = dark ? 0 : 1;
  }, [dark, material]);

  useEffect(() => {
    const m = new THREE.Matrix4();
    let seed = 42;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < count; i++) {
      // seen from a high floor: most rooftops sit below eye level
      const z = -40 - rnd() * 75;
      const x = (rnd() - 0.5) * 190;
      const far = (-z - 40) / 75;
      const top = -26 + rnd() * 16 + far * 14 + (rnd() < 0.07 ? 10 : 0);
      const base = -90;
      const h = top - base;
      const w = 2 + rnd() * 4;
      const d = 2 + rnd() * 4;
      m.compose(new THREE.Vector3(x, base + h / 2, z), new THREE.Quaternion(), new THREE.Vector3(w, h, d));
      ref.current.setMatrixAt(i, m);
    }
    ref.current.instanceMatrix.needsUpdate = true;
  }, []);

  return (
    <instancedMesh ref={ref} args={[null, null, count]} material={material} frustumCulled={false}>
      <boxGeometry args={[1, 1, 1]} />
    </instancedMesh>
  );
}

export default function Office({ floorY, colors, signLabel }) {
  return (
    <group>
      <Floor y={floorY - 0.02} dark={colors.dark} />
      <Rug y={floorY - 0.02} colors={colors} />
      <Walls y={floorY} colors={colors} />
      <GlassWall y={floorY} colors={colors} />
      <NeonSign label={signLabel} colors={colors} />
      <DashboardTV colors={colors} />
      <ServerRack position={[10.2, floorY, ROOM.back + 1.3]} seed={1.3} />
      <ServerRack position={[11.9, floorY, ROOM.back + 1.3]} seed={7.9} />
      <FloorPlant position={[-14.4, floorY, ROOM.back + 1.4]} scale={1.3} seed={1} />
      <FloorPlant position={[14.3, floorY, ROOM.back + 1.6]} scale={1.2} seed={2} />
      <FloorPlant position={[-4.2, floorY, ROOM.back + 1.4]} scale={1} seed={3} />
      <City dark={colors.dark} />
    </group>
  );
}
