<script setup>
import { computed } from 'vue';

const props = defineProps({
  counts: { type: Object, required: true },
  caption: { type: String, required: true },
});
const largest = computed(() => Math.max(...Object.values(props.counts)));
</script>

<template>
  <table class="centers">
    <caption class="visually-hidden">{{ caption }}</caption>
    <tbody>
      <tr v-for="(count, center) in counts" :key="center">
        <th scope="row">{{ center }}</th>
        <td><span class="bar" :style="{ width: `${(count / largest) * 100}%` }"></span></td>
        <td class="count">{{ count }}</td>
      </tr>
    </tbody>
  </table>
</template>

<style scoped>
.centers {
  width: 100%;
  margin-bottom: 1.25rem;
}
.centers th {
  width: 4.5rem;
  font-weight: normal;
}
.centers td {
  padding: 0.25rem 0;
}
.bar {
  display: block;
  height: 1rem;
  background: #04652f;
  border-radius: 0 4px 4px 0;
}
.centers .count {
  width: 3rem;
  text-align: right;
  font-variant-numeric: tabular-nums;
}
</style>
