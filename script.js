import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

const timeEl = document.getElementById("live-time");
const formatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Manila",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false
});

function updateClock() {
  if (!timeEl) return;
  timeEl.textContent = formatter.format(new Date());
}

updateClock();
setInterval(updateClock, 1000);

function drawOuterStroke(glCanvas, strokePx = 6) {
  const w = glCanvas.width;
  const h = glCanvas.height;

  const wrapper = document.createElement("div");
  wrapper.style.position = "relative";
  wrapper.style.display = "inline-block";
  wrapper.style.width = glCanvas.style.width;
  wrapper.style.maxWidth = glCanvas.style.maxWidth;
  wrapper.style.height = "auto";
  wrapper.style.flexShrink = "0";
  wrapper.style.pointerEvents = "none";

  const strokeCanvas = document.createElement("canvas");
  strokeCanvas.width = w;
  strokeCanvas.height = h;
  strokeCanvas.style.display = "block";
  strokeCanvas.style.width = "100%";
  strokeCanvas.style.height = "auto";

  const sctx = strokeCanvas.getContext("2d");

  // Silhouette mask (solid white where the 3D box exists)
  const maskCanvas = document.createElement("canvas");
  maskCanvas.width = w;
  maskCanvas.height = h;
  const mctx = maskCanvas.getContext("2d");
  mctx.drawImage(glCanvas, 0, 0);
  mctx.globalCompositeOperation = "source-in";
  mctx.fillStyle = "#ffffff";
  mctx.fillRect(0, 0, w, h);

  // Stamp solid white silhouette around the perimeter (no blur/gradient)
  const steps = 24;
  for (let r = 1; r <= strokePx; r++) {
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      sctx.drawImage(maskCanvas, Math.cos(a) * r, Math.sin(a) * r);
    }
  }

  // Punch out the interior so only the outer stroke remains
  sctx.globalCompositeOperation = "destination-out";
  sctx.drawImage(maskCanvas, 0, 0);

  glCanvas.style.position = "absolute";
  glCanvas.style.inset = "0";
  glCanvas.style.width = "100%";
  glCanvas.style.height = "100%";

  wrapper.appendChild(strokeCanvas);
  wrapper.appendChild(glCanvas);
  return wrapper;
}

window.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("img").forEach((img) => {
    const rect = img.getBoundingClientRect();
    const isTermux = img.classList.contains("img-termux");
    const isCube = img.classList.contains("box3d-cube");

    const baseW = rect.width || (isTermux ? 150 : 220);
    const baseH = rect.height || (isTermux ? 150 : 120);
    const w = isCube ? Math.max(baseW, baseH) : baseW;
    const h = isCube ? w : baseH;
    const depth = isCube ? w : Math.min(w, h) * (isTermux ? 0.65 : 0.52);

    const aspect = w / h;
    const isWide = aspect > 1.4;
    const padX = isWide ? 1.65 : 1.75;
    const padY = isWide ? 2.05 : 1.75;
    const cw = Math.round(w * padX);
    const ch = Math.round(h * padY);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      preserveDrawingBuffer: true
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(cw, ch, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;

    const scene = new THREE.Scene();
    const fov = 35;
    const camera = new THREE.PerspectiveCamera(fov, cw / ch, 0.1, 2000);

    const vFov = THREE.MathUtils.degToRad(fov);
    const fitHeight = h / (2 * Math.tan(vFov / 2));
    const fitWidth = w / (2 * Math.tan(vFov / 2) * camera.aspect);
    const zoom = isWide ? 1.4 : 1.72;
    camera.position.z = Math.max(fitHeight, fitWidth) * zoom;

    const hemi = new THREE.HemisphereLight(0xffffff, 0x7b68d6, 1.35);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.4);
    keyLight.position.set(1.5, 2.5, 3);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xd8c8ff, 0.7);
    fillLight.position.set(-2, -1, 2);
    scene.add(fillLight);

    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin("anonymous");

    const canvas = renderer.domElement;
    canvas.style.display = "block";
    canvas.style.flexShrink = "0";
    canvas.style.width = `${isWide ? Math.min(cw, 208) : cw}px`;
    canvas.style.maxWidth = isWide ? "43vw" : "100%";
    canvas.style.height = "auto";
    canvas.style.overflow = "visible";
    canvas.style.cursor = "default";
    canvas.style.touchAction = "auto";
    canvas.style.pointerEvents = "none";

    const strokePx = isWide ? 6 : 8;
    const host = drawOuterStroke(canvas, strokePx);

    const renderWithStroke = () => {
      renderer.render(scene, camera);
      const nextHost = drawOuterStroke(canvas, strokePx);
      host.replaceWith(nextHost);
    };

    const texture = loader.load(img.src, () => {
      texture.needsUpdate = true;
      renderWithStroke();
    });
    texture.colorSpace = THREE.SRGBColorSpace;

    const sideMat = new THREE.MeshStandardMaterial({
      color: 0x5c3d7a,
      roughness: 0.55,
      metalness: 0.05
    });
    const topMat = new THREE.MeshStandardMaterial({
      color: 0x9b87f5,
      roughness: 0.45,
      metalness: 0.05
    });
    const frontMat = new THREE.MeshBasicMaterial({ map: texture });
    const backMat = new THREE.MeshStandardMaterial({ color: 0x4b3b9c });

    const materials = [sideMat, sideMat, topMat, topMat, frontMat, backMat];

    const geo = new THREE.BoxGeometry(w, h, depth);
    const mesh = new THREE.Mesh(geo, materials);
    mesh.rotation.x = 0.24;
    mesh.rotation.y = isWide ? 0.6 : 0.42;
    scene.add(mesh);

    img.replaceWith(host);
    requestAnimationFrame(renderWithStroke);
  });
});
