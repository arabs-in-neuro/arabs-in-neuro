import cities from "all-the-cities";
import countries from "world-countries";

const normalize = (value) => value.normalize("NFKD").replace(/\p{M}/gu, "")
  .toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();

const countryAliases = {
  usa: "US", us: "US", uk: "GB", uae: "AE", ksa: "SA",
  england: "GB", scotland: "GB", wales: "GB",
};
const cityAliases = {
  "القاهرة": "Cairo", "الجيزة": "Giza", "الإسكندرية": "Alexandria",
  "الرياض": "Riyadh", "جدة": "Jeddah", "دبي": "Dubai", "أبو ظبي": "Abu Dhabi",
  "عمان": "Amman", "بيروت": "Beirut", "الدوحة": "Doha", "بغداد": "Baghdad",
  "الخرطوم": "Khartoum", "دمشق": "Damascus", "الدار البيضاء": "Casablanca",
};
const regionalHints = {
  ontario: ["CA", "08"], quebec: ["CA", "10"], "british columbia": ["CA", "02"],
};
const cityNames = new Map(Object.entries(cityAliases).map(([alias, name]) => [normalize(alias), normalize(name)]));
const countryByCode = new Map(countries.map((country) => [country.cca2, country]));
const countryNames = new Map(Object.entries(countryAliases).map(([name, code]) => [name, countryByCode.get(code)]));
for (const country of countries) {
  for (const name of [country.name.common, country.name.official, country.cca3,
    country.translations.ara?.common, country.translations.ara?.official]) {
    if (name) countryNames.set(normalize(name), country);
  }
}
const citiesByName = new Map();
for (const city of cities) {
  for (const name of new Set([city.name, city.altName].filter(Boolean).map(normalize))) {
    if (!citiesByName.has(name)) citiesByName.set(name, []);
    citiesByName.get(name).push(city);
  }
}

function findCity(name, qualifiers) {
  const candidates = citiesByName.get(cityNames.get(name) ?? name) ?? [];
  if (!candidates.length) return null;
  const country = qualifiers.map((part) => countryNames.get(part)).find(Boolean);
  const region = qualifiers.map((part) => regionalHints[part]).find(Boolean);
  const matches = candidates.filter((city) =>
    (!country || city.country === country.cca2) &&
    (!region || (city.country === region[0] && city.adminCode === region[1])));
  const adminMatches = matches.filter((city) => qualifiers.includes(normalize(city.adminCode ?? "")));
  const ranked = (adminMatches.length ? adminMatches : matches)
    .sort((a, b) => b.population - a.population);
  const [first, second] = ranked;
  if (!second) return first ?? null;
  if (qualifiers.length && !country && !region && !adminMatches.length) return null;
  return first.population >= second.population * 8 ? first : null;
}

function resolveLocation(value) {
  const parts = value.split(/[,،;؛/\n]+/).map(normalize).filter(Boolean);
  if (!parts.length) return null;
  if (parts.length === 1) {
    const country = countryNames.get(parts[0]);
    if (country) {
      const [lat, lon] = country.latlng;
      return { key: country.cca2, name: country.name.common, lat, lon };
    }
    const words = parts[0].split(" ");
    for (let index = 1; index < words.length; index++) {
      const suffix = words.slice(index).join(" ");
      if (countryNames.has(suffix)) {
        parts.splice(0, 1, words.slice(0, index).join(" "), suffix);
        break;
      }
    }
  }

  const [first, ...rest] = parts;
  const city = countryNames.has(first) && rest.length
    ? findCity(rest[0], [first, ...rest.slice(1)])
    : findCity(first, rest);
  if (!city) return null;
  const [lon, lat] = city.loc.coordinates;
  const country = countryByCode.get(city.country);
  return {
    key: String(city.cityId),
    name: country ? `${city.name}, ${country.name.common}` : city.name,
    lat: Number(lat.toFixed(2)),
    lon: Number(lon.toFixed(2)),
  };
}

export function buildMemberMap(locations) {
  const pins = new Map();
  for (const location of locations) {
    const place = resolveLocation(location);
    if (!place || !Number.isFinite(place.lat) || !Number.isFinite(place.lon)) continue;
    const { key, ...pin } = place;
    const existing = pins.get(key);
    if (existing) existing.count++;
    else pins.set(key, { ...pin, count: 1 });
  }
  return { total: locations.length, pins: [...pins.values()] };
}
