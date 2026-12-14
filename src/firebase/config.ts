import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type { FirebaseConnectionState } from '../types/esports';

export const BOOTSTRAPPED_ADMIN_EMAIL = 'hi9256996@gmail.com';

export function isFirebaseConfigured(): boolean {
  return Boolean(
    firebaseConfig &&
      firebaseConfig.apiKey &&
      firebaseConfig.projectId &&
      firebaseConfig.projectId !== 'remixed-project-id' &&
      firebaseConfig.firestoreDatabaseId
  );
}

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// CRITICAL: Explicitly pass firestoreDatabaseId from firebase-applet-config.json
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const FIREBASE_PROJECT_META = {
  projectId: firebaseConfig.projectId,
  firestoreDatabaseId: firebaseConfig.firestoreDatabaseId,
  authDomain: firebaseConfig.authDomain,
};

/**
 * Mandatory startup connectivity test against Firestore server.
 * Detects offline or misconfigured client states early.
 */
export async function testFirestoreConnection(): Promise<{
  state: FirebaseConnectionState;
  message: string;
}> {
  if (!isFirebaseConfigured()) {
    return {
      state: 'error',
      message: 'Firebase configuration is missing or incomplete.',
    };
  }
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return {
      state: 'connected',
      message: `Connected to Firestore (${firebaseConfig.projectId})`,
    };
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    if (msg.toLowerCase().includes('the client is offline') || msg.toLowerCase().includes('unavailable')) {
      console.error('Please check your Firebase configuration. Firestore client appears offline.');
      return {
        state: 'offline',
        message: 'Firestore client is offline. Check network connectivity or Firebase configuration.',
      };
    }
    // Permission errors or not-found still prove server reachability if not offline
    if (msg.toLowerCase().includes('permission') || msg.toLowerCase().includes('insufficient')) {
      return {
        state: 'error',
        message: 'Connected to Firestore, but security rules denied the connectivity check.',
      };
    }
    return {
      state: 'error',
      message: `Firestore connection check failed: ${msg}`,
    };
  }
}
