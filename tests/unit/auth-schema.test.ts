import { describe, expect, it } from 'vitest'
import { customerRegistrationSchema, loginSchema } from '../../shared/schemas/auth'
import { safeEqualHex } from '../../server/utils/verification'

const validRegistration = {
  firstName: 'Alex',
  lastName: 'Morgan',
  email: ' ALEX@EXAMPLE.COM ',
  password: 'password123',
  confirmPassword: 'password123',
  location: 'Austin, TX',
  phone: '+1 555 123 4567',
  agreeToTerms: true,
  receiveUpdates: false,
}

describe('customer registration schema', () => {
  it('accepts + normalizes a complete customer registration', () => {
    const parsed = customerRegistrationSchema.parse(validRegistration)
    expect(parsed.email).toBe('alex@example.com')
    expect(parsed.phone).toBe('+1 555 123 4567')
  })

  it('requires phone + terms', () => {
    const result = customerRegistrationSchema.safeParse({ ...validRegistration, email: 'alex@example.com', phone: '', agreeToTerms: false })
    expect(result.success).toBe(false)
    if (!result.success) {
      const paths = result.error.issues.map(issue => issue.path[0])
      expect(paths).toContain('phone')
      expect(paths).toContain('agreeToTerms')
    }
  })

  it('rejects mismatched confirmation when other base fields are valid', () => {
    const result = customerRegistrationSchema.safeParse({ ...validRegistration, confirmPassword: 'nope' })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues.map(issue => issue.path[0])).toContain('confirmPassword')
    }
  })

  it('rejects passwords shorter than 8 characters', () => {
    expect(customerRegistrationSchema.safeParse({ ...validRegistration, password: 'short', confirmPassword: 'short' }).success).toBe(false)
  })
})

describe('login schema', () => {
  it('normalizes email + applies customer defaults', () => {
    expect(loginSchema.parse({ email: ' ALEX@EXAMPLE.COM ', password: 'x' })).toMatchObject({ email: 'alex@example.com', accountType: 'customer', remember: false })
  })
})

describe('safeEqualHex', () => {
  it('compares equal + unequal hex digests without accepting malformed input', () => {
    expect(safeEqualHex('ab'.repeat(32), 'ab'.repeat(32))).toBe(true)
    expect(safeEqualHex('ab'.repeat(32), 'cd'.repeat(32))).toBe(false)
    expect(safeEqualHex('not-hex', 'not-hex')).toBe(false)
  })
})
