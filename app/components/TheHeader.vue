<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watchEffect } from 'vue'
import { useLandingRevealState } from '~/composables/useLandingRevealState'
import Logo from './icon/Logo.vue'

withDefaults(defineProps<{
  title?: string
}>(), {
  title: 'Forge Lab',
})

const route = useRoute()

const scrolled = ref(false)

const links = [
  { to: '/#developer', label: '技术生态' },
  { to: '/#about', label: '关于 Forge' },
]

function handleScroll() {
  scrolled.value = window.scrollY > 0
}

const activeHash = computed(() => route.hash || '')
const isHome = computed(() => route.path === '/')

function isActiveLink(link: { to: string }) {
  if (!isHome.value)
    return false
  const targetHash = link.to.replace('/#', '#')
  return activeHash.value === targetHash
}

onMounted(() => {
  window.addEventListener('scroll', handleScroll)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})

const { headerVisible, sequenceStarted, setHeaderVisibility } = useLandingRevealState()

watchEffect(() => {
  if (!isHome.value) {
    setHeaderVisibility(true)
    return
  }

  if (!sequenceStarted.value)
    setHeaderVisibility(false)
})

const landingHeaderClass = computed(() => ({
  'landing-header': true,
  'landing-header--visible': headerVisible.value,
}))

const headerRevealStyle = computed(() => {
  if (!isHome.value)
    return { '--header-delay': '0s' }
  return undefined
})
</script>

<template>
  <header
    class="TuffHeader"
    data-role="main-header"
    :class="landingHeaderClass"
    :style="headerRevealStyle"
  >
    <div
      class="TuffHeader-Main mx-auto flex flex-wrap items-center justify-between gap-4 border-1 border-transparent border-solid px-4 py-2 sm:flex-nowrap"
      :class="{
        'border-primary/10 bg-white/50 shadow-sm dark:border-light/10 dark:bg-dark/50': scrolled,
      }"
    >
      <NuxtLink
        to="/"
        class="flex items-center gap-1 text-black font-semibold tracking-tight no-underline dark:text-light"
      >
        <Logo />
        <span class="text-lg sm:text-xl">{{ title }}</span>
        <BetaIcon />
      </NuxtLink>

      <nav class="flex flex-1 items-center justify-between gap-2 overflow-hidden text-sm">
        <div v-if="isHome" class="ml-auto flex items-center gap-2 sm:gap-3">
          <NuxtLink
            v-for="link in links"
            :key="link.to"
            :to="link.to"
            class="rounded-full px-3 py-1 text-black/65 font-medium no-underline transition-colors duration-200 hover:bg-dark/5 dark:text-light/70 hover:text-black dark:hover:bg-light/10 dark:hover:text-light"
            :class="isActiveLink(link) ? 'bg-dark/5 text-black dark:bg-light/15 dark:text-light' : ''"
          >
            {{ link.label }}
          </NuxtLink>
        </div>

        <HeaderControls
          :show-dark-toggle="true"
        />
      </nav>
    </div>
  </header>
</template>

<style scoped>
.TuffHeader {
  position: fixed;

  top: 0;
  left: 0;

  width: 100%;
  height: 64px;
}

.TuffHeader-Main {
  position: absolute;

  top: 1rem;
  left: 50%;

  width: 100%;
  max-width: 1200px;

  border-radius: 24px;
  transform: translateX(-50%);

  isolation: isolate;
  overflow: hidden;
  backdrop-filter: var(--header-backdrop-filter, blur(18px) saturate(180%)) !important;
  -webkit-backdrop-filter: var(--header-backdrop-filter, blur(18px) saturate(180%)) !important;
}

.landing-header {
  opacity: 0;
  filter: blur(18px);
  transform: translate3d(0, -48px, 0);
  pointer-events: none;
  transition:
    opacity 1.15s cubic-bezier(0.22, 0.61, 0.36, 1),
    filter 1.25s cubic-bezier(0.22, 0.61, 0.36, 1),
    transform 1.15s cubic-bezier(0.22, 0.61, 0.36, 1);
  transition-delay: var(--header-delay, 0.2s);
}

.landing-header--visible {
  opacity: 1;
  filter: none;
  transform: translate3d(0, 0, 0);
  pointer-events: auto;
}
</style>
