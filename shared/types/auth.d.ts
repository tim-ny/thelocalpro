declare module '#auth-utils' {
  interface User {
    id: string
    email: string
    name?: string | null
    role: 'customer' | 'pro' | 'admin'
    avatar?: string | null
  }

  interface UserSession {
    loggedInAt?: string
    loginMethod?: 'password' | 'social'
  }
}

export {}
