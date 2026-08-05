import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const DEFAULT_METADATA = Object.freeze({
  source: 'https://download.geonames.org/export/zip/CN.zip',
  sourceLicense: 'CC BY 4.0',
  attribution: 'GeoNames — https://www.geonames.org/',
  observedAt: '2026-04-03T02:39:00.000Z',
  retrievedAt: '2026-08-05T00:00:00.000Z',
});

function normalisePostalSector(value) {
  const code = String(value ?? '').trim();
  return /^\d{6}$/.test(code) && code.endsWith('00') ? code : null;
}

function normaliseQuery(value) {
  return String(value ?? '')
    .normalize('NFC')
    .toLocaleLowerCase('zh-Hans-CN')
    .trim();
}

function makeCandidate(record, metadata) {
  return {
    countryCode: 'CN',
    postalCode: record.postalCode,
    locality: record.locality,
    administrativeArea: record.province,
    administrativeAreaCode: record.provinceCode,
    district: record.district,
    districtCode: record.districtCode,
    source: metadata.source,
    sourceLicense: metadata.sourceLicense,
    attribution: metadata.attribution,
    observedAt: metadata.observedAt,
    retrievedAt: metadata.retrievedAt,
    confidence: 'open-data-candidate',
    manualReviewRequired: true,
    limitations: [
      'Candidate only; this does not verify a street, house number, building, recipient, or delivery eligibility.',
      'GeoNames supplies China postal sectors ending in 00, not complete address-level postal codes; confirm the current full record with the user before use.',
    ],
  };
}

/** Parses the documented GeoNames postal-code tab-separated format for CN sectors only. */
export function parseGeoNamesPostalRows(text, metadata = DEFAULT_METADATA) {
  if (typeof text !== 'string') throw new TypeError('text must be a UTF-8 string');
  if (!metadata?.source?.startsWith('https://')) throw new TypeError('metadata.source must be an HTTPS URL');
  if (Number.isNaN(Date.parse(metadata.observedAt)) || Number.isNaN(Date.parse(metadata.retrievedAt))) {
    throw new TypeError('metadata.observedAt and metadata.retrievedAt must be ISO-8601 timestamps');
  }

  const seen = new Set();
  const records = [];
  for (const line of text.split(/\r?\n/u)) {
    if (!line.trim()) continue;
    const [countryCode, rawPostalCode, locality, province, provinceCode, district, districtCode] = line.split('\t');
    const postalCode = normalisePostalSector(rawPostalCode);
    if (countryCode !== 'CN' || !postalCode || !locality?.trim()) continue;
    const record = Object.freeze({
      postalCode,
      locality: locality.trim(),
      province: province?.trim() || null,
      provinceCode: provinceCode?.trim() || null,
      district: district?.trim() || null,
      districtCode: districtCode?.trim() || null,
    });
    const key = JSON.stringify(record);
    if (!seen.has(key)) {
      seen.add(key);
      records.push(record);
    }
  }

  return Object.freeze({
    countryCode: 'CN',
    metadata: Object.freeze({ ...metadata, observedAt: new Date(metadata.observedAt).toISOString(), retrievedAt: new Date(metadata.retrievedAt).toISOString() }),
    records: Object.freeze(records),
  });
}

export function loadDefaultIndex() {
  const filePath = fileURLToPath(new URL('../data/geonames-cn-postal-sector-2026-08-05.tsv', import.meta.url));
  return parseGeoNamesPostalRows(readFileSync(filePath, 'utf8'));
}

export function lookupPostalSectorCandidates(index, postalSector) {
  const code = normalisePostalSector(postalSector);
  if (!index || index.countryCode !== 'CN' || !code) return [];
  return index.records
    .filter((record) => record.postalCode === code)
    .map((record) => makeCandidate(record, index.metadata));
}

export function searchLocalityCandidates(index, query, { limit = 10 } = {}) {
  if (!index || index.countryCode !== 'CN') return [];
  const needle = normaliseQuery(query);
  if (!needle) return [];
  const safeLimit = Number.isInteger(limit) ? Math.min(Math.max(limit, 1), 50) : 10;
  return index.records
    .filter((record) => [record.locality, record.province, record.district]
      .filter(Boolean)
      .some((value) => normaliseQuery(value).includes(needle)))
    .slice(0, safeLimit)
    .map((record) => makeCandidate(record, index.metadata));
}
