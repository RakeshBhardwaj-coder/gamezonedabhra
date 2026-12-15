# GameZone Firestore Security Specification (Phase 0)

## 1. Data Invariants
- `/users/{userId}` documents belong exclusively to the authenticated user (`request.auth.uid == userId`), or may be read by the verified Owner (`rb610883@gmail.com` with `email_verified == true`).
- `/siteConfig/{configId}`, `/games/{gameId}`, and `/adSlots/{slotId}` are publicly readable (`get` and bounded `list`) so visitors see live content, games, and ad slots, while ALL writes (`create`, `update`, `delete`) require `isOwnerAdmin()` (`request.auth.token.email == 'rb610883@gmail.com' && request.auth.token.email_verified == true`).
- All document IDs must match `^[a-zA-Z0-9_\\-]+$` and `<= 128` chars.
- Every string field enforces strict `.size()` bounds and every object enforces exact `keys().hasAll(...)` + `keys().hasOnly(...)`.
- All timestamps (`createdAt`, `updatedAt`) are verified against server `request.time`; `createdAt` and `uid` are immutable after creation.

## 2. Dirty Dozen Attack Payloads (Expected: `PERMISSION_DENIED`)
1. Unauthenticated user reading `/users/u1`.
2. Non-owner user `u2` reading `/users/u1` (cross-user PII leak).
3. Non-owner user `u2` listing `/users` collection.
4. User spoofing `email: "rb610883@gmail.com"` without `email_verified == true` attempting to write `/siteConfig/main`.
5. Authenticated regular user attempting to create or update `/games/hack` or `/adSlots/top_banner`.
6. Owner writing `/siteConfig/main` with shadow field `extraFlag: true`.
7. Owner writing `/games/g1` with oversized `description` (> 1000 chars) or non-matching `id`.
8. Owner updating `/games/g1` while mutating `createdAt`.
9. User creating `/users/u1` with spoofed `uid: "u2"` or shadow `isAdmin: true`.
10. User creating `/users/u1` with client-forged `createdAt != request.time`.
11. Owner writing `/adSlots/top_banner` with `slotId != "top_banner"`.
12. Accessing any undeclared collection (e.g., `/secrets/key`) via global catch-all deny.
