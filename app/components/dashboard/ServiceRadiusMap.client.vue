<script setup lang="ts">
const props = defineProps<{ lat?: number; lng?: number; radiusKm: number; label?: string }>()
const mapEl = ref<HTMLElement | null>(null)
let map: any = null
let circle: any = null
let marker: any = null

async function ensureLeaflet() {
  if ((window as any).L) return (window as any).L
  await new Promise<void>((resolve, reject) => {
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'
    document.head.appendChild(link)
    const script = document.createElement('script')
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'
    script.onload = () => resolve()
    script.onerror = () => reject(new Error('Failed to load map'))
    document.head.appendChild(script)
  })
  return (window as any).L
}

async function render() {
  if (!mapEl.value || !props.lat || !props.lng) return
  const L = await ensureLeaflet()
  if (!map) {
    map = L.map(mapEl.value, { zoomControl: true }).setView([props.lat, props.lng], 11)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; OpenStreetMap' }).addTo(map)
  } else {
    map.setView([props.lat, props.lng])
  }
  if (marker) marker.remove()
  if (circle) circle.remove()
  marker = L.marker([props.lat, props.lng]).addTo(map).bindPopup(props.label || 'Business location')
  circle = L.circle([props.lat, props.lng], { radius: props.radiusKm * 1000, color: '#0ea5e9', fillColor: '#0ea5e9', fillOpacity: 0.12 }).addTo(map)
  map.fitBounds(circle.getBounds(), { padding: [20, 20] })
}

watch(() => [props.lat, props.lng, props.radiusKm], () => { render() }, { immediate: true })
onMounted(() => { render() })
onBeforeUnmount(() => { if (map) { map.remove(); map = null } })
</script>

<template>
  <div class="overflow-hidden rounded-lg border border-default">
    <div v-if="!lat || !lng" class="flex h-56 items-center justify-center bg-muted/30 text-sm text-muted">Select a business location to preview your service radius.</div>
    <div v-else ref="mapEl" class="h-56 w-full" />
  </div>
</template>
