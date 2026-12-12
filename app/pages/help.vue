<script setup lang="ts">
useSeoMeta({ title: 'Help', description: 'Quick guides for customers and service providers using TheLocalPro.' })

const customerGuides = [
  { title: 'Create and verify your account', description: 'Register with name and email and password and phone. Verify email and phone, complete location and profile, and enable secure login.' },
  { title: 'Post a job and compare quotes', description: 'Add outcome, photos and scope, location and budget and timing. Check inclusions and exclusions and warranty and timeline and verification.' },
  { title: 'Book and pay safely', description: 'Confirm scope and schedule and milestones and payment terms in-app. Keep communication and evidence. Open support and disputes when needed.' },
  { title: 'Review and rebook', description: 'Leave verified reviews and save pros and rebook completed work and keep receipts and warranty and project documents.' },
]

const proGuides = [
  { title: 'Prepare verification', description: 'Gather trade licenses and insurance and workers’ comp and identity and service area and team info and portfolio and payout details.' },
  { title: 'Respond to leads', description: 'Check relevance and customer scope and location and timing. Ask clarifying questions and send accurate proposals and inspections.' },
  { title: 'Run scheduled jobs', description: 'Confirm access and materials and permits and crew and verified check-in and photos and change orders and completion and review request.' },
  { title: 'Manage payments and reputation', description: 'Use invoices and milestones and payouts and CRM and follow-ups and analytics and verified reviews and support.' },
]
</script>

<template>
  <UContainer class="mx-auto max-w-4xl px-4 py-12 sm:px-6 md:py-16">
    <UPageHeader title="Help" description="Practical next steps. Feature-specific help appears as app and verification and payment features go live." />
    <div class="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
      <UCard><h2 class="text-xl font-semibold">For customers</h2><dl class="mt-4 space-y-4"><div v-for="guide in customerGuides" :key="guide.title"><dt class="font-medium">{{ guide.title }}</dt><dd class="mt-1 text-sm text-muted">{{ guide.description }}</dd></div></dl></UCard>
      <UCard><h2 class="text-xl font-semibold">For service providers</h2><dl class="mt-4 space-y-4"><div v-for="guide in proGuides" :key="guide.title"><dt class="font-medium">{{ guide.title }}</dt><dd class="mt-1 text-sm text-muted">{{ guide.description }}</dd></div></dl></UCard>
    </div>
    <UButton to="/support" label="Open Support Center" class="mt-8" />
  </UContainer>
</template>
