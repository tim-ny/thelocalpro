<script setup lang="ts">
import type { LegalSection } from '../components/LegalPage.vue'

const sections: LegalSection[] = [
  { title: 'What verification can and can’t show', paragraphs: ['Where marked, TheLocalPro checks insurance documents or provider records and may show “insurance verified.” That means documented coverage was checked and not that every risk and incident is covered. Customers must review policy limits and exclusions and additional insured and work and location and deductibles and expiration for their circumstances.'] },
  { title: 'Customer responsibility', items: ['Check own homeowner and renter and landlord and property insurance and home-warranty needs', 'Confirm contractor insurance and licenses independently for high-risk and high-value work', 'Provide accurate known hazards and existing damage and access restrictions', 'Keep proof and photos and receipts and warranties and permits and claims records', 'Separate personal property and materials and renovation improvements and coverage'] },
  { title: 'Pro responsibility', items: ['Maintain required liability and workers’ compensation and vehicle and equipment and tools and product and professional and builders-risk insurance', 'Keep certificates and policies current and relevant and accurately named and scope and location', 'Review policy exclusions and limits and cancellation and claims and subcontractors and client contracts', 'Notify insurers and customers and TheLocalPro when required'] },
  { title: 'Escrow and payment aren’t insurance', paragraphs: ['Secure escrow and milestones and verified proof and reviews can reduce payment and completion risk but don’t replace liability and workers’ compensation and property and professional and consumer protection insurance. Dispute resolution doesn’t eliminate insurance claims and legal duties.'] },
  { title: 'Incidents', paragraphs: ['Stop unsafe work. Protect people and property and evidence. Contact emergency services when life and safety require it. Notify insurers and required parties and TheLocalPro according to policy and law. Don’t promise a claim and payout without insurer and legal review.'] },
]
</script>

<template>
  <LegalPage title="Insurance Disclosures" description="What insurance verification does and doesn’t show and customer and pro responsibilities and escrow and incident next steps." :sections="sections" note="Draft template for review—not an insurance policy and not legal advice. Confirm requirements by trade and jurisdiction and provider." />
</template>
