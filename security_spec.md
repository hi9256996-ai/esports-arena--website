# Esports Arena — Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Server-Enforced Admin RBAC**: Only users verified in `/admin_users/{uid}` (with `active == true`) or the bootstrapped platform owner email (`email_verified == true`) can create, update, or delete documents in `tournaments`, `matches`, `rooms`, `results`, `leaderboard`, `announcements`, `app_settings`, `notifications`, and `admin_activity_logs`.
2. **Zero Self-Assigned Privileges**: A player registering in `/users/{uid}` MUST have `role == 'player'` and `status == 'Pending'` and cannot write to `/admin_users/{uid}` or escalate their role/stats.
3. **Duplicate Registration Prevention**: Every document in `/registrations/{registrationId}` MUST use deterministic ID `{tournamentId}_{userId}` (enforced via `registrationId == incoming().tournamentId + '_' + request.auth.uid`), ensuring a single account cannot register twice for the same tournament, and the referenced parent tournament must exist and be open for registration.
4. **PII Isolation**: `/users/{userId}`, `/registrations/{registrationId}`, and `/support_reports/{reportId}` contain user emails and Free Fire UIDs. Reads and list queries are strictly restricted to the owning user (`userId == request.auth.uid`) or an authorized admin.
5. **Room Credential Protection**: `/rooms/{roomId}` contains Custom Room ID and Password. Unreleased rooms (`released == false`) are strictly restricted to admins; released rooms are readable only by signed-in users who hold an existing registration for that tournament or by admins.
6. **Immutable Official Scoring & Terminal State Locking**: Players can never create, modify, or delete `/results` or `/leaderboard`. Once a tournament result reaches `publicationStatus == 'Published'` or a tournament reaches `status == 'Completed'`, non-admins have zero write paths.
7. **Temporal Integrity & Anti-Poisoning**: All `createdAt` / `updatedAt` / `submittedAt` fields written by players are validated against `request.time`, all string fields enforce explicit `.size()` bounds, all document IDs enforce `isValidId()`, and every write enforces `keys().hasAll(...)` / `keys().hasOnly(...)` or `affectedKeys().hasOnly(...)`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Self-Admin Escalation**: Player attempts `setDoc(/admin_users/{myUid}, { role: 'super_admin', active: true })` -> `PERMISSION_DENIED`.
2. **User Role Spoofing on Signup**: Player creates `/users/{myUid}` with `role: 'admin'` or `status: 'Verified'` -> `PERMISSION_DENIED`.
3. **Shadow Field Injection on Registration**: Player creates `/registrations/{trn}_{uid}` with ghost field `isApproved: true` -> `PERMISSION_DENIED`.
4. **Duplicate / Non-Deterministic Registration ID**: Player creates `/registrations/randomId123` to register twice for the same tournament -> `PERMISSION_DENIED`.
5. **Orphaned Registration**: Player registers for non-existent `tournamentId: 'fake-trn-999'` -> `PERMISSION_DENIED`.
6. **Cross-User PII Read**: Player A calls `getDoc(/users/{playerB_uid})` -> `PERMISSION_DENIED`.
7. **Unscoped List Scraping**: Player A calls `getDocs(collection(db, 'registrations'))` without filtering to `where('userId', '==', uid)` -> `PERMISSION_DENIED`.
8. **Player Tampering with Official Results**: Player attempts `updateDoc(/results/res-1, { championName: 'MyTeam' })` -> `PERMISSION_DENIED`.
9. **Player Modifying Own Registration Status**: Player attempts `updateDoc(/registrations/{trn}_{uid}, { status: 'Approved' })` -> `PERMISSION_DENIED`.
10. **Leaking Unreleased Room Password**: Non-admin attempts `getDoc(/rooms/trn-ff-001)` when `released == false` -> `PERMISSION_DENIED`.
11. **ID Poisoning / Oversized Payload**: Player submits a 2KB string in `applicantName` or invalid chars `../etc` in document ID -> `PERMISSION_DENIED`.
12. **Client Timestamp Spoofing**: Player creates a support ticket with backdated `createdAt` not matching `request.time` -> `PERMISSION_DENIED`.
