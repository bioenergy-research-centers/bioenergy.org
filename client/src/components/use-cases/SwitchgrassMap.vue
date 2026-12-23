<script setup>
import { computed, shallowRef, watch } from 'vue';
import GroupKey from '@/components/use-cases/GroupKey.vue';
import SceneViewer from '@/components/use-cases/SceneViewer.vue';
import map from '@/data/usMap.json';
import { GARDENS } from '@/utils/switchgrass';
import { createSwitchgrassScene, LABELED } from '@/utils/switchgrassScene';

const props = defineProps({
  plants: { type: Array, required: true },
});
const view = defineModel('view', { type: String, required: true });
const garden = defineModel('garden', { type: String, required: true });

const VIEWS = [
  { id: 'yield', name: 'Yield' },
  { id: 'survival', name: 'Winter survival' },
  { id: 'both', name: 'Both studies' },
];
const YIELD_GARDENS = Object.keys(props.plants[0].yields);

const kg = (grams) => `${(grams / 1000).toFixed(1)} kg`;
const percent = (share) => `${Math.round(share * 100)}%`;
const mapped = props.plants.filter((plant) => plant.lat !== null);
const heaviest = computed(() => Math.max(...mapped.map((plant) => plant.yields[garden.value] ?? 0)));
const mostTons = Math.max(...mapped.map((plant) => plant.tons ?? 0));

const description = computed(() => ({
  yield: `3D map of the eastern and central United States. Columns show each plant's yield in ${garden.value}, standing where the plant came from. The tallest are in the south.`,
  survival: '3D map of the eastern and central United States. Columns show how many copies of each plant survived a northern winter. Nearly all are full height in the north, and many are short or missing in the south.',
  both: '3D map of the plants that are in both studies. Most came from the Gulf states, and few survived every northern trial.',
}[view.value]));

const labelText = (key) => {
  if (GARDENS[key]) return { name: GARDENS[key].town };
  const plant = props.plants.find((item) => item.id === key);
  return {
    name: key === LABELED.best ? `Kanlow (${key})` : key,
    value: `$${plant.price.toFixed(2)} a gallon, ${percent(plant.survival)} survived`,
  };
};
const measured = (plant) => ({
  yield: () => `${kg(plant.yields[garden.value])} in ${garden.value}`,
  survival: () => `${percent(plant.survival)} of copies survived`,
  both: () => `$${plant.price.toFixed(2)} a gallon, ${plant.tons.toFixed(1)} metric tons per hectare, ${percent(plant.survival)} of copies survived`,
}[view.value]());

const build = (options) => createSwitchgrassScene({ ...options, plants: props.plants, map });
const scene = shallowRef(null);
watch([scene, garden], () => scene.value?.setGarden(garden.value), { flush: 'sync' });
</script>

<template>
  <SceneViewer v-model:view="view" :views="VIEWS" :build="build" :description="description" @ready="scene = $event">
    <template #label="{ mark }">
      <span class="scene-label" :class="{ below: mark.key === LABELED.cheapest }">
        {{ labelText(mark.key).name }}
        <span v-if="labelText(mark.key).value" class="value">{{ labelText(mark.key).value }}</span>
      </span>
    </template>
    <template #tip="{ item }">
      <strong>{{ item.id }}</strong>, {{ item.group }} group<br>
      <template v-if="item.state">From {{ item.state }}<br></template>
      {{ measured(item) }}
    </template>

    <GroupKey class="mb-2" />
    <template v-if="view === 'yield'">
      <div class="gardens" role="group" aria-label="Garden">
        <span>Grown in</span>
        <button
          v-for="name in YIELD_GARDENS" :key="name" type="button" class="btn btn-sm"
          :class="garden === name ? 'btn-success' : 'btn-outline-secondary'"
          :aria-pressed="garden === name" @click="garden = name"
        >
          {{ name }}
        </button>
      </div>
      <p class="mb-0">
        Each column is one plant, standing where it came from. Height is its dry weight. The
        tallest here is {{ kg(heaviest) }}.
      </p>
    </template>
    <p v-else-if="view === 'survival'" class="mb-0">
      Height is the share of a plant's copies that lived through the winter of 2018–2019 in the
      gardens in South Dakota, Nebraska and Missouri. A full-height column means they all did.
    </p>
    <p v-else class="mb-0">
      Height is the estimated yield on a commercial farm, up to {{ mostTons.toFixed(0) }} metric
      tons per hectare. Thick columns: every copy survived the northern winter. Thin, pale ones: some
      or all died.
    </p>
  </SceneViewer>
</template>

<style scoped>
.scene-label {
  position: absolute;
  bottom: 0.25rem;
  transform: translateX(-50%);
  padding: 0.125rem 0.4rem;
  background: rgb(255 255 255 / 88%);
  font-size: 0.8125rem;
  font-weight: bold;
  line-height: 1.25;
  text-align: center;
  white-space: nowrap;
}
.scene-label.below {
  top: 1.5rem;
  bottom: auto;
}
.value {
  display: block;
  font-weight: normal;
}
.gardens {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.375rem;
  margin-bottom: 0.5rem;
}
.btn-success {
  background-color: #04652f;
  border-color: #04652f;
}
</style>
