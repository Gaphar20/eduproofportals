import {
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser,
  updateProfile,
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, googleProvider, db } from './firebase';
import { UserProfile } from '../types';

export const authService = {
  // Check for redirect result on app load
  checkRedirectResult: async (): Promise<UserProfile | null> => {
    try {
      const result = await getRedirectResult(auth);
      if (result && result.user) {
        return await syncUserDocument(result.user);
      }
      return null;
    } catch (error: any) {
      console.warn('Google redirect result error:', error);
      return null;
    }
  },

  // Sign in with Google
  signInWithGoogle: async (): Promise<UserProfile> => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      return await syncUserDocument(user);
    } catch (error: any) {
      console.error('Google Auth Error:', error);
      
      // If user closed popup intentionally
      if (error.code === 'auth/popup-closed-by-user') {
        throw new Error('Google sign-in was cancelled. Please try again.');
      }
      
      // If popup is blocked by browser/iframe or restricted environment
      if (
        error.code === 'auth/popup-blocked' ||
        error.code === 'auth/cancelled-popup-request' ||
        error.code === 'auth/operation-not-supported-in-this-environment'
      ) {
        try {
          await signInWithRedirect(auth, googleProvider);
          throw new Error('Redirecting to Google Sign-In...');
        } catch (redirectError: any) {
          throw new Error(
            'Google Sign-In popup was blocked by the browser. If viewing inside an iframe, please open the app in a new tab or use the Email/Demo login below.'
          );
        }
      }

      if (error.code === 'auth/unauthorized-domain') {
        throw new Error('This domain is not yet authorized in your Firebase Authentication console.');
      }

      throw new Error(mapAuthError(error.code || error.message));
    }
  },

  // Sign in with email and password
  signInWithEmail: async (email: string, password: string): Promise<UserProfile> => {
    try {
      const result = await signInWithEmailAndPassword(auth, email.trim(), password);
      return await syncUserDocument(result.user);
    } catch (error: any) {
      throw new Error(mapAuthError(error.code || error.message));
    }
  },

  // Register with email and password
  signUpWithEmail: async (email: string, password: string, name?: string): Promise<UserProfile> => {
    try {
      const result = await createUserWithEmailAndPassword(auth, email.trim(), password);
      if (name && auth.currentUser) {
        await updateProfile(auth.currentUser, { displayName: name });
      }
      return await syncUserDocument(result.user, name);
    } catch (error: any) {
      throw new Error(mapAuthError(error.code || error.message));
    }
  },

  // Sign out
  signOut: async (): Promise<void> => {
    try {
      await signOut(auth);
    } catch (error: any) {
      throw new Error('Failed to sign out. Please try again.');
    }
  },

  // Auth state listener
  onAuthStateChanged: (callback: (user: UserProfile | null) => void) => {
    return onAuthStateChanged(auth, async (user: FirebaseUser | null) => {
      if (user) {
        const profile = await getUserProfile(user.uid, user);
        callback(profile);
      } else {
        callback(null);
      }
    });
  },

  // Get current user profile
  getCurrentUser: (): FirebaseUser | null => {
    return auth.currentUser;
  },
};

// Sync user profile to Firestore
async function syncUserDocument(user: FirebaseUser, fallbackName?: string): Promise<UserProfile> {
  const displayName = user.displayName || fallbackName || (user.email ? user.email.split('@')[0] : 'Institution Admin');
  const institutionId = 'INST-WEB3B-2024';

  const profileData: UserProfile = {
    uid: user.uid,
    email: user.email,
    displayName,
    photoURL: user.photoURL || null,
    institutionId,
    role: 'admin',
  };

  try {
    const userRef = doc(db, 'users', user.uid);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
      await setDoc(userRef, {
        ...profileData,
        createdAt: new Date().toISOString(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    console.warn('Could not sync user profile to Firestore, proceeding with local profile:', err);
  }

  return profileData;
}

// Fetch user profile from Firestore or fallback
async function getUserProfile(uid: string, user: FirebaseUser): Promise<UserProfile> {
  try {
    const userRef = doc(db, 'users', uid);
    const userSnap = await getDoc(userRef);
    if (userSnap.exists()) {
      const data = userSnap.data();
      return {
        uid,
        email: user.email || data.email,
        displayName: user.displayName || data.displayName || (user.email ? user.email.split('@')[0] : 'Admin'),
        photoURL: user.photoURL || data.photoURL || null,
        institutionId: data.institutionId || 'INST-WEB3B-2024',
        role: data.role || 'admin',
      };
    }
  } catch {
    // If permission or offline, return local profile
  }

  return {
    uid,
    email: user.email,
    displayName: user.displayName || (user.email ? user.email.split('@')[0] : 'Admin'),
    photoURL: user.photoURL || null,
    institutionId: 'INST-WEB3B-2024',
    role: 'admin',
  };
}

// Friendly error message mapping
function mapAuthError(codeOrMsg: string): string {
  const msg = String(codeOrMsg || '').toLowerCase();
  
  if (msg.includes('auth/popup-closed-by-user')) {
    return 'Google sign-in popup was closed before finishing.';
  }
  if (msg.includes('auth/popup-blocked') || msg.includes('auth/cancelled-popup-request') || msg.includes('popup')) {
    return 'Sign-in popup was blocked by browser. Please allow popups or use 1-Click Demo Login.';
  }
  if (msg.includes('auth/unauthorized-domain')) {
    return 'This domain is not in your Firebase authorized domains list. Use 1-Click Instant Demo Login or open in a new tab.';
  }
  if (msg.includes('auth/operation-not-allowed')) {
    return 'Email/Password provider is not activated in Firebase. Please use Continue with Google or 1-Click Instant Demo Login.';
  }
  if (
    msg.includes('auth/invalid-credential') ||
    msg.includes('auth/wrong-password') ||
    msg.includes('auth/user-not-found')
  ) {
    return 'No registered account found with these credentials. Click "Register here" below to create one, or use 1-Click Instant Demo Sign-In.';
  }
  if (msg.includes('auth/email-already-in-use')) {
    return 'An account already exists with this email address. Please sign in instead.';
  }
  if (msg.includes('auth/weak-password')) {
    return 'Password is too weak. Please use at least 6 characters.';
  }
  if (msg.includes('auth/invalid-email')) {
    return 'Please enter a valid email address.';
  }
  if (msg.includes('auth/network-request-failed')) {
    return 'Network connection issue. Please check your connection and try again.';
  }
  return 'Authentication unsuccessful. Please try again or use 1-Click Instant Demo Sign-In.';
}
