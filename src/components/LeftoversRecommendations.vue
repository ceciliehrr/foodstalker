<template>
  <div v-if="items.length > 0" class="leftovers-recommendations">
    <h2>🥡 {{ lang === "en" ? "From leftovers to feast!" : "Fra rest til fest!" }}</h2>
    <ul class="leftovers-list">
      <li v-for="item in items" :key="item.id">
        <SmallCards
          :title="item.title"
          :description="item.text"
          :image="item.image"
          :href="item.href"
          :difficulty="item.difficulty"
          :category="item.category"
          :disable-truncation="true"
        />
      </li>
    </ul>
  </div>
</template>

<script lang="ts">
// «Fra rest til fest»: viser forslagene som RecipeView regner ut ved bygging
// (src/utils/leftovers.ts). Rendres som ren HTML – ingen JavaScript i nettleseren.
import SmallCards from "./cards/SmallCards.vue";

export default {
  name: "LeftoversRecommendations",
  components: { SmallCards },
  props: {
    items: { type: Array, default: () => [] },
    lang: { type: String, default: "no" },
  },
};
</script>

<style lang="scss" scoped>
@use "sass:map";
@use "../styles/variables/" as *;
@use "../styles/mixins/breakpoints" as *;

.leftovers-recommendations {
  margin-top: 3rem;
  padding-top: 2rem;
  border-top: 2px solid var(--fs-gray-200);

  h2 {
    font-size: 1.5rem;
    font-weight: 600;
    color: var(--fs-brokkoli);
    margin-bottom: 1.5rem;
    text-align: center;

    @include bp("tablet-up") {
      font-size: 1.75rem;
    }
  }
}

.leftovers-list {
  list-style: none;
  padding: 0;
  margin: 0;
}
</style>
