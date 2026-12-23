import { onBeforeUnmount, onMounted, ref } from 'vue';

// On wide screens a use case's 3D view stays beside the steps. This sets `view` to the
// `data-view` of the step being read. Returns the ref for the element that holds the steps.
export function useStepView(view) {
  const steps = ref(null);
  let observer = null;
  onMounted(() => {
    if (!window.matchMedia?.('(min-width: 992px)').matches) return;
    observer = new IntersectionObserver((entries) => {
      const current = entries.find((entry) => entry.isIntersecting);
      if (current) view.value = current.target.dataset.view;
    }, { rootMargin: '-45% 0px -50% 0px' });
    steps.value.querySelectorAll('[data-view]').forEach((step) => observer.observe(step));
  });
  onBeforeUnmount(() => observer?.disconnect());
  return steps;
}
