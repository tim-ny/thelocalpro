<script setup lang="ts">
const points = [
  { icon: 'i-lucide-camera', title: 'Post with photos', text: 'Show the job so pros can quote accurately.' },
  { icon: 'i-lucide-badge-check', title: 'Verified local pros', text: 'Find people you can trust for your home.' },
  { icon: 'i-lucide-messages-square', title: 'Clear quotes & messages', text: 'Compare offers and chat in one place.' },
  { icon: 'i-lucide-calendar-check', title: 'Book with confidence', text: 'Pick the right pro and get it scheduled.' },
]
</script>

<template>
  <section id="features" class="border-b border-default bg-muted/10">
    <UContainer class="section-padding">
      <div class="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
        <div class="relative">
          <div class="overflow-hidden rounded-2xl border border-default bg-default">
            <NuxtImg
              src="https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=1200&h=1400&q=80"
              alt="Professional cleaner preparing a bright home"
              class="h-[340px] w-full object-cover sm:h-[480px]"
              width="1200"
              height="1400"
              loading="lazy"
            />
          </div>
          <div class="absolute -bottom-4 -right-2 hidden max-w-[260px] rounded-2xl border border-default bg-default p-4 shadow-lg sm:block lg:-right-6">
            <p class="text-sm font-semibold text-highlighted">Made for everyday home projects</p>
            <p class="mt-1 text-xs leading-relaxed text-muted">From small fixes to bigger upgrades — post once and get matched.</p>
          </div>
        </div>

        <div>
          <p class="text-sm font-medium text-primary">Why TheLocalPro</p>
          <h2 class="mt-3 text-3xl font-semibold tracking-tight text-highlighted sm:text-4xl">Everything you need, without the hassle.</h2>
          <p class="mt-4 max-w-xl text-base leading-relaxed text-muted">A simpler way for homeowners to find help and get work done.</p>

          <div class="mt-8 grid gap-4 sm:grid-cols-2">
            <div v-for="point in points" :key="point.title" class="rounded-xl border border-default bg-default p-4">
              <div class="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <UIcon :name="point.icon" class="size-5" />
              </div>
              <h3 class="mt-4 text-sm font-semibold text-highlighted">{{ point.title }}</h3>
              <p class="mt-1.5 text-sm leading-relaxed text-muted">{{ point.text }}</p>
            </div>
          </div>
        </div>
      </div>
    </UContainer>
  </section>
</template>
