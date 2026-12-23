// The parts every use-case 3D view shares: renderer, lights, camera moves and labels.
// three.js is passed in, so a page can load it only when the view is needed.
//
// `cameras` maps each view to { position, target, width, height }, where the last two are how
// much of the scene has to stay in sight. `labels` returns the marks to place in HTML after
// each render. There is no perspective, so equal heights look equal wherever they stand and
// can be read against a ruler.
export function createStage({
  THREE, OrbitControls, canvas, cameras, reach, labels, reducedMotion = false,
}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.shadowMap.enabled = true;

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 2000);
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

  // Fits a part of the scene, at least this wide and this high, to the canvas.
  const shown = { width: 1, height: 1 };
  function frameScene({ width, height }) {
    Object.assign(shown, { width, height });
    const right = Math.max(width, (height * size.width) / size.height) / 2;
    const top = (right * size.height) / size.width;
    Object.assign(camera, { left: -right, right, top, bottom: -top });
    camera.updateProjectionMatrix();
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
      const goal = cameras[view];
      const position = new THREE.Vector3(...goal.position);
      const target = new THREE.Vector3(...goal.target);
      const from = { position: camera.position.clone(), target: controls.target.clone(), ...shown };
      const start = performance.now();
      const step = (now) => {
        const t = reducedMotion ? 1 : Math.min(Math.max(now - start, 0) / 700, 1);
        const eased = 1 - (1 - t) ** 3;
        camera.position.lerpVectors(from.position, position, eased);
        controls.target.lerpVectors(from.target, target, eased);
        frameScene({
          width: from.width + (goal.width - from.width) * eased,
          height: from.height + (goal.height - from.height) * eased,
        });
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
      frameScene(cameras[current]);
      camera.position.set(...cameras[current].position);
      controls.target.set(...cameras[current].target);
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

// A height scale to stand beside the subject: a post with a bar at every tick. `heightOf` turns
// a tick into scene units, and `line` is how thick to draw. `marks` gives the labels for it.
export function createRuler({
  THREE, stage, x, z, ticks, unit, title, line, heightOf = (tick) => tick,
}) {
  const group = new THREE.Group();
  const ink = new THREE.MeshBasicMaterial({ color: '#212529' });
  const bar = (width, height, right, up) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, line), ink);
    mesh.position.set(x + right, up, z);
    group.add(mesh);
  };
  const top = heightOf(ticks.at(-1));
  bar(line, top, 0, top / 2);
  ticks.forEach((tick) => bar(line * 5.5, line, line * 2.75, heightOf(tick)));

  return {
    group,
    marks: () => [
      ...ticks.map((tick) => ({
        ...stage.project(`tick-${tick}`, x + line * 6.5, heightOf(tick), z),
        tick: `${tick}${unit}`,
      })),
      { ...stage.project('scale', x, 0, z), scale: title },
    ],
  };
}
