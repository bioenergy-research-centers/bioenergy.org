<script setup>
import { computed } from 'vue';
import { highlightPython } from '@/utils/highlightPython';

const props = defineProps({
  cell: { type: Object, required: true },
  label: { type: String, required: true },
});
const pieces = computed(() => highlightPython(props.cell.source));
</script>

<template>
  <figure class="notebook-cell">
    <figcaption>{{ label }}</figcaption>
    <pre tabindex="0"><code><span
      v-for="(piece, i) in pieces" :key="i" :class="`code-${piece.type}`"
    >{{ piece.text }}</span></code></pre>
    <pre v-if="cell.output" class="output" tabindex="0" aria-label="Output">{{ cell.output }}</pre>
  </figure>
</template>

<style scoped>
.notebook-cell {
  border: 1px solid #ddd;
  background: #fff;
  margin: 1.25rem 0;
}
figcaption {
  font-size: 0.8125rem;
  color: #5a6268;
  padding: 0.5rem 0.875rem;
  border-bottom: 1px solid #eee;
}
pre {
  font-size: 0.77rem;
  line-height: 1.55;
  margin: 0;
  padding: 0.875rem;
  overflow-x: auto;
}
.output {
  border-top: 1px solid #eee;
  background: #f7f9f4;
}
.code-comment { color: #5f6b5f; font-style: italic; }
.code-string { color: #04652f; }
.code-keyword { color: #0b4fb3; }
.code-number { color: #9a4508; }
</style>
