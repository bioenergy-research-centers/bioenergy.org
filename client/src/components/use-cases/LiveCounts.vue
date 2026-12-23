<script setup>
// How many records match a search at each center: today's numbers from the API, or the ones
// recorded with the example, and their date, until those arrive or if they can't be had.
import { computed, onMounted, shallowRef } from 'vue';
import CenterCounts from '@/components/use-cases/CenterCounts.vue';
import DatasetDataService from '@/services/DatasetDataService';

const props = defineProps({
  query: { type: String, required: true },
  recorded: { type: Object, required: true },     // center: count
  date: { type: String, required: true },         // when they were recorded, as readers see it
});

const live = shallowRef(null);
onMounted(async () => {
  try {
    const { data } = await DatasetDataService.getFacets({ q: props.query });
    const found = Object.fromEntries(data.brc.map(({ value, count }) => [value, Number(count)]));
    if (!data.brc.length) return;
    // Keep the recorded order, so the bars don't change places.
    const centers = new Set([...Object.keys(props.recorded), ...Object.keys(found)]);
    live.value = Object.fromEntries([...centers].map((center) => [center, found[center] ?? 0]));
  } catch (error) {
    console.warn('Live record counts unavailable', error);
  }
});

const counts = computed(() => live.value ?? props.recorded);
const total = computed(() => Object.values(counts.value).reduce((sum, count) => sum + count, 0));
</script>

<template>
  <p>
    One search covers all four Bioenergy Research Centers.
    {{ live ? 'Today' : `As of ${date}` }}, “{{ query }}”
    {{ live ? 'matches' : 'matched' }} {{ total.toLocaleString('en-US') }} records:
  </p>
  <CenterCounts :counts="counts" :caption="`Records matching “${query}” at each center`" />
</template>
