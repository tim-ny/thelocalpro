import { unsplashUrl } from '../utils/unsplash'

export const siteConfig = {
  name: 'TheLocalPro',
  shortName: 'TheLocalPro',
  tagline: 'Find verified local pros. Get clear quotes. Book with confidence.',
  description:
    'TheLocalPro matches homeowners with licensed, insured, background-checked local pros. Post a job, compare quotes side-by-side, book on a shared calendar, and pay securely with escrow — all in one place.',
  domain: 'thelocalpro.com',
  supportEmail: 'support@thelocalpro.com',
}

export const heroContent = {
  headline: 'Find a verified local pro for anything around your home.',
  highlight: 'verified local pro',
  subheadline:
    'Post a job with photos and a budget. Get clear quotes from licensed, insured local pros. Compare side-by-side, book on a shared calendar, and pay with secure escrow.',
  primaryCta: { label: 'Find a Pro', to: '/find-pros', icon: 'i-lucide-search' },
  secondaryCta: { label: 'Post a Job', to: '/post-job', icon: 'i-lucide-file-text' },
  proCta: { label: 'Join as a Pro', to: '/for-pros' },
  image: '/images/hero-home.svg',
  imageAlt: 'A calm modern home with simple roof, windows, entrance + garden',
  trustPoints: [
    { icon: 'i-lucide-badge-check', label: 'Licenses & insurance checked' },
    { icon: 'i-lucide-shield-check', label: 'Background-checked pros' },
    { icon: 'i-lucide-star', label: 'Verified reviews' },
    { icon: 'i-lucide-lock', label: 'Escrow milestones' },
    { icon: 'i-lucide-scale', label: 'No pay-to-rank matching' },
  ],
}

export interface Category {
  slug: string
  name: string
  description: string
  icon: string
  image: string
  imageAlt: string
}

export const categories: Category[] = [
  {
    slug: 'plumbing',
    name: 'Plumbing',
    description: 'Leaks, drains, water heaters, fixtures, and full repairs.',
    icon: 'i-lucide-droplet',
    image: unsplashUrl('1749532125405-70950966b0e5', 800, 600),
    imageAlt: 'A plumber repairs plumbing in a bathroom',
  },
  {
    slug: 'electrical',
    name: 'Electrical',
    description: 'Wiring, panels, lighting, EV chargers, and safety inspections.',
    icon: 'i-lucide-plug',
    image: unsplashUrl('1758101755915-462eddc23f57', 800, 600),
    imageAlt: 'Electrician testing electrical panel with multimeter',
  },
  {
    slug: 'hvac',
    name: 'HVAC',
    description: 'Heating, cooling, ventilation, heat pumps, and air quality.',
    icon: 'i-lucide-fan',
    image: unsplashUrl('1776860155275-eee24bfb1dee', 800, 600),
    imageAlt: 'Modern house exterior with heat pump unit',
  },
  {
    slug: 'landscaping',
    name: 'Landscaping',
    description: 'Lawn care, design, planting, irrigation, and seasonal cleanup.',
    icon: 'i-lucide-trees',
    image: unsplashUrl('1734303023491-db8037a21f09', 800, 600),
    imageAlt: 'A man mowing a lawn with a lawn mower',
  },
  {
    slug: 'painting',
    name: 'Painting',
    description: 'Interior & exterior painting, staining, drywall prep, and trim.',
    icon: 'i-lucide-paintbrush',
    image: unsplashUrl('1652829069834-2c05031199c5', 800, 600),
    imageAlt: 'A man with a paint roller painting a wall',
  },
  {
    slug: 'roofing',
    name: 'Roofing',
    description: 'Repairs, replacement, shingles, metal, gutters, and inspections.',
    icon: 'i-lucide-triangle',
    image: unsplashUrl('1763665814538-8ba04597286c', 800, 600),
    imageAlt: 'Workers installing roof tiles on a new building',
  },
  {
    slug: 'cleaning',
    name: 'Cleaning',
    description: 'Deep cleaning, move-in/out, recurring home care, and upholstery.',
    icon: 'i-lucide-sparkles',
    image: unsplashUrl('1758273238415-01ec03d9ef27', 800, 600),
    imageAlt: 'A woman mops a bright, modern living room floor',
  },
  {
    slug: 'carpentry',
    name: 'Carpentry',
    description: 'Custom builds, trim, cabinets, shelving, and finish work.',
    icon: 'i-lucide-hammer',
    image: unsplashUrl('1779031242515-205111711b23', 800, 600),
    imageAlt: 'Carpenter working on wood with tools in workshop',
  },
  {
    slug: 'flooring',
    name: 'Flooring',
    description: 'Hardwood, tile, LVP, carpet, refinishing, and subfloors.',
    icon: 'i-lucide-layers',
    image: unsplashUrl('1785333765025-3796bb7d1ce2', 800, 600),
    imageAlt: 'Sunlight and shadows falling on a wooden floor',
  },
  {
    slug: 'smart-home',
    name: 'Smart Home',
    description: 'Thermostats, lighting, security, automation, and integration.',
    icon: 'i-lucide-cpu',
    image: unsplashUrl('1545259741-2ea3ebf61fa3', 800, 600),
    imageAlt: 'Gray Nest thermostat displaying at 63',
  },
  {
    slug: 'kitchen-bath',
    name: 'Kitchen & Bath',
    description: 'Remodels, cabinets, countertops, tile, and fixture upgrades.',
    icon: 'i-lucide-bath',
    image: unsplashUrl('1618832515490-e181c4794a45', 800, 600),
    imageAlt: 'A kitchen under renovation with white cabinets covered in plastic and brown paper',
  },
  {
    slug: 'appliance-repair',
    name: 'Appliance Repair',
    description: 'Refrigerators, ovens, washers, dryers, and dishwashers.',
    icon: 'i-lucide-wrench',
    image: unsplashUrl('1765518440022-10242cc86895', 800, 600),
    imageAlt: 'Tool belt filled with various hand tools',
  },
]

export interface Feature {
  icon: string
  title: string
  description: string
}

export const customerFeatures: Feature[] = [
  {
    icon: 'i-lucide-sparkles',
    title: 'AI job scoping & quote estimation',
    description:
      'Describe the work in text, photos, or video. AI suggests a category, scope checklist, and a realistic quote range before you send.',
  },
  {
    icon: 'i-lucide-badge-check',
    title: 'Verified, insured pros',
    description:
      'License verification against state boards or manual review, insurance checks, background checks, and KYC identity verification.',
  },
  {
    icon: 'i-lucide-scale',
    title: 'Compare quotes side-by-side',
    description:
      'Line up pricing, scope, inclusions, timeline, and reviews. See exactly what each pro includes — and excludes.',
  },
  {
    icon: 'i-lucide-lock',
    title: 'Secure payments, escrow & milestones',
    description:
      'Payments stay in escrow and release on milestones or job completion. Funds only move when both sides confirm.',
  },
  {
    icon: 'i-lucide-calendar-check',
    title: 'Booking & scheduling calendar',
    description:
      'Share availability, pick a slot, and sync confirmed appointments. Reschedules and reminders go out automatically.',
  },
  {
    icon: 'i-lucide-message-circle',
    title: 'In-app messaging',
    description:
      'Discuss details, share photos, and confirm scope without leaving the platform. Every conversation stays attached to the job.',
  },
  {
    icon: 'i-lucide-map-pin',
    title: 'Verified job badges',
    description:
      'GPS check-in plus before/after photo proof. Completed work earns verified badges you can check.',
  },
  {
    icon: 'i-lucide-star',
    title: 'Real reviews, incl. video',
    description:
      'Read verified reviews from real customers, including optional video reviews. Automated review requests follow completed jobs.',
  },
  {
    icon: 'i-lucide-shield-check',
    title: 'Dispute resolution & support',
    description:
      'Report or flag fraud, open a dispute, and get help from a real support team backed by escrow protection.',
  },
  {
    icon: 'i-lucide-heart',
    title: 'Saved pros & home profile',
    description:
      'Save favorites, keep a digital home profile, track warranties, and get reminders when systems need service.',
  },
]

export interface Step {
  number: string
  title: string
  description: string
  icon: string
}

export const howItWorksSteps: Step[] = [
  {
    number: '01',
    title: 'Post your job',
    description:
      'Describe what needs doing, add photos or video, set your location, budget range, and timing. AI helps categorize and scope it.',
    icon: 'i-lucide-file-text',
  },
  {
    number: '02',
    title: 'Get clear quotes',
    description:
      'Matched verified local pros respond with proposals. Compare pricing, scope, inclusions, reviews, and availability.',
    icon: 'i-lucide-inbox',
  },
  {
    number: '03',
    title: 'Compare & book',
    description:
      'Pick the pro that fits. Confirm scope, schedule a time on a shared calendar, and agree on milestones.',
    icon: 'i-lucide-calendar-check',
  },
  {
    number: '04',
    title: 'Pay securely & review',
    description:
      'Funds are held in escrow and released on verified progress. Track the job to completion, then leave a review.',
    icon: 'i-lucide-credit-card',
  },
]

export const proFeatures: Feature[] = [
  {
    icon: 'i-lucide-inbox',
    title: 'Lead inbox with smart matching',
    description:
      'Jobs matched to your trade, service area, availability, and reputation — filtered by relevance. No pay-to-rank.',
  },
  {
    icon: 'i-lucide-file-text',
    title: 'Quote & proposal builder',
    description:
      'Build itemized quotes, add photos, terms, and milestones. Send proposals in minutes and reuse templates.',
  },
  {
    icon: 'i-lucide-calendar',
    title: 'Calendar & job scheduling',
    description:
      'Manage bookings, dispatch, reminders, and follow-ups. Sync with the calendars your team already uses.',
  },
  {
    icon: 'i-lucide-receipt',
    title: 'Invoicing & payment requests',
    description:
      'Create invoices, request payments, collect deposits, and get paid. Transaction fees apply on in-app payments.',
  },
  {
    icon: 'i-lucide-users',
    title: 'CRM',
    description:
      'Client list, job history, notes, follow-ups, and rebooking. Keep every customer relationship in one place.',
  },
  {
    icon: 'i-lucide-chart-no-axes-column',
    title: 'Analytics dashboard',
    description:
      'Leads, conversion, response time, earnings, and job performance. See what’s working and what to improve.',
  },
  {
    icon: 'i-lucide-sparkles',
    title: 'Automated review requests',
    description:
      'Review requests go out after job completion. Build reputation without chasing customers.',
  },
  {
    icon: 'i-lucide-users',
    title: 'Team & multi-user accounts',
    description:
      'Roles, permissions, shared calendars, and team inboxes for larger trade businesses.',
  },
  {
    icon: 'i-lucide-award',
    title: 'Certifications & training hub',
    description:
      'Display badges, track certifications, and upskill your team.',
  },
  {
    icon: 'i-lucide-megaphone',
    title: 'Marketing tools',
    description:
      'Email campaigns, push notifications, auto-generated social posts from completed jobs, and seasonal promos.',
  },
]

export const trustSafety: Feature[] = [
  {
    icon: 'i-lucide-file-check',
    title: 'License verification',
    description:
      'We check trade licenses against state board records where available, or verify documents manually.',
  },
  {
    icon: 'i-lucide-shield-check',
    title: 'Insurance verification',
    description:
      'Pros provide proof of liability insurance and workers’ comp; we verify coverage before listing.',
  },
  {
    icon: 'i-lucide-user',
    title: 'Background checks',
    description:
      'Criminal background checks for pros (and their teams, where applicable) before work is matched.',
  },
  {
    icon: 'i-lucide-badge-check',
    title: 'KYC identity verification',
    description:
      'Identity verification for both customers and pros. Real people, real businesses, real work.',
  },
  {
    icon: 'i-lucide-lock',
    title: 'Escrow & milestone protection',
    description:
      'Payments are held securely and released on verified progress or completion.',
  },
  {
    icon: 'i-lucide-scale',
    title: 'Dispute resolution',
    description:
      'Open a dispute, submit evidence, and get mediation from our support team.',
  },
  {
    icon: 'i-lucide-flag',
    title: 'Report & flag system',
    description:
      'Report fraud, suspicious accounts, fake reviews, or inappropriate content. Moderation reviews every report.',
  },
  {
    icon: 'i-lucide-scan',
    title: 'Verified job proof',
    description:
      'GPS check-in, before/after photos, and verified completion badges back up completed work.',
  },
  {
    icon: 'i-lucide-video',
    title: 'Video-verified reviews',
    description:
      'Optional video reviews and verified reviews from real customers only.',
  },
]

export interface PricingPlan {
  name: string
  price: string
  priceSuffix?: string
  description: string
  features: string[]
  cta: { label: string; to: string }
  popular?: boolean
  note?: string
}

export const pricingPlans: PricingPlan[] = [
  {
    name: 'Basic',
    price: '$0',
    priceSuffix: '/month',
    description: 'Start winning work with a verified profile.',
    features: [
      'Verified profile, licenses & insurance badges',
      'Matched lead inbox',
      'Quote & proposal builder',
      'Calendar & scheduling',
      'In-app messaging',
      'Payouts on in-app payments (transaction fees apply)',
      'Automated review requests',
      'Basic analytics',
    ],
    cta: { label: 'Start free', to: '/for-pros' },
  },
  {
    name: 'Pro',
    price: '$49',
    priceSuffix: '/month',
    description: 'Tools to run a busy trade business.',
    features: [
      'Everything in Basic',
      'Priority matching',
      'Featured listing eligibility',
      'Advanced analytics',
      'Full CRM',
      'Invoicing & payment requests',
      'Email + push notifications',
      'Priority support',
    ],
    cta: { label: 'Choose Pro', to: '/for-pros' },
    popular: true,
  },
  {
    name: 'Premium',
    price: '$99',
    priceSuffix: '/month',
    description: 'Scale up with teams and visibility.',
    features: [
      'Everything in Pro',
      'Team & multi-user accounts',
      'Roles & permissions',
      'Featured / boosted listing',
      'Membership marketplace deals',
      'Marketing & social tools',
      'Certifications & training hub',
      'Dedicated support',
    ],
    cta: { label: 'Choose Premium', to: '/for-pros' },
  },
]

export const pricingNote =
  'Pricing shown is illustrative for this design preview; final pricing has not been published. A lead-fee option may also be offered. Homeowners post and receive quotes for free; transaction fees apply on in-app payments.'

export const testimonials = [
  {
    name: 'Sarah K.',
    role: 'Homeowner · Kitchen remodel',
    location: 'Austin, TX',
    quote:
      'I posted photos and a budget, got three clear quotes within a day, and compared them side-by-side. Paying in milestones meant I wasn’t fronting the whole job.',
    avatar: unsplashUrl('1580489944761-15a19d654956', 96, 96),
    alt: 'Woman in white crew neck shirt smiling',
    rating: 5,
  },
  {
    name: 'Marcus T.',
    role: 'Homeowner · HVAC replacement',
    location: 'Denver, CO',
    quote:
      'The pro’s license and insurance were already checked. Booking was painless, and the verified check-in with photos when they finished reassured me.',
    avatar: unsplashUrl('1500648767791-00dcc994a43e', 96, 96),
    alt: 'Man wearing Henley top portrait',
    rating: 5,
  },
  {
    name: 'Jenna R.',
    role: 'Homeowner · Landscaping',
    location: 'Portland, OR',
    quote:
      'I saved my favorite pros for seasonal work. Rebooking my landscaper for fall cleanup took two taps.',
    avatar: unsplashUrl('1531746020798-e6953c6e8e04', 96, 96),
    alt: 'Woman staring directly at camera near pink wall',
    rating: 5,
  },
]

export const proTestimonials = [
  {
    name: 'Dave M.',
    role: 'Owner · Dave’s Plumbing',
    location: 'Tampa, FL',
    quote:
      'The lead inbox sends me jobs that actually match my trade and service area. Quote builder + automated review requests saved me hours a week.',
    avatar: unsplashUrl('1506794778202-cad84cf45f1d', 96, 96),
    alt: 'Man’s grey and black shirt',
    rating: 5,
  },
  {
    name: 'Elena S.',
    role: 'Owner · Bright Spark Electric',
    location: 'Chicago, IL',
    quote:
      'I keep my whole client list, notes, and follow-ups in the CRM. Getting paid on milestones cash-flows a big remodel.',
    avatar: unsplashUrl('1580489944761-15a19d654956', 96, 96),
    alt: 'Woman in white crew neck shirt smiling',
    rating: 5,
  },
]

export const faqs = [
  {
    label: 'Is TheLocalPro free for homeowners?',
    content:
      'Yes. Homeowners can post jobs, receive quotes, message pros, and book for free. Transaction fees apply when you pay through the platform; pros may pay subscription and/or lead fees depending on their tier.',
  },
  {
    label: 'How are pros verified?',
    content:
      'We verify identity (KYC), check licenses against state board records where available or review documents manually, verify insurance, and run background checks. Verified badges show what has been checked.',
  },
  {
    label: 'What’s the difference between subscription tiers and lead fees?',
    content:
      'Pros can choose a subscription tier (Basic, Pro, Premium) for platform tools and visibility. A pay-per-lead option may also be available; lead charges are disclosed before any charge. Matching is never pay-to-rank.',
  },
  {
    label: 'How do payments work?',
    content:
      'Payments are processed securely. Funds can be held in escrow and released in milestones as verified progress happens, or released on completion. In-app payments may incur transaction fees.',
  },
  {
    label: 'What if I’m not satisfied or something goes wrong?',
    content:
      'You can message the pro, request rework within agreed scope, open a dispute, or flag a concern. Our dispute resolution team reviews evidence, including verified job proof and photos, and helps reach a resolution.',
  },
  {
    label: 'Can pros bring a team?',
    content:
      'Yes. Premium (and Pro, where noted) supports team and multi-user accounts with roles, permissions, shared calendars, and inboxes for larger trade businesses.',
  },
  {
    label: 'What areas do you cover?',
    content:
      'Pros list service areas and travel radius; you’ll only be matched with pros who cover your location. We’re expanding category and location pages as coverage grows.',
  },
  {
    label: 'Can I see verified reviews?',
    content:
      'Yes. Reviews come from verified customers; optional video reviews and verified job badges (GPS check-in + photo proof) back up completed work. Reviews are moderated.',
  },
]

export const footerColumns = [
  {
    title: 'Product',
    links: [
      { label: 'Find a Pro', to: '/find-pros' },
      { label: 'Post a Job', to: '/post-job' },
      { label: 'Browse Categories', to: '/categories' },
      { label: 'Compare Quotes', to: '/find-pros' },
      { label: 'Saved Pros', to: '/saved' },
      { label: 'Pricing', to: '/for-pros' },
    ],
  },
  {
    title: 'Popular Categories',
    links: [
      { label: 'Plumbing', to: '/categories/plumbing' },
      { label: 'Electrical', to: '/categories/electrical' },
      { label: 'HVAC', to: '/categories/hvac' },
      { label: 'Landscaping', to: '/categories/landscaping' },
      { label: 'Painting', to: '/categories/painting' },
      { label: 'Roofing', to: '/categories/roofing' },
      { label: 'Cleaning', to: '/categories/cleaning' },
      { label: 'Kitchen & Bath', to: '/categories/kitchen-bath' },
    ],
  },
  {
    title: 'For Pros',
    links: [
      { label: 'Join as a Pro', to: '/for-pros' },
      { label: 'Pro Onboarding', to: '/for-pros' },
      { label: 'Lead Inbox', to: '/for-pros' },
      { label: 'Quote Builder', to: '/for-pros' },
      { label: 'Scheduling', to: '/for-pros' },
      { label: 'Invoicing', to: '/for-pros' },
      { label: 'Analytics', to: '/for-pros' },
      { label: 'Subscription Tiers', to: '/for-pros' },
    ],
  },
  {
    title: 'Trust & Safety',
    links: [
      { label: 'Verified Badges', to: '/#trust-safety' },
      { label: 'License & Insurance', to: '/#trust-safety' },
      { label: 'Background Checks', to: '/#trust-safety' },
      { label: 'Dispute Resolution', to: '/#trust-safety' },
      { label: 'Reviews', to: '/#trust-safety' },
      { label: 'Report a Concern', to: '/support' },
      { label: 'Trust Center', to: '/#trust-safety' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About', to: '/about' },
      { label: 'Blog', to: '/blog' },
      { label: 'Careers', to: '/careers' },
      { label: 'Contact', to: '/contact' },
      { label: 'Press', to: '/press' },
      { label: 'Community & Q&A', to: '/community' },
      { label: 'Project Galleries', to: '/inspiration' },
    ],
  },
  {
    title: 'Support',
    links: [
      { label: 'Support Center', to: '/support' },
      { label: 'Help', to: '/help' },
      { label: 'FAQ', to: '/support' },
      { label: 'Contact', to: '/contact' },
      { label: 'Safety', to: '/#trust-safety' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Privacy', to: '/privacy' },
      { label: 'Terms', to: '/terms' },
      { label: 'Cookies', to: '/cookies' },
      { label: 'Accessibility', to: '/accessibility' },
      { label: 'Insurance Disclosures', to: '/insurance-disclosures' },
    ],
  },
]

export const socialLinks = [
  { label: 'X', icon: 'i-lucide-twitter', to: 'https://x.com' },
  { label: 'Facebook', icon: 'i-lucide-facebook', to: 'https://facebook.com' },
  { label: 'Instagram', icon: 'i-lucide-instagram', to: 'https://instagram.com' },
  { label: 'LinkedIn', icon: 'i-lucide-linkedin', to: 'https://linkedin.com' },
  { label: 'YouTube', icon: 'i-lucide-youtube', to: 'https://youtube.com' },
]
