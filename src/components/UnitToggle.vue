<template>
  <!-- Gram/desiliter-bryter. Brukes både på oppskriftssiden og i kokkemodus;
       valget deles via utils/unitMode.ts. -->
  <div class="fs-units" role="radiogroup" :aria-label="tr('units.label')">
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      role="radio"
      :aria-checked="unitMode === option.value"
      :aria-label="option.fullLabel"
      :class="['fs-units__option', { active: unitMode === option.value }]"
      @click="setUnitMode(option.value)"
    >
      {{ option.label }}
    </button>
  </div>
</template>

<script lang="ts">
import { useUnitMode } from "../utils/unitMode";
import { t } from "../i18n";

export default {
  props: {
    lang: { type: String, default: "no" },
  },
  setup() {
    return useUnitMode();
  },
  computed: {
    options() {
      return [
        { value: "original", label: this.tr("units.original"), fullLabel: this.tr("units.originalFull") },
        { value: "gram", label: this.tr("units.gram"), fullLabel: this.tr("units.gram") },
        { value: "dl", label: this.tr("units.volume"), fullLabel: this.tr("units.volumeFull") },
      ];
    },
  },
  methods: {
    tr(key) {
      return t(this.lang, key);
    },
  },
};
</script>

<style scoped lang="scss">
.fs-units {
  display: inline-flex;
  margin-top: 0.75rem;
  padding: 3px;
  border-radius: 999px;
  background: var(--fs-lime-light);

  &__option {
    border: none;
    background: transparent;
    padding: 0.4rem 0.9rem;
    border-radius: 999px;
    font: inherit;
    font-size: 0.875rem;
    color: inherit;
    cursor: pointer;

    &.active {
      background: var(--fs-white, #fff);
      font-weight: 600;
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.12);
    }

    &:focus-visible {
      outline: 2px solid var(--fs-berries-500);
      outline-offset: 1px;
    }
  }
}
</style>
