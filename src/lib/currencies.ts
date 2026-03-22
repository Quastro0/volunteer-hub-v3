// Supported currencies with conversion rates from INR (base price ₹499)
// Rates are approximate — for a production app you'd fetch live rates
export interface CurrencyInfo {
  code: string
  symbol: string
  name: string
  rate: number // how much 1 INR is worth in this currency
}

export const CURRENCIES: CurrencyInfo[] = [
  { code: "INR", symbol: "₹", name: "Indian Rupee", rate: 1 },
  { code: "USD", symbol: "$", name: "US Dollar", rate: 0.012 },
  { code: "EUR", symbol: "€", name: "Euro", rate: 0.011 },
  { code: "GBP", symbol: "£", name: "British Pound", rate: 0.0095 },
  { code: "AUD", symbol: "A$", name: "Australian Dollar", rate: 0.018 },
  { code: "CAD", symbol: "C$", name: "Canadian Dollar", rate: 0.016 },
  { code: "SGD", symbol: "S$", name: "Singapore Dollar", rate: 0.016 },
  { code: "AED", symbol: "د.إ", name: "UAE Dirham", rate: 0.044 },
  { code: "MYR", symbol: "RM", name: "Malaysian Ringgit", rate: 0.053 },
]

const BASE_PRICE_INR = 499

export function getConvertedPrice(currency: CurrencyInfo): number {
  const raw = BASE_PRICE_INR * currency.rate
  // Round to 2 decimals, but for INR keep whole number
  return currency.code === "INR" ? Math.round(raw) : Math.round(raw * 100) / 100
}

export function getAmountInSmallestUnit(currency: CurrencyInfo): number {
  const price = getConvertedPrice(currency)
  // Most currencies use 100 subunits (paise, cents, etc.)
  return Math.round(price * 100)
}

export function formatPrice(currency: CurrencyInfo): string {
  const price = getConvertedPrice(currency)
  if (currency.code === "INR") return `${currency.symbol}${price}`
  return `${currency.symbol}${price.toFixed(2)}`
}

// Detect currency from browser locale
export function detectCurrency(): CurrencyInfo {
  try {
    const locale = navigator.language || "en-IN"
    const regionMatch = locale.split("-")[1]?.toUpperCase()

    const regionToCurrency: Record<string, string> = {
      IN: "INR", US: "USD", GB: "GBP", AU: "AUD", CA: "CAD",
      SG: "SGD", AE: "AED", MY: "MYR",
      DE: "EUR", FR: "EUR", IT: "EUR", ES: "EUR", NL: "EUR", PT: "EUR",
      AT: "EUR", BE: "EUR", FI: "EUR", IE: "EUR",
    }

    const code = regionToCurrency[regionMatch || ""] || "USD"
    return CURRENCIES.find(c => c.code === code) || CURRENCIES[0]
  } catch {
    return CURRENCIES[0]
  }
}
