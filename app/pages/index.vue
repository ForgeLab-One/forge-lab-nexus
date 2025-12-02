<script setup lang="ts">
import TuffHome from '~/components/tuff/TuffHome.vue'
import { appName } from '~/constants'

definePageMeta({
  layout: 'home',
})

const pageTitle = computed(() => appName)

useSeoMeta({
  title: pageTitle,
  ogTitle: pageTitle,
})
</script>

<template>
  <TuffHome />
</template>
