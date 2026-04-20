import { useState, useEffect, useMemo } from 'react';
import { collection, query, onSnapshot, where, orderBy } from 'firebase/firestore';
import { db } from '../services/firebaseConfig';
import { useAuth } from '../context/AuthContext';

export const useFetchProfiles = (filters = {}) => {
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { currentUser } = useAuth();

  useEffect(() => {
    if (!currentUser) return;

    // Pulse Algorithm: Fetch all profiles except the current user
    const q = query(
      collection(db, "profiles"),
      where("uid", "!=", currentUser.uid)
      // Note: Firebase requires an index for inequality + other filters
      // For now, we fetch and filter in-memory to demonstrate useMemo optimization
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const profileData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setProfiles(profileData);
      setLoading(false);
    }, (err) => {
      setError(err.message);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [currentUser]);

  // Demonstration of useMemo for filtering/sorting profiles
  const filteredProfiles = useMemo(() => {
    let result = [...profiles];
    
    if (filters.interest) {
      result = result.filter(p => 
        p.interests?.some(i => i.toLowerCase().includes(filters.interest.toLowerCase()))
      );
    }

    if (filters.search) {
      const term = filters.search.toLowerCase();
      result = result.filter(p => 
        p.name?.toLowerCase().includes(term) || 
        p.role?.toLowerCase().includes(term) ||
        p.bio?.toLowerCase().includes(term)
      );
    }

    return result;
  }, [profiles, filters]);

  return { profiles: filteredProfiles, loading, error };
};
