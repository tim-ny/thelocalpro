<script setup lang="ts">
const steps = [
  {
    number: '01',
    title: 'Post your job',
    description: 'Add a few details and photos.',
    image: 'https://images.unsplash.com/photo-1523413651479-597eb2da0ad6?auto=format&fit=crop&w=900&h=1100&q=80',
    alt: 'Person taking a photo of a home repair area',
  },
  {
    number: '02',
    title: 'Compare quotes',
    description: 'See clear offers from local pros.',
    image: 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=900&h=1100&q=80',
    alt: 'Homeowner reviewing project quotes',
  },
  {
    number: '03',
    title: 'Book the right pro',
    description: 'Choose based on fit, price, and reviews.',
    image: 'https://images.unsplash.com/photo-1600880292203-757bb62b4baf?auto=format&fit=crop&w=900&h=1100&q=80',
    alt: 'Homeowner and professional discussing a project',
  },
  {
    number: '04',
    title: 'Get it done',
    description: 'Track the job from start to finish.',
    image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&h=1100&q=80',
    alt: 'Beautiful finished home living room',
  },
]
</script>

<template>
  <section id="how-it-works" class="border-b border-default bg-default">
    <UContainer class="section-padding">
      <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div class="max-w-2xl">
          <p class="text-sm font-medium text-primary">How it works</p>
          <h2 class="mt-3 text-3xl font-semibold tracking-tight text-highlighted sm:text-4xl">From photo to finished job.</h2>
        </div>
        <UButton to="/post-job" label="Post a job" color="primary" variant="solid" size="md" class="w-fit" />
      </div>

      <div class="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <article v-for="step in steps" :key="step.number" class="group overflow-hidden rounded-2xl border border-default bg-default">
          <div class="overflow-hidden bg-muted/20">
            <NuxtImg :src="step.image" :alt="step.alt" class="h-52 w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]" width="900" height="1100" loading="lazy" />
          </div>
          <div class="p-5">
            <p class="font-mono text-xs font-semibold text-primary">{{ step.number }}</p>
            <h3 class="mt-2 text-base font-semibold text-highlighted">{{ step.title }}</h3>
            <p class="mt-1.5 text-sm text-muted">{{ step.description }}</p>
          </div>
        </article>
      </div>
    </UContainer>
  </section>
</template>
