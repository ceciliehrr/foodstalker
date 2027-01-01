<template>
  <!-- Nyttårsfyrverkeri på streken under menyen: tre raketter som skytes opp og smeller.
       Ren pynt: skjult for skjermlesere, og klikk går gjennom. -->
  <div class="fs-fireworks" aria-hidden="true">
    <span
      v-for="(b, i) in bursts"
      :key="i"
      class="fs-fireworks__rocket"
      :style="{ '--x': b.x + 'px', '--h': b.h + 'px', '--delay': b.delay + 's', '--color': b.color }"
    >
      <span class="fs-fireworks__trail"></span>
      <span class="fs-fireworks__burst">
        <span v-for="n in 10" :key="n" class="fs-fireworks__spark" :style="{ '--a': n * 36 + 'deg' }"></span>
      </span>
    </span>
  </div>
</template>

<script>
export default {
  data() {
    return {
      // Fargene er hentet fra Foodstalker-paletten (bær, lime, vanilje)
      bursts: [
        { x: 8, h: 46, delay: 0, color: "#c06c7e" },
        { x: 34, h: 62, delay: 0.9, color: "#e8c34a" },
        { x: 58, h: 40, delay: 1.7, color: "#7fa36a" },
      ],
    };
  },
};
</script>

<style scoped lang="scss">
.fs-fireworks {
  position: absolute;
  right: 4.5rem;
  bottom: 0;
  width: 72px;
  height: 80px;
  pointer-events: none;
  z-index: 2;

  // Stor skjerm: språklenken ligger helt til høyre i menyen, så fyrverkeriet
  // står i luken mellom logoen og første menypunkt i stedet (samme sted som nissen)
  @media (min-width: 64rem) {
    right: auto;
    left: 48px;
  }

  &__rocket {
    position: absolute;
    left: var(--x);
    bottom: 0;
    width: 0;
    height: 0;
  }

  &__trail {
    position: absolute;
    left: -1px;
    bottom: 0;
    width: 2px;
    height: 10px;
    border-radius: 1px;
    background: linear-gradient(to top, transparent, var(--color));
    opacity: 0;
    animation: fs-fireworks-rise 2.6s ease-out var(--delay) infinite;
  }

  &__burst {
    position: absolute;
    left: 0;
    bottom: var(--h);
  }

  &__spark {
    position: absolute;
    left: -2px;
    top: -2px;
    width: 4px;
    height: 4px;
    border-radius: 50%;
    background: var(--color);
    opacity: 0;
    transform: rotate(var(--a)) translateY(0);
    animation: fs-fireworks-spark 2.6s ease-out var(--delay) infinite;
  }

  @media (prefers-reduced-motion: reduce) {
    &__trail {
      display: none;
    }
    // Uten bevegelse: vis stjerneskuddene stille, som små utsprungne blomster
    &__spark {
      animation: none;
      opacity: 0.8;
      transform: rotate(var(--a)) translateY(-10px);
    }
  }
}

@keyframes fs-fireworks-rise {
  0% {
    opacity: 0;
    transform: translateY(0);
  }
  5% {
    opacity: 1;
  }
  30% {
    opacity: 1;
    transform: translateY(calc(-1 * var(--h)));
  }
  34%,
  100% {
    opacity: 0;
    transform: translateY(calc(-1 * var(--h)));
  }
}

@keyframes fs-fireworks-spark {
  0%,
  30% {
    opacity: 0;
    transform: rotate(var(--a)) translateY(0);
  }
  34% {
    opacity: 1;
  }
  70% {
    opacity: 0.7;
  }
  100% {
    opacity: 0;
    transform: rotate(var(--a)) translateY(-18px);
  }
}
</style>
