<template>
  <!-- Rampenissen sitter på streken under menyen og drysser snø fra sekken sin.
       Ren pynt: skjult for skjermlesere og klikk går gjennom. -->
  <div class="fs-nisse" aria-hidden="true">
    <svg class="fs-nisse__figure" viewBox="0 0 64 72" width="64" height="72">
      <!-- bein som dingler under streken -->
      <g class="fs-nisse__legs">
        <rect x="24" y="50" width="5" height="12" rx="2" fill="#3b3b3b" />
        <rect x="33" y="50" width="5" height="12" rx="2" fill="#3b3b3b" />
        <ellipse cx="25.5" cy="63" rx="4.5" ry="3" fill="#5a3a22" />
        <ellipse cx="36.5" cy="63" rx="4.5" ry="3" fill="#5a3a22" />
      </g>
      <!-- kropp -->
      <path d="M20 52c0-10 5-16 11-16s11 6 11 16z" fill="#c8312f" />
      <rect x="20" y="46" width="22" height="3" fill="#3b3b3b" />
      <rect x="29" y="45.5" width="4" height="4" fill="#e8c34a" />
      <!-- arm og sekk som drysser snø -->
      <g class="fs-nisse__arm">
        <path d="M22 42 L12 38" stroke="#c8312f" stroke-width="4" stroke-linecap="round" />
        <circle cx="11" cy="38" r="2.2" fill="#f2c9a5" />
        <path d="M2 30c-3 4-2 11 4 12s9-4 7-9z" fill="#c9a26b" />
        <path d="M3 30c2-2 7-3 10 1" stroke="#8a6a3d" stroke-width="1.5" fill="none" />
      </g>
      <!-- hode -->
      <circle cx="31" cy="27" r="8.5" fill="#f2c9a5" />
      <path d="M23 28c0 8 4 11 8 11s8-3 8-11c-2 3-5 4-8 4s-6-1-8-4z" fill="#fff" />
      <circle cx="28" cy="26" r="1" fill="#3b3b3b" />
      <circle cx="34" cy="26" r="1" fill="#3b3b3b" />
      <circle cx="31" cy="29" r="1.6" fill="#e89a8a" />
      <circle cx="26" cy="29" r="1.3" fill="#f0a9a0" opacity="0.6" />
      <circle cx="36" cy="29" r="1.3" fill="#f0a9a0" opacity="0.6" />
      <!-- lue -->
      <g class="fs-nisse__hat">
        <path d="M21 23c1-9 7-14 15-13 4 1 9 4 12 9-4-2-8-3-11-2 2 1 0 6-5 6z" fill="#c8312f" />
        <rect x="21" y="20.5" width="20" height="4" rx="2" fill="#fff" />
        <circle cx="48" cy="19" r="3.2" fill="#fff" />
      </g>
    </svg>
    <!-- snø som drysser ut av sekken -->
    <span class="fs-nisse__flake fs-nisse__flake--1">&#x2744;&#xFE0E;</span>
    <span class="fs-nisse__flake fs-nisse__flake--2">&#x2744;&#xFE0E;</span>
    <span class="fs-nisse__flake fs-nisse__flake--3">&#x2744;&#xFE0E;</span>
    <span class="fs-nisse__flake fs-nisse__flake--4">&#x2744;&#xFE0E;</span>
  </div>
</template>

<style scoped lang="scss">
.fs-nisse {
  position: absolute;
  right: 4.5rem;
  // Streken under menyen går gjennom y=50 i tegningen (72 høy) → 22px under kanten
  bottom: -22px;
  width: 64px;
  height: 72px;
  pointer-events: none;
  z-index: 2;

  // Stor skjerm: språklenken ligger helt til høyre i menyen, så nissen
  // sitter i luken mellom logoen og første menypunkt i stedet
  @media (min-width: 64rem) {
    right: auto;
    left: 48px;
    transform: scale(0.85);
    transform-origin: bottom center;
  }

  &__figure {
    display: block;
    overflow: visible;
  }

  &__legs {
    transform-origin: 31px 50px;
    animation: fs-nisse-swing 1.6s ease-in-out infinite alternate;
  }

  &__arm {
    transform-origin: 22px 42px;
    animation: fs-nisse-shake 0.9s ease-in-out infinite;
  }

  &__hat {
    transform-origin: 31px 22px;
    animation: fs-nisse-hat 2.4s ease-in-out infinite alternate;
  }

  &__flake {
    position: absolute;
    left: 4px;
    top: 40px;
    font-size: 0.7rem;
    line-height: 1;
    color: #9fbccb;
    opacity: 0;
    animation: fs-nisse-drop 2.4s linear infinite;

    &--2 {
      left: 9px;
      animation-delay: 0.6s;
      font-size: 0.55rem;
    }
    &--3 {
      left: 1px;
      animation-delay: 1.2s;
    }
    &--4 {
      left: 7px;
      animation-delay: 1.8s;
      font-size: 0.6rem;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    &__legs,
    &__arm,
    &__hat {
      animation: none;
    }
    &__flake {
      display: none;
    }
  }
}

@keyframes fs-nisse-swing {
  from {
    transform: rotate(-8deg);
  }
  to {
    transform: rotate(8deg);
  }
}

@keyframes fs-nisse-shake {
  0%,
  100% {
    transform: rotate(0deg);
  }
  50% {
    transform: rotate(-14deg);
  }
}

@keyframes fs-nisse-hat {
  from {
    transform: rotate(-3deg);
  }
  to {
    transform: rotate(4deg);
  }
}

@keyframes fs-nisse-drop {
  0% {
    opacity: 0;
    transform: translate(0, 0) rotate(0deg);
  }
  10% {
    opacity: 0.9;
  }
  100% {
    opacity: 0;
    transform: translate(-14px, 140px) rotate(200deg);
  }
}
</style>
