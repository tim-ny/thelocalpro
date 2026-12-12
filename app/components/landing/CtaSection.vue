<template>
  <section class="section-padding border-t border-default">
    <UContainer class="mx-auto max-w-3xl text-center">
      <h2 class="text-balance text-3xl font-semibold tracking-tight text-highlighted md:text-4xl">
        What needs doing around your home?
      </h2>
      <p class="mx-auto mt-4 max-w-xl leading-relaxed text-muted">
        Post a job or find a verified pro for repairs, remodeling, outdoor work + home care.
      </p>
      <div class="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <UButton to="/find-pros" label="Find a Pro" color="primary" size="xl" />
        <UButton to="/post-job" label="Post a Job" color="neutral" variant="ghost" size="xl" />
      </div>
    </UContainer>
  </section>
</template>
