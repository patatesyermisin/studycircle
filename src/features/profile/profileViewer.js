import { createContext, useContext } from 'react'

// Herhangi bir ekrandan (lobi katılımcısı, sohbet mesajı, arkadaş listesi, arama) bir kullanıcının
// profilini açmak için. Profil penceresi uygulama kabuğunda tek bir yerde çizilir (App.jsx).
export const ProfileViewerContext = createContext({ openProfile: () => {} })

export function useProfileViewer() {
  return useContext(ProfileViewerContext)
}
