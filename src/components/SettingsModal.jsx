import React, { useState } from 'react';
import { X, Trash2, Save } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { profileService } from '../services/profileService';

export default function SettingsModal({ isOpen, onClose, initialProfile }) {
  const { currentUser, logout } = useAuth();
  const [profile, setProfile] = useState(initialProfile || {});
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      await profileService.updateProfile(currentUser.uid, profile);
      onClose();
    } catch (err) {
      alert("FAILED TO UPDATE SIGNAL.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm("ARE YOU SURE YOU WANT TO ERASE YOUR SIGNAL? THIS ACTION IS PERMANENT.")) {
      try {
        setLoading(true);
        await profileService.deleteProfile(currentUser.uid);
        await logout();
        window.location.href = '/login';
      } catch (err) {
        alert("FAILURE TO ERASE. SYSTEM COHESION ERROR.");
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/90 backdrop-blur-sm">
      <div className="noir-card w-full max-w-xl relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-muted hover:text-foreground"><X size={20} /></button>
        
        <h2 className="text-2xl uppercase tracking-tighter mb-8 font-bold border-b border-border pb-4">Signal Settings</h2>
        
        <form onSubmit={handleSave} className="space-y-6">
          <div className="flex flex-col gap-2">
            <label className="text-[10px] text-muted uppercase tracking-widest">Role</label>
            <input 
              value={profile.role || ''}
              onChange={(e) => setProfile({...profile, role: e.target.value})}
              className="noir-input"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-[10px] text-muted uppercase tracking-widest">Bio</label>
            <textarea 
              value={profile.bio || ''}
              onChange={(e) => setProfile({...profile, bio: e.target.value})}
              className="noir-input resize-none"
              rows={3}
            />
          </div>

          <div className="flex gap-4 pt-6">
            <button 
              type="submit" 
              disabled={loading}
              className="noir-button flex-1 flex items-center justify-center gap-2"
            >
              <Save size={14} /> SAVE CHANGES
            </button>
            
            <button 
              type="button"
              onClick={handleDelete}
              disabled={loading}
              className="border border-red-900/50 text-red-500 px-6 hover:bg-red-950/20 transition-all uppercase text-[10px] tracking-widest font-bold"
            >
              <Trash2 size={14} />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
