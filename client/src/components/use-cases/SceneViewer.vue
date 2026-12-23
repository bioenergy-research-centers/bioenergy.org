<script setup>
// The frame around a use-case 3D view: buttons to switch views, the canvas with its HTML
// labels, and a caption. It labels the scene's ruler itself. `build` creates the scene once three.js has loaded.
import { onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue';

const props = defineProps({
  views: { type: Array, required: true },
  build: { type: Function, required: true },
  description: { type: String, required: true },
});
const view = defineModel('view', { type: String, required: true });
const emit = defineEmits(['ready']);

const stage = ref(null);
const canvas = ref(null);
const failed = ref(false);
const scene = shallowRef(null);
const labels = ref([]);
const picked = shallowRef(null);
let observer = null;
let unmounted = false;

onMounted(async () => {
  try {
    const [THREE, { OrbitControls }] = await Promise.all([
      import('three'),
      import('three/examples/jsm/controls/OrbitControls.js'),
    ]);
    if (unmounted) return;
    scene.value = props.build({
      THREE,
      OrbitControls,
      canvas: canvas.value,
      reducedMotion: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false,
    });
  } catch (error) {
    // No WebGL, or the library did not load. The page carries the same numbers.
    console.error('3D view unavailable', error);
    failed.value = true;
    return;
  }
  scene.value.onRender((marks) => { labels.value = marks; });
  observer = new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect;
    if (width && height) scene.value.resize(width, height, window.devicePixelRatio);
  });
  observer.observe(stage.value);
  emit('ready', scene.value);
  scene.value.setView(view.value);
});

onBeforeUnmount(() => {
  unmounted = true;
  observer?.disconnect();
  scene.value?.dispose();
});

watch(view, (value) => {
  picked.value = null;
  scene.value?.setView(value);
});

// Scenes that offer `pick` say what is under the pointer. Not while dragging to rotate.
function point(event) {
  if (!scene.value?.pick || event.buttons) {
    picked.value = null;
    return;
  }
  const box = stage.value.getBoundingClientRect();
  const left = event.clientX - box.left;
  const top = event.clientY - box.top;
  const item = scene.value.pick(left, top);
  picked.value = item && { item, left, top, flip: left > box.width / 2 };
}
</script>

<template>
  <section class="viewer" aria-label="3D view of the data">
    <div class="btn-group w-100" role="group" aria-label="Choose what to show">
      <button
        v-for="item in views" :key="item.id" type="button"
        class="btn view-button" :class="{ active: view === item.id }"
        :aria-pressed="view === item.id"
        @click="view = item.id"
      >
        {{ item.name }}
      </button>
    </div>

    <div v-if="$slots.heading" class="heading">
      <slot name="heading"></slot>
    </div>

    <div ref="stage" class="stage" @pointermove="point" @pointerup="point" @pointerleave="picked = null">
      <p v-if="failed" class="fallback">
        Your browser can't show the 3D view. The charts and tables on this page have the same numbers.
      </p>
      <template v-else>
        <canvas ref="canvas" role="img" :aria-label="description"></canvas>
        <div
          v-for="mark in labels" :key="mark.key" class="anchor"
          :style="{ transform: `translate(${mark.left}px, ${mark.top}px)` }" aria-hidden="true"
        >
          <span v-if="mark.tick" class="tick">{{ mark.tick }}</span>
          <span v-else-if="mark.scale" class="scale">{{ mark.scale }}</span>
          <slot v-else name="label" :mark="mark"></slot>
        </div>
        <div
          v-if="picked" class="anchor tip" :class="{ flip: picked.flip }"
          :style="{ transform: `translate(${picked.left}px, ${picked.top}px)` }"
        >
          <div><slot name="tip" :item="picked.item"></slot></div>
        </div>
      </template>
    </div>

    <div class="caption">
      <slot></slot>
    </div>
  </section>
</template>

<style scoped>
.viewer {
  background: #fff;
  border: 1px solid #ddd;
  display: flex;
  flex-direction: column;
}
.view-button {
  border: 0;
  border-bottom: 3px solid transparent;
  border-radius: 0;
  padding: 0.75rem 0.25rem;
  color: #212529;
}
.view-button:hover {
  background: #f3f6ec;
}
.view-button.active {
  border-bottom-color: #04652f;
  color: #04652f;
  font-weight: bold;
}
.btn-group,
.heading,
.caption {
  flex-shrink: 0;   /* on short screens the picture gives way, not the text */
}
.heading {
  padding: 0.75rem 1rem 0.5rem;
  background: #f3f7fa;
}
.stage {
  position: relative;
  flex: 1 1 auto;
  height: 340px;
  overflow: hidden;
  background: linear-gradient(#f3f7fa, #f3f6ec);
}
canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  cursor: grab;
}
canvas:active {
  cursor: grabbing;
}
.anchor {
  position: absolute;
  top: 0;
  left: 0;
  pointer-events: none;
}
.tick {
  position: absolute;
  transform: translate(0.2rem, -50%);
}
.scale {
  position: absolute;
  top: 0.625rem;
  width: 5.5rem;
  transform: translateX(-50%);
  font-weight: bold;
  text-align: center;
}
.tick,
.scale {
  font-size: 0.75rem;
  line-height: 1.2;
  white-space: nowrap;
}
.scale {
  white-space: normal;
}
@media (max-width: 575.98px) {
  .scale {
    width: 4.5rem;
  }
}
.tip > div {
  position: absolute;
  bottom: 0.75rem;
  left: 0.75rem;
  width: max-content;
  max-width: 13rem;
  padding: 0.5rem 0.625rem;
  background: #fff;
  border: 1px solid #ddd;
  font-size: 0.8125rem;
  line-height: 1.35;
}
.tip.flip > div {
  left: auto;
  right: 0.75rem;
}
.fallback {
  padding: 2rem;
}
.caption {
  padding: 0.875rem 1rem;
  font-size: 0.9375rem;
  border-top: 1px solid #eee;
  min-height: 7.5rem;
}
</style>
