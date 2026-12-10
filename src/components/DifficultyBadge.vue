<template>
  <Badge
    type="difficulty"
    :icon="getDifficultyIcon(difficulty.level)"
    :text="label"
    :backgroundColor="difficultyColor"
    :title="`${lang === 'en' ? 'Difficulty' : 'Vanskelighetsgrad'}: ${label} (${difficulty.score}/100)`"
  />
</template>

<script setup lang="ts">
import { computed } from "vue";
import {
  calculateDifficulty,
  getDifficultyIcon,
  getDifficultyColor,
  type Recipe,
} from "../utils/recipeDifficulty";
import Badge from "./Badge.vue";

import { t, type Lang } from "../i18n";

interface Props {
  recipe: Recipe;
  lang?: Lang;
}

const props = withDefaults(defineProps<Props>(), { lang: "no" });

const difficulty = computed(() => calculateDifficulty(props.recipe));
const label = computed(() =>
  t(props.lang, `difficulty.${difficulty.value.level}` as any)
);
const difficultyColor = computed(() =>
  getDifficultyColor(difficulty.value.level)
);
</script>
