// Felles valg for gram/desiliter-bryteren. Én verdi for hele siden, så bryteren
// på oppskriften og den i kokkemodus alltid står likt, og valget huskes mellom
// besøk (localStorage). Starter alltid på «original» til komponenten er montert,
// så server-rendret HTML og første klient-render er like.
import { onMounted, ref } from "vue";
import type { UnitMode } from "./unitConversion";

const KEY = "fs-unit-mode";
const unitMode = ref<UnitMode>("original");
let restored = false;

// `label` vises på knappen, `fullLabel` leses opp av skjermlesere
export const unitOptions: { value: UnitMode; label: string; fullLabel: string }[] = [
  { value: "original", label: "Oppskrift", fullLabel: "Som i oppskriften" },
  { value: "gram", label: "Gram", fullLabel: "Gram" },
  { value: "dl", label: "dl", fullLabel: "Desiliter" },
];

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
