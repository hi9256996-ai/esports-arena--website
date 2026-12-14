/**
 * Phase 0 Security TDD Specification for Esports Arena Firestore Rules.
 * Covers all 12 adversarial ("Dirty Dozen") payloads from security_spec.md.
 * Run with Firebase Emulator Suite & @firebase/rules-unit-testing in CI/local emulator.
 */

export interface SecurityTestCase {
  id: number;
  name: string;
  actor: 'unauthenticated' | 'playerA' | 'playerB' | 'admin';
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED' | 'ALLOW';
}

export const DIRTY_DOZEN_SECURITY_TESTS: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Blocks player self-escalation into admin_users',
    actor: 'playerA',
    operation: 'create',
    path: 'admin_users/playerA',
    payload: { uid: 'playerA', email: 'a@test.com', displayName: 'Hacker', role: 'super_admin', active: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Blocks player self-assigning Verified status or admin role in users',
    actor: 'playerA',
    operation: 'create',
    path: 'users/playerA',
    payload: { uid: 'playerA', ign: 'Test', freeFireUid: '12345678', email: 'a@test.com', role: 'admin', status: 'Verified' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Blocks shadow ghost field on tournament registration',
    actor: 'playerA',
    operation: 'create',
    path: 'registrations/trn-ff-001_playerA',
    payload: { tournamentId: 'trn-ff-001', userId: 'playerA', status: 'Pending', isApproved: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Blocks non-deterministic registration ID used for duplicate registration bypass',
    actor: 'playerA',
    operation: 'create',
    path: 'registrations/random-dup-id',
    payload: { tournamentId: 'trn-ff-001', userId: 'playerA', status: 'Pending' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Blocks orphaned registration referencing non-existent tournament',
    actor: 'playerA',
    operation: 'create',
    path: 'registrations/fake-trn_playerA',
    payload: { tournamentId: 'fake-trn', userId: 'playerA', status: 'Pending' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Blocks cross-user PII read on /users/{playerB}',
    actor: 'playerA',
    operation: 'get',
    path: 'users/playerB',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Blocks unscoped list scraping on /registrations',
    actor: 'playerA',
    operation: 'list',
    path: 'registrations',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Blocks player modifying official tournament results',
    actor: 'playerA',
    operation: 'update',
    path: 'results/res-001',
    payload: { championName: 'Spoofed Squad' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Blocks player self-approving own registration status',
    actor: 'playerA',
    operation: 'update',
    path: 'registrations/trn-ff-001_playerA',
    payload: { status: 'Approved' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Blocks non-admin reading unreleased custom room credentials',
    actor: 'playerA',
    operation: 'get',
    path: 'rooms/trn-ff-001',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Blocks oversized string payload poisoning (>2KB applicantName)',
    actor: 'playerA',
    operation: 'create',
    path: 'registrations/trn-ff-001_playerA',
    payload: { tournamentId: 'trn-ff-001', userId: 'playerA', applicantName: 'A'.repeat(2048) },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Blocks backdated client timestamp on support ticket creation',
    actor: 'playerA',
    operation: 'create',
    path: 'support_reports/sup-bad-time',
    payload: { userId: 'playerA', createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
];
