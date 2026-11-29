import { useCallback, useEffect, useRef, useState } from 'react'
import { discardChatImage, uploadChatImage } from '../lib/chatImagesApi'
import { prepareChatImage } from '../lib/imageResize'

// Yazma alanına eklenen tek fotoğraf (lobi sohbeti ve DM ortak).
// Durumlar: idle → preparing → ready → uploading → uploaded (gönderilmeyi bekliyor) | error.
// * Fotoğraf seçilince tarayıcıda yeniden kodlanır (EXIF/konum atılır); önizleme bu temiz
//   dosyadan gösterilir.
// * Yükleme yalnızca "Gönder"e basılınca yapılır. Gönderim başarısız olursa yüklenen dosya
//   KORUNUR ve tekrar denemede yeniden yüklenmez (başarısız gönderimler üzerinden dosya birikmez).
// * Kaldırma/iptal veya bileşen kapanırken gönderilmemiş yükleme Storage API ile silinir.
//   Dosya mesaja bağlanmışsa (yanıt kaybolmuş başarılı gönderim) Storage silmeye izin vermez.
export default function useImageAttachment({ scope, target, getErrorMessage }) {
  const [state, setState] = useState({ status: 'idle', previewUrl: null, error: '' })
  const preparedRef = useRef(null)
  const uploadRef = useRef(null)
  const previewRef = useRef(null)
  const tokenRef = useRef(0)

  const setPreview = useCallback((url) => {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current)
    previewRef.current = url
  }, [])

  const dropUpload = useCallback(() => {
    const upload = uploadRef.current
    uploadRef.current = null
    if (upload) discardChatImage(upload)
  }, [])

  // Bileşen kapanınca: önizleme URL'si bırakılır, gönderilmemiş yükleme silinir.
  useEffect(
    () => () => {
      tokenRef.current += 1
      if (previewRef.current) URL.revokeObjectURL(previewRef.current)
      const upload = uploadRef.current
      uploadRef.current = null
      if (upload) discardChatImage(upload)
    },
    [],
  )

  async function pick(file) {
    if (!file) return
    const token = ++tokenRef.current
    dropUpload()
    preparedRef.current = null
    setPreview(null)
    setState({ status: 'preparing', previewUrl: null, error: '' })
    try {
      const prepared = await prepareChatImage(file)
      if (token !== tokenRef.current) return
      preparedRef.current = prepared
      const url = URL.createObjectURL(prepared.blob)
      setPreview(url)
      setState({ status: 'ready', previewUrl: url, error: '' })
    } catch (error) {
      if (token !== tokenRef.current) return
      setState({ status: 'error', previewUrl: null, error: getErrorMessage(error, 'Fotoğraf hazırlanamadı.') })
    }
  }

  // Gönderimden hemen önce çağrılır. Daha önce yüklendiyse aynı yükleme döner.
  async function ensureUploaded() {
    if (uploadRef.current) return uploadRef.current
    const prepared = preparedRef.current
    if (!prepared) return null
    const token = tokenRef.current
    setState((current) => ({ ...current, status: 'uploading', error: '' }))
    const { data, error } = await uploadChatImage({ scope, target, prepared })
    if (token !== tokenRef.current) {
      // Bu sırada fotoğraf kaldırıldı veya değiştirildi.
      if (data) discardChatImage(data)
      return null
    }
    if (error) {
      setState((current) => ({
        ...current,
        status: 'ready',
        error: getErrorMessage(error, 'Fotoğraf yüklenemedi. Lütfen tekrar dene.'),
      }))
      return null
    }
    uploadRef.current = data
    setState((current) => ({ ...current, status: 'uploaded', error: '' }))
    return data
  }

  // Kullanıcı fotoğrafı kaldırdı / gönderimi iptal etti.
  function remove() {
    tokenRef.current += 1
    dropUpload()
    preparedRef.current = null
    setPreview(null)
    setState({ status: 'idle', previewUrl: null, error: '' })
  }

  // Mesaj gönderildi: dosya artık mesaja bağlı, silinmez.
  function clearAfterSend() {
    tokenRef.current += 1
    uploadRef.current = null
    preparedRef.current = null
    setPreview(null)
    setState({ status: 'idle', previewUrl: null, error: '' })
  }

  // Gönderim, yüklenmiş fotoğrafın artık kullanılamadığını bildirdiyse (ör. 1 saat geçti) yeniden
  // yüklenmesi için yükleme bırakılır; hazırlanmış dosya korunur.
  function resetUpload() {
    dropUpload()
    setState((current) => ({ ...current, status: preparedRef.current ? 'ready' : 'idle' }))
  }

  return {
    ...state,
    hasImage: state.status !== 'idle' && state.status !== 'error',
    busy: state.status === 'preparing' || state.status === 'uploading',
    pick,
    ensureUploaded,
    remove,
    clearAfterSend,
    resetUpload,
    clearError: () => setState((current) => ({ ...current, error: '' })),
  }
}
