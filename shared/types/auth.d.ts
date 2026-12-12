declare module '#auth-utils' {
  interface User {
    id: string
    email: string
    name?: string | null
    role: 'customer' | 'pro' | 'admin'
    avatarUrl?: string | null
  }

  interface UserSession {
    loggedInAt?: string
    loginMethod?: 'password' | 'social'
  }
}

export {}
