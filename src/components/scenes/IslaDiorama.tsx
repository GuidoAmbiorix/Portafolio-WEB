import * as THREE from "three";
import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useLoader, useThree, type ThreeEvent } from "@react-three/fiber";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { useNavigate } from "react-router-dom";
import gsap from "gsap";
import escena from "@/data/isla-escena.json";
import { zones, type Zone } from "@/data/zones";

/**
 * La isla en vivo de la Home: única escena WebGL del sitio.
 *
 * La luz viene horneada desde Cycles (textura en el terreno, colores por
 * vértice en las piezas), así que todo se dibuja con MeshBasicMaterial: cero
 * luces en tiempo real. Lo único que se calcula por frame es el agua.
 */

const GLB = "/models/isla.glb";
// Draco: three.js empaqueta el decodificador con el sitio (mismo origen, con
// hash de caché): no hace falta CDN ni copia manual en /public.
const withDraco = (loader: GLTFLoader) => {
  loader.setDRACOLoader(new DRACOLoader());
};
type Vec3 = [number, number, number];

const OVERVIEW_TARGET = new THREE.Vector3(0.6, 0.6, 2.6);
const OVERVIEW_DIR = new THREE.Vector3(28, 24, 28).normalize();
const FADE_START = escena.cropRadius - 5;
const FADE_END = escena.cropRadius - 0.5;

const zoneByPiece = new Map<string, Zone>(zones.filter((z) => z.escena).map((z) => [z.escena!, z]));
const camKey: Record<string, keyof typeof escena.cameras> = {
  Cabana: "cabana",
  Biblioteca: "biblioteca",
  Bunker: "bunker",
  Muelle: "muelle",
};

function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Desvanece por radio: la isla se disuelve en el cielo de CSS, sin borde. */
function radialFade(mat: THREE.Material) {
  mat.transparent = true;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uR0 = { value: FADE_START };
    shader.uniforms.uR1 = { value: FADE_END };
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vWorld;")
      .replace("#include <project_vertex>", "#include <project_vertex>\nvWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vWorld;\nuniform float uR0;\nuniform float uR1;")
      .replace("#include <opaque_fragment>", "diffuseColor.a *= 1.0 - smoothstep(uR0, uR1, length(vWorld.xz));\n#include <opaque_fragment>");
  };
}

const waterVertex = /* glsl */ `
  varying vec3 vWorld;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;

const waterFragment = /* glsl */ `
  uniform float uTime;
  uniform float uR0;
  uniform float uR1;
  uniform vec3 uShallow;
  uniform vec3 uDeep;
  varying vec3 vWorld;
  void main() {
    float r = length(vWorld.xz);
    float deep = smoothstep(9.0, 16.0, r);
    vec3 col = mix(uShallow, uDeep, deep);
    // Destellos del sol: dos ondas cruzadas que se desplazan.
    float s = sin(vWorld.x * 1.7 + uTime * 0.9) * sin(vWorld.z * 1.3 - uTime * 0.7);
    float s2 = sin((vWorld.x + vWorld.z) * 0.9 - uTime * 0.5);
    col += vec3(1.0, 0.93, 0.8) * smoothstep(0.93, 0.995, s * 0.7 + s2 * 0.3) * 0.35;
    float a = mix(0.28, 0.86, deep) * (1.0 - smoothstep(uR0, uR1, r));
    gl_FragColor = vec4(col, a);
    #include <colorspace_fragment>
  }
`;

function Water() {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: waterVertex,
        fragmentShader: waterFragment,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uR0: { value: FADE_START },
          uR1: { value: FADE_END },
          uShallow: { value: new THREE.Color("#5cc4b5").convertSRGBToLinear() },
          uDeep: { value: new THREE.Color("#1f7f75").convertSRGBToLinear() },
        },
      }),
    []
  );
  useFrame((_, d) => {
    mat.uniforms.uTime.value += d;
  });
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={0.005} renderOrder={2} material={mat}>
      <circleGeometry args={[escena.cropRadius, 96]} />
    </mesh>
  );
}

interface Piece {
  name: string;
  mesh: THREE.Mesh;
  zone?: Zone;
}

interface Shared {
  hovered: string | null;
  setHovered: (h: string | null) => void;
  onPick: (piece: string) => void;
  onRed: () => void;
  hop: React.MutableRefObject<number>;
  labels: React.MutableRefObject<Record<string, HTMLElement | null>>;
}

const pieceOf = (o: THREE.Object3D) => (o.name.startsWith("Zona_") ? o.name.slice(5) : null);

function Island({ hovered, setHovered, onPick, onRed, hop }: Shared) {
  const { scene } = useLoader(GLTFLoader, GLB, withDraco);

  const pieces = useMemo<Piece[]>(() => {
    const list: Piece[] = [];
    scene.traverse((o) => {
      if (!(o as THREE.Mesh).isMesh) return;
      const mesh = o as THREE.Mesh;
      const old = mesh.material as THREE.MeshStandardMaterial;
      if (mesh.name.startsWith("Zona_")) {
        mesh.material = new THREE.MeshBasicMaterial({ vertexColors: true });
        const name = mesh.name.slice(5);
        list.push({ name, mesh, zone: zoneByPiece.get(name) });
      } else {
        const m = new THREE.MeshBasicMaterial({ map: old.map ?? null });
        radialFade(m);
        mesh.material = m;
        mesh.renderOrder = 0;
      }
    });
    return list;
  }, [scene]);

  useFrame((_, dt) => {
    const k = 1 - Math.exp(-dt * 10);
    for (const p of pieces) {
      const on = hovered === p.name && !!p.zone;
      p.mesh.position.y = THREE.MathUtils.lerp(p.mesh.position.y, on ? 0.35 : 0, k);
      const c = (p.mesh.material as THREE.MeshBasicMaterial).color;
      c.setScalar(THREE.MathUtils.lerp(c.r, on ? 1.22 : 1, k));
      if (p.name === "Red" && hop.current > 0) {
        hop.current = Math.max(0, hop.current - dt);
        p.mesh.position.y = Math.sin((1 - hop.current / 0.6) * Math.PI) * 0.5;
      }
    }
  });

  useEffect(() => {
    document.body.style.cursor = hovered && (zoneByPiece.has(hovered) || hovered === "Red") ? "pointer" : "";
    return () => {
      document.body.style.cursor = "";
    };
  }, [hovered]);

  return (
    <primitive
      object={scene}
      onPointerMove={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        setHovered(pieceOf(e.object));
      }}
      onPointerLeave={() => setHovered(null)}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        const name = pieceOf(e.object);
        if (name === "Red") onRed();
        else if (name && zoneByPiece.has(name)) onPick(name);
      }}
    />
  );
}

/** Mueve las etiquetas HTML (fuera del canvas) sobre su ancla 3D cada frame.
 * Más barato que un <Html> por etiqueta, y sin sus raíces de React aparte. */
function LabelTracker({ labels }: Pick<Shared, "labels">) {
  const { camera, size } = useThree();
  const v = useMemo(() => new THREE.Vector3(), []);
  useFrame(() => {
    for (const [name, el] of Object.entries(labels.current)) {
      if (!el) continue;
      const a = escena.zones[name as keyof typeof escena.zones]?.anchor as Vec3 | undefined;
      if (!a) continue;
      v.set(a[0], a[1], a[2]).project(camera);
      const x = (v.x * 0.5 + 0.5) * size.width;
      const y = (-v.y * 0.5 + 0.5) * size.height;
      el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      el.style.visibility = v.z > 1 ? "hidden" : "visible";
    }
  });
  return null;
}

/** Encuadre de la vista general: en desktop la isla va a la derecha (el texto
 * ocupa la izquierda); en vertical, centrada y más lejos. */
function useOverview() {
  const { size } = useThree();
  return useMemo(() => {
    const aspect = size.width / size.height;
    const portrait = aspect < 1;
    const fov = 26;
    const needW = portrait ? 25 : 54;
    const needH = portrait ? 22 : 27;
    const h = Math.max(needH, needW / aspect);
    const dist = h / 2 / Math.tan(THREE.MathUtils.degToRad(fov / 2));
    return {
      fov,
      position: OVERVIEW_TARGET.clone().addScaledVector(OVERVIEW_DIR, dist),
      target: OVERVIEW_TARGET.clone(),
      offsetX: portrait ? 0 : -size.width * 0.23,
    };
  }, [size.width, size.height]);
}

function Rig({ flight, hovered }: { flight: React.MutableRefObject<{ active: boolean; target: THREE.Vector3 }>; hovered: string | null }) {
  const { camera, size } = useThree();
  const ov = useOverview();
  const cam = camera as THREE.PerspectiveCamera;
  const want = useMemo(() => new THREE.Vector3(), []);
  const tmp = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    want.copy(ov.position);
    if (flight.current.active) return;
    cam.fov = ov.fov;
    cam.position.copy(ov.position);
    flight.current.target.copy(ov.target);
    cam.setViewOffset(size.width, size.height, ov.offsetX, 0, size.width, size.height);
    cam.updateProjectionMatrix();
  }, [cam, ov, size, flight, want]);

  useFrame((state) => {
    if (!flight.current.active && !reducedMotion()) {
      // Paralaje apenas perceptible con el mouse; se congela mientras hay una
      // zona bajo el cursor para que la isla no "se corra" al apuntarle.
      if (!hovered) {
        const p = state.pointer;
        want.copy(ov.position).add(tmp.set(p.x * 0.35, p.y * 0.2, -p.x * 0.35));
      }
      cam.position.lerp(want, 0.03);
    }
    cam.lookAt(flight.current.target);
  });
  return null;
}

function Scene(props: Omit<Shared, "onPick"> & { pickRef: React.MutableRefObject<(p: string) => void> }) {
  const navigate = useNavigate();
  const { camera, size } = useThree();
  const flight = useRef({ active: false, target: OVERVIEW_TARGET.clone() });

  const pick = (piece: string) => {
    const zone = zoneByPiece.get(piece);
    if (!zone || flight.current.active) return;
    const c = escena.cameras[camKey[piece]];
    const cam = camera as THREE.PerspectiveCamera;
    if (reducedMotion()) {
      navigate(zone.path);
      return;
    }
    flight.current.active = true;
    const tl = gsap.timeline({ onComplete: () => navigate(zone.path) });
    const offset = { x: cam.view?.offsetX ?? 0 };
    tl.to(cam.position, { x: c.position[0], y: c.position[1], z: c.position[2], duration: 1.1, ease: "power3.inOut" }, 0)
      .to(flight.current.target, { x: c.target[0], y: c.target[1], z: c.target[2], duration: 1.1, ease: "power3.inOut" }, 0)
      .to(cam, { fov: c.fov, duration: 1.1, ease: "power3.inOut" }, 0)
      .to(offset, {
        x: 0,
        duration: 1.1,
        ease: "power3.inOut",
        onUpdate: () => {
          cam.setViewOffset(size.width, size.height, offset.x, 0, size.width, size.height);
          cam.updateProjectionMatrix();
        },
      }, 0);
  };

  props.pickRef.current = pick;

  return (
    <>
      <Rig flight={flight} hovered={props.hovered} />
      <Island {...props} onPick={pick} />
      <LabelTracker labels={props.labels} />
      <Water />
    </>
  );
}

function useActive(ref: React.RefObject<HTMLDivElement | null>) {
  const [visible, setVisible] = useState(true);
  const [page, setPage] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.02 });
    io.observe(el);
    const onVis = () => setPage(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [ref]);
  return visible && page;
}

export function IslaDiorama({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const active = useActive(ref);
  const [hovered, setHovered] = useState<string | null>(null);
  const [bark, setBark] = useState(false);
  const hop = useRef(0);
  const labels = useRef<Record<string, HTMLElement | null>>({});
  const pickRef = useRef<(p: string) => void>(() => {});

  const onRed = () => {
    hop.current = 0.6;
    setBark(true);
    window.setTimeout(() => setBark(false), 1600);
  };

  return (
    <div ref={ref} className={className}>
      <Canvas
        flat
        frameloop={active ? "always" : "never"}
        dpr={[1, 1.5]}
        camera={{ fov: 26, near: 0.5, far: 400 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      >
        <Scene hovered={hovered} setHovered={setHovered} onRed={onRed} hop={hop} labels={labels} pickRef={pickRef} />
      </Canvas>

      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {zones
          .filter((z) => z.escena)
          .map((z) => {
            const on = hovered === z.escena;
            return (
              <button
                key={z.escena}
                ref={(el) => {
                  labels.current[z.escena!] = el;
                }}
                onClick={() => pickRef.current(z.escena!)}
                onMouseEnter={() => setHovered(z.escena!)}
                onMouseLeave={() => setHovered(null)}
                style={{ visibility: "hidden" }}
                className={`pointer-events-auto absolute left-0 top-0 flex items-center gap-2 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold shadow-[0_8px_20px_-10px_rgba(16,32,31,0.8)] transition-[background-color,color,scale] duration-300 ease-rebote ${
                  on ? "scale-110 bg-coral text-arena" : "bg-arena/90 text-petroleo"
                }`}
              >
                <span className="font-mono text-[0.6rem] opacity-70">{z.num}</span>
                {z.zone}
                <span className="opacity-60">· {z.page}</span>
                <span className={`inline-block transition-transform duration-300 ${on ? "rotate-45" : ""}`}>↗</span>
              </button>
            );
          })}
        <div
          ref={(el) => {
            labels.current.Red = el;
          }}
          style={{ visibility: "hidden" }}
          className={`absolute left-0 top-0 whitespace-nowrap rounded-2xl bg-tinta px-3 py-2 text-xs font-semibold text-arena transition-opacity duration-300 ${
            bark ? "opacity-100" : "opacity-0"
          }`}
        >
          ¡Guau! Soy Red.
        </div>
      </div>
    </div>
  );
}

useLoader.preload(GLTFLoader, GLB, withDraco);
