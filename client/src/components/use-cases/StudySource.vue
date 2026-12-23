<script setup>
// A short reference for a figure: the paper, then the data it came from.
defineProps({
  source: { type: Object, required: true },          // one of the notebook's `sources`
  columns: { type: Array, default: () => [] },       // the data's own names for what is drawn
});
</script>

<template>
  <span>
    <a :href="source.paper" target="_blank" rel="noopener noreferrer">{{ source.cite }}</a>.
    Data: <a :href="source.data" target="_blank" rel="noopener noreferrer">{{ source.data_name }}</a><template v-if="columns.length">,
      <template v-for="(column, i) in columns" :key="column"><template v-if="i"> and </template><code>{{ column }}</code></template></template>.
  </span>
</template>

<style scoped>
code {
  color: inherit;
  overflow-wrap: anywhere;
}
</style>
