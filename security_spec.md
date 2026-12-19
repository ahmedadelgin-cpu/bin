# Security Specification — Abu Kayan Coffee Roastery (`mill.html` & Storefront)

## 1. Data Invariants
1. **Owner-Only PII Access**: `/orders/{orderId}` contains customer PII (`customerName`, `customerPhone`, `customerAddress`, `addressDetails`). Only the verified Google account `ahmed.adelgin@gmail.com` (`request.auth != null && request.auth.token.email_verified == true && request.auth.token.email.lower() == 'ahmed.adelgin@gmail.com'`) can `get`, `list`, `update`, or `delete` documents in `/orders`.
2. **PII-Free Tracking Mirror**: `/order_status/{orderId}` contains strictly non-PII status fields (`orderId`, `status`, `millNotes`, `deliveryType`, `purchaseType`, `itemCount`, `totalGrams`, `total`, `createdAt`, `updatedAt`). Customers can `get` only a single document by exact `orderId` matching `^AK-[0-9]{6}$`. Public `list` is forbidden.
3. **Atomic Creation**: Creating `/orders/{orderId}` requires `existsAfter(/databases/$(database)/documents/order_status/$(orderId))`, and creating `/order_status/{orderId}` requires `existsAfter(/databases/$(database)/documents/orders/$(orderId))`, ensuring both documents stay strictly synchronized.
4. **Initial Status & Timestamps**: New orders created by customers MUST start at `status == 'جديد في الانتظار'`, `millNotes == ''`, and `createdAt == request.time && updatedAt == request.time`.
5. **Bounded Payloads & Strict Keys**: Every string field has explicit `.size()` bounds; `items` is strictly bounded (`1 <= items.size() <= 40`); `hasAll`/`hasOnly` forbid shadow fields on creation and `affectedKeys().hasOnly(...)` guards updates.

## 2. The "Dirty Dozen" Attack Payloads (All Must Fail with `PERMISSION_DENIED`)
1. Unauthenticated `list` on `/orders` (PII scraping).
2. Unauthenticated `get` on `/orders/AK-123456` (PII leak).
3. Signed-in non-owner Google user (`attacker@gmail.com`) `list` or `get` on `/orders`.
4. Spoofed owner email (`ahmed.adelgin@gmail.com`) with `email_verified: false`.
5. Unauthenticated `list` on `/order_status` (order enumeration).
6. Creating `/orders/AK-123456` with shadow field `{ isAdmin: true }`.
7. Creating `/orders/AK-123456` with spoofed initial status `'تم التسليم'`.
8. Creating `/orders/AK-123456` with non-empty `millNotes` injected by customer.
9. Creating `/orders/INVALID_ID` violating `^AK-[0-9]{6}$` (ID poisoning).
10. Creating `/orders/AK-123456` with `createdAt` set to a client-chosen past date instead of `request.time`.
11. Creating `/orders/AK-123456` with `items` length `> 40` or empty `items: []`.
12. Non-owner attempting `update` or `delete` on `/order_status/AK-123456` (tampering with tracking notes/status).

## 3. Verification Matrix
- `DRAFT_firestore.rules` linted with `@firebase/eslint-plugin-security-rules`.
- Finalized `firestore.rules` deployed via `fax.DeployRules`.
- Manual Red Team audit performed on every `allow` branch (see comments in `firestore.rules`).
