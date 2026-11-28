import { useEffect, useState } from 'react'
import { isSupabaseConfigured, supabase } from '../../lib/supabaseClient'
import AuthContext from './AuthContext'
import { isVerifiedUser } from './authUser'

function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(isSupabaseConfigured)

  useEffect(() => {
    if (!supabase) return undefined

    let active = true

    // Sayfa yenilendiğinde kayıtlı oturumu geri yükler.
    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (active) setSession(data.session)
      })
      .catch(() => {
        if (active) setSession(null)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    // Giriş, kayıt, çıkış ve token yenileme olaylarını dinler.
    // Bu callback içinde başka bir Supabase çağrısı yapılmaz (kilitlenmeyi önlemek için).
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return
      setSession(nextSession)
      setLoading(false)
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  const user = session && isVerifiedUser(session.user) ? session.user : null

  let status = 'signedOut'
  if (!isSupabaseConfigured) status = 'unconfigured'
  else if (loading) status = 'loading'
  else if (user) status = 'signedIn'

  async function signUp({ displayName, email, password }) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { display_name: displayName },
        // E-posta doğrulaması ileride açılırsa bağlantı uygulamaya geri döner.
        emailRedirectTo: window.location.origin,
      },
    })

    if (error) return { error }

    return {
      error: null,
      // Doğrulama açıkken var olan bir e-postayla kayıt, kimliksiz bir kullanıcı döndürür.
      alreadyRegistered: data.user?.identities?.length === 0,
      needsEmailConfirmation: !data.session,
    }
  }

  async function signIn({ email, password }) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) return { error }

    if (!isVerifiedUser(data.user)) {
      await supabase.auth.signOut({ scope: 'local' })
      return { error: { code: 'email_not_confirmed' } }
    }

    return { error: null }
  }

  async function signOut() {
    const { error } = await supabase.auth.signOut({ scope: 'local' })
    return { error }
  }

  const value = { status, user, signUp, signIn, signOut }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export default AuthProvider
