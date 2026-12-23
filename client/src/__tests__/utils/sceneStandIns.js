import * as THREE from 'three';
import { vi } from 'vitest';

// jsdom has no WebGL, so the renderer and controls are stand-ins that only do what the scenes
// rely on: aim the camera and update its matrices. The geometry is real.
class FakeRenderer {
  constructor() {
    this.shadowMap = {};
    this.render = (scene, camera) => camera.updateMatrixWorld();
    this.setSize = vi.fn();
    this.setPixelRatio = vi.fn();
    this.dispose = vi.fn();
  }
}

export class FakeControls extends THREE.EventDispatcher {
  constructor(camera) {
    super();
    this.target = new THREE.Vector3();
    this.update = () => camera.lookAt(this.target);
    this.dispose = vi.fn();
  }
}

export const fakeThree = { ...THREE, WebGLRenderer: FakeRenderer };

// Bottom and top of one drawn piece, or null when it is hidden.
export function span(mesh, i) {
  const matrix = new THREE.Matrix4();
  mesh.getMatrixAt(i, matrix);
  const { elements } = matrix;
  return elements[5] === 0 ? null : [elements[13], elements[13] + elements[5]];
}
