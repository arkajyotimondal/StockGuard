import { useState, useCallback } from 'react';
import { 
  db 
} from '../services/firebaseConfig';
import { 
  doc, 
  setDoc, 
  getDoc, 
  updateDoc, 
  deleteDoc, 
  collection, 
  addDoc,
  query,
  getDocs,
  where
} from 'firebase/firestore';

export const useFirestore = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Set or create a document with specific ID
  const setDocument = useCallback(async (coll, id, data) => {
    setLoading(true);
    setError(null);
    try {
      await setDoc(doc(db, coll, id), data, { merge: true });
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Get a specific document
  const getDocument = useCallback(async (coll, id) => {
    setLoading(true);
    setError(null);
    try {
      const docSnap = await getDoc(doc(db, coll, id));
      if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() };
      }
      return null;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Update a document
  const updateDocument = useCallback(async (coll, id, data) => {
    setLoading(true);
    setError(null);
    try {
      await updateDoc(doc(db, coll, id), data);
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Delete a document
  const deleteDocument = useCallback(async (coll, id) => {
    setLoading(true);
    setError(null);
    try {
      await deleteDoc(doc(db, coll, id));
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Add document with auto ID
  const addDocument = useCallback(async (coll, data) => {
    setLoading(true);
    setError(null);
    try {
      const docRef = await addDoc(collection(db, coll), data);
      return docRef.id;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    error,
    setDocument,
    getDocument,
    updateDocument,
    deleteDocument,
    addDocument
  };
};
