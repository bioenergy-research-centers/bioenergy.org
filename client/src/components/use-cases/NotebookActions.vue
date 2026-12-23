<script setup>
const props = defineProps({
  href: { type: String, required: true },       // the notebook file, for downloading
  example: { type: String, required: true },    // its folder in client/src/examples
  notebook: { type: String, required: true },   // its file name
});

const REPO = 'bioenergy-research-centers/bioenergy.org';
const folder = `client/src/examples/${props.example}`;
const folderUrl = `https://github.com/${REPO}/tree/main/${folder}`;
const colabUrl = `https://colab.research.google.com/github/${REPO}/blob/main/${folder}/${props.notebook}`;
</script>

<template>
  <p class="actions">
    <a :href="href" :download="notebook" class="btn btn-success">Download the notebook</a>
    <a :href="colabUrl" class="btn btn-outline-secondary" target="_blank" rel="noopener noreferrer">Open in Colab</a>
    <a :href="folderUrl" class="btn btn-outline-secondary" target="_blank" rel="noopener noreferrer">See all files on GitHub</a>
  </p>
</template>

<style scoped>
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.625rem;
  margin: 1.5rem 0 2.5rem;
}
.btn-success {
  background-color: #04652f;
  border-color: #04652f;
}
.btn-success:hover {
  background-color: #0a8843;
}
</style>
