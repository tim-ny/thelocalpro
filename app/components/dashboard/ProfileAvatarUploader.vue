<script setup lang="ts">
const props = defineProps<{ avatar?: string | null; name: string }>()
const emit = defineEmits<{ saved: [avatar: string] }>()

const open = ref(false)
const fileInput = ref<HTMLInputElement | null>(null)
const imageSrc = ref<string | null>(null)
const imageEl = ref<HTMLImageElement | null>(null)
const zoom = ref(1)
const baseScale = ref(1)
const offset = reactive({ x: 0, y: 0 })
const dragging = ref(false)
const dragStart = reactive({ x: 0, y: 0, ox: 0, oy: 0 })
const saving = ref(false)
const error = ref<string | null>(null)
const cropSize = 280

function pick() { fileInput.value?.click() }

function onFileChange(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  error.value = null
  if (!file.type.startsWith('image/')) { error.value = 'Choose an image file.'; return }
  if (file.size > 5 * 1024 * 1024) { error.value = 'Image must be 5 MB or less.'; return }
  const reader = new FileReader()
  reader.onload = () => {
    imageSrc.value = String(reader.result)
    zoom.value = 1
    offset.x = 0
    offset.y = 0
    open.value = true
  }
  reader.readAsDataURL(file)
  if (fileInput.value) fileInput.value.value = ''
}

function onImageLoad(e: Event) {
  const img = e.target as HTMLImageElement
  imageEl.value = img
  // Fit image to cover the crop box by default (no over-zoom).
  baseScale.value = Math.max(cropSize / img.naturalWidth, cropSize / img.naturalHeight)
  zoom.value = 1
  offset.x = 0
  offset.y = 0
}

function clampOffset() {
  const img = imageEl.value
  if (!img) return
  const scale = baseScale.value * zoom.value
  const drawW = img.naturalWidth * scale
  const drawH = img.naturalHeight * scale
  const maxX = Math.max(0, (drawW - cropSize) / 2)
  const maxY = Math.max(0, (drawH - cropSize) / 2)
  offset.x = Math.min(maxX, Math.max(-maxX, offset.x))
  offset.y = Math.min(maxY, Math.max(-maxY, offset.y))
}

function startDrag(e: PointerEvent) {
  dragging.value = true
  dragStart.x = e.clientX
  dragStart.y = e.clientY
  dragStart.ox = offset.x
  dragStart.oy = offset.y
  ;(e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId)
}
function onDrag(e: PointerEvent) {
  if (!dragging.value) return
  offset.x = dragStart.ox + (e.clientX - dragStart.x)
  offset.y = dragStart.oy + (e.clientY - dragStart.y)
  clampOffset()
}
function endDrag() { dragging.value = false }

watch(zoom, () => clampOffset())

const imageStyle = computed(() => {
  const img = imageEl.value
  const w = img?.naturalWidth ?? 0
  const h = img?.naturalHeight ?? 0
  const scale = baseScale.value * zoom.value
  return {
    width: `${w}px`,
    height: `${h}px`,
    transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px)) scale(${scale})`,
    transformOrigin: 'center center',
  }
})

async function save() {
  if (!imageEl.value) return
  saving.value = true
  error.value = null
  try {
    const img = imageEl.value
    const canvas = document.createElement('canvas')
    const out = 400
    canvas.width = out
    canvas.height = out
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Could not crop image.')

    const scale = baseScale.value * zoom.value
    const drawW = img.naturalWidth * scale
    const drawH = img.naturalHeight * scale
    const cx = cropSize / 2 + offset.x
    const cy = cropSize / 2 + offset.y
    const dx = cx - drawW / 2
    const dy = cy - drawH / 2
    const ratio = out / cropSize

    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, out, out)
    ctx.drawImage(img, dx * ratio, dy * ratio, drawW * ratio, drawH * ratio)

    const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob((b) => b ? resolve(b) : reject(new Error('Could not create image.')), 'image/jpeg', 0.92))
    const form = new FormData()
    form.append('avatar', blob, 'avatar.jpg')
    const result = await $fetch<{ avatar: string }>('/api/profile/avatar', { method: 'POST', body: form })
    emit('saved', result.avatar)
    open.value = false
    imageSrc.value = null
  } catch (e: unknown) {
    error.value = (e as { data?: { statusMessage?: string }; message?: string })?.data?.statusMessage || (e as Error)?.message || 'Could not upload photo.'
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-6">
    <button
      type="button"
      class="group relative shrink-0 self-start rounded-full outline-none focus-visible:ring-2 focus-visible:ring-primary"
      aria-label="Change profile photo"
      @click="pick"
    >
      <UAvatar :src="props.avatar || undefined" :alt="props.name" class="size-28 text-2xl ring-1 ring-default sm:size-32" />
      <span class="absolute inset-0 flex items-center justify-center rounded-full bg-black/35 text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
        <UIcon name="i-lucide-camera" class="size-6" aria-hidden="true" />
      </span>
    </button>
    <div class="min-w-0">
      <p class="text-base font-semibold text-highlighted">{{ props.name }}</p>
      <p class="mt-1 text-sm text-muted">Upload a clear photo. Drag to reposition and zoom to crop.</p>
      <div class="mt-4 flex flex-wrap gap-2">
        <UButton label="Change photo" icon="i-lucide-upload" color="neutral" variant="outline" size="sm" @click="pick" />
      </div>
    </div>
    <input ref="fileInput" type="file" accept="image/png,image/jpeg,image/webp" class="hidden" @change="onFileChange">

    <UModal v-model:open="open" title="Crop profile photo" description="Drag to reposition. Use zoom to fit the photo." :ui="{ content: 'sm:max-w-lg' }">
      <template #body>
        <div class="space-y-4">
          <div
            class="relative mx-auto overflow-hidden rounded-full border border-default bg-muted/30 touch-none select-none"
            :style="{ width: `${cropSize}px`, height: `${cropSize}px` }"
            @pointerdown="startDrag"
            @pointermove="onDrag"
            @pointerup="endDrag"
            @pointerleave="endDrag"
          >
            <img
              v-if="imageSrc"
              :src="imageSrc"
              alt="Crop preview"
              class="absolute left-1/2 top-1/2 max-w-none select-none pointer-events-none"
              :style="imageStyle"
              draggable="false"
              @load="onImageLoad"
            >
          </div>
          <p class="text-center text-xs text-muted">The circular area is what will be saved.</p>

          <UFormField label="Zoom" name="zoom">
            <input v-model.number="zoom" type="range" min="1" max="3" step="0.01" class="w-full accent-[var(--ui-primary)]">
          </UFormField>

          <p v-if="error" class="text-sm text-error">{{ error }}</p>
        </div>
      </template>
      <template #footer>
        <div class="flex w-full justify-end gap-2">
          <UButton label="Cancel" color="neutral" variant="ghost" :disabled="saving" @click="open = false" />
          <UButton label="Save photo" icon="i-lucide-check" :loading="saving" :disabled="saving || !imageSrc" @click="save" />
        </div>
      </template>
    </UModal>
  </div>
</template>
