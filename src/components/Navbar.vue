<template>
  <header :class="['navbar', { hidden: isHidden && !showMobileMenu }]">
    <div class="navbar-container">
      <a :href="home" class="logo" :aria-label="tr('nav.home')">
        <img
          src="https://foodstalker.b-cdn.net/logo/lime-96x96.png"
          alt="Logo"
          height="40"
          width="40"
          aria-hidden="true"
        />
      </a>
      <nav class="nav-links">
        <ul>
          <li v-for="link in mainLinks" :key="link.href">
            <a :href="link.href"><span>{{ link.emoji }}</span> {{ link.label }}</a>
          </li>
          <li>
            <div class="dropdown" ref="dropdown" @click.stop="toggleDropdown">
              <button class="dropbtn">
                &#128526; {{ tr("nav.bonus") }}
                <i class="arrow down arrow--margin-left"></i>
              </button>
              <div class="dropdown-content" :class="{ open: isDropdownOpen }">
                <ul>
                  <li v-for="link in bonusLinks" :key="link.href">
                    <a :href="link.href">{{ link.label }}</a>
                  </li>
                </ul>
              </div>
            </div>
          </li>
          <li>
            <div class="lang-toggle" role="group" aria-label="Språk / Language">
              <a
                v-for="option in langOptions"
                :key="option.lang"
                :href="option.href"
                :hreflang="option.lang"
                :lang="option.lang"
                :aria-current="option.lang === lang ? 'true' : null"
                :aria-label="option.label"
                :class="['lang-toggle__option', { active: option.lang === lang }]"
                >{{ option.short }}</a
              >
            </div>
          </li>
        </ul>
      </nav>
      <button
        role="button"
        aria-label="menu-button"
        class="hamburger-btn"
        @click.stop="toggleMobileMenu"
      >
        <div class="hamburger" v-if="!showMobileMenu">
          <span class="bar"></span>
          <span class="bar"></span>
          <span class="bar"></span>
        </div>
        <span v-else><span class="close"></span></span>
      </button>
      <Rampenisse v-if="decoration === 'nisse'" />
      <Fyrverkeri v-if="decoration === 'fyrverkeri'" />
    </div>
    <nav class="mobile-menu" v-show="showMobileMenu">
      <ul>
        <li v-for="link in mainLinks" :key="link.href">
          <a :href="link.href"><span>{{ link.emoji }}</span> {{ link.label }}</a>
        </li>
        <li>
          <div
            class="dropdown dropdown__mobile"
            ref="dropdownMobile"
            @click.stop="toggleDropdown"
          >
            <button class="dropbtn">
              &#128526; {{ tr("nav.bonus") }}
              <i class="arrow down arrow--margin-left"></i>
            </button>
            <div class="dropdown-content" :class="{ open: isDropdownOpen }">
              <ul>
                <li v-for="link in bonusLinks" :key="link.href">
                  <a :href="link.href"
                    ><i class="arrow right arrow--margin-right"></i
                    >{{ link.label }}</a
                  >
                </li>
              </ul>
            </div>
          </div>
        </li>
        <li class="mobile-menu__lang">
          <div class="lang-toggle" role="group" aria-label="Språk / Language">
            <a
              v-for="option in langOptions"
              :key="option.lang"
              :href="option.href"
              :hreflang="option.lang"
              :lang="option.lang"
              :aria-current="option.lang === lang ? 'true' : null"
              :aria-label="option.label"
              :class="['lang-toggle__option', { active: option.lang === lang }]"
              >{{ option.short }}</a
            >
          </div>
        </li>
      </ul>
    </nav>
  </header>
</template>

<script>
import Rampenisse from "./Rampenisse.vue";
import Fyrverkeri from "./Fyrverkeri.vue";
import { t, localize, translatePath } from "../i18n";

// Alle sider finnes nå på engelsk (/en/...). Beholdt som én funksjon i tilfelle
// det kommer sider som bare finnes på norsk.
const hasEnglish = () => true;

const CATEGORIES = [
  ["hverdag", "🥦"],
  ["helg", "🌮"],
  ["søtt", "🍩"],
  ["tilbehør", "🌽"],
  ["turmat", "🔥"],
  ["drikke", "🍹"],
];

export default {
  components: { Rampenisse, Fyrverkeri },
  props: {
    lang: { type: String, default: "no" },
    currentPath: { type: String, default: "/" },
    // Pynt på streken under menyen på forsiden ("nisse", "fyrverkeri" eller null) – settes av Layout.astro
    decoration: { type: String, default: null },
  },
  computed: {
    otherLang() {
      return this.lang === "en" ? "no" : "en";
    },
    home() {
      return localize("/", this.lang);
    },
    otherLangHref() {
      const target = translatePath(this.currentPath, this.otherLang);
      const base = translatePath(this.currentPath, "no");
      return this.otherLang === "en" && !hasEnglish(base) ? "/en/" : target;
    },
    langOptions() {
      const enHref =
        this.lang === "en" ? translatePath(this.currentPath, "en") : this.otherLangHref;
      return [
        { lang: "no", short: "NO", label: "Norsk", href: translatePath(this.currentPath, "no") },
        { lang: "en", short: "EN", label: "English", href: enHref },
      ];
    },
    mainLinks() {
      return [
        ...CATEGORIES.map(([key, emoji]) => ({
          href: this.link(`/oppskrift/${key}`),
          emoji,
          label: this.tr(`category.${key}`),
        })),
        { href: this.link("/spise-hvor"), emoji: "🍝", label: this.tr("nav.map") },
      ];
    },
    bonusLinks() {
      return [
        { href: this.link("/om-oss"), label: this.tr("nav.about") },
        { href: this.link("/menyer"), label: this.tr("nav.menus") },
      ];
    },
  },
  data() {
    return {
      showMobileMenu: false,
      closeIcon: "×",
      isDropdownOpen: false,
      isHidden: false,
      lastScrollPosition: 0,
      isInteracting: false,
    };
  },
  methods: {
    tr(key) {
      return t(this.lang, key);
    },
    link(path) {
      return this.lang === "en" && hasEnglish(path) ? localize(path, "en") : path;
    },
    toggleMobileMenu() {
      this.showMobileMenu = !this.showMobileMenu;
      this.closeIcon = this.showMobileMenu ? "close" : "hamburger";
      this.isInteracting = true;
      setTimeout(() => (this.isInteracting = false), 300);

      // Close dropdown when mobile menu closes
      if (!this.showMobileMenu) {
        this.isDropdownOpen = false;
      }
    },
    toggleDropdown() {
      this.isDropdownOpen = !this.isDropdownOpen;
    },
    closeDropdownOnClickOutside(event) {
      // Don't close if clicking on the hamburger button
      const hamburgerBtn = this.$el.querySelector(".hamburger-btn");
      if (hamburgerBtn && hamburgerBtn.contains(event.target)) {
        return;
      }

      // If dropdown is open, handle the click
      if (this.isDropdownOpen) {
        // Check if click is outside the dropdown specifically (both desktop and mobile)
        const desktopDropdown = this.$refs.dropdown;
        const mobileDropdown = this.$refs.dropdownMobile;

        const clickedInsideDesktop =
          desktopDropdown && desktopDropdown.contains(event.target);
        const clickedInsideMobile =
          mobileDropdown && mobileDropdown.contains(event.target);

        // Close if click is outside both dropdowns
        if (!clickedInsideDesktop && !clickedInsideMobile) {
          this.isDropdownOpen = false;
        }
      } else if (this.showMobileMenu) {
        // Klikk inne i selve menyen (f.eks. ved scrolling) skal ikke lukke den
        const mobileMenu = this.$el.querySelector(".mobile-menu");
        if (mobileMenu && mobileMenu.contains(event.target)) return;
        // If mobile menu is open but dropdown is closed, close mobile menu
        this.showMobileMenu = false;
        this.closeIcon = "hamburger";
      }
    },
    closeDropdownOnMobileMenuClick(event) {
      // Close dropdown when clicking anywhere in mobile menu (except the dropdown itself)
      if (this.isDropdownOpen) {
        const mobileDropdown = this.$refs.dropdownMobile;
        if (mobileDropdown && !mobileDropdown.contains(event.target)) {
          this.isDropdownOpen = false;
        }
      }
    },
    closeDropdownOnTouch(event) {
      // Handle touch events specifically for mobile
      if (this.isDropdownOpen) {
        const mobileDropdown = this.$refs.dropdownMobile;
        if (mobileDropdown && !mobileDropdown.contains(event.target)) {
          this.isDropdownOpen = false;
        }
      }
    },
    addMobileMenuClickListeners() {
      // Add direct event listeners to mobile menu links
      const mobileMenu = this.$el.querySelector(".mobile-menu");
      if (mobileMenu) {
        const menuLinks = mobileMenu.querySelectorAll("a");
        menuLinks.forEach((link) => {
          link.addEventListener("click", (event) => {
            if (this.isDropdownOpen) {
              const mobileDropdown = this.$refs.dropdownMobile;
              if (mobileDropdown && !mobileDropdown.contains(event.target)) {
                this.isDropdownOpen = false;
              }
            }
          });
        });
      }
    },
    handleScroll() {
      if (this.isInteracting) return;

      const currentScrollPosition = window.scrollY;
      const navbarHeight = 100; // Høyden på navbaren (kan justeres)

      // Hvis mobilmenyen er åpen, skal navbaren ikke skjules
      if (this.showMobileMenu) {
        this.isHidden = false;
      } else if (currentScrollPosition <= navbarHeight) {
        this.isHidden = false; // Vis navbaren når man er på toppen av siden (eller nesten)
      } else {
        this.isHidden = currentScrollPosition > this.lastScrollPosition;
      }

      this.lastScrollPosition = currentScrollPosition;
    },
  },
  watch: {
    // Mens mobilmenyen er åpen skal menyen scrolle, ikke siden bak
    showMobileMenu(open) {
      document.documentElement.style.overflow = open ? "hidden" : "";
      document.body.style.overflow = open ? "hidden" : "";
    },
  },
  mounted() {
    // Add multiple event listeners for better compatibility with Astro
    document.addEventListener("click", this.closeDropdownOnClickOutside);
    document.addEventListener("touchstart", this.closeDropdownOnTouch);
    document.addEventListener("touchend", this.closeDropdownOnTouch);
    window.addEventListener("scroll", this.handleScroll);

    // Add direct event listeners to mobile menu items after component is mounted
    this.$nextTick(() => {
      this.addMobileMenuClickListeners();
    });
  },
  beforeUnmount() {
    document.documentElement.style.overflow = "";
    document.body.style.overflow = "";
  },
  beforeDestroy() {
    document.removeEventListener("click", this.closeDropdownOnClickOutside);
    document.removeEventListener("touchstart", this.closeDropdownOnTouch);
    document.removeEventListener("touchend", this.closeDropdownOnTouch);
    window.removeEventListener("scroll", this.handleScroll);
  },
};
</script>

<style lang="scss">
@use "sass:map";
@use "../styles/variables/" as *;
@use "../styles/mixins/breakpoints" as *;

.navbar {
  background-color: var(--fs-vanilla);
  padding: 1rem 1rem 0rem 1rem;
  position: sticky;
  top: 0; /* Fester navbar til toppen */
  z-index: 1000;
  transform: translateY(0);
  transition: transform 0.3s ease-in-out;
}

.lang-toggle {
  display: inline-flex;
  padding: 3px;
  border-radius: 999px;
  background: var(--fs-lime-light);
  margin-left: 1rem;

  &__option,
  .nav-links &__option,
  .mobile-menu &__option {
    margin: 0;
    padding: 0.25rem 0.7rem;
    border-radius: 999px;
    font-size: 0.875rem;
    color: var(--fs-brokkoli);
    text-decoration: none;

    &.active {
      background: var(--fs-white, #fff);
      font-weight: 600;
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.12);
    }
  }

  .mobile-menu & {
    margin-left: 0;
  }
}

.navbar.hidden {
  transform: translateY(-100%);
}
.navbar-container {
  display: flex;
  align-items: center;
  border-bottom: 1px solid var(--fs-black);
  padding-bottom: 1rem;
  position: relative;
}

.logo img {
  height: 2.5rem;
  margin: 0.5rem;
}

.nav-links ul {
  display: flex;
  flex-direction: row;
  align-items: center;
  margin-left: 2rem;
}

.nav-links a {
  color: var(--fs-brokkoli);
  font-size: 1rem;
  margin-left: 1rem;
  text-decoration: none;
  padding: 0.5rem;
  font-weight: 400;
}

.hamburger-btn {
  display: none;
  cursor: pointer;
  background-color: transparent;
  border: none;
  padding: 0.5rem;
  position: absolute;
  right: 1rem;
  top: 50%;
  transform: translateY(-50%);
}

.bar {
  display: block;
  width: 25px;
  height: 3px;
  background-color: var(--fs-brokkoli);
  margin: 5px auto;
}

.mobile-menu {
  display: none;
}

@media (max-width: 1113px) {
  .nav-links {
    display: none;
  }

  .hamburger-btn {
    display: block;
  }

  .mobile-menu {
    display: block;
    padding-top: 1rem;
    box-shadow: 0 2px 4px -1px rgba(0, 0, 0, 0.25);
    // Menyen kan være høyere enn skjermen: la den scrolle selv
    max-height: calc(100dvh - 90px);
    overflow-y: auto;
    overscroll-behavior: contain;
    -webkit-overflow-scrolling: touch;
    padding-bottom: 1rem;
  }

  .mobile-menu__lang {
    padding: 0.5rem;
  }

  .mobile-menu a {
    display: block;
    color: var(--fs-brokkoli);
    font-size: 1rem;
    font-weight: 400;
    text-decoration: none;
    margin-bottom: 0.5rem;
    padding: 0.5rem;
  }

  .mobile-menu a:hover {
    color: var(--fs-berries-500);
  }

  .close {
    display: block;
    position: absolute;
    right: 50%;
    top: 50%;
    transform: translate(50%, -50%);
    width: 25px;
    height: 25px;
  }
  .close:hover {
    color: var(--fs-berries-500);
  }
  .close:before,
  .close:after {
    position: absolute;
    left: 15px;
    content: " ";
    height: 25px;
    width: 2px;
    background-color: var(--fs-brokkoli);
  }
  .close:before {
    transform: rotate(45deg);
  }
  .close:after {
    transform: rotate(-45deg);
  }
}

.dropdown ul {
  position: relative;
  display: inline-block;

  @include bp("tablet-up") {
  }
}

/* Style the dropdown button */
.dropbtn {
  display: flex;
  align-items: center;
  background-color: transparent;
  border: none;
  cursor: pointer;
  color: var(--fs-brokkoli);
  text-decoration: none;
  font-weight: 300;
  padding: 0.5rem;

  @include bp("tablet-up") {
    margin-left: 1rem;
  }
}

/* Style the dropdown content */
.dropdown-content {
  display: none;
  position: absolute;
  background-color: var(--fs-vanilla);
  min-width: 160px;
  z-index: 1;

  @include bp("tablet-up") {
    margin-left: 1rem;
    background-color: white;
    border: 1px solid black;
    // Litt luft og skygge, så det synes at menyen ligger over innholdet –
    // uten dette sluttet boksen akkurat der forsidebildet begynner
    padding-bottom: 0.5rem;
    box-shadow: 0 6px 16px rgba(0, 0, 0, 0.18);
  }
}

/* Style the dropdown links */
.dropdown-content a {
  padding: 12px 16px;
  text-decoration: none;
  display: block;
  color: #333;
  margin-left: 1.5rem;
  margin-bottom: 0;

  @include bp("tablet-up") {
    border-bottom: 1px solid black;
    margin-left: 0;
  }
}

/* Change the color of dropdown links when hovered */
.dropdown-content a:hover {
  background-color: var(--fs-gray-100);
}

.open {
  position: relative;
  display: block;

  @include bp("tablet-up") {
    position: absolute;
  }
}

.open + .content-below {
  margin-top: 1rem;
}
</style>
