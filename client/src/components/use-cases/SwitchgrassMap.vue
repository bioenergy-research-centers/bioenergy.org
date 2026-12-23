<script setup>
import { computed, shallowRef, watch } from 'vue';
import GardenPicker from '@/components/use-cases/GardenPicker.vue';
import GroupKey from '@/components/use-cases/GroupKey.vue';
import SceneViewer from '@/components/use-cases/SceneViewer.vue';
import StudySource from '@/components/use-cases/StudySource.vue';
import map from '@/data/usMap.json';
import { GARDENS } from '@/utils/switchgrass';
import { createSwitchgrassScene, LABELED } from '@/utils/switchgrassScene';

const props = defineProps({
  plants: { type: Array, required: true },
  sources: { type: Array, required: true },     // the two studies, from the notebook
});
const view = defineModel('view', { type: String, required: true });
const garden = defineModel('garden', { type: String, required: true });

const VIEWS = [
  { id: 'yield', name: 'Yield' },
  { id: 'survival', name: 'Winter survival' },
  { id: 'both', name: 'Both studies' },
];
const YIELD_GARDENS = Object.keys(props.plants[0].yields);

const [panel, fuel] = props.sources;

const kg = (grams) => `${(grams / 1000).toFixed(1)} kg`;
const percent = (share) => `${Math.round(share * 100)}%`;
const mapped = props.plants.filter((plant) => plant.lat !== null);
const inBoth = (plant) => plant.price !== null && plant.survival !== null;
const town = computed(() => GARDENS[garden.value].town);

const heading = computed(() => ({
  yield: {
    title: `How much each plant grew in ${town.value}`,
    count: mapped.filter((plant) => plant.yields[garden.value] !== null).length,
    detail: 'plants, shown where they came from. Harvested in fall 2019.',
  },
  survival: {
    title: 'How many copies of each plant survived a northern winter',
    count: mapped.filter((plant) => plant.survival !== null).length,
    detail: 'plants, shown where they came from. Winter of 2018–2019.',
  },
  both: {
    title: 'Estimated farm yield of the plants in both studies',
    count: mapped.filter(inBoth).length,
    detail: `of the ${props.plants.filter(inBoth).length} plants, those whose origin was recorded`,
  },
}[view.value]));
const description = computed(() => `3D map of the eastern and central United States. ${heading.value.title}. ${{
  yield: 'Columns stand where each plant came from. The tallest came from the south.',
  survival: 'Nearly all columns are full height in the north, and many are short or missing in the south.',
  both: 'Most of the plants came from the Gulf states, and few survived every northern trial.',
}[view.value]}`);

const labelText = (key) => {
  if (GARDENS[key]) {
    return view.value === 'yield' ? { name: 'Test garden', value: GARDENS[key].town } : { name: GARDENS[key].town };
  }
  const plant = props.plants.find((item) => item.id === key);
  return {
    name: key === LABELED.best ? `Kanlow (${key})` : key,
    value: `$${plant.price.toFixed(2)} a gallon, ${percent(plant.survival)} survived`,
  };
};
const measured = (plant) => ({
  yield: () => `Grew to ${kg(plant.yields[garden.value])} in ${town.value}`,
  survival: () => `${percent(plant.survival)} of copies survived`,
  both: () => `${plant.tons.toFixed(1)} metric tons per hectare, $${plant.price.toFixed(2)} a gallon, ${percent(plant.survival)} of copies survived`,
}[view.value]());

const build = (options) => createSwitchgrassScene({ ...options, plants: props.plants, map });
const scene = shallowRef(null);
watch([scene, garden], () => scene.value?.setGarden(garden.value), { flush: 'sync' });
</script>

<template>
  <SceneViewer v-model:view="view" :views="VIEWS" :build="build" :description="description" @ready="scene = $event">
    <template #heading>
      <GardenPicker v-if="view === 'yield'" v-model="garden" :gardens="YIELD_GARDENS" class="mb-2" />
      <p class="mb-0"><strong>{{ heading.title }}</strong></p>
      <p class="detail">{{ heading.count }} {{ heading.detail }}</p>
    </template>
    <template #label="{ mark }">
      <span v-if="mark.tick" class="tick">{{ mark.tick }}</span>
      <span v-else-if="mark.scale" class="scale">{{ mark.scale }}</span>
      <span v-else class="scene-label" :class="{ below: mark.key === LABELED.cheapest }">
        {{ labelText(mark.key).name }}
        <span v-if="labelText(mark.key).value" class="value">{{ labelText(mark.key).value }}</span>
      </span>
    </template>
    <template #tip="{ item }">
      <strong>{{ item.id }}</strong>, {{ item.group }} group<br>
      <template v-if="item.state">Came from {{ item.state }}<br></template>
      {{ measured(item) }}
    </template>

    <dl class="key">
      <dt>Position</dt>
      <dd>Where the plant originally came from, not where it was tested</dd>

      <dt>Height</dt>
      <dd v-if="view === 'yield'">Dry weight of one plant in the test garden, in kilograms</dd>
      <dd v-else-if="view === 'survival'">Share of the plant's copies that lived, across the three marked test gardens</dd>
      <dd v-else>Estimated yield on a commercial farm, in dry metric tons per hectare</dd>

      <template v-if="view === 'both'">
        <dt>Width</dt>
        <dd>Thick: every copy survived the northern winter. Thin and pale: some or all died.</dd>
      </template>

      <dt>Color</dt>
      <dd><GroupKey /></dd>

      <dt>Source</dt>
      <dd>
        <StudySource v-if="view === 'yield'" :source="panel" :columns="[GARDENS[garden].column]" />
        <StudySource v-else :source="panel" :columns="['FRAC_SRV_THREE']" />
        <StudySource v-if="view === 'both'" :source="fuel" :columns="['scaled_yield_Mg_ha', 'MFSP Gal']" class="d-block" />
      </dd>
    </dl>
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
.detail {
  margin: 0;
  font-size: 0.875rem;
}
.key {
  display: grid;
  grid-template-columns: max-content 1fr;
  gap: 0.2rem 0.75rem;
  margin: 0;
  font-size: 0.875rem;
  line-height: 1.4;
}
.key dd {
  margin: 0;
}
</style>
