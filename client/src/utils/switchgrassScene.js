// Builds the 3D map for the switchgrass use case: one column per plant, standing where the
// plant came from. One scene unit is 50 km.
import { createStage } from '@/utils/sceneStage';
import { GARDENS, GROUP_COLORS, placePlants, project } from '@/utils/switchgrass';

const KM = 1 / 50;
const RADIUS = 0.3;
const TALLEST = 22;          // the highest yield in any garden, so gardens can be compared
const ALL_SURVIVED = 12;
const YIELD_PIN = 25;
const WINTER_PINS = { Dakota: 19, Nebraska: 15, Missouri: 11 };   // stepped, so labels don't collide
const PALE = 0.5;            // plants that lost copies fade this far toward white
const THIN = 0.55;           // and are drawn this wide

const CAMERAS = {
  yield: { position: [-8, 94, 88], target: [-3, 2, 1], width: 84 },
  survival: { position: [-8, 88, 94], target: [-3, 2, 1], width: 84 },
  both: { position: [-8, 88, 94], target: [-3, 2, 1], width: 84 },
};

export const LABELED = { best: 'J016.A', cheapest: 'J463.A' };

export function createSwitchgrassScene({
  THREE, OrbitControls, canvas, plants, map, reducedMotion,
}) {
  const state = { view: 'yield', garden: 'Texas' };
  const stage = createStage({
    THREE, OrbitControls, canvas, cameras: CAMERAS, reach: 60, labels, reducedMotion,
  });
  const at = (lat, lon) => project(lat, lon).map((km) => km * KM);

  // The land: a thin slab with state borders drawn on top.
  const land = (rings, color, depth) => {
    const shapes = rings.map((ring) => new THREE.Shape(
      ring.map(([lon, lat]) => new THREE.Vector2(...at(lat, lon)))));
    const slab = new THREE.Mesh(
      new THREE.ExtrudeGeometry(shapes, { depth, bevelEnabled: false })
        .rotateX(-Math.PI / 2).translate(0, -depth, 0),
      new THREE.MeshStandardMaterial({ color, roughness: 1 }));
    slab.receiveShadow = true;
    return slab;
  };
  const borders = new THREE.LineSegments(
    new THREE.BufferGeometry().setFromPoints(map.states.flatMap((ring) => ring.flatMap(([lon, lat], i) =>
      [[lon, lat], ring[(i + 1) % ring.length]].map(([x, y]) => {
        const [east, north] = at(y, x);
        return new THREE.Vector3(east, 0.03, -north);
      })))),
    new THREE.LineBasicMaterial({ color: '#a89c80' }));
  stage.scene.add(land(map.states, '#e6ddc8', 0.8), land(map.neighbors, '#f0ebdf', 0.6), borders);

  const placed = placePlants(plants, (RADIUS * 2.1) / KM);
  const tallest = Math.max(...plants.flatMap((plant) => Object.values(plant.yields)));
  const mostTons = Math.max(...plants.map((plant) => plant.tons));
  const columns = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(RADIUS, RADIUS, 1, 10).translate(0, 0.5, 0),
    new THREE.MeshStandardMaterial({ roughness: 0.8 }), placed.length);
  columns.castShadow = true;
  columns.frustumCulled = false;
  stage.scene.add(columns);

  const pins = Object.fromEntries(Object.entries(GARDENS).map(([name, { lat, lon }]) => {
    const pin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.12, 1, 8).translate(0, 0.5, 0),
      new THREE.MeshBasicMaterial({ color: '#212529' }));
    const [east, north] = at(lat, lon);
    pin.position.set(east, 0, -north);
    stage.scene.add(pin);
    return [name, pin];
  }));

  const heightOf = {
    yield: (plant) => ((plant.yields[state.garden] ?? 0) / tallest) * TALLEST,
    survival: (plant) => (plant.survival ?? 0) * ALL_SURVIVED,
    both: (plant) => (plant.price === null || plant.survival === null ? 0 : (plant.tons / mostTons) * TALLEST),
  };
  const lostCopies = (plant) => state.view === 'both' && plant.survival < 1;
  const heights = new Float32Array(placed.length);
  const matrix = new THREE.Matrix4();
  const white = new THREE.Color('#ffffff');

  function placeColumns() {
    placed.forEach((plant, i) => {
      const drawn = heights[i] > 0.001 ? 1 : 0;   // no measurement, no column
      const width = lostCopies(plant) ? drawn * THIN : drawn;
      matrix.makeScale(width, heights[i] * drawn, width).setPosition(plant.east * KM, 0, -plant.north * KM);
      columns.setMatrixAt(i, matrix);
    });
    columns.instanceMatrix.needsUpdate = true;
    columns.boundingSphere = null;   // so picking sees the new heights
  }

  function show() {
    const { view } = state;
    const shown = { yield: { [state.garden]: YIELD_PIN }, survival: WINTER_PINS, both: {} }[view];
    Object.entries(pins).forEach(([name, pin]) => {
      pin.visible = name in shown;
      pin.scale.y = shown[name] ?? 1;
    });
    placed.forEach((plant, i) => {
      const color = new THREE.Color(GROUP_COLORS[plant.group]);
      if (lostCopies(plant)) color.lerp(white, PALE);
      columns.setColorAt(i, color);
    });
    columns.instanceColor.needsUpdate = true;

    const from = heights.slice();
    const goal = placed.map(heightOf[view]);
    stage.moveTo(view, (progress) => {
      goal.forEach((height, i) => { heights[i] = from[i] + (height - from[i]) * progress; });
      placeColumns();
    });
  }

  function labels() {
    if (state.view === 'both') {
      return Object.values(LABELED).map((id) => {
        const i = placed.findIndex((plant) => plant.id === id);
        const top = id === LABELED.best ? heights[i] : 0;   // the other goes below its column
        return stage.project(id, placed[i].east * KM, top, -placed[i].north * KM);
      });
    }
    return Object.entries(pins).filter(([, pin]) => pin.visible).map(([name, pin]) =>
      stage.project(name, pin.position.x, pin.scale.y, pin.position.z));
  }

  const raycaster = new THREE.Raycaster();
  return {
    ...stage,
    setView(view) {
      state.view = view;
      show();
    },
    setGarden(garden) {
      state.garden = garden;
      if (state.view === 'yield') show();
    },
    // The plant drawn at a point in the canvas, or null.
    pick(left, top) {
      const { width, height } = stage.size;
      raycaster.setFromCamera(new THREE.Vector2((left / width) * 2 - 1, 1 - (top / height) * 2), stage.camera);
      const [hit] = raycaster.intersectObject(columns);
      return hit ? placed[hit.instanceId] : null;
    },
    columns,
    placed,
  };
}
