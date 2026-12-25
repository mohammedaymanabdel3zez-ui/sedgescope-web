# API proposal

A first proposal from the frontend. Antonios and Adam: change what does not fit, then we update this file and `src/api/types.ts` together.

- JSON over HTTPS. Times are ISO 8601 in UTC, for example `2026-12-01T09:20:00Z`.
- The dashboard only reads. No endpoint for the web may confirm, start, resume or stop the cart.
- Errors: a matching HTTP status and `{ "message": "..." }`.
- Allow the website's address in CORS.

| Request | Returns | Used by |
|---|---|---|
| `GET /fields` | `Field[]` | Choosing a field, and opening `/dashboard`. **Needed first** |
| `GET /fields/:id/overview` | `FieldOverview`, or 404 | Field tab, patch page and export, so it must hold every patch and visit. **Needed first** |
| `GET /fields/:id/sessions?page=1` | `SessionPage`, newest first | Sessions tab |
| `GET /sessions/:id/events` | `SessionDetail`, or 404 | One session |
| `GET /fields/:id/visits?page=1&patch=P01` | `VisitPage`, newest first. `patch` is optional | Return visits tab |

## Example: `GET /fields/F01/overview`

```json
{
  "field": { "id": "F01", "name": "North plot", "crop": "maize", "areaFeddan": 1, "rows": 11 },
  "patches": [
    {
      "id": "P01", "label": "Patch 01", "row": 3, "along": 0.25, "marker": "B",
      "treatedAt": "2026-12-01T09:20:00Z",
      "visits": [{ "id": "V01", "time": "2026-12-15T09:10:00Z", "matched": true, "outcome": "visible" }]
    }
  ],
  "sessions": [{ "id": "S01", "cart": "Cart 01", "decisions": 3, "startedAt": "2026-12-01T09:00:00Z" }],
  "conflicts": [{ "eventId": "E03", "sessionId": "S01", "phone": "unresolved", "cart": "completed" }]
}
```

- `along`: distance down the row, 0 is the start and 1 is the end.
- `crop`: `null` when the field is not planted.
- `outcome`: `visible`, `clear`, `unsure`, or `null` when the marker did not match.
- Event states: `pending`, `completed`, `failed`, `unresolved`, `skipped`.

## Example: `GET /fields/F01/sessions?page=1`

```json
{
  "items": [{ "id": "S01", "cart": "Cart 01", "decisions": 3, "startedAt": "2026-12-01T09:00:00Z" }],
  "hasMore": false
}
```

The server chooses the page size. 20 is a good start.

## Example: `GET /sessions/S01/events`

```json
{
  "fieldId": "F01",
  "session": { "id": "S01", "cart": "Cart 01", "decisions": 3, "startedAt": "2026-12-01T09:00:00Z" },
  "events": [
    {
      "id": "E01", "patch": { "id": "P01", "label": "Patch 01" },
      "record": { "state": "completed", "reason": null, "time": "2026-12-01T09:20:00Z" },
      "conflict": null
    },
    {
      "id": "E03", "patch": { "id": "P03", "label": "Patch 03" },
      "record": null,
      "conflict": {
        "phone": { "state": "unresolved", "reason": "noFeedback", "time": "2026-12-01T09:44:00Z" },
        "cart": { "state": "completed", "reason": null, "time": "2026-12-01T09:44:00Z" }
      }
    }
  ]
}
```

- `record`: the agreed data. It is `null` when the cart and the phone disagree, and `conflict` then holds both versions. The server never picks one.
- `patch`: `null` when the spot was not marked.
- `reason`: `cropClose`, `baseHidden`, `declined`, `timeout`, `paused`, `linkLost`, `stopped`, `noFeedback`, `toolFault`, or `null`.

## Example: `GET /fields/F01/visits?page=1`

```json
{
  "items": [
    {
      "id": "V02", "time": "2026-12-15T09:25:00Z", "matched": false, "outcome": null,
      "patch": { "id": "P02", "label": "Patch 02", "treatedAt": "2026-12-01T09:31:00Z" }
    }
  ],
  "hasMore": false
}
```

Send unmatched visits too. The dashboard lists them and keeps them out of the totals.

## For the database

- Fetch the visits of all patches in one query, not one query per patch.
- Indexes: `patches(field_id)`, `visits(patch_id, time)`, `sessions(field_id, started_at)`, `events(session_id)`.
- Event IDs are unique. If the same ID arrives with different data, keep both versions and report a conflict.
