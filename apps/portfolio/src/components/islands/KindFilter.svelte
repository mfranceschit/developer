<script lang="ts">
  import { onMount } from 'svelte';
  import { ALL_KINDS, matchesKind } from '@/lib/work';

  // Renders nothing: it filters the static markup the page already shows, so the full list
  // stays visible when JavaScript is off.
  function apply(kind: string) {
    for (const chip of document.querySelectorAll<HTMLElement>('[data-filter-value]')) {
      chip.setAttribute('aria-pressed', String(chip.dataset.filterValue === kind));
    }
    for (const row of document.querySelectorAll<HTMLElement>('[data-kinds]')) {
      row.hidden = !matchesKind((row.dataset.kinds ?? '').split(' '), kind);
    }
    for (const panel of document.querySelectorAll<HTMLElement>('[data-work-product]')) {
      if (panel.hasAttribute('data-kinds')) continue;
      panel.hidden = !panel.querySelector('[data-kinds]:not([hidden])');
    }
    for (const chapter of document.querySelectorAll<HTMLElement>('[data-work-chapter]')) {
      chapter.hidden = !chapter.querySelector('[data-work-product]:not([hidden])');
    }
  }

  function onClick(event: MouseEvent) {
    const chip = (event.target as HTMLElement | null)?.closest<HTMLElement>('[data-filter-value]');
    if (chip) apply(chip.dataset.filterValue ?? ALL_KINDS);
  }

  onMount(() => {
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  });
</script>
