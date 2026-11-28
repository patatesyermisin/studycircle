import { getCountryName, getFlagEmoji, isKnownCountry, supportsFlagEmoji } from '../lib/countries'
import './CountryFlag.css'

// Ülke adı ve bayrağı. Bayrak emojisi desteklenmiyorsa (ör. Windows) ülke kodu rozeti gösterilir.
function CountryFlag({ code, showName = true }) {
  if (!code || !isKnownCountry(code)) return null
  const name = getCountryName(code)

  return (
    <span className="country-flag">
      {supportsFlagEmoji() ? (
        <span className="country-flag-emoji" aria-hidden="true">
          {getFlagEmoji(code)}
        </span>
      ) : (
        <span className="country-flag-code" aria-hidden="true">
          {code}
        </span>
      )}
      {showName ? <span>{name}</span> : <span className="visually-hidden">{name}</span>}
    </span>
  )
}

export default CountryFlag
