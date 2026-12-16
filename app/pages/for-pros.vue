<script setup lang="ts">
useSeoMeta({
  title: 'For service providers',
  description: 'Get matched local jobs, send quotes, and grow your business on TheLocalPro.',
})

const benefits = [
  { icon: 'i-lucide-map-pin', title: 'Local jobs near you', text: 'Get jobs in your area based on your category and radius.' },
  { icon: 'i-lucide-badge-dollar-sign', title: 'Clear quote requests', text: 'See job details up front so you can quote confidently.' },
  { icon: 'i-lucide-message-square', title: 'Chat with customers', text: 'Discuss scope and details before work starts.' },
  { icon: 'i-lucide-star', title: 'Build your reputation', text: 'Turn completed jobs into reviews and repeat business.' },
]

const steps = [
  { image: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=900&h=1100&q=80', alt: 'Contractor preparing tools for work', title: 'Create your profile', text: 'Add your business, services, and location.' },
  { image: 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=900&h=1100&q=80', alt: 'Reviewing job details and quotes', title: 'Get matched jobs', text: 'See jobs that fit what you do.' },
  { image: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=900&h=1100&q=80', alt: 'Professional completing home electrical work', title: 'Do the work & grow', text: 'Quote, win jobs, and earn trust.' },
]
</script>

<template>
  <div class="bg-default">
    <section class="border-b border-default">
      <UContainer class="py-10 sm:py-14 lg:py-16">
        <div class="grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
          <div class="max-w-xl">
            <p class="inline-flex items-center gap-2 rounded-full border border-default bg-muted/20 px-3 py-1 text-xs font-medium text-muted">
              <span class="size-1.5 rounded-full bg-primary" aria-hidden="true" />
              For service providers
            </p>
            <h1 class="mt-5 text-balance text-4xl font-semibold tracking-[-0.035em] text-highlighted sm:text-5xl">
              Get real jobs.
              <span class="text-primary">Grow your business.</span>
            </h1>
            <p class="mt-5 max-w-lg text-base leading-relaxed text-muted sm:text-lg">
              Join TheLocalPro to find local customers, send quotes, and keep work coming in.
            </p>
            <div class="mt-8 flex flex-wrap gap-3">
              <UButton to="/pro/register" label="Join as a pro" icon="i-lucide-arrow-right" trailing size="lg" />
              <UButton to="/pricing" label="View pricing" color="neutral" variant="outline" size="lg" class="bg-default" />
            </div>

            <div class="mt-8 grid grid-cols-3 gap-4 border-t border-default pt-6">
              <div><p class="text-xl font-semibold text-highlighted">Local</p><p class="mt-1 text-xs text-muted">jobs near you</p></div>
              <div><p class="text-xl font-semibold text-highlighted">Clear</p><p class="mt-1 text-xs text-muted">job details</p></div>
              <div><p class="text-xl font-semibold text-highlighted">Free</p><p class="mt-1 text-xs text-muted">to get started</p></div>
            </div>
          </div>

          <div class="relative">
            <div class="overflow-hidden rounded-2xl border border-default bg-muted/20">
              <NuxtImg
                src="https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&w=1200&h=1400&q=80"
                alt="Professional electrician at work"
                class="h-[320px] w-full object-cover sm:h-[480px]"
                width="1200"
                height="1400"
                loading="eager"
                fetchpriority="high"
                preload
              />
            </div>
            <div class="absolute -bottom-4 left-4 right-4 rounded-xl border border-default bg-default/95 p-4 shadow-lg backdrop-blur sm:left-auto sm:right-4 sm:max-w-[280px]">
              <p class="text-sm font-semibold text-highlighted">New job near you</p>
              <p class="mt-1 text-xs text-muted">Kitchen lighting install · 2.4 km away</p>
              <div class="mt-3 flex items-center justify-between">
                <span class="text-sm font-medium text-primary">Ready to quote</span>
                <span class="text-xs text-muted">Just now</span>
              </div>
            </div>
          </div>
        </div>
      </UContainer>
    </section>

    <section class="border-b border-default bg-muted/10">
      <UContainer class="section-padding">
        <div class="max-w-2xl">
          <p class="text-sm font-medium text-primary">Why join</p>
          <h2 class="mt-3 text-3xl font-semibold tracking-tight text-highlighted sm:text-4xl">More work. Less hassle.</h2>
        </div>
        <div class="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div v-for="item in benefits" :key="item.title" class="rounded-2xl border border-default bg-default p-5">
            <div class="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <UIcon :name="item.icon" class="size-5" />
            </div>
            <h3 class="mt-4 text-sm font-semibold text-highlighted">{{ item.title }}</h3>
            <p class="mt-1.5 text-sm leading-relaxed text-muted">{{ item.text }}</p>
          </div>
        </div>
      </UContainer>
    </section>

    <section class="border-b border-default">
      <UContainer class="section-padding">
        <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p class="text-sm font-medium text-primary">How it works</p>
            <h2 class="mt-3 text-3xl font-semibold tracking-tight text-highlighted sm:text-4xl">Simple from day one.</h2>
          </div>
          <UButton to="/pro/register" label="Get started" icon="i-lucide-arrow-right" trailing />
        </div>

        <div class="mt-10 grid gap-4 lg:grid-cols-3">
          <article v-for="(step, index) in steps" :key="step.title" class="group overflow-hidden rounded-2xl border border-default bg-default">
            <div class="overflow-hidden bg-muted/20">
              <NuxtImg :src="step.image" :alt="step.alt" class="h-56 w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]" width="900" height="1100" loading="lazy" />
            </div>
            <div class="p-5">
              <p class="font-mono text-xs font-semibold text-primary">0{{ index + 1 }}</p>
              <h3 class="mt-2 text-base font-semibold text-highlighted">{{ step.title }}</h3>
              <p class="mt-1.5 text-sm text-muted">{{ step.text }}</p>
            </div>
          </article>
        </div>
      </UContainer>
    </section>

    <section class="border-b border-default bg-muted/10">
      <UContainer class="section-padding">
        <div class="grid items-center gap-8 lg:grid-cols-2">
          <div class="overflow-hidden rounded-2xl border border-default bg-default">
            <NuxtImg
              src="https://images.unsplash.com/photo-1600880292203-757bb62b4baf?auto=format&fit=crop&w=1200&h=1000&q=80"
              alt="Professional meeting with a homeowner"
              class="h-[300px] w-full object-cover sm:h-[420px]"
              width="1200"
              height="1000"
              loading="lazy"
            />
          </div>
          <div>
            <p class="text-sm font-medium text-primary">Built for trust</p>
            <h2 class="mt-3 text-3xl font-semibold tracking-tight text-highlighted sm:text-4xl">Customers want pros they can trust.</h2>
            <p class="mt-4 text-base leading-relaxed text-muted">A complete profile helps you stand out and win more jobs.</p>
            <div class="mt-6 space-y-3">
              <div v-for="item in ['Show your services and service area', 'Add business details and contact info', 'Respond fast with clear quotes']" :key="item" class="flex items-start gap-3 rounded-xl border border-default bg-default p-4">
                <UIcon name="i-lucide-check-circle-2" class="mt-0.5 size-4 shrink-0 text-primary" />
                <p class="text-sm text-default">{{ item }}</p>
              </div>
            </div>
            <div class="mt-8">
              <UButton to="/pro/register" label="Create your pro account" icon="i-lucide-arrow-right" trailing size="lg" />
            </div>
          </div>
        </div>
      </UContainer>
    </section>

    <LandingPricingSection />
  </div>
</template>
