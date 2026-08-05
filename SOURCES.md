# Source ledger

| Field | Record |
| --- | --- |
| Jurisdiction | China (`CN`) — mainland China postal sectors only |
| Source | [GeoNames Postal Code data](https://download.geonames.org/export/zip/) |
| Source file | `CN.zip` / `CN.txt` |
| Source licence | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| Data snapshot retrieved | 2026-08-05 |
| Source listing last modified | 2026-04-03 03:39 CET |
| Upstream `CN.txt` SHA-256 | `d82127812388f2a15125533b03b217c34d0b0bfbedaadd49862908609370459c` |
| Included file | `data/geonames-cn-postal-sector-2026-08-05.tsv` |
| SHA-256 | `f8b0e1d9cc134896395f0836e2f5e0886bd81d8c295c00c77adc4d5fda5fe576` |
| Attribution | GeoNames — <https://www.geonames.org/> |
| Source-derived modifications | Projection of documented source columns 1–7 (country, postal code, place name, admin1/code, admin2/code); retained field values are unchanged. Coordinates and accuracy are intentionally omitted. |

## Limits

GeoNames describes the export as a postal-code/place-name candidate dataset and notes
that some coordinates are inferred. It also states that the China file has only the
first digits of full postal codes and that every supplied code ends in `00`. It is not
an official China Post validation service. Its presence does not prove a street, house
number, building, recipient, delivery route, or complete postal code. This package
therefore returns broad candidates only and always requires manual review.

Do not combine this public dataset with Veygrit user addresses in a public repository.
For a newer snapshot, download a permitted GeoNames extract, preserve the required
attribution, record its retrieval metadata, and use `parseGeoNamesPostalRows`.
