// Builds the 3D grid for the drought use case: one row per crop, one column per pretreatment.
// Three cells hold a study; the other six are open, and the last view fills them with the
// experiments that would round the set out.
import { createRuler, createStage } from '@/utils/sceneStage';

const CELL = 10;                 // one square of the board, in scene units
const TILE = CELL * 0.86;        // the slab drawn inside it
const BASE = 6;                  // "the same" sits here, so a tower can fall as well as rise
const STEP = 4;                  // and moves this far for a change either way
const GHOST = 3;                 // how tall the open cells stand in the last view

export const RESULT_HEIGHT = { down: BASE - STEP, flat: BASE, up: BASE + STEP };
export const RESULT_COLOR = { down: '#d9650b', flat: '#2f6fd0', up: '#04652f' };
export const RESULT_WORDS = {
  down: 'less fuel from the same biomass',
  flat: 'the same fuel from the same biomass',
  up: 'more fuel from the same biomass',
};

// The ruler reads in words, not numbers: the three studies measured different products, so
// their changes cannot share a scale. Only the direction is comparable.
const TICKS = ['Less fuel', 'The same', 'More fuel'];
const TICK_HEIGHT = { 'Less fuel': BASE - STEP, 'The same': BASE, 'More fuel': BASE + STEP };

// Row labels sit off the left edge and column labels off the front one, where no tower can
// rise into them. The ruler stands off the back right, beside a cell that is always empty.
const ROW_LABEL = 4.5;
const COLUMN_LABEL = 4;
const FRAME = { width: 56, height: 42 };
const CAMERAS = {
  tested: { position: [10, 46, 34], target: [-1, 1, 1], ...FRAME },
  // High enough that the rows stay apart, and barely turned, so a tower and the ruler beside
  // it stay close to level: the further the camera swings, the more the two tilt apart.
  result: { position: [3, 38, 42], target: [-1, 4, 1], ...FRAME },
  gap: { position: [14, 38, 38], target: [-1, 3, 1], ...FRAME },
};

// Where a cell sits. Crops run back to front, pretreatments left to right.
const centerOf = (row, column, rows, columns) => [
  (column - (columns - 1) / 2) * CELL,
  (row - (rows - 1) / 2) * CELL,
];

export function createDroughtScene({
  THREE, OrbitControls, canvas, crops, pretreatments, studies, reducedMotion,
}) {
  const state = { view: 'tested' };
  const stage = createStage({
    THREE, OrbitControls, canvas, cameras: CAMERAS, reach: 34, labels, reducedMotion,
  });

  // The board: a slab under every cell, solid where a study sits and pale where none does.
  const placed = studies.map((study) => {
    const [x, z] = centerOf(crops.indexOf(study.crop), pretreatments.indexOf(study.pretreatment),
      crops.length, pretreatments.length);
    return { ...study, x, z };
  });
  const taken = new Set(placed.map((study) => `${study.x},${study.z}`));
  const empty = [];
  crops.forEach((crop, row) => pretreatments.forEach((pretreatment, column) => {
    const [x, z] = centerOf(row, column, crops.length, pretreatments.length);
    if (!taken.has(`${x},${z}`)) empty.push({ crop, pretreatment, x, z });
  }));

  const tile = (x, z, color, height) => {
    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(TILE, height, TILE),
      new THREE.MeshStandardMaterial({ color, roughness: 1 }));
    slab.position.set(x, -height / 2, z);
    slab.receiveShadow = true;
    stage.scene.add(slab);
  };
  placed.forEach(({ x, z }) => tile(x, z, '#e6ddc8', 0.7));
  empty.forEach(({ x, z }) => tile(x, z, '#f0ebdf', 0.25));

  // The six empty cells, drawn as outlines until the last view fills them in.
  const outlines = new THREE.Group();
  empty.forEach(({ x, z }) => {
    const edge = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(TILE, GHOST, TILE)),
      new THREE.LineBasicMaterial({ color: '#a89c80' }));
    edge.position.set(x, GHOST / 2, z);
    outlines.add(edge);
  });
  stage.scene.add(outlines);

  const ghosts = empty.map(({ x, z }) => {
    const block = new THREE.Mesh(
      new THREE.BoxGeometry(TILE * 0.62, 1, TILE * 0.62).translate(0, 0.5, 0),
      new THREE.MeshStandardMaterial({
        color: '#8c93a0', roughness: 0.9, transparent: true, opacity: 0.55,
      }));
    block.position.set(x, 0, z);
    block.visible = false;
    stage.scene.add(block);
    return block;
  });

  // One tower per study. Height carries the result; color repeats it.
  const towers = placed.map((study) => {
    const tower = new THREE.Mesh(
      new THREE.BoxGeometry(TILE * 0.62, 1, TILE * 0.62).translate(0, 0.5, 0),
      new THREE.MeshStandardMaterial({ color: RESULT_COLOR[study.conversion], roughness: 0.75 }));
    tower.position.set(study.x, 0, study.z);
    tower.castShadow = true;
    stage.scene.add(tower);
    return tower;
  });

  const ruler = createRuler({
    THREE,
    stage,
    x: (pretreatments.length / 2) * CELL + 3,
    z: 0,          // level with the middle row, so its tower can be read straight across
    ticks: TICKS,
    unit: '',
    title: 'Fuel per gram of biomass',
    line: 0.22,
    heightOf: (tick) => TICK_HEIGHT[tick],
  });
  stage.scene.add(ruler.group);

  const heights = placed.map(() => BASE);
  const applyHeights = () => {
    towers.forEach((tower, i) => tower.scale.setY(Math.max(heights[i], 0.001)));
  };
  applyHeights();

  function show() {
    const { view } = state;
    ruler.group.visible = view === 'result';
    outlines.visible = view !== 'tested';
    ghosts.forEach((block) => { block.visible = view === 'gap'; });

    const from = heights.slice();
    const goal = placed.map((study) => (view === 'result' ? RESULT_HEIGHT[study.conversion] : BASE));
    stage.moveTo(view, (progress) => {
      goal.forEach((height, i) => { heights[i] = from[i] + (height - from[i]) * progress; });
      ghosts.forEach((block) => block.scale.setY(Math.max(GHOST * progress, 0.001)));
      applyHeights();
    });
  }

  function labels() {
    const marks = [];
    crops.forEach((crop, row) => {
      const [, z] = centerOf(row, 0, crops.length, pretreatments.length);
      marks.push({
        ...stage.project(`crop-${crop}`, -((pretreatments.length / 2) * CELL) - ROW_LABEL, 0, z),
        crop,
      });
    });
    pretreatments.forEach((pretreatment, column) => {
      const [x] = centerOf(0, column, crops.length, pretreatments.length);
      marks.push({
        ...stage.project(`pre-${pretreatment}`, x, 0, (crops.length / 2) * CELL + COLUMN_LABEL),
        pretreatment,
      });
    });
    placed.forEach((study, i) => {
      marks.push({ ...stage.project(`study-${study.crop}`, study.x, heights[i], study.z), study });
    });
    if (state.view === 'result') marks.push(...ruler.marks());
    return marks;
  }

  const raycaster = new THREE.Raycaster();
  return {
    ...stage,
    setView(view) {
      state.view = view;
      show();
    },
    // What is drawn at a point in the canvas: a study's tower, or an empty cell in the last view.
    pick(left, top) {
      // Towers move by their own matrix, so make sure the one being pointed at is where it looks.
      stage.scene.updateMatrixWorld();
      const { width, height } = stage.size;
      raycaster.setFromCamera(
        new THREE.Vector2((left / width) * 2 - 1, 1 - (top / height) * 2), stage.camera);
      const [onTower] = raycaster.intersectObjects(towers);
      if (onTower) return placed[towers.indexOf(onTower.object)];
      if (state.view !== 'gap') return null;
      const [onGhost] = raycaster.intersectObjects(ghosts);
      return onGhost ? empty[ghosts.indexOf(onGhost.object)] : null;
    },
    placed,
    empty,
    towers,
    ghosts,
  };
}
