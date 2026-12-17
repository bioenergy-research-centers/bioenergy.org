<script setup>
  import { computed } from 'vue';
  import { isContact, selectVisibleCreators } from '@/utils/visibleCreators';
  import { pluralizeAuthors } from '@/utils/pluralize';

  const props = defineProps({
    creators: { type: Array, default: () => [] },
    organizationalCreators: { type: Array, default: () => [] },
    prioritizeFirstAuthors: { type: Boolean, default: true },
    maxVisible: { type: Number, default: null },
    highlightedNames: { type: Array, default: () => [] },
  });

  const people = computed(() => (props.creators ?? []).filter(person => person?.name?.trim()));
  const organizationName = org => org?.organizationName || org?.ror_id;
  const organizations = computed(() => (props.organizationalCreators ?? []).map(organizationName).filter(Boolean));
  const entries = computed(() => {
    const selected = selectVisibleCreators(people.value, props.maxVisible, props.highlightedNames, props.prioritizeFirstAuthors);
    const remaining = Number.isInteger(props.maxVisible) && props.maxVisible >= 0
      ? Math.max(0, props.maxVisible - selected.length) : organizations.value.length;
    return selected.concat(organizations.value.slice(0, remaining).map(name => ({ creator: { name } })));
  });
  const hidden = computed(() => people.value.length + organizations.value.length - entries.value.length);
  const contactTitle = person => {
    const labels = [];
    if (person.primaryContact) labels.push('Primary contact');
    if (person.individual_roles?.includes('CorrespondingAuthor')) labels.push('Corresponding author');
    return `${labels.join(' / ')}: ${person.email || 'No e-mail address provided.'}`;
  };
  const affiliation = person => [...new Set([
    ...(person.affiliations ?? []).map(organizationName), person.affiliation?.trim(),
  ].filter(Boolean))].join('; ');
</script>

<template>
  <div class="author-list">
    <template v-for="({ creator, highlighted, afterGap }, index) in entries" :key="index">
      <span v-if="afterGap" class="me-2">…</span>
      <span class="d-inline-flex align-items-baseline me-2">
        <component :is="highlighted ? 'mark' : 'span'" class="author-name me-1">{{ creator.name }}</component>
        <i v-if="isContact(creator)" class="bi bi-envelope text-muted affiliation-icon me-1"
          :title="contactTitle(creator)"></i>
        <i v-if="affiliation(creator)" class="bi bi-info-circle text-muted affiliation-icon"
          :title="affiliation(creator)"></i>
        <span v-if="index < entries.length - 1">; </span>
      </span>
    </template>
    <span v-if="hidden" class="small text-muted">+{{ hidden }} more {{ pluralizeAuthors(hidden) }}</span>
  </div>
</template>

<style scoped>
  .affiliation-icon {
    font-size: 0.75em;
    position: relative;
    top: -0.3em;
    cursor: pointer;
  }
</style>
