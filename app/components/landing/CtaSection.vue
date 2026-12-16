<template>
  <section class="border-b border-default bg-default">
    <UContainer class="section-padding">
      <div class="overflow-hidden rounded-3xl border border-default bg-muted/20">
        <div class="grid lg:grid-cols-2">
          <div class="p-8 sm:p-10 lg:p-12">
            <p class="text-sm font-medium text-primary">Ready when you are</p>
            <h2 class="mt-3 text-3xl font-semibold tracking-tight text-highlighted sm:text-4xl">Your next home project starts here.</h2>
            <p class="mt-4 max-w-md text-base leading-relaxed text-muted">Post a job in minutes and get quotes from trusted local pros.</p>
            <div class="mt-8 flex flex-col gap-3 sm:flex-row">
              <UButton to="/post-job" label="Post a job" color="primary" variant="solid" size="lg" icon="i-lucide-plus" class="justify-center" />
              <UButton to="/find-pros" label="Browse pros" color="neutral" variant="outline" size="lg" class="justify-center bg-default" />
            </div>
          </div>
          <div class="min-h-[260px] bg-muted/20 lg:min-h-full">
            <NuxtImg
              src="https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1200&h=1000&q=80"
              alt="Beautiful renovated home kitchen"
              class="h-full min-h-[260px] w-full object-cover"
              width="1200"
              height="1000"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </UContainer>
  </section>
</template>
