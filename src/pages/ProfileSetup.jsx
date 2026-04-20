import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { profileService } from '../services/profileService';

export default function ProfileSetup() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [profile, setProfile] = useState({
    bio: '',
    interests: '',
    role: '',
    location: '',
  });

  const handleChange = (e) => {
    setProfile({ ...profile, [e.target.id]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!profile.bio || !profile.role) {
      return setError('BIO AND ROLE ARE MANDATORY SIGNALS.');
    }

    try {
      setLoading(true);
      setError('');
      // Convert comma-separated interests to array
      const interestsArray = profile.interests.split(',').map(i => i.trim()).filter(i => i);
      
      await profileService.upsertProfile(currentUser.uid, {
        ...profile,
        name: currentUser.displayName,
        email: currentUser.email,
        interests: interestsArray,
        setupComplete: true
      });
      
      navigate('/dashboard');
    } catch (err) {
      setError('FAILED TO INITIALIZE PROFILE. SYSTEM ERROR.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen p-8 flex flex-col items-center justify-center">
      <div className="noir-card w-full max-w-2xl">
        <h1 className="text-3xl md:text-5xl uppercase tracking-[0.2em] mb-4 font-display">Profile Setup</h1>
        <p className="text-muted text-xs uppercase tracking-widest mb-12 border-b border-border pb-4">
          Establish your creative signal within the network.
        </p>

        {error && (
          <div className="bg-red-500/10 border border-red-500/50 text-red-500 text-xs p-4 mb-8 tracking-widest">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <div className="flex flex-col gap-2 md:col-span-1">
            <label className="text-[10px] text-muted uppercase tracking-widest">Professional Role</label>
            <input 
              id="role"
              placeholder="e.g. VISUAL ARCHITECT"
              className="noir-input" 
              value={profile.role}
              onChange={handleChange}
              required
            />
          </div>

          <div className="flex flex-col gap-2 md:col-span-1">
            <label className="text-[10px] text-muted uppercase tracking-widest">Base Location</label>
            <input 
              id="location"
              placeholder="e.g. TOKYO, JP"
              className="noir-input" 
              value={profile.location}
              onChange={handleChange}
            />
          </div>

          <div className="flex flex-col gap-2 md:col-span-2">
            <label className="text-[10px] text-muted uppercase tracking-widest">Interests / Signals (COMMA SEPARATED)</label>
            <input 
              id="interests"
              placeholder="MINIMALISM, PHOTOGRAPHY, WEB3"
              className="noir-input" 
              value={profile.interests}
              onChange={handleChange}
            />
          </div>

          <div className="flex flex-col gap-2 md:col-span-2">
            <label className="text-[10px] text-muted uppercase tracking-widest">Brief Manifest / Bio</label>
            <textarea 
              id="bio"
              rows={4}
              placeholder="Tell us about your creative philosophy..."
              className="noir-input resize-none" 
              value={profile.bio}
              onChange={handleChange}
              required
            />
          </div>

          <div className="md:col-span-2 mt-4">
            <button 
              type="submit" 
              disabled={loading}
              className="noir-button w-full"
            >
              {loading ? 'CALIBRATING...' : 'ESTABLISH CONNECTION'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
