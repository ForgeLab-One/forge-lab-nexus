<script setup lang="ts">
interface Props {
  githubUrl?: string
  showDarkToggle?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  githubUrl: 'https://github.com/talex-touch/tuff',
  showDarkToggle: true,
})
</script>

<template>
  <div
    class="HeaderControls flex items-center justify-end gap-2 overflow-hidden text-sm"
  >
    <div class="relative flex items-center gap-[1.5] sm:ml-auto">
      <div v-if="props.showDarkToggle" class="mx-2 block h-6 w-[1px] bg-black/10 dark:bg-white/10" />
      <DarkToggle
        v-if="props.showDarkToggle"
      />
      <div class="mx-2 block h-6 w-[1px] bg-black/10 dark:bg-white/10" />
      <a
        :href="props.githubUrl"
        target="_blank"
        rel="noopener noreferrer"
        class="inline-flex items-center gap-2 rounded-full text-sm text-black font-semibold transition dark:text-white focus-visible:outline-none"
      >
        <span class="i-carbon-logo-github text-lg" />
      </a>
      <div class="mx-2 block h-6 w-[1px] bg-black/10 dark:bg-white/10" />
    </div>
  </div>
</template>

<style scoped>
</style>
