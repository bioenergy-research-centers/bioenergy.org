<script setup>
import { GROUP_COLORS } from '@/utils/switchgrass';
</script>

<template>
  <p class="group-key">
    <span v-for="(color, group) in GROUP_COLORS" :key="group">
      <span class="swatch" :style="{ background: color }"></span>{{ group }}
    </span>
  </p>
</template>

<style scoped>
.group-key {
  display: flex;
  flex-wrap: wrap;
  column-gap: 1rem;
  margin: 0;
}
.swatch {
  display: inline-block;
  width: 0.75rem;
  height: 0.75rem;
  border-radius: 50%;
  margin-right: 0.4rem;
}
</style>
