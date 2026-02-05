import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160/build/three.module.js";

/* ---------- BASIC SETUP ---------- */
const renderer = new THREE.WebGLRenderer({ antialias: false });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
renderer.domElement.style.position = "fixed";
renderer.domElement.style.inset = "0";
renderer.domElement.style.zIndex = "0";
document.body.appendChild(renderer.domElement);

const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

/* ---------- LOAD SHADERS ---------- */
async function loadShader(path) {
  return fetch(path).then(r => r.text());
}

const [bufferAFrag, bufferBFrag, imageFrag] = await Promise.all([
  loadShader("shaders/bufferA.frag"),
  loadShader("shaders/bufferB.frag"),
  loadShader("shaders/image.frag")
]);

const vertexShader = `
varying vec2 vUv;
void main(){
  vUv = uv;
  gl_Position = vec4(position,1.0);
}
`;

/* ---------- RENDER TARGETS ---------- */
const rtA = new THREE.WebGLRenderTarget(window.innerWidth, window.innerHeight);
const rtB = new THREE.WebGLRenderTarget(window.innerWidth, window.innerHeight);

/* ---------- SCENES ---------- */
const sceneA = new THREE.Scene();
const sceneB = new THREE.Scene();
const sceneFinal = new THREE.Scene();

/* ---------- MATERIALS ---------- */

// BUFFER A (volumetric animation)
const matA = new THREE.ShaderMaterial({
  vertexShader,
  fragmentShader: bufferAFrag,
  uniforms: {
    iTime: { value: 0 },
    iResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
    uIntro: { value: 0 } // 🔥 intro control
  }
});

// BUFFER B (denoise)
const matB = new THREE.ShaderMaterial({
  vertexShader,
  fragmentShader: bufferBFrag,
  uniforms: {
    tInput: { value: rtA.texture },
    iResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) }
  }
});

// FINAL IMAGE
const matFinal = new THREE.ShaderMaterial({
  vertexShader,
  fragmentShader: imageFrag,
  uniforms: {
    tFinal: { value: rtB.texture },
    iResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) }
  }
});

/* ---------- FULLSCREEN QUADS ---------- */
const quad = new THREE.PlaneGeometry(2, 2);
sceneA.add(new THREE.Mesh(quad, matA));
sceneB.add(new THREE.Mesh(quad, matB));
sceneFinal.add(new THREE.Mesh(quad, matFinal));

/* ---------- ANIMATION LOOP ---------- */
const startTime = performance.now();

function animate(now) {
  const time = (now - startTime) / 1000;

  // Intro progression (0 → 1 over 5 seconds)
  const intro = Math.min(time / 5, 1);
  matA.uniforms.uIntro.value = intro;
  matA.uniforms.iTime.value = time;

  // PASS A
  renderer.setRenderTarget(rtA);
  renderer.render(sceneA, camera);

  // PASS B
  matB.uniforms.tInput.value = rtA.texture;
  renderer.setRenderTarget(rtB);
  renderer.render(sceneB, camera);

  // FINAL
  renderer.setRenderTarget(null);
  renderer.render(sceneFinal, camera);

  requestAnimationFrame(animate);
}

animate(performance.now());

/* ---------- RESIZE ---------- */
window.addEventListener("resize", () => {
  renderer.setSize(window.innerWidth, window.innerHeight);
  rtA.setSize(window.innerWidth, window.innerHeight);
  rtB.setSize(window.innerWidth, window.innerHeight);

  matA.uniforms.iResolution.value.set(window.innerWidth, window.innerHeight);
  matB.uniforms.iResolution.value.set(window.innerWidth, window.innerHeight);
  matFinal.uniforms.iResolution.value.set(window.innerWidth, window.innerHeight);
});
