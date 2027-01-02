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
    const w = rect.width || 180;
    const h = rect.height || 180;
    const isTermux = img.classList.contains("img-termux");

    const depth = isTermux ? Math.min(w, h) * 0.35 : Math.min(w, h) * 0.25;

    const pad = 1.45;
    const cw = Math.round(w * pad);
    const ch = Math.round(h * pad);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(cw, ch);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, cw / ch, 0.1, 1000);
    camera.position.z = Math.max(w, h) * 2.2;

    const light = new THREE.DirectionalLight(0xffffff, 1.2);
    light.position.set(1, 1.5, 2);
    scene.add(light);
    scene.add(new THREE.AmbientLight(0xffffff, 0.65));

    const texture = new THREE.TextureLoader().load(img.src, () => {
      renderer.render(scene, camera);
    });
    texture.colorSpace = THREE.SRGBColorSpace;

    const sideMat = new THREE.MeshStandardMaterial({ color: 0x352447, roughness: 0.7 });
    const topMat = new THREE.MeshStandardMaterial({ color: 0x7b68d6, roughness: 0.6 });
    const frontMat = new THREE.MeshBasicMaterial({ map: texture });
    const backMat = new THREE.MeshStandardMaterial({ color: 0x2c1b2e });

    const materials = [
      sideMat,
      sideMat,
      topMat,
      topMat,
      frontMat,
      backMat
    ];

    const geo = new THREE.BoxGeometry(w, h, depth);
    const mesh = new THREE.Mesh(geo, materials);
    mesh.rotation.x = 0.22;
    mesh.rotation.y = 0.35;
    scene.add(mesh);

    const canvas = renderer.domElement;
    canvas.style.display = "block";
    canvas.style.flexShrink = "0";
    canvas.style.maxWidth = "100%";
    canvas.style.height = "auto";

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
