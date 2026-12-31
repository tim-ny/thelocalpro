import postgres from 'postgres'
import { Hash } from '@adonisjs/hash'
import { Scrypt } from '@adonisjs/hash/drivers/scrypt'

const url = process.env.DATABASE_URL
if (!url) { console.error('DATABASE_URL is required'); process.exit(1) }
const email = (process.env.ADMIN_EMAIL || 'admin@localpro.test').toLowerCase()
const password = process.env.ADMIN_PASSWORD || 'Admin123!@#'
const name = process.env.ADMIN_NAME || 'LocalPro Admin'

const h = new Hash(new Scrypt())
const hashed = await h.make(password)

const sql = postgres(url, { max: 1 })
const existing = await sql`select id from users where email=${email} limit 1`
if (existing.length) {
  await sql`update users set role='admin', name=${name}, password=${hashed}, is_disabled=false where id=${existing[0].id}`
  console.log(`Updated existing user as admin: ${email}`)
} else {
  await sql`insert into users (name, email, password, role, email_verified_at) values (${name}, ${email}, ${hashed}, 'admin', now())`
  console.log(`Created admin: ${email} / ${password}`)
}
await sql.end()
