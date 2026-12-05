import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

// نجمة ثمانية (خاتم) — مربعان متداخلان، كإطار ذهبي مجسّم
function octagramShape(R, holeScale) {
  const pts = (radius) => {
    const r = radius * Math.cos(Math.PI / 4) / Math.cos(Math.PI / 8);
    const out = [];
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8 + Math.PI / 8;
      const rad = i % 2 === 0 ? radius : r;
      out.push(new THREE.Vector2(Math.cos(a) * rad, Math.sin(a) * rad));
    }
    return out;
  };
  const shape = new THREE.Shape(pts(R));
  if (holeScale) shape.holes.push(new THREE.Path(pts(R * holeScale).reverse()));
  return shape;
}

export function createScene(canvas, { reduced }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(0, 0, 9);

  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const rig = new THREE.Group(); // يتحرك مع السكرول
  const tilt = new THREE.Group(); // يميل مع الماوس
  rig.add(tilt);
  scene.add(rig);

  // النجمة الذهبية
  const gold = new THREE.MeshPhysicalMaterial({
    color: 0xd9a441,
    metalness: 1,
    roughness: 0.26,
    clearcoat: 0.6,
    clearcoatRoughness: 0.2,
  });
  const starGeo = new THREE.ExtrudeGeometry(octagramShape(1.6, 0.72), {
    depth: 0.32,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.06,
    bevelSegments: 6,
    curveSegments: 1,
  });
  starGeo.center();
  const star = new THREE.Mesh(starGeo, gold);
  tilt.add(star);

  // نجمة داخلية أصغر بلون البُنّ المحمّص، تدور عكسها
  const inner = new THREE.Mesh(
    (() => {
      const g = new THREE.ExtrudeGeometry(octagramShape(0.78, 0.5), {
        depth: 0.22, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.04, bevelSegments: 4, curveSegments: 1,
      });
      g.center();
      return g;
    })(),
    new THREE.MeshPhysicalMaterial({ color: 0x6b4a33, metalness: 0.9, roughness: 0.35 })
  );
  tilt.add(inner);

  // إطار خطّي كبير خلفها
  const lineGeo = new THREE.EdgesGeometry(new THREE.ShapeGeometry(octagramShape(2.9, 0)));
  const outline = new THREE.LineSegments(lineGeo, new THREE.LineBasicMaterial({ color: 0x8a6a45, transparent: true, opacity: 0.5 }));
  outline.position.z = -0.6;
  tilt.add(outline);

  // دخان لبان: نقاط دافئة تطفو
  const COUNT = window.innerWidth < 720 ? 260 : 600;
  const pos = new Float32Array(COUNT * 3);
  const seeds = new Float32Array(COUNT);
  for (let i = 0; i < COUNT; i++) {
    const r = 2.4 + Math.random() * 3.2;
    const a = Math.random() * Math.PI * 2;
    pos[i * 3] = Math.cos(a) * r;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 6;
    pos[i * 3 + 2] = Math.sin(a) * r - 1;
    seeds[i] = Math.random();
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const dust = new THREE.Points(
    dustGeo,
    new THREE.PointsMaterial({ color: 0xefe6d8, size: 0.022, transparent: true, opacity: 0.55, depthWrite: false })
  );
  rig.add(dust);

  // حالة
  const state = {
    mouse: new THREE.Vector2(),
    eased: new THREE.Vector2(),
    scroll: 0, // 0..1 على كامل الصفحة
    intro: reduced ? 1 : 0,
  };

  function layout() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    // على الكمبيوتر: يسار الشاشة (النص على اليمين). على الجوال: أعلى الوسط.
    if (w > 860) {
      rig.userData.baseX = -2.35 * camera.aspect / 1.6;
      rig.userData.baseY = 0.35;
      rig.userData.baseScale = 0.82;
      rig.userData.exitX = -2.6;
      rig.userData.exitY = 0.6;
    } else {
      rig.userData.baseX = 0;
      rig.userData.baseY = 1.55;
      rig.userData.baseScale = 0.56;
      rig.userData.exitX = 0;
      rig.userData.exitY = 5;
    }
  }
  layout();
  window.addEventListener("resize", layout);

  if (!reduced) {
    window.addEventListener("pointermove", (e) => {
      state.mouse.set((e.clientX / window.innerWidth) * 2 - 1, -((e.clientY / window.innerHeight) * 2 - 1));
    }, { passive: true });
  }

  const clock = new THREE.Clock();
  let running = true;

  function frame() {
    if (!running) return;
    const t = clock.getElapsedTime();
    const s = state.scroll;

    state.eased.lerp(state.mouse, 0.05);
    tilt.rotation.y = state.eased.x * 0.5;
    tilt.rotation.x = -state.eased.y * 0.35;

    const spin = reduced ? 0 : t * 0.12;
    star.rotation.z = spin + s * Math.PI * 1.5;
    inner.rotation.z = -spin * 1.6 - s * Math.PI * 2;
    outline.rotation.z = spin * 0.5;
    // ما تصير النجمة جانبية أبدًا: ميل محدود
    rig.rotation.y = Math.sin(s * Math.PI * 2) * 0.45;
    // تخرج تدريجيًا من خلف النص بعد البداية
    const e = Math.min(1, s * 6);

    const k = state.intro;
    const sc = rig.userData.baseScale * (0.6 + 0.4 * k);
    rig.scale.setScalar(sc);
    rig.position.x = rig.userData.baseX + rig.userData.exitX * e;
    rig.position.y = rig.userData.baseY + rig.userData.exitY * e + (reduced ? 0 : Math.sin(t * 0.6) * 0.06);

    if (!reduced) {
      const p = dustGeo.attributes.position.array;
      for (let i = 0; i < COUNT; i++) {
        p[i * 3 + 1] += 0.0016 + seeds[i] * 0.002;
        if (p[i * 3 + 1] > 3) p[i * 3 + 1] = -3;
      }
      dustGeo.attributes.position.needsUpdate = true;
    }

    renderer.render(scene, camera);
    if (!reduced) requestAnimationFrame(frame);
  }

  document.addEventListener("visibilitychange", () => {
    if (reduced) return;
    running = !document.hidden;
    if (running) requestAnimationFrame(frame);
  });

  requestAnimationFrame(frame);

  return {
    state,
    render: () => reduced && requestAnimationFrame(frame),
    rig,
  };
}
