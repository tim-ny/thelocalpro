<script setup lang="ts">
const quickProject = ref('')

const popular = ['Fix a leak', 'Paint a room', 'Install lighting', 'Deep clean']

async function launchJobPost() {
  const q = quickProject.value.trim()
  await navigateTo(q ? `/post-job?title=${encodeURIComponent(q)}` : '/post-job')
}
</script>

<template>
  <section class="relative overflow-hidden border-b border-default bg-default">
    <UContainer class="relative py-10 sm:py-14 lg:py-16">
      <div
        class="grid items-center gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-10"
      >
        <div class="max-w-2xl">
          <p
            class="inline-flex items-center gap-2 rounded-full border border-default bg-muted/20 px-3 py-1 text-xs font-medium text-muted"
          >
            <span class="size-1.5 rounded-full bg-primary" aria-hidden="true" />
            Trusted local pros for home jobs
          </p>

          <h1
            class="mt-5 text-balance text-4xl font-semibold tracking-[-0.035em] text-highlighted sm:text-5xl lg:text-6xl lg:leading-[1.05]"
          >
            Post a job.
            <span class="text-primary">Get the right pro.</span>
          </h1>

          <p
            class="mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-lg"
          >
            Show what needs doing, get clear quotes, and hire with confidence.
          </p>

          <form
            class="mt-8 flex max-w-xl flex-col gap-2 rounded-xl border border-default bg-default p-1.5 shadow-sm sm:flex-row sm:items-center"
            @submit.prevent="launchJobPost"
          >
            <UInput
              v-model="quickProject"
              name="quick-project"
              placeholder="What do you need help with?"
              icon="i-lucide-sparkles"
              variant="none"
              size="lg"
              class="w-full min-w-0 flex-1"
            />
            <UButton
              type="submit"
              label="Get quotes"
              icon="i-lucide-arrow-right"
              trailing
              variant="solid"
              size="lg"
              class="shrink-0 justify-center"
            />
          </form>

          <div class="mt-4 flex flex-wrap gap-2">
            <button
              v-for="item in popular"
              :key="item"
              type="button"
              class="rounded-full border border-default bg-muted/20 px-3 py-1.5 text-xs text-muted transition-colors hover:border-accented hover:text-highlighted"
              @click="quickProject = item"
            >
              {{ item }}
            </button>
          </div>

          <div
            class="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted"
          >
            <span class="inline-flex items-center gap-2"
              ><UIcon
                name="i-lucide-badge-check"
                class="size-4 text-primary"
              />Verified pros</span
            >
            <span class="inline-flex items-center gap-2"
              ><UIcon name="i-lucide-images" class="size-4 text-primary" />Post
              with photos</span
            >
            <span class="inline-flex items-center gap-2"
              ><UIcon name="i-lucide-shield" class="size-4 text-primary" />Clear
              quotes</span
            >
          </div>
        </div>

        <div class="relative">
          <div class="grid grid-cols-12 gap-3">
            <div
              class="col-span-7 overflow-hidden rounded-2xl border border-default bg-muted/20"
            >
              <NuxtImg
                src="https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1200&h=1400&q=80"
                alt="Bright modern home interior"
                class="h-70 w-full object-cover sm:h-105 lg:h-130"
                width="1200"
                height="1400"
                loading="eager"
                fetchpriority="high"
                preload
              />
            </div>
            <div class="col-span-5 flex flex-col gap-3">
              <div
                class="overflow-hidden rounded-2xl border border-default bg-muted/20"
              >
                <NuxtImg
                  src="https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=800&h=700&q=80"
                  alt="Electrician working on home wiring"
                  class="h-33 w-full object-cover sm:h-50.5 lg:h-63"
                  width="800"
                  height="700"
                  loading="lazy"
                />
              </div>
              <div
                class="relative overflow-hidden rounded-2xl border border-default bg-muted/20"
              >
                <NuxtImg
                  src="https://images.unsplash.com/photo-1562259929-b4e1fd3aef09?auto=format&fit=crop&w=800&h=700&q=80"
                  alt="Painter refreshing a home interior"
                  class="h-33 w-full object-cover sm:h-50.5 lg:h-63"
                  width="800"
                  height="700"
                  loading="lazy"
                />
                <div
                  class="absolute inset-x-3 bottom-3 rounded-xl border border-white/20 bg-black/45 p-3 text-white backdrop-blur"
                >
                  <p class="text-xs font-medium">Real jobs. Real local pros.</p>
                  <p class="mt-1 text-[11px] text-white/80">
                    Plumbing, electrical, painting, cleaning & more.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div
            class="absolute -left-2 bottom-4 hidden rounded-xl border border-default bg-default/95 p-3 shadow-lg backdrop-blur sm:block lg:-left-6"
          >
            <div class="flex items-center gap-3">
              <div class="flex -space-x-2">
                <UAvatar
                  src="https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=80&h=80&q=70"
                  size="sm"
                />
                <UAvatar
                  src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=80&h=80&q=70"
                  size="sm"
                />
                <UAvatar
                  src="https://images.unsplash.com/photo-1566492031773-4f4e44671857?auto=format&fit=crop&w=80&h=80&q=70"
                  size="sm"
                />
              </div>
              <div>
                <p class="text-xs font-medium text-highlighted">
                  Pros ready to help
                </p>
                <p class="text-[11px] text-muted">Get quotes in minutes</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </UContainer>
  </section>
</template>
