import postgres from 'postgres'

const url = process.env.DATABASE_URL
if (!url) {
  console.error('DATABASE_URL is required')
  process.exit(1)
}

const sql = postgres(url, { max: 1 })

function mulberry32(seed) {
  return function () {
    let t = (seed += 0x6d2b79f5)
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const rand = mulberry32(20260313)
const pick = (arr) => arr[Math.floor(rand() * arr.length)]
const int = (min, max) => Math.floor(rand() * (max - min + 1)) + min

const locations = [
  'London, Greater London', 'Manchester, Greater Manchester', 'Birmingham, West Midlands',
  'Leeds, West Yorkshire', 'Bristol, Bristol', 'Liverpool, Merseyside', 'Sheffield, South Yorkshire',
  'Nottingham, Nottinghamshire', 'Leicester, Leicestershire', 'Coventry, West Midlands',
  'Cambridge, Cambridgeshire', 'Oxford, Oxfordshire', 'Reading, Berkshire', 'Milton Keynes, Buckinghamshire',
  'Luton, Bedfordshire', 'Brighton, East Sussex', 'Southampton, Hampshire', 'Portsmouth, Hampshire',
  'Derby, Derbyshire', 'York, North Yorkshire', 'Newcastle upon Tyne, Tyne and Wear', 'Sunderland, Tyne and Wear',
  'Bradford, West Yorkshire', 'Wolverhampton, West Midlands', 'Stoke-on-Trent, Staffordshire',
  'Peterborough, Cambridgeshire', 'Norwich, Norfolk', 'Swindon, Wiltshire'
]

const categories = [
  { category: 'Plumbing', specialization: 'Leak repair' },
  { category: 'Plumbing', specialization: 'Boiler service' },
  { category: 'Electrical', specialization: 'Socket installation' },
  { category: 'Electrical', specialization: 'Lighting installation' },
  { category: 'Cleaning', specialization: 'Deep cleaning' },
  { category: 'Gardening', specialization: 'Lawn care' },
  { category: 'Painting', specialization: 'Interior painting' },
  { category: 'Handyman', specialization: 'Furniture assembly' },
  { category: 'Roofing', specialization: 'Roof repair' },
  { category: 'Carpentry', specialization: 'Custom shelves' },
  { category: 'HVAC', specialization: 'AC servicing' },
  { category: 'Moving', specialization: 'Home moving help' },
]

const proNames = [
  'Alex Morgan','Sarah Khan','Daniel Okafor','Priya Patel','James Wilson','Emily Brown','Michael Chen','Olivia Taylor',
  'Noah Davies','Amelia Scott','Liam Johnson','Sophie Turner','Ethan Walker','Mia Clark','Lucas Hall','Isla Green',
  'Jack Wright','Ava Lewis','Harry King','Ella Baker','Thomas Hill','Grace Adams','Benjamin Young','Chloe Evans','Oscar Moore'
]
const businessNames = [
  'Morgan Plumbing Co.','BrightSpark Electrics','FixRight Home Services','Patel Plumbing & Heat','Wilson Property Care',
  'Brown Cleaning Co.','Chen Electrical','Taylor Gardens','Davies HandyWorks','Scott Decorators','Johnson Roofing',
  'Turner Carpentry','Walker HVAC','Clark Home Repairs','Hall Plumbing','Green & Clean','Wright Electrical',
  'Lewis Moving Help','King Roofing','Baker Interiors','Hill Property Maintenance','Adams Gardens','Young Installations',
  'Evans Home Services','Moore Fix & Fit'
]

const firstNames = ['Emma','Oliver','Ava','George','Isla','Harry','Mia','Jack','Sophia','Leo','Grace','Freddie','Evie','Arthur','Lily','Theo','Poppy','Henry','Amelia','Oscar','Ruby','Archie','Ivy','Charlie','Ella','Jacob','Sienna','William','Harper','James']
const lastNames = ['Smith','Jones','Taylor','Brown','Williams','Wilson','Johnson','Davies','Patel','Robinson','Wright','Thompson','Evans','Walker','White','Roberts','Green','Hall','Wood','Clarke']

const jobTitles = {
  Plumbing: ['Fix leaking tap', 'Unblock kitchen drain', 'Replace bathroom sink', 'Boiler pressure issue', 'Install new shower'],
  Electrical: ['Install ceiling lights', 'Replace faulty socket', 'Fit outdoor security light', 'Check tripping fuse box', 'Install smart thermostat'],
  Cleaning: ['End of tenancy clean', 'Deep kitchen clean', 'Weekly house clean', 'Carpet and sofa clean', 'Post-renovation clean'],
  Gardening: ['Lawn mowing and tidy up', 'Trim hedges and bushes', 'Garden waste removal', 'Planting and bed refresh', 'Patio pressure wash'],
  Painting: ['Paint living room walls', 'Repaint hallway and stairs', 'Touch up exterior paint', 'Paint bedroom ceiling', 'Decorate home office'],
  Handyman: ['Assemble flat-pack furniture', 'Mount TV on wall', 'Fix squeaky doors', 'Hang shelves and frames', 'Small repairs around house'],
  Roofing: ['Repair leaking roof tile', 'Replace damaged guttering', 'Inspect roof after storm', 'Fix flashing around chimney', 'Clean moss from roof'],
  Carpentry: ['Build fitted shelves', 'Repair wardrobe door', 'Install skirting boards', 'Custom understairs storage', 'Fix broken cabinet hinges'],
  HVAC: ['Service air conditioning unit', 'Fix noisy extractor fan', 'Install bathroom ventilation', 'Heating not working properly', 'Annual HVAC maintenance'],
  Moving: ['Help moving flat', 'Move heavy furniture', 'Load van for house move', 'Move items to storage', 'Same-day moving assistance'],
}

const descriptions = [
  'Looking for a reliable professional who can come this week. Please share your availability and quote.',
  'Need someone experienced. Job is straightforward but I want it done properly.',
  'I can send photos if needed. Flexible on timing but would prefer sooner rather than later.',
  'Small job but important. Please include materials in your quote if possible.',
  'Would like a clear quote and estimated time to complete the work.'
]

const timings = ['asap', 'this_week', 'next_week', 'flexible']
const statuses = ['active', 'quoted', 'in_progress', 'completed', 'cancelled']

async function ensureUser({ email, name, role, phone = null, location = null }) {
  const existing = await sql`select id from users where email = ${email} limit 1`
  if (existing.length) return existing[0].id
  const [row] = await sql`
    insert into users (name, email, role, phone, location, marketing_opt_in)
    values (${name}, ${email}, ${role}, ${phone}, ${location}, false)
    returning id`
  return row.id
}

async function ensureBusiness({ userId, businessName, location, ownerName, ownerEmail, category }) {
  const existing = await sql`select id from businesses where user_id = ${userId} limit 1`
  if (existing.length) return existing[0].id
  const [row] = await sql`
    insert into businesses (
      user_id, business_name, description, location, service_radius_km, service_ids,
      years_in_business, business_email, owner_name, owner_email, owner_phone,
      verification_status, background_check_status, onboarding_completed_at, plan
    ) values (
      ${userId}, ${businessName}, ${`${businessName} provides reliable ${category.toLowerCase()} services.`},
      ${location}, ${int(5, 30)}, ${'[]'}, ${int(2, 15)}, ${ownerEmail}, ${ownerName}, ${ownerEmail},
      ${`+4477009${String(userId).padStart(5, '0')}`}, ${pick(['unverified','pending','verified','verified'])},
      ${pick(['not_started','pending','passed','passed'])}, now(), ${pick(['free','free','free','promoted'])}
    )
    returning id`
  return row.id
}

async function ensureJob({ userId, title, category, specialization, description, location, budgetMin, budgetMax, preferredTiming, status, daysAgo }) {
  const existing = await sql`select id from jobs where user_id = ${userId} and title = ${title} limit 1`
  if (existing.length) return existing[0].id
  const [row] = await sql`
    insert into jobs (user_id, title, category, specialization, description, location, budget_min, budget_max, preferred_timing, status, created_at, updated_at)
    values (${userId}, ${title}, ${category}, ${specialization}, ${description}, ${location}, ${budgetMin}, ${budgetMax}, ${preferredTiming}, ${status}, now() - (${daysAgo + 2} * interval '1 day'), now() - (${daysAgo} * interval '1 day'))
    returning id`
  return row.id
}

async function main() {
  const proIds = []
  for (let i = 0; i < 25; i++) {
    const name = proNames[i]
    const email = `seed.pro.${i + 1}@localpro.test`
    const location = locations[i % locations.length]
    const cat = categories[i % categories.length]
    const userId = await ensureUser({ email, name, role: 'business', phone: `+4477008${String(i + 1).padStart(5, '0')}`, location })
    await ensureBusiness({ userId, businessName: businessNames[i], location, ownerName: name, ownerEmail: email, category: cat.category })
    proIds.push({ id: userId, location, category: cat.category })
  }

  let totalJobs = 0
  for (let i = 0; i < 50; i++) {
    const first = firstNames[i % firstNames.length]
    const last = lastNames[Math.floor(i / firstNames.length) % lastNames.length]
    const name = `${first} ${last}`
    const email = `seed.customer.${i + 1}@localpro.test`
    const location = pick(locations)
    const userId = await ensureUser({ email, name, role: 'customer', phone: `+4477010${String(i + 1).padStart(5, '0')}`, location })

    const jobCount = int(3, 6)
    for (let j = 0; j < jobCount; j++) {
      const cat = pick(categories)
      const titleBase = pick(jobTitles[cat.category] || ['General home job'])
      const title = `${titleBase} (${i + 1}-${j + 1})`
      const status = pick(statuses)
      const min = int(5, 40) * 1000
      const max = min + int(5, 60) * 1000
      await ensureJob({
        userId,
        title,
        category: cat.category.toLowerCase(),
        specialization: cat.specialization,
        description: `${titleBase}. ${pick(descriptions)}`,
        location: pick(locations),
        budgetMin: min,
        budgetMax: max,
        preferredTiming: pick(timings),
        status,
        daysAgo: int(0, 45),
      })
      totalJobs++
    }
  }

  console.log(`Seeded ${proIds.length} pros and 50 customers with ${totalJobs} jobs.`)
  await sql.end()
}

main().catch(async (err) => {
  console.error(err)
  await sql.end()
  process.exit(1)
})
