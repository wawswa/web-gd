import { createContext, useContext } from 'react'

export interface AuthUser {
    id: string
    nama: string
    inisial: string
    email: string
    role: string
    lokasi: string
    status: string
    lastLogin: string
}

interface AuthContextType {
    user: AuthUser | null
    setUser: (u: AuthUser | null) => void
}

export const AuthContext = createContext<AuthContextType>({
    user: null,
    setUser: () => { },
})

export function useAuth() {
    return useContext(AuthContext)
}
