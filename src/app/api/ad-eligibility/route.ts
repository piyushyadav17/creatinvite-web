// Keep ads off in the EEA, UK and Switzerland until a certified CMP is in place.
const requiresCmp = new Set([
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU",
  "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES",
  "SE", "IS", "LI", "NO", "GB", "CH", "AX", "GF", "GP", "MQ", "RE", "YT", "MF",
]);

export function GET(request: Request) {
  const country = request.headers.get("x-vercel-ip-country")?.toUpperCase() ?? "";
  const allowed = /^[A-Z]{2}$/.test(country) && !["XX", "ZZ", "EU", "UK"].includes(country)
    && !requiresCmp.has(country);
  return Response.json({ allowed }, { headers: { "Cache-Control": "private, no-store" } });
}
