<script setup>
  import { computed } from 'vue';
  import AuthorList from '@/components/AuthorList.vue';

  const props = defineProps({ contributors: { type: Array, default: () => [] } });
  const groups = computed(() => {
    const byRole = new Map();
    for (const person of props.contributors ?? []) {
      if (!person?.name?.trim()) continue;
      const role = person.contributorType || 'Role unspecified';
      if (!byRole.has(role)) byRole.set(role, []);
      byRole.get(role).push(person);
    }
    return byRole;
  });
</script>

<template>
  <section v-if="groups.size" class="mt-3 contributor-list">
    <h3 class="subsection-header h5">Contributors</h3>
    <div v-for="[role, people] in groups" :key="role" class="d-flex flex-wrap column-gap-2">
      <strong>{{ role.replace(/([a-z])([A-Z])/g, '$1 $2') }} ({{ people.length }})</strong>
      <AuthorList :creators="people" :prioritize-first-authors="false" />
    </div>
  </section>
</template>
