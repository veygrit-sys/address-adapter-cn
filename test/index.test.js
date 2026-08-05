import assert from 'node:assert/strict';
import test from 'node:test';

import { loadDefaultIndex, lookupPostalSectorCandidates, parseGeoNamesPostalRows, searchLocalityCandidates } from '../src/index.js';

test('loads the attributed China GeoNames snapshot as postal-sector candidates', () => {
  const index = loadDefaultIndex();
  const [candidate] = lookupPostalSectorCandidates(index, '230000');

  assert.equal(index.records.length, 2352);
  assert.equal(candidate.countryCode, 'CN');
  assert.equal(candidate.postalCode, '230000');
  assert.equal(candidate.administrativeArea, 'Anhui');
  assert.equal(candidate.sourceLicense, 'CC BY 4.0');
  assert.equal(candidate.manualReviewRequired, true);
  assert.match(candidate.limitations[0], /house number/);
});

test('supports locality search without exposing source coordinates', () => {
  const index = loadDefaultIndex();
  const results = searchLocalityCandidates(index, 'Hefei');

  assert.ok(results.some((candidate) => candidate.postalCode === '230000'));
  assert.equal(Object.hasOwn(results[0], 'latitude'), false);
  assert.equal(Object.hasOwn(results[0], 'longitude'), false);
});

test('rejects full and malformed codes, retaining only China broad postal sectors', () => {
  const index = parseGeoNamesPostalRows([
    'CN\t990000\tSynthetic locality\tSynthetic province\t99',
    'CN\t990001\tFull code not available\tSynthetic province\t99',
    'CN\t9900\tMalformed\tSynthetic province\t99',
    'PE\t990000\tWrong country\tSynthetic province\t99',
  ].join('\n'));

  assert.equal(index.records.length, 1);
  assert.deepEqual(lookupPostalSectorCandidates(index, '990001'), []);
  assert.deepEqual(searchLocalityCandidates(index, ''), []);
});
