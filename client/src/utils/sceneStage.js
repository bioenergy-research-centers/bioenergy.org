// The parts every use-case 3D view shares: renderer, lights, camera moves and labels.
// three.js is passed in, so a page can load it only when the view is needed.
//
// `cameras` maps each view to { position, target, width }, where `width` is how much of the
// scene has to stay in sight. `labels` returns the marks to place in HTML after each render.
//
// Give `flat` as { width, height } to draw without perspective, keeping that much in sight.
// Equal heights then look equal wherever they stand, so they can be read against a scale.
export function createStage({
  THREE, OrbitControls, canvas, cameras, reach, labels, flat = null, reducedMotion = false,
}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.shadowMap.enabled = true;

  const scene = new THREE.Scene();
  const camera = flat
    ? new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 2000)
    : new THREE.PerspectiveCamera(30, 1, 1, 2000);
  scene.add(new THREE.HemisphereLight('#ffffff', '#d9cfba', 2.1));
  const sun = new THREE.DirectionalLight('#fff4dd', 2.2);
  sun.position.set(-0.6 * reach, 1.27 * reach, 0.8 * reach);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, {
    left: -reach, right: reach, top: reach, bottom: -reach, far: 4 * reach,
  });
  scene.add(sun);

  const controls = new OrbitControls(camera, canvas);
  controls.enableZoom = false;
  controls.enablePan = false;
  controls.minPolarAngle = 0.6;
  controls.maxPolarAngle = 1.5;
  canvas.style.touchAction = 'pan-y';   // let a finger scroll the page past the view

  const size = { width: 1, height: 1 };
  let current = Object.keys(cameras)[0];
  let frame = 0;
  let tween = 0;
  let onRender = () => {};

  // Backs the camera off on narrow screens so the whole subject stays in view.
  function cameraFor(view) {
    const { position, target, width } = cameras[view];
    const at = new THREE.Vector3(...target);
    const offset = new THREE.Vector3(...position).sub(at);
    if (flat) return { at, position: at.clone().add(offset) };
    const halfWidth = Math.tan((camera.fov * Math.PI) / 360) * offset.length() * camera.aspect;
    return { at, position: at.clone().add(offset.multiplyScalar(Math.max(1, width / 2 / halfWidth))) };
  }

  function render() {
    frame = 0;
    controls.update();
    renderer.render(scene, camera);
    onRender(labels());
  }
  const requestRender = () => {
    if (!frame) frame = requestAnimationFrame(render);
  };
  controls.addEventListener('change', requestRender);

  return {
    scene,
    camera,
    size,
    requestRender,
    // Moves the camera to a view. `onStep` gets the eased progress, from 0 to 1.
    moveTo(view, onStep) {
      current = view;
      cancelAnimationFrame(tween);
      const goal = cameraFor(view);
      const from = { position: camera.position.clone(), at: controls.target.clone() };
      const start = performance.now();
      const step = (now) => {
        const t = reducedMotion ? 1 : Math.min(Math.max(now - start, 0) / 700, 1);
        const eased = 1 - (1 - t) ** 3;
        camera.position.lerpVectors(from.position, goal.position, eased);
        controls.target.lerpVectors(from.at, goal.at, eased);
        onStep(eased);
        requestRender();
        if (t < 1) tween = requestAnimationFrame(step);
      };
      step(start);
    },
    // A label for a point in the scene, in pixels from the top left of the canvas.
    project(key, x, y, z) {
      const point = new THREE.Vector3(x, y, z).project(camera);
      return { key, left: ((point.x + 1) / 2) * size.width, top: ((1 - point.y) / 2) * size.height };
    },
    resize(width, height, pixelRatio = 1) {
      Object.assign(size, { width, height });
      renderer.setPixelRatio(Math.min(pixelRatio, 2));
      renderer.setSize(width, height, false);
      if (flat) {
        const right = Math.max(flat.width, (flat.height * width) / height) / 2;
        const top = (right * height) / width;
        Object.assign(camera, { left: -right, right, top, bottom: -top });
      } else {
        camera.aspect = width / height;
      }
      camera.updateProjectionMatrix();
      const { at, position } = cameraFor(current);
      camera.position.copy(position);
      controls.target.copy(at);
      requestRender();
    },
    onRender(callback) {
      onRender = callback;
    },
    dispose() {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(tween);
      controls.dispose();
      scene.traverse((object) => {
        object.geometry?.dispose();
        object.material?.dispose();
      });
      renderer.dispose();
    },
  };
}
