import postgres from 'postgres'

const url = process.env.DATABASE_URL
if (!url) {
  console.error('DATABASE_URL is required')
  process.exit(1)
}

const sql = postgres(url, { max: 1 })

const DEMO_CUSTOMER_EMAIL = process.env.DEMO_CUSTOMER_EMAIL || 'demo.customer@localpro.test'

async function ensureUser({ email, name, role, phone = null, location = null }) {
  const existing = await sql`select id from users where email = ${email} limit 1`
  if (existing.length) return existing[0].id
  const [row] = await sql`
    insert into users (name, email, role, phone, location, marketing_opt_in)
    values (${name}, ${email}, ${role}, ${phone}, ${location}, false)
    returning id`
  return row.id
}

async function ensureBusiness({ userId, businessName, location }) {
  const existing = await sql`select id from businesses where user_id = ${userId} limit 1`
  if (existing.length) return existing[0].id
  const [row] = await sql`
    insert into businesses (user_id, business_name, location, service_radius_km, description)
    values (${userId}, ${businessName}, ${location}, 15, ${'Demo seeded business for LocalPro dashboard previews.'})
    returning id`
  return row.id
}

async function ensureJob({ userId, title, category, description, location, budgetMin, budgetMax, preferredTiming, status, daysAgo }) {
  const existing = await sql`select id from jobs where user_id = ${userId} and title = ${title} limit 1`
  if (existing.length) {
    await sql`update jobs set status=${status}, category=${category}, description=${description}, location=${location}, budget_min=${budgetMin}, budget_max=${budgetMax}, preferred_timing=${preferredTiming}, updated_at=now() - (${daysAgo} * interval '1 day') where id=${existing[0].id}`
    return existing[0].id
  }
  const [row] = await sql`
    insert into jobs (user_id, title, category, description, location, budget_min, budget_max, preferred_timing, status, created_at, updated_at)
    values (${userId}, ${title}, ${category}, ${description}, ${location}, ${budgetMin}, ${budgetMax}, ${preferredTiming}, ${status}, now() - (${daysAgo + 1} * interval '1 day'), now() - (${daysAgo} * interval '1 day'))
    returning id`
  return row.id
}

async function ensureQuote({ jobId, proId, amount, status, daysAgo }) {
  const existing = await sql`select id from quotes where job_id=${jobId} and pro_id=${proId} limit 1`
  if (existing.length) {
    await sql`update quotes set amount=${amount}, status=${status}, updated_at=now() - (${daysAgo} * interval '1 day') where id=${existing[0].id}`
    return existing[0].id
  }
  const [row] = await sql`
    insert into quotes (job_id, pro_id, amount, status, created_at, updated_at)
    values (${jobId}, ${proId}, ${amount}, ${status}, now() - (${daysAgo + 1} * interval '1 day'), now() - (${daysAgo} * interval '1 day'))
    returning id`
  return row.id
}

async function main() {
  const customerId = await ensureUser({
    email: DEMO_CUSTOMER_EMAIL,
    name: 'Demo Customer',
    role: 'customer',
    phone: '+44 7700 900123',
    location: 'London, Greater London',
  })

  const pros = [
    { email: 'demo.pro.plumbing@localpro.test', name: 'Alex Morgan', business: 'Morgan Plumbing Co.', location: 'London, Greater London' },
    { email: 'demo.pro.electrical@localpro.test', name: 'Sarah Khan', business: 'BrightSpark Electrics', location: 'London, Greater London' },
    { email: 'demo.pro.repairs@localpro.test', name: 'Daniel Okafor', business: 'FixRight Home Services', location: 'London, Greater London' },
  ]

  const proIds = []
  for (const p of pros) {
    const id = await ensureUser({ email: p.email, name: p.name, role: 'business', location: p.location })
    await ensureBusiness({ userId: id, businessName: p.business, location: p.location })
    proIds.push(id)
  }

  // 3 quoted jobs (customer can compare multiple quotes)
  const quotedJobs = [
    {
      title: 'Fix leaking kitchen sink and replace tap',
      category: 'plumbing',
      description: 'Kitchen sink has been leaking under the cabinet for a few days. I also want the old tap replaced with a new mixer tap I already bought.',
      location: 'Camden, Greater London, NW1 0NE',
      budgetMin: 12000,
      budgetMax: 25000,
      preferredTiming: 'asap',
      status: 'quoted',
      daysAgo: 1,
      quoteAmounts: [15000, 18500, 22000],
    },
    {
      title: 'Install 4 ceiling lights and a dimmer switch',
      category: 'electrical',
      description: 'Need help installing four ceiling lights in the living room and hallway, plus replacing one switch with a dimmer.',
      location: 'Islington, Greater London, N1 0QH',
      budgetMin: 18000,
      budgetMax: 35000,
      preferredTiming: '1-week',
      status: 'quoted',
      daysAgo: 2,
      quoteAmounts: [21000, 29000, 34000],
    },
    {
      title: 'Deep clean 2-bedroom flat before move-in',
      category: 'cleaning',
      description: 'Looking for a full deep clean of a 2-bedroom flat before move-in, including kitchen appliances, bathroom descaling, and windows inside.',
      location: 'Hackney, Greater London, E8 1DY',
      budgetMin: 9000,
      budgetMax: 18000,
      preferredTiming: '1-week',
      status: 'quoted',
      daysAgo: 3,
      quoteAmounts: [11000, 14500, 17000],
    },
  ]

  for (const job of quotedJobs) {
    const jobId = await ensureJob({ userId: customerId, ...job })
    for (let i = 0; i < job.quoteAmounts.length; i++) {
      await ensureQuote({ jobId, proId: proIds[i % proIds.length], amount: job.quoteAmounts[i], status: 'pending', daysAgo: Math.max(0, job.daysAgo - i) })
    }
  }

  // 3 in-progress jobs
  const inProgressJobs = [
    {
      title: 'Bathroom tile repair and resealing',
      category: 'general-repairs',
      description: 'A few cracked tiles around the shower and old sealant needs removing and replacing to stop moisture getting behind the wall.',
      location: 'Greenwich, Greater London, SE10 9NF',
      budgetMin: 15000,
      budgetMax: 30000,
      preferredTiming: '1-week',
      status: 'in_progress',
      daysAgo: 4,
    },
    {
      title: 'Repaint living room walls and ceiling',
      category: 'painting-decorating',
      description: 'Living room needs two coats on walls and ceiling. Walls will be off-white, ceiling white. Furniture can be moved to the center.',
      location: 'Westminster, Greater London, SW1A 0AA',
      budgetMin: 25000,
      budgetMax: 45000,
      preferredTiming: 'flexible',
      status: 'in_progress',
      daysAgo: 6,
    },
    {
      title: 'Replace faulty outdoor security light',
      category: 'electrical',
      description: 'Outdoor motion-sensor security light has stopped working. May need replacement fitting and a quick wiring check.',
      location: 'Croydon, Greater London, CR0 1YD',
      budgetMin: 8000,
      budgetMax: 16000,
      preferredTiming: 'asap',
      status: 'in_progress',
      daysAgo: 2,
    },
  ]

  for (const job of inProgressJobs) {
    const jobId = await ensureJob({ userId: customerId, ...job })
    // give in-progress jobs one accepted quote for realism
    await ensureQuote({ jobId, proId: proIds[0], amount: job.budgetMin + 2000, status: 'accepted', daysAgo: job.daysAgo + 1 })
  }

  // Extra history statuses so "Job history" clearly shows all statuses.
  const historyExtras = [
    {
      title: 'Assemble bedroom wardrobe and drawers',
      category: 'carpentry',
      description: 'Flat-pack wardrobe and two drawer units need assembly and securing to the wall.',
      location: 'London, Greater London, SW1A 1AA',
      budgetMin: 7000,
      budgetMax: 12000,
      preferredTiming: 'flexible',
      status: 'completed',
      daysAgo: 12,
    },
    {
      title: 'Garden fence panel replacement (cancelled)',
      category: 'landscaping-gardening',
      description: 'Two fence panels damaged by wind. I decided to postpone this work for now.',
      location: 'London, Greater London, SW1A 1AA',
      budgetMin: 10000,
      budgetMax: 20000,
      preferredTiming: 'quotes',
      status: 'cancelled',
      daysAgo: 9,
    },
  ]

  for (const job of historyExtras) {
    const jobId = await ensureJob({ userId: customerId, ...job })
    if (job.status === 'completed') {
      await ensureQuote({ jobId, proId: proIds[1], amount: 9500, status: 'accepted', daysAgo: job.daysAgo + 2 })
    }
  }

  console.log(`Seeded demo dashboard data for ${DEMO_CUSTOMER_EMAIL}`)
  console.log(`Customer user id: ${customerId}`)
  console.log('Quoted jobs: 3 (each with 3 quotes)')
  console.log('In-progress jobs: 3')
  console.log('Extra history jobs: 1 completed, 1 cancelled')

  await sql.end()
}

main().catch(async (err) => {
  console.error(err)
  try {
    await sql.end()
  } catch (closeErr) {
    console.error('Failed to close DB connection:', closeErr)
  }
  process.exit(1)
})
