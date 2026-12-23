<script setup>
import { GARDENS } from '@/utils/switchgrass';

defineProps({
  gardens: { type: Array, required: true },
});
const garden = defineModel({ type: String, required: true });
</script>

<template>
  <div class="gardens" role="group" aria-label="Test garden">
    <span>Test garden in</span>
    <button
      v-for="name in gardens" :key="name" type="button" class="btn btn-sm"
      :class="garden === name ? 'btn-success' : 'btn-outline-secondary'"
      :aria-pressed="garden === name" :title="GARDENS[name].town" @click="garden = name"
    >
      {{ name }}
    </button>
  </div>
</template>

<style scoped>
.gardens {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.375rem;
}
.btn-success {
  background-color: #04652f;
  border-color: #04652f;
}
</style>
