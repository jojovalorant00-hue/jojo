# Firestore Security Specification (`site_stats/stars`)

## 1. Data Invariants
1. Only the singleton document `/site_stats/stars` is readable (`get`) or writable (`create`, `update`) by visitors; no other collections or document IDs are exposed.
2. `list` and `delete` operations are unconditionally denied.
3. Initial document creation (`create`) must set `count == 1`, exact keys `['count', 'updatedAt']`, and `updatedAt == request.time`.
4. Subsequent updates (`update`) may only change `['count', 'updatedAt']`, must satisfy `count is int && count >= 0`, `updatedAt == request.time`, and step strictly by `+1` or `-1` relative to `existing().count`.
5. Zero PII is stored or exposed in `/site_stats/stars`.

## 2. Adversarial Payloads ("Dirty Dozen")
1. `{ "count": 9999, "updatedAt": "serverTimestamp" }` on create (fails `count == 1`).
2. `{ "count": 500, "updatedAt": "serverTimestamp" }` on update from `10` (fails `+1/-1` step invariant).
3. `{ "count": -1, "updatedAt": "serverTimestamp" }` on update from `0` (fails `count >= 0`).
4. `{ "count": 1.5, "updatedAt": "serverTimestamp" }` (fails `count is int`).
5. `{ "count": 2, "updatedAt": "2026-01-01T00:00:00Z" }` (fails `updatedAt == request.time`).
6. `{ "count": 2, "updatedAt": "serverTimestamp", "isAdmin": true }` (fails `keys().hasOnly` / shadow field check).
7. `{ "count": 2 }` missing `updatedAt` (fails `keys().hasAll`).
8. Writing to `/site_stats/other_doc` (fails `statId == 'stars'`).
9. Writing to `/site_stats/${"a".repeat(200)}` (fails `isValidId`).
10. Listing `/site_stats` collection (fails `allow list: if false`).
11. Deleting `/site_stats/stars` (fails `allow delete: if false`).
12. Writing to arbitrary collection `/users/hacker` (fails catch-all deny).
