import * as THREE from "https://unpkg.com/three@0.170.0/build/three.module.js";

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

window.addEventListener("load", () => {
  document.querySelectorAll("img").forEach((img) => {
    const rect = img.getBoundingClientRect();
    const isTermux = img.classList.contains("img-termux");
    const isCube = img.classList.contains("box3d-cube");

    const baseW = rect.width || (isTermux ? 150 : 220);
    const baseH = rect.height || (isTermux ? 150 : 120);
    const w = isCube ? Math.max(baseW, baseH) : baseW;
    const h = isCube ? w : baseH;
    const depth = isCube ? w : Math.min(w, h) * (isTermux ? 0.75 : 0.62);

    const aspect = w / h;
    const isWide = aspect > 1.4;
    const padX = isWide ? 1.55 : 1.65;
    const padY = isWide ? 1.95 : 1.65;
    const cw = Math.round(w * padX);
    const ch = Math.round(h * padY);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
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
    const zoom = isWide ? 1.68 : 1.72;
    camera.position.z = Math.max(fitHeight, fitWidth) * zoom;

    const hemi = new THREE.HemisphereLight(0xffffff, 0x7b68d6, 1.35);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.4);
    keyLight.position.set(1.5, 2.5, 3);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xd8c8ff, 0.7);
    fillLight.position.set(-2, -1, 2);
    scene.add(fillLight);

    const texture = new THREE.TextureLoader().load(img.src, () => {
      renderer.render(scene, camera);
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
    mesh.rotation.y = 0.42;
    scene.add(mesh);

    const canvas = renderer.domElement;
    canvas.style.display = "block";
    canvas.style.flexShrink = "0";
    canvas.style.width = `${isWide ? Math.min(cw, 222) : cw}px`;
    canvas.style.maxWidth = isWide ? "46vw" : "100%";
    canvas.style.height = "auto";
    canvas.style.overflow = "visible";

    img.replaceWith(canvas);
    renderer.render(scene, camera);

    let dragging = false;
    let prevX = 0;
    let prevY = 0;

    const onDown = (e) => {
      dragging = true;
      const p = e.touches ? e.touches[0] : e;
      prevX = p.clientX;
      prevY = p.clientY;
    };
    const onMove = (e) => {
      if (!dragging) return;
      const p = e.touches ? e.touches[0] : e;
      mesh.rotation.y += (p.clientX - prevX) * 0.015;
      mesh.rotation.x += (p.clientY - prevY) * 0.015;
      prevX = p.clientX;
      prevY = p.clientY;
      renderer.render(scene, camera);
    };
    const onUp = () => {
      dragging = false;
    };

    canvas.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    canvas.addEventListener("touchstart", onDown, { passive: true });
    window.addEventListener("touchmove", onMove, { passive: true });
    window.addEventListener("touchend", onUp);
  });
});
