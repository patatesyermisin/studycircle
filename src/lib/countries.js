// İsteğe bağlı ülke seçimi. Yalnızca ISO 3166-1 alpha-2 kodu saklanır.
// Ülke adları tarayıcının Intl.DisplayNames özelliğiyle Türkçe üretilir (ek paket yok).
// Konum tespiti (GPS, IP) yapılmaz.
//
// Liste resmî 249 ISO 3166-1 alpha-2 kodudur (kullanıcı tarafından atanan XK gibi kodlar yok).
// Veritabanındaki liste ile AYNI olmalı:
// supabase/migrations/20261128150000_extend_profiles.sql → private.iso_country_codes()

const CODES = (
  'AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS ' +
  'BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE ' +
  'EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM ' +
  'HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC ' +
  'LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA ' +
  'NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW ' +
  'SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO ' +
  'TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW'
).split(' ')

let displayNames = null
try {
  displayNames = new Intl.DisplayNames(['tr'], { type: 'region' })
} catch {
  displayNames = null
}

export function getCountryName(code) {
  if (!code) return ''
  try {
    return displayNames?.of(code) ?? code
  } catch {
    return code
  }
}

// Türkiye listenin başında, diğerleri Türkçe alfabetik sırada.
export const COUNTRIES = CODES.map((code) => ({ code, name: getCountryName(code) })).sort((a, b) => {
  if (a.code === 'TR') return -1
  if (b.code === 'TR') return 1
  return a.name.localeCompare(b.name, 'tr')
})

export function isKnownCountry(code) {
  return CODES.includes(code)
}

// "TR" → 🇹🇷 (bölgesel gösterge harfleri).
export function getFlagEmoji(code) {
  if (!code || !/^[A-Z]{2}$/.test(code)) return ''
  return String.fromCodePoint(...[...code].map((char) => 0x1f1e6 + char.charCodeAt(0) - 65))
}

// Windows'taki tarayıcılar bayrak emojilerini çoğunlukla iki harf olarak gösterir.
// Destek yoksa arayüz bayrak yerine kod rozeti gösterir. Sonuç bir kez hesaplanır.
let flagSupport = null

export function supportsFlagEmoji() {
  if (flagSupport !== null) return flagSupport
  try {
    const canvas = document.createElement('canvas')
    canvas.width = 32
    canvas.height = 16
    const context = canvas.getContext('2d', { willReadFrequently: true })
    context.textBaseline = 'top'
    context.font = '16px sans-serif'
    context.fillText(getFlagEmoji('TR'), 0, 0)
    // Renkli bayrak çizildiyse kırmızı piksel bulunur; harf gösteriminde yalnızca gri/siyah olur.
    const pixels = context.getImageData(0, 0, 32, 16).data
    let colored = false
    for (let i = 0; i < pixels.length; i += 4) {
      const [r, g, b, a] = [pixels[i], pixels[i + 1], pixels[i + 2], pixels[i + 3]]
      if (a > 0 && r > 150 && g < 100 && b < 100) {
        colored = true
        break
      }
    }
    flagSupport = colored
  } catch {
    flagSupport = false
  }
  return flagSupport
}
