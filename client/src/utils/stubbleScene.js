// Builds the 3D view for the miscanthus cutting-height use case. Scene units are centimeters.
import {
  averageSlices, stubbleFields, squareMeter, FIELD_DEPTH, FIELD_WIDTH,
} from '@/utils/cuttingHeight';
import { createStage } from '@/utils/sceneStage';

export const COLORS = {
  light: '#b9dcae',   // lightest slice
  dark: '#04512a',    // heaviest slice
  published: '#04652f',
  new: '#d9650b',
  cut: '#d9650b',
};

const SLICE_CM = 4;
const MEASURED_CM = 44;
const DRAWN_CM = 118;     // stems are drawn on past the measured part, for context only
const LIFT_CM = 9;        // gap opened between stubble and harvest
const THICKNESS = 2.1;    // drawn stem width in cm at an average slice, thicker than life

const CAMERAS = {
  stand: { position: [112, 92, 190], target: [0, 36, 0], width: 168 },
  cut: { position: [104, 72, 194], target: [0, 28, 0], width: 168 },
  compare: { position: [-46, 118, 236], target: [0, 10, 4], width: 236 },
};

export function createStubbleScene({ THREE, OrbitControls, canvas, data, reducedMotion }) {
  const state = { view: 'stand', cut: 30, lift: 0 };
  const stage = createStage({
    THREE, OrbitControls, canvas, cameras: CAMERAS, reach: 150, labels, reducedMotion,
  });

  const averages = averageSlices(data.plots);
  const averageSlice = averages.reduce((sum, g) => sum + g, 0) / averages.length;
  const allSlices = data.plots.flatMap((plot) => plot.slice_g);
  const range = [Math.min(...allSlices), Math.max(...allSlices)];
  const light = new THREE.Color(COLORS.light);
  const dark = new THREE.Color(COLORS.dark);
  const sliceColor = (g) => light.clone().lerp(dark, (g - range[0]) / (range[1] - range[0]));
  // Weight per centimeter goes with the stem's cross-section, so radius goes with its root.
  const radius = (g) => (THICKNESS / 2) * Math.sqrt(g / averageSlice);

  const cylinder = new THREE.CylinderGeometry(1, 1, 1, 10).translate(0, 0.5, 0);
  const matrix = new THREE.Matrix4();
  const setPiece = (mesh, i, x, z, from, to, r, lift = 0) => {
    const height = Math.max(to - from, 0);
    const size = height > 0 ? r : 0;
    matrix.makeScale(size, height, size).setPosition(x, from + lift, z);
    mesh.setMatrixAt(i, matrix);
  };
  const stems = (count, options) => {
    const mesh = new THREE.InstancedMesh(
      cylinder, new THREE.MeshStandardMaterial({ roughness: 0.85, ...options }), count);
    mesh.frustumCulled = false;
    mesh.castShadow = true;
    return mesh;
  };
  const soil = (width, depth, x = 0) => {
    const tile = new THREE.Mesh(
      new THREE.BoxGeometry(width, 3, depth),
      new THREE.MeshStandardMaterial({ color: '#d8ccb4', roughness: 1 }));
    tile.position.set(x, -1.5, 0);
    tile.receiveShadow = true;
    return tile;
  };

  // One square meter of the trial, used by the stand and cut views.
  const stand = new THREE.Group();
  const meter = squareMeter(data.plots);
  const slicesPerStem = MEASURED_CM / SLICE_CM;
  const stubble = stems(meter.length * slicesPerStem, {});
  const harvest = stems(meter.length * slicesPerStem, { transparent: true, opacity: 0.55 });
  const tops = stems(meter.length, { transparent: true, opacity: 0.32, color: '#c9cfae' });
  tops.castShadow = false;
  meter.forEach((stem, i) => stem.slices.forEach((g, j) => {
    const color = sliceColor(g);
    stubble.setColorAt(i * slicesPerStem + j, color);
    harvest.setColorAt(i * slicesPerStem + j, color);
  }));
  const blade = new THREE.Mesh(
    new THREE.PlaneGeometry(116, 116).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({
      color: COLORS.cut, transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false,
    }));
  const bladeEdge = new THREE.LineSegments(
    new THREE.EdgesGeometry(blade.geometry), new THREE.LineBasicMaterial({ color: COLORS.cut }));
  stand.add(soil(106, 106), stubble, harvest, tops, blade, bladeEdge);

  // Every measured stubble stem, one strip per field.
  const compare = new THREE.Group();
  const fields = stubbleFields(data.fields);
  fields.forEach((field) => {
    const mesh = stems(field.stems.length, {
      color: field.source === 'published' ? COLORS.published : COLORS.new,
    });
    field.stems.forEach((stem, i) => {
      setPiece(mesh, i, stem.x, stem.z, 0, stem.height, THICKNESS * 0.8);
    });
    compare.add(soil(FIELD_WIDTH + 4, FIELD_DEPTH, field.x), mesh);
  });
  stage.scene.add(stand, compare);

  // Splits every stem at the cut: what is below stays, what is above rises by `lift`.
  function placeStems() {
    const cut = state.view === 'cut' ? state.cut : MEASURED_CM;
    meter.forEach((stem, i) => {
      stem.slices.forEach((g, j) => {
        const from = j * SLICE_CM;
        const to = from + SLICE_CM;
        const edge = Math.min(Math.max(cut, from), to);
        const index = i * slicesPerStem + j;
        setPiece(stubble, index, stem.x, stem.z, from, edge, radius(g));
        setPiece(harvest, index, stem.x, stem.z, edge, to, radius(g), state.lift);
      });
      setPiece(tops, i, stem.x, stem.z, MEASURED_CM, DRAWN_CM,
        radius(stem.slices[slicesPerStem - 1]) * 0.85, state.lift);
    });
    for (const mesh of [stubble, harvest, tops]) mesh.instanceMatrix.needsUpdate = true;
    blade.position.y = cut + state.lift / 2;
    bladeEdge.position.y = blade.position.y;
  }

  function labels() {
    if (state.view === 'compare') {
      return fields.map((field) => stage.project(field.name, field.x, 0, FIELD_DEPTH / 2 + 9));
    }
    const marks = [stage.project('meter', 0, -3, 60)];
    if (state.view === 'cut') {
      const cut = stage.project('cut', 58, blade.position.y, 58);
      marks.push({ ...cut, left: Math.min(cut.left, stage.size.width - 52) });   // stay in view when rotated
    }
    return marks;
  }

  return {
    ...stage,
    setView(view) {
      state.view = view;
      stand.visible = view !== 'compare';
      compare.visible = view === 'compare';
      blade.visible = view === 'cut';
      bladeEdge.visible = view === 'cut';
      const from = state.lift;
      const lift = view === 'cut' ? LIFT_CM : 0;
      stage.moveTo(view, (progress) => {
        state.lift = from + (lift - from) * progress;
        placeStems();
      });
    },
    setCut(cm) {
      state.cut = cm;
      placeStems();
      stage.requestRender();
    },
    meshes: { stubble, harvest, tops },
  };
}
