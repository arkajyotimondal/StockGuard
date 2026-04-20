import { db } from './firebaseConfig';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';

const COLLECTION = 'profiles';

export const profileService = {
  // Get profile by UID
  getProfile: async (uid) => {
    const docRef = doc(db, COLLECTION, uid);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data();
    }
    return null;
  },

  // Create or update profile
  upsertProfile: async (uid, data) => {
    const docRef = doc(db, COLLECTION, uid);
    await setDoc(docRef, {
      ...data,
      uid,
      updatedAt: new Date().toISOString(),
    }, { merge: true });
  },

  // Partial update
  updateProfile: async (uid, data) => {
    const docRef = doc(db, COLLECTION, uid);
    await updateDoc(docRef, {
      ...data,
      updatedAt: new Date().toISOString(),
    });
  },

  // Toggle Connection
  toggleConnection: async (ownUid, targetUid, isConnecting) => {
    const docRef = doc(db, COLLECTION, ownUid);
    const snap = await getDoc(docRef);
    if (!snap.exists()) return;
    
    let connections = snap.data().connections || [];
    if (isConnecting) {
      if (!connections.includes(targetUid)) connections.push(targetUid);
    } else {
      connections = connections.filter(id => id !== targetUid);
    }
    
    await updateDoc(docRef, { connections });
  },

  // Delete profile
  deleteProfile: async (uid) => {
    const docRef = doc(db, COLLECTION, uid);
    await deleteDoc(docRef);
  }
};
