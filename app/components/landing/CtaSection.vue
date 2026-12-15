<template>
  <section class="relative overflow-hidden bg-default">
    <div
      class="attio-grid-bg attio-mask-radial pointer-events-none absolute inset-0 opacity-50"
      aria-hidden="true"
    />
    <UContainer class="section-padding relative border-x border-default/60">
      <div class="mx-auto max-w-3xl text-center">
        <p class="font-mono text-[11px] font-medium uppercase tracking-widest text-primary">
          Get Started
        </p>
        <h2 class="mt-3 text-balance text-3xl font-semibold tracking-[-0.03em] text-highlighted sm:text-5xl">
          Your next home project starts here.
        </h2>
        <p class="mx-auto mt-4 max-w-xl text-pretty text-base leading-relaxed text-muted sm:text-lg">
          Post a job in minutes or browse verified local pros for repairs, remodeling, and everyday home care.
        </p>
        <div class="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <UButton
            to="/find-pros"
            label="Find a Pro"
            color="primary"
            variant="solid"
            size="xl"
            icon="i-lucide-search"
            class="w-full justify-center sm:w-auto"
          />
          <UButton
            to="/post-job"
            label="Post a Job"
            color="neutral"
            variant="outline"
            size="xl"
            icon="i-lucide-file-text"
            class="w-full justify-center bg-default sm:w-auto"
          />
        </div>
      </div>
    </UContainer>
  </section>
</template>
