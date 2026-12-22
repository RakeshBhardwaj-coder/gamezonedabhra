# GameZone Firestore Security Specification (Phase 0)

## 1. Data Invariants
- `/users/{userId}` documents belong exclusively to the authenticated user (`request.auth.uid == userId`), or may be read/updated by an Owner (`isOwnerAdmin()`).
- Every `/users/{userId}` document includes `role` restricted strictly to `'user'` or `'owner'`.
- Users cannot self-assign `role: 'owner'` on creation or escalate their own `role` on update (only the bootstrapped verified owner email `rb610883@gmail.com` or an existing verified `'owner'` can hold/manage owner privileges).
- `/siteConfig/{configId}`, `/games/{gameId}`, and `/adSlots/{slotId}` are publicly readable (`get` and bounded `list`) so visitors see live content, games, and ad slots, while ALL writes (`create`, `update`, `delete`) require `isOwnerAdmin()` (`request.auth.token.email_verified == true` AND either bootstrapped owner email `rb610883@gmail.com` OR `/users/{uid}.data.role == 'owner'`).
- All document IDs must match `^[a-zA-Z0-9_\\-]+$` and `<= 128` chars.
- Every string field enforces strict `.size()` bounds and every object enforces exact `keys().hasAll(...)` + `keys().hasOnly(...)`.
- All timestamps (`createdAt`, `updatedAt`) are verified against server `request.time`; `createdAt` and `uid` are immutable after creation (with safe legacy-field normalization allowed only for verified owners on `/games`, `/siteConfig`, and `/adSlots`, and one-time `role` backfill for existing `/users` docs missing `role`).

## 2. Dirty Dozen Attack Payloads (Expected: `PERMISSION_DENIED`)
1. Unauthenticated user reading `/users/u1`.
2. Non-owner user `u2` reading `/users/u1` (cross-user PII leak).
3. Non-owner user `u2` listing `/users` collection.
4. User spoofing `email: "rb610883@gmail.com"` without `email_verified == true` attempting to write `/siteConfig/main`.
5. Authenticated regular user (`role: 'user'`) attempting to create or update `/games/hack` or `/adSlots/top_banner`.
6. Owner writing `/siteConfig/main` with shadow field `extraFlag: true`.
7. Owner writing `/games/g1` with oversized `description` (> 1000 chars) or non-matching `id`.
8. Owner updating `/games/g1` while mutating an existing `createdAt`.
9. User creating `/users/u1` with `role: "owner"`, spoofed `uid: "u2"`, or shadow `isAdmin: true`.
10. Regular user updating `/users/u1` to escalate `role: "user"` -> `"owner"`.
11. User creating `/users/u1` with invalid `role: "superadmin"` or client-forged `createdAt != request.time`.
12. Accessing any undeclared collection (e.g., `/secrets/key`) via global catch-all deny.
