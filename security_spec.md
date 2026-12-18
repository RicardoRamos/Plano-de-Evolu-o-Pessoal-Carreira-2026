# Security Specification — Hub Estratégico (Firestore RBAC)

## 1. Data Invariants
1. **Default Deny**: Every unmatched path is denied (`allow read, write: if false;`).
2. **Verified Identity Mandate**: All non-admin writes require `request.auth != null && request.auth.token.email_verified == true`.
3. **PII Isolation**: `users/{userId}` and `accessRequests/{requestId}` contain email/phone PII. Non-admins may ONLY `get` their own document (`userId == request.auth.uid`), never `get` another user's document and never `list` the collection.
4. **No Self-Approval / No Role Escalation**:
   - On `users/{userId}` create, a regular user MUST supply `uid == request.auth.uid`, `status == 'pending'`, `role == 'user'`, `notes == ''`, and exact server timestamps (`createdAt == request.time`, `updatedAt == request.time`).
   - On `users/{userId}` update, a regular user may ONLY change `displayName` and `updatedAt` (with `updatedAt == request.time`). Only `isAdmin()` may modify `status` (`pending` / `approved` / `blocked`) or `notes`.
5. **Access Request Integrity**:
   - A regular user may create `accessRequests/{requestId}` ONLY when `requestId == request.auth.uid`, `uid == request.auth.uid`, `email == request.auth.token.email`, `status == 'pending'`, and exact server timestamps.
   - A regular user may update their own `accessRequests/{requestId}` ONLY while `existing().status == 'pending'` and ONLY for `['name', 'whatsapp', 'interest', 'message', 'updatedAt']`. Once `approved` or `rejected` (terminal for non-admins), non-admins cannot modify the request.
6. **Bootstrapped Admin Safety**: `isAdmin()` checks `isSignedIn() && request.auth.token.email_verified == true` AND (`request.auth.token.email == 'ricardoramos021@gmail.com'` OR `exists(/databases/$(database)/documents/admins/$(request.auth.uid))`). Unverified emails are always rejected.
7. **Global Lock Policy Configuration (`/appSettings/accessPolicy`)**: Contains strictly 8 boolean lock flags + `updatedAt` server timestamp (zero PII). Public `get` is permitted ONLY for `settingId == 'accessPolicy'` so visitors receive live lock rules; `list` and `delete` are denied; `create` and `update` are strictly admin-only with exact schema and `request.time` validation.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Self-Approval on Create**: Regular user creates `users/{uid}` with `status: "approved"`.
2. **Role Escalation on Create**: Regular user creates `users/{uid}` with `role: "admin"`.
3. **Shadow Field Injection**: Regular user creates `users/{uid}` with extra ghost field `isVerified: true`, or admin/user writes extra ghost field on `appSettings/accessPolicy`.
4. **Self-Approval on Update**: Regular user updates own `users/{uid}` setting `status: "approved"`.
5. **Immutable Field Tampering**: Regular user updates own `users/{uid}` altering `createdAt` or `uid`.
6. **Client Timestamp Spoofing**: Regular user creates `accessRequests/{uid}` with a forged past `createdAt` (`!= request.time`).
7. **PII Snooping (`get`)**: Authenticated user A calls `get` on `users/{userB}` or `accessRequests/{userB}`.
8. **PII Collection Scraping (`list`)**: Authenticated non-admin user calls `list` on `users`, `accessRequests`, or `appSettings`.
9. **Spoofed Admin Email (Unverified)**: Attacker with `email: "ricardoramos021@gmail.com"` and `email_verified: false` tries to list `users` or overwrite `appSettings/accessPolicy`.
10. **Terminal State Bypass**: Regular user attempts to update `accessRequests/{uid}` after admin marked `status: "rejected"`.
11. **Resource / ID Poisoning**: User attempts to write `users/{invalid id with spaces or >128 chars}`, `appSettings/arbitraryDoc`, or a 10KB `message` string (`> 500` chars).
12. **Admin Registry & Policy Tampering**: Non-admin user attempts to create `admins/{ownUid}` or modify `appSettings/accessPolicy` to unlock modules for themselves.
