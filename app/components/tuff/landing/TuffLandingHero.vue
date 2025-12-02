<script setup lang="ts">
import { useHead } from '#imports'
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useLandingRevealState } from '~/composables/useLandingRevealState'

useHead({
  title: 'FORGE - Glass Fusion Core',
  link: [
    { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
    { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
    {
      rel: 'stylesheet',
      href: 'https://fonts.googleapis.com/css2?family=Montserrat:wght@800&display=swap',
    },
    {
      rel: 'stylesheet',
      href: 'https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,1,0',
    },
  ],
})

const { beginSequence, resetSequence } = useLandingRevealState()

const canvasRef = ref<HTMLCanvasElement | null>(null)
const speedValue = ref(300)
const blurValue = ref(20)

const labelSpeed = computed(() => `${(speedValue.value / 100).toFixed(1)}x`)
const labelBlur = computed(() => {
  if (blurValue.value < 15)
    return 'Sharp'
  if (blurValue.value > 35)
    return 'Liquid'
  return 'Medium'
})

let ctx: CanvasRenderingContext2D | null = null
let width = 0
let height = 0
let centerX = 0
let centerY = 0
let rafId: number | null = null
let particles: Particle[] = []
let time = 0
let decelRafId: number | null = null
let pulseIntervalId: number | null = null
let userAdjustedSpeed = false

const config = {
  particleCount: 2500,
  ringRadius: 0,
  ringThickness: 60,
  speed: 1,
  blurIntensity: 0.2,
  pulse: 0,
}

const mouse = { x: 0, y: 0, active: false }

class Particle {
  x = 0
  y = 0
  angle = 0
  radius = 0
  speed = 0
  size = 0
  length = 0
  opacity = 0

  constructor() {
    this.init()
  }

  init() {
    const angle = Math.random() * Math.PI * 2
    const rOffset = (Math.random() - 0.5) * config.ringThickness * 2 * Math.random()

    this.x = centerX + Math.cos(angle) * (config.ringRadius + rOffset)
    this.y = centerY + Math.sin(angle) * (config.ringRadius + rOffset)

    this.angle = angle
    this.radius = config.ringRadius + rOffset
    this.speed = 0.005 + Math.random() * 0.01
    this.size = Math.random() * 2 + 0.5
    this.length = Math.random() * 10 + 2
    this.opacity = Math.random() * 0.5 + 0.1
  }

  update() {
    const speedMult = config.speed * (1 + config.pulse)
    this.angle += this.speed * speedMult

    const beat = Math.sin(time * 2) * 10
    const currentRadius = this.radius + beat + config.pulse * 50

    let tx = centerX + Math.cos(this.angle) * currentRadius
    let ty = centerY + Math.sin(this.angle) * currentRadius

    if (mouse.active) {
      const dx = mouse.x - tx
      const dy = mouse.y - ty
      const dist = Math.sqrt(dx * dx + dy * dy)

      if (dist < 200) {
        const force = (200 - dist) / 200
        tx -= dx * force * 0.5
        ty -= dy * force * 0.5
      }
    }

    this.x += (tx - this.x) * 0.2
    this.y += (ty - this.y) * 0.2

    if (this.angle > Math.PI * 2)
      this.angle -= Math.PI * 2
  }

  draw() {
    if (!ctx)
      return

    const normalizedAngle = (Math.cos(this.angle) + 1) / 2
    let hue
    let sat
    let light

    if (normalizedAngle < 0.5) {
      hue = 190 + normalizedAngle * 2 * 40
      sat = 100
      light = 50 + normalizedAngle * 2 * 20
    }
    else {
      const t = (normalizedAngle - 0.5) * 2
      hue = 40 - t * 40
      sat = 100
      light = 60
    }

    if (Math.random() > 0.98) {
      light = 95
      this.opacity = 0.8
    }

    ctx.strokeStyle = `hsla(${hue}, ${sat}%, ${light}%, ${this.opacity})`
    ctx.lineWidth = this.size
    ctx.lineCap = 'round'

    const tailLen = this.length * (config.speed * 1.5)
    const prevX = centerX + Math.cos(this.angle - tailLen * 0.01) * this.radius
    const prevY = centerY + Math.sin(this.angle - tailLen * 0.01) * this.radius

    ctx.beginPath()
    ctx.moveTo(prevX, prevY)
    ctx.lineTo(this.x, this.y)
    ctx.stroke()
  }
}

function handleResize() {
  resize()
  initParticles()
}

function handleMouseMove(event: MouseEvent) {
  mouse.x = event.clientX
  mouse.y = event.clientY
  mouse.active = true
}

function handleMouseLeave() {
  mouse.active = false
}

watch(speedValue, (val) => {
  config.speed = val / 100
}, { immediate: true })

watch(blurValue, (val) => {
  config.blurIntensity = 40 / (val + 10)
}, { immediate: true })

function resize() {
  const canvas = canvasRef.value
  if (!canvas)
    return

  width = window.innerWidth
  height = window.innerHeight
  canvas.width = width
  canvas.height = height
  centerX = width / 2
  centerY = height / 2
  config.ringRadius = Math.min(width, height) * 0.35
}

function initParticles() {
  particles = []
  for (let i = 0; i < config.particleCount; i++)
    particles.push(new Particle())
}

function animate() {
  if (!ctx)
    return

  const trailOpacity = 0.1 + config.blurIntensity / 100
  ctx.fillStyle = `rgba(2, 2, 4, ${trailOpacity})`
  ctx.fillRect(0, 0, width, height)

  ctx.globalCompositeOperation = 'lighter'
  config.pulse *= 0.92
  time += 0.01

  particles.forEach((particle) => {
    particle.update()
    particle.draw()
  })

  ctx.globalCompositeOperation = 'source-over'
  rafId = window.requestAnimationFrame(animate)
}

function emitPulse() {
  config.pulse = 1
}

function startDeceleration() {
  const startSpeed = 3
  const endSpeed = 0.1
  const duration = 6000
  const startTime = performance.now()

  const easeOutCubic = (t: number) => 1 - (1 - t) ** 3

  const step = () => {
    if (userAdjustedSpeed) {
      decelRafId = null
      return
    }

    const now = performance.now()
    const t = Math.min((now - startTime) / duration, 1)
    const eased = easeOutCubic(t)
    const current = startSpeed + (endSpeed - startSpeed) * eased
    speedValue.value = Math.round(current * 100)

    if (t < 1)
      decelRafId = window.requestAnimationFrame(step)
    else
      decelRafId = null
  }

  decelRafId = window.requestAnimationFrame(step)
}

onMounted(() => {
  beginSequence({
    mask: 0,
    content: 0,
    interactive: 0,
    header: 0,
  })

  const canvas = canvasRef.value
  if (!canvas)
    return

  ctx = canvas.getContext('2d', { alpha: false })
  if (!ctx)
    return

  resize()
  initParticles()
  animate()
  startDeceleration()
  pulseIntervalId = window.setInterval(emitPulse, 3000)

  window.addEventListener('resize', handleResize)
  window.addEventListener('mousemove', handleMouseMove)
  window.addEventListener('mouseleave', handleMouseLeave)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
  window.removeEventListener('mousemove', handleMouseMove)
  window.removeEventListener('mouseleave', handleMouseLeave)

  if (rafId !== null) {
    cancelAnimationFrame(rafId)
    rafId = null
  }

  particles = []
  ctx = null

  if (decelRafId !== null) {
    cancelAnimationFrame(decelRafId)
    decelRafId = null
  }

  if (pulseIntervalId !== null) {
    window.clearInterval(pulseIntervalId)
    pulseIntervalId = null
  }

  resetSequence({ preserveHeader: true })
})
</script>

<template>
  <section class="forge-root text-white selection:bg-cyan-500 selection:text-black">
    <div id="canvas-container" class="canvas-container">
      <canvas id="forgeCanvas" ref="canvasRef" class="forge-canvas" />
    </div>

    <div class="vignette" />

    <div class="forge-text-container">
      <div class="forge-text">
        FORGE
      </div>
      <div class="forge-subtitle">
        计算机创新实验室
      </div>
    </div>

    <div v-if="false" class="ui-layer h-full flex flex-col justify-between p-6 md:p-12">
      <div class="w-full flex items-end justify-center md:justify-end">
        <div class="glass-panel max-w-sm w-full rounded-2xl p-6">
          <div class="mb-6 flex items-center justify-between">
            <span class="text-xs text-white/80 font-bold tracking-[0.2em]">FLUX CONTROLS</span>
            <span class="material-symbols-outlined animate-spin-slow text-sm text-white/50">tune</span>
          </div>

          <div class="mb-5">
            <div class="mb-2 flex justify-between text-[10px] text-cyan-200/60 tracking-wider uppercase">
              <span>Velocity</span>
              <span id="label-speed">{{ labelSpeed }}</span>
            </div>
            <input
              id="input-speed"
              v-model.number="speedValue"
              type="range"
              min="10"
              max="300"
              class="accent-cyan-400"
              @input="userAdjustedSpeed = true"
            >
          </div>

          <div class="mb-2">
            <div class="mb-2 flex justify-between text-[10px] text-orange-200/60 tracking-wider uppercase">
              <span>Viscosity (Blur)</span>
              <span id="label-blur">{{ labelBlur }}</span>
            </div>
            <input
              id="input-blur"
              v-model.number="blurValue"
              type="range"
              min="1"
              max="50"
              class="accent-orange-500"
            >
          </div>

          <div class="mt-4 flex items-center justify-between border-t border-white/10 pt-4">
            <button
              id="btn-pulse"
              class="rounded bg-white/10 px-4 py-2 text-xs text-white font-bold tracking-widest uppercase transition-colors hover:bg-white/20"
              type="button"
              @click="emitPulse"
            >
              Emit Pulse
            </button>
            <div class="flex gap-2">
              <div class="h-1.5 w-1.5 rounded-full bg-cyan-500" />
              <div class="h-1.5 w-1.5 rounded-full bg-white" />
              <div class="h-1.5 w-1.5 rounded-full bg-orange-500" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style>
@import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@800&display=swap');
@import url('https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,1,0');

.forge-root {
  position: relative;
  min-height: 100vh;
  width: 100%;
  background-color: #020204;
  overflow: hidden;
  font-family: 'Montserrat', sans-serif;
}

.canvas-container {
  position: absolute;
  inset: 0;
  z-index: 1;
  filter: contrast(1.2) brightness(1.1);
  opacity: 0;
  animation: blur-in 1s ease-out forwards;
  animation-delay: 0.8s;
}

.forge-canvas {
  width: 100%;
  height: 100%;
  display: block;
}

.forge-text-container {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 10;
  text-align: center;
  pointer-events: none;
  mix-blend-mode: screen;
}

.forge-text {
  font-size: 8vw;
  line-height: 1;
  font-weight: 900;
  letter-spacing: -0.02em;
  background: linear-gradient(135deg, #00f2ff 0%, #ffffff 50%, #ff5e00 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  filter: drop-shadow(0 0 20px rgba(0, 242, 255, 0.3)) drop-shadow(0 0 40px rgba(255, 94, 0, 0.3));
  opacity: 0;
  animation:
    blur-in 1.15s ease-out forwards,
    breathe-text 4s ease-in-out infinite 1.15s;
  position: relative;
}

.forge-text::after {
  content: 'FORGE';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(
    90deg,
    transparent 0%,
    rgba(255, 255, 255, 0.4) 45%,
    rgba(255, 255, 255, 0.8) 50%,
    rgba(255, 255, 255, 0.4) 55%,
    transparent 100%
  );
  background-size: 200% 100%;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  animation: shine 6s infinite linear;
  opacity: 0.5;
}

.forge-subtitle {
  font-size: 0.75rem;
  letter-spacing: 0.5em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.5);
  margin-top: 1rem;
  font-weight: 300;
  opacity: 0;
  animation: blur-in 1s ease-out forwards;
  animation-delay: 0.35s;
}

@keyframes blur-in {
  0% {
    opacity: 0;
    filter: blur(22px);
    transform: translateY(16px) scale(1.04);
  }

  100% {
    opacity: 1;
    filter: blur(0);
    transform: translateY(0) scale(1);
  }
}

@keyframes breathe-text {
  0%,
  100% {
    transform: scale(1);
    filter: blur(0px) drop-shadow(0 0 20px rgba(0, 242, 255, 0.5));
  }

  50% {
    transform: scale(1.02);
    filter: blur(1px) drop-shadow(0 0 30px rgba(255, 94, 0, 0.5));
  }
}

@keyframes shine {
  0% {
    background-position: -200%;
  }

  100% {
    background-position: 200%;
  }
}

.ui-layer {
  position: absolute;
  inset: 0;
  z-index: 20;
  pointer-events: none;
}

.ui-layer * {
  pointer-events: auto;
}

.glass-panel {
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 4px 30px rgba(0, 0, 0, 0.5);
  transition: all 0.3s ease;
}

.glass-panel:hover {
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(255, 255, 255, 0.2);
}

input[type='range'] {
  -webkit-appearance: none;
  width: 100%;
  background: transparent;
}

input[type='range']::-webkit-slider-thumb {
  -webkit-appearance: none;
  height: 16px;
  width: 16px;
  border-radius: 50%;
  background: #fff;
  cursor: pointer;
  margin-top: -6px;
  box-shadow: 0 0 10px rgba(255, 255, 255, 0.8);
}

input[type='range']::-webkit-slider-runnable-track {
  width: 100%;
  height: 4px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 2px;
}

.vignette {
  position: absolute;
  inset: 0;
  background: radial-gradient(circle at center, transparent 40%, #020204 100%);
  z-index: 5;
  pointer-events: none;
}

@keyframes spin-slow {
  to {
    transform: rotate(360deg);
  }
}

.animate-spin-slow {
  animation: spin-slow 6s linear infinite;
}

*,
::before,
::after {
  --tw-border-spacing-x: 0;
  --tw-border-spacing-y: 0;
  --tw-translate-x: 0;
  --tw-translate-y: 0;
  --tw-rotate: 0;
  --tw-skew-x: 0;
  --tw-skew-y: 0;
  --tw-scale-x: 1;
  --tw-scale-y: 1;
  --tw-pan-x: ;
  --tw-pan-y: ;
  --tw-pinch-zoom: ;
  --tw-scroll-snap-strictness: proximity;
  --tw-gradient-from-position: ;
  --tw-gradient-via-position: ;
  --tw-gradient-to-position: ;
  --tw-ordinal: ;
  --tw-slashed-zero: ;
  --tw-numeric-figure: ;
  --tw-numeric-spacing: ;
  --tw-numeric-fraction: ;
  --tw-ring-inset: ;
  --tw-ring-offset-width: 0px;
  --tw-ring-offset-color: #fff;
  --tw-ring-color: rgb(59 130 246 / 0.5);
  --tw-ring-offset-shadow: 0 0 #0000;
  --tw-ring-shadow: 0 0 #0000;
  --tw-shadow: 0 0 #0000;
  --tw-shadow-colored: 0 0 #0000;
  --tw-blur: ;
  --tw-brightness: ;
  --tw-contrast: ;
  --tw-grayscale: ;
  --tw-hue-rotate: ;
  --tw-invert: ;
  --tw-saturate: ;
  --tw-sepia: ;
  --tw-drop-shadow: ;
  --tw-backdrop-blur: ;
  --tw-backdrop-brightness: ;
  --tw-backdrop-contrast: ;
  --tw-backdrop-grayscale: ;
  --tw-backdrop-hue-rotate: ;
  --tw-backdrop-invert: ;
  --tw-backdrop-opacity: ;
  --tw-backdrop-saturate: ;
  --tw-backdrop-sepia: ;
  --tw-contain-size: ;
  --tw-contain-layout: ;
  --tw-contain-paint: ;
  --tw-contain-style: ;
}

::backdrop {
  --tw-border-spacing-x: 0;
  --tw-border-spacing-y: 0;
  --tw-translate-x: 0;
  --tw-translate-y: 0;
  --tw-rotate: 0;
  --tw-skew-x: 0;
  --tw-skew-y: 0;
  --tw-scale-x: 1;
  --tw-scale-y: 1;
  --tw-pan-x: ;
  --tw-pan-y: ;
  --tw-pinch-zoom: ;
  --tw-scroll-snap-strictness: proximity;
  --tw-gradient-from-position: ;
  --tw-gradient-via-position: ;
  --tw-gradient-to-position: ;
  --tw-ordinal: ;
  --tw-slashed-zero: ;
  --tw-numeric-figure: ;
  --tw-numeric-spacing: ;
  --tw-numeric-fraction: ;
  --tw-ring-inset: ;
  --tw-ring-offset-width: 0px;
  --tw-ring-offset-color: #fff;
  --tw-ring-color: rgb(59 130 246 / 0.5);
  --tw-ring-offset-shadow: 0 0 #0000;
  --tw-ring-shadow: 0 0 #0000;
  --tw-shadow: 0 0 #0000;
  --tw-shadow-colored: 0 0 #0000;
  --tw-blur: ;
  --tw-brightness: ;
  --tw-contrast: ;
  --tw-grayscale: ;
  --tw-hue-rotate: ;
  --tw-invert: ;
  --tw-saturate: ;
  --tw-sepia: ;
  --tw-drop-shadow: ;
  --tw-backdrop-blur: ;
  --tw-backdrop-brightness: ;
  --tw-backdrop-contrast: ;
  --tw-backdrop-grayscale: ;
  --tw-backdrop-hue-rotate: ;
  --tw-backdrop-invert: ;
  --tw-backdrop-opacity: ;
  --tw-backdrop-saturate: ;
  --tw-backdrop-sepia: ;
  --tw-contain-size: ;
  --tw-contain-layout: ;
  --tw-contain-paint: ;
  --tw-contain-style: ;
}

*,
::after,
::before {
  box-sizing: border-box;
  border-width: 0;
  border-style: solid;
  border-color: #e5e7eb;
}

::after,
::before {
  --tw-content: '';
}

:host,
html {
  line-height: 1.5;
  -webkit-text-size-adjust: 100%;
  -moz-tab-size: 4;
  tab-size: 4;
  font-family:
    ui-sans-serif, system-ui, sans-serif, 'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol', 'Noto Color Emoji';
  font-feature-settings: normal;
  font-variation-settings: normal;
  -webkit-tap-highlight-color: transparent;
}

body {
  margin: 0;
  line-height: inherit;
}

hr {
  height: 0;
  color: inherit;
  border-top-width: 1px;
}

abbr:where([title]) {
  -webkit-text-decoration: underline dotted;
  text-decoration: underline dotted;
}

h1,
h2,
h3,
h4,
h5,
h6 {
  font-size: inherit;
  font-weight: inherit;
}

a {
  color: inherit;
  text-decoration: inherit;
}

b,
strong {
  font-weight: bolder;
}

code,
kbd,
pre,
samp {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace;
  font-feature-settings: normal;
  font-variation-settings: normal;
  font-size: 1em;
}

small {
  font-size: 80%;
}

sub,
sup {
  font-size: 75%;
  line-height: 0;
  position: relative;
  vertical-align: baseline;
}

sub {
  bottom: -0.25em;
}

sup {
  top: -0.5em;
}

table {
  text-indent: 0;
  border-color: inherit;
  border-collapse: collapse;
}

button,
input,
optgroup,
select,
textarea {
  font-family: inherit;
  font-feature-settings: inherit;
  font-variation-settings: inherit;
  font-size: 100%;
  font-weight: inherit;
  line-height: inherit;
  letter-spacing: inherit;
  color: inherit;
  margin: 0;
  padding: 0;
}

button,
select {
  text-transform: none;
}

button,
input:where([type='button']),
input:where([type='reset']),
input:where([type='submit']) {
  -webkit-appearance: button;
  background-color: transparent;
  background-image: none;
}

:-moz-focusring {
  outline: auto;
}

:-moz-ui-invalid {
  box-shadow: none;
}

progress {
  vertical-align: baseline;
}

::-webkit-inner-spin-button,
::-webkit-outer-spin-button {
  height: auto;
}

[type='search'] {
  -webkit-appearance: textfield;
  outline-offset: -2px;
}

::-webkit-search-decoration {
  -webkit-appearance: none;
}

::-webkit-file-upload-button {
  -webkit-appearance: button;
  font: inherit;
}

summary {
  display: list-item;
}

blockquote,
dd,
dl,
figure,
h1,
h2,
h3,
h4,
h5,
h6,
hr,
p,
pre {
  margin: 0;
}

fieldset {
  margin: 0;
  padding: 0;
}

legend {
  padding: 0;
}

menu,
ol,
ul {
  list-style: none;
  margin: 0;
  padding: 0;
}

dialog {
  padding: 0;
}

textarea {
  resize: vertical;
}

input::placeholder,
textarea::placeholder {
  opacity: 1;
  color: #9ca3af;
}

[role='button'],
button {
  cursor: pointer;
}

:disabled {
  cursor: default;
}

audio,
canvas,
embed,
iframe,
img,
object,
svg,
video {
  display: block;
  vertical-align: middle;
}

img,
video {
  max-width: 100%;
  height: auto;
}

[hidden]:where(:not([hidden='until-found'])) {
  display: none;
}

.mb-2 {
  margin-bottom: 0.5rem;
}

.mb-5 {
  margin-bottom: 1.25rem;
}

.mb-6 {
  margin-bottom: 1.5rem;
}

.mt-4 {
  margin-top: 1rem;
}

.flex {
  display: flex;
}

.hidden {
  display: none;
}

.h-1\.5 {
  height: 0.375rem;
}

.h-2 {
  height: 0.5rem;
}

.h-full {
  height: 100%;
}

.w-1\.5 {
  width: 0.375rem;
}

.w-2 {
  width: 0.5rem;
}

.w-full {
  width: 100%;
}

.max-w-sm {
  max-width: 24rem;
}

@keyframes pulse {
  50% {
    opacity: 0.5;
  }
}

.animate-pulse {
  animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

.flex-col {
  flex-direction: column;
}

.items-start {
  align-items: flex-start;
}

.items-end {
  align-items: flex-end;
}

.items-center {
  align-items: center;
}

.justify-center {
  justify-content: center;
}

.justify-between {
  justify-content: space-between;
}

.gap-1 {
  gap: 0.25rem;
}

.gap-2 {
  gap: 0.5rem;
}

.gap-4 {
  gap: 1rem;
}

.rounded {
  border-radius: 0.25rem;
}

.rounded-2xl {
  border-radius: 1rem;
}

.rounded-full {
  border-radius: 9999px;
}

.border-t {
  border-top-width: 1px;
}

.border-white\/10 {
  border-color: rgb(255 255 255 / 0.1);
}

.bg-cyan-400 {
  --tw-bg-opacity: 1;
  background-color: rgb(34 211 238 / var(--tw-bg-opacity, 1));
}

.bg-cyan-500 {
  --tw-bg-opacity: 1;
  background-color: rgb(6 182 212 / var(--tw-bg-opacity, 1));
}

.bg-orange-500 {
  --tw-bg-opacity: 1;
  background-color: rgb(249 115 22 / var(--tw-bg-opacity, 1));
}

.bg-white {
  --tw-bg-opacity: 1;
  background-color: rgb(255 255 255 / var(--tw-bg-opacity, 1));
}

.bg-white\/10 {
  background-color: rgb(255 255 255 / 0.1);
}

.p-6 {
  padding: 1.5rem;
}

.px-4 {
  padding-left: 1rem;
  padding-right: 1rem;
}

.py-2 {
  padding-top: 0.5rem;
  padding-bottom: 0.5rem;
}

.pt-4 {
  padding-top: 1rem;
}

.font-mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace;
}

.text-\[10px\] {
  font-size: 10px;
}

.text-sm {
  font-size: 0.875rem;
  line-height: 1.25rem;
}

.text-xs {
  font-size: 0.75rem;
  line-height: 1rem;
}

.font-bold {
  font-weight: 700;
}

.font-light {
  font-weight: 300;
}

.uppercase {
  text-transform: uppercase;
}

.tracking-\[0\.2em\] {
  letter-spacing: 0.2em;
}

.tracking-\[0\.5em\] {
  letter-spacing: 0.5em;
}

.tracking-wider {
  letter-spacing: 0.05em;
}

.tracking-widest {
  letter-spacing: 0.1em;
}

.text-cyan-200\/60 {
  color: rgb(165 243 252 / 0.6);
}

.text-cyan-200\/70 {
  color: rgb(165 243 252 / 0.7);
}

.text-orange-200\/60 {
  color: rgb(254 215 170 / 0.6);
}

.text-orange-300\/80 {
  color: rgb(253 186 116 / 0.8);
}

.text-white {
  --tw-text-opacity: 1;
  color: rgb(255 255 255 / var(--tw-text-opacity, 1));
}

.text-white\/40 {
  color: rgb(255 255 255 / 0.4);
}

.text-white\/50 {
  color: rgb(255 255 255 / 0.5);
}

.text-white\/80 {
  color: rgb(255 255 255 / 0.8);
}

.accent-cyan-400 {
  accent-color: #22d3ee;
}

.accent-orange-500 {
  accent-color: #f97316;
}

.shadow-\[0_0_10px_\#00f2ff\] {
  --tw-shadow: 0 0 10px #00f2ff;
  --tw-shadow-colored: 0 0 10px var(--tw-shadow-color);
  box-shadow: var(--tw-ring-offset-shadow, 0 0 #0000), var(--tw-ring-shadow, 0 0 #0000), var(--tw-shadow);
}

.transition-colors {
  transition-property:
    color,
    background-color,
    border-color,
    fill,
    stroke,
    -webkit-text-decoration-color;
  transition-property: color, background-color, border-color, text-decoration-color, fill, stroke;
  transition-property:
    color,
    background-color,
    border-color,
    text-decoration-color,
    fill,
    stroke,
    -webkit-text-decoration-color;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  transition-duration: 150ms;
}

.selection\:bg-cyan-500 *::selection {
  --tw-bg-opacity: 1;
  background-color: rgb(6 182 212 / var(--tw-bg-opacity, 1));
}

.selection\:text-black *::selection {
  --tw-text-opacity: 1;
  color: rgb(0 0 0 / var(--tw-text-opacity, 1));
}

.selection\:bg-cyan-500::selection {
  --tw-bg-opacity: 1;
  background-color: rgb(6 182 212 / var(--tw-bg-opacity, 1));
}

.selection\:text-black::selection {
  --tw-text-opacity: 1;
  color: rgb(0 0 0 / var(--tw-text-opacity, 1));
}

.hover\:bg-white\/20:hover {
  background-color: rgb(255 255 255 / 0.2);
}

@media (min-width: 768px) {
  .md\:flex {
    display: flex;
  }

  .md\:justify-end {
    justify-content: flex-end;
  }

  .md\:p-12 {
    padding: 3rem;
  }
}
</style>
