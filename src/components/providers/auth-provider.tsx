'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { User } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

type UserProfile = {
    id: string
    tenant_id: string
    role: 'TEAM_MEMBER' | 'MANAGER' | 'LEADER' | 'ADMIN'
}

type AuthContextType = {
    user: User | null
    profile: UserProfile | null
    loading: boolean
    signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextType>({
    user: null,
    profile: null,
    loading: true,
    signOut: async () => { },
})

export const useAuth = () => useContext(AuthContext)

export function AuthProvider({
    children,
    user: initialUser
}: {
    children: React.ReactNode
    user: User | null
}) {
    const [user, setUser] = useState<User | null>(initialUser)
    const [profile, setProfile] = useState<UserProfile | null>(null)
    const [loading, setLoading] = useState(true)
    const router = useRouter()
    const supabase = createClient()

    useEffect(() => {
        async function fetchProfile(userId: string) {
            console.log('Fetching profile for userId:', userId)
            const { data, error } = await supabase
                .from('user_profiles')
                .select('*')
                .eq('id', userId)
                .single()

            console.log('Profile fetch result:', { data: data ? 'found' : null, error })

            if (data) {
                setProfile(data)
            } else if (error) {
                // Ignore "Row not found" error (PGRST116) as it's expected for new/unseeded users
                if (error.code !== 'PGRST116') {
                    console.error('Error fetching profile:', error.message)
                }
            }
            setLoading(false)
        }

        if (user) {
            fetchProfile(user.id)
        }

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user ?? null)

            if (session?.user) {
                // Fetch profile if we don't have it or if user ID changed
                // (Using functional update or just always fetch on session change isn't too bad, but let's be careful)
                // We'll just fetch. 'fetchProfile' handles it.
                // Constraint: Avoid infinite fetch if profile is already there? 
                // Let's just fetch. It's safer.
                fetchProfile(session.user.id)
            } else {
                setProfile(null)
                setLoading(false)
            }
            router.refresh()
        })

        return () => subscription.unsubscribe()
    }, [supabase, router]) // eslint-disable-line react-hooks/exhaustive-deps

    const signOut = async () => {
        await supabase.auth.signOut()
        router.push('/login')
    }

    return (
        <AuthContext.Provider value={{ user, profile, loading, signOut }}>
            {children}
        </AuthContext.Provider>
    )
}
