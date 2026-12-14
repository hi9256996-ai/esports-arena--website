import { auth } from './config';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

/**
 * Structured Firestore error wrapper required for security-rule and permission diagnostics.
 */
export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid ?? null,
      email: auth.currentUser?.email ?? null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
      tenantId: auth.currentUser?.tenantId ?? null,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

/**
 * Translates raw Firebase Auth and Firestore errors into clear user-facing copy.
 */
export function getFriendlyFirebaseError(error: unknown): string {
  const raw = error instanceof Error ? error.message : String(error);
  const lower = raw.toLowerCase();

  if (lower.includes('already registered')) return raw;
  if (lower.includes('quota exceeded')) {
    return 'Firestore daily free-tier quota exceeded. Quota resets at midnight Pacific time.';
  }
  if (lower.includes('permission-denied') || lower.includes('missing or insufficient permissions')) {
    return 'Permission denied by Firestore security rules. Please ensure you are signed in with the required account permissions.';
  }
  if (lower.includes('client is offline') || lower.includes('unavailable') || lower.includes('network-request-failed')) {
    return 'Unable to reach Firebase servers. Please check your internet connection and retry.';
  }
  if (lower.includes('auth/popup-closed-by-user')) {
    return 'Sign-in popup was closed before completing authentication.';
  }
  if (lower.includes('auth/popup-blocked')) {
    return 'Browser blocked the Google sign-in popup. Please allow popups for this site and try again.';
  }
  if (lower.includes('failed-precondition') || lower.includes('requires an index')) {
    return 'Firestore query requires an index or precondition. Check console logs for details.';
  }

  // If JSON-wrapped FirestoreErrorInfo, unpack inner message cleanly
  try {
    const parsed = JSON.parse(raw) as Partial<FirestoreErrorInfo>;
    if (parsed.error) {
      return getFriendlyFirebaseError(parsed.error);
    }
  } catch {
    // not JSON
  }

  return raw || 'An unexpected Firebase error occurred.';
}
