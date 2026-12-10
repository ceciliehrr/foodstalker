// Felles valg for gram/desiliter-bryteren. Én verdi for hele siden, så bryteren
// på oppskriften og den i kokkemodus alltid står likt, og valget huskes mellom
// besøk (localStorage). Starter alltid på «original» til komponenten er montert,
// så server-rendret HTML og første klient-render er like.
import { onMounted, ref } from "vue";
import type { UnitMode } from "./unitConversion";

const KEY = "fs-unit-mode";
const unitMode = ref<UnitMode>("original");
let restored = false;

export function useUnitMode() {
  onMounted(() => {
    if (restored) return;
    restored = true;
    try {
      const saved = localStorage.getItem(KEY);
      if (saved === "gram" || saved === "dl") unitMode.value = saved;
    } catch {}
  });

  const setUnitMode = (mode: UnitMode) => {
    unitMode.value = mode;
    try {
      localStorage.setItem(KEY, mode);
    } catch {}
  };

  return { unitMode, setUnitMode };
}
