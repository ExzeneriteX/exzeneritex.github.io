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

function updateOuterStroke(glCanvas, strokeCanvas, maskCanvas, strokePx = 6) {
  const w = glCanvas.width;
  const h = glCanvas.height;
  strokeCanvas.width = w;
  strokeCanvas.height = h;
  maskCanvas.width = w;
  maskCanvas.height = h;

  const mctx = maskCanvas.getContext("2d");
  mctx.clearRect(0, 0, w, h);
  mctx.globalCompositeOperation = "source-over";
  mctx.drawImage(glCanvas, 0, 0);
  mctx.globalCompositeOperation = "source-in";
  mctx.fillStyle = "#ffffff";
  mctx.fillRect(0, 0, w, h);

  const sctx = strokeCanvas.getContext("2d");
  sctx.clearRect(0, 0, w, h);
  sctx.globalCompositeOperation = "source-over";
  const steps = 24;
  for (let r = 1; r <= strokePx; r++) {
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      sctx.drawImage(maskCanvas, Math.cos(a) * r, Math.sin(a) * r);
    }
  }
  sctx.globalCompositeOperation = "destination-out";
  sctx.drawImage(maskCanvas, 0, 0);
  sctx.globalCompositeOperation = "source-over";
}

window.addEventListener("DOMContentLoaded", () => {
  const snippetWrap = document.querySelector(".snippets-wrap");

  document.querySelectorAll("img").forEach((img) => {
    if (snippetWrap && snippetWrap.contains(img)) return;
    
    document.querySelectorAll(".showcasewrap img").forEach((img) => {
      const deg = (Math.random() * 30 - 15).toFixed(2);
      img.style.transform = `rotate(${deg * 30}deg)`;
    }); 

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

    const canvas = renderer.domElement;
    const cssW = `${isWide ? Math.min(cw, 208) : cw}px`;
    const cssMaxW = isWide ? "43vw" : "100%";

    const wrapper = document.createElement("div");
    wrapper.style.position = "relative";
    wrapper.style.display = "inline-block";
    wrapper.style.width = cssW;
    wrapper.style.maxWidth = cssMaxW;
    wrapper.style.height = "auto";
    wrapper.style.flexShrink = "0";
    wrapper.style.pointerEvents = "none";

    const strokeCanvas = document.createElement("canvas");
    strokeCanvas.style.display = "block";
    strokeCanvas.style.width = "100%";
    strokeCanvas.style.height = "auto";
    strokeCanvas.style.position = "relative";
    strokeCanvas.style.zIndex = "1";

    const maskCanvas = document.createElement("canvas");

    canvas.style.display = "block";
    canvas.style.position = "absolute";
    canvas.style.inset = "0";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.zIndex = "2";
    canvas.style.overflow = "visible";
    canvas.style.cursor = "default";
    canvas.style.touchAction = "auto";
    canvas.style.pointerEvents = "none";

    wrapper.appendChild(strokeCanvas);
    wrapper.appendChild(canvas);

    const strokePx = isWide ? 6 : 8;
    const renderWithStroke = () => {
      renderer.render(scene, camera);
      updateOuterStroke(canvas, strokeCanvas, maskCanvas, strokePx);
    };

    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin("anonymous");
    const texture = loader.load(img.src, () => {
      texture.needsUpdate = true;
      frontMat.map = texture;
      frontMat.needsUpdate = true;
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

    img.replaceWith(wrapper);
    requestAnimationFrame(renderWithStroke);
  });
});
