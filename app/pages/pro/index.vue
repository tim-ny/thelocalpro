<script setup lang="ts">
definePageMeta({ middleware: 'auth' })
useSeoMeta({ title: 'Pro dashboard', robots: 'noindex, follow' })

const { user } = useUserSession()
</script>

<template>
  <UContainer class="py-10 sm:py-14">
    <div class="mx-auto max-w-3xl">
      <UPageHeader
        title="Pro workspace"
        description="Your service provider dashboard is being set up. Quotes, leads, and job management will appear here."
      />

      <UCard class="mt-6" variant="outline">
        <div class="flex items-start gap-4">
          <div class="flex size-10 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary ring-1 ring-inset ring-primary/15">
            <UIcon name="i-lucide-hard-hat" class="size-5" aria-hidden="true" />
          </div>
          <div class="min-w-0">
            <p class="font-medium text-highlighted">Signed in as {{ user?.email }}</p>
            <p class="mt-1 text-sm leading-relaxed text-muted">
              Customer and service provider accounts use the same login. Pro tools will be available here as provider onboarding rolls out.
            </p>
            <div class="mt-4 flex flex-wrap gap-2">
              <UButton to="/for-pros" label="Learn about pro tools" color="primary" variant="soft" />
              <UButton to="/support" label="Contact support" color="neutral" variant="outline" />
            </div>
          </div>
        </div>
      </UCard>
    </div>
  </UContainer>
</template>
