import React from 'react';
import { MapPin, Zap } from 'lucide-react';

const MatchCard = ({ profile, onConnect, isConnected }) => {
  return (
    <div className="noir-card flex flex-col group relative overflow-hidden h-full">
      {/* Background Gradient Detail */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-foreground/5 blur-3xl rounded-full -mr-16 -mt-16 group-hover:bg-foreground/10 transition-all duration-700" />
      
      <div className="flex-1 space-y-6">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="text-2xl tracking-tighter uppercase font-bold">{profile.name}</h3>
            <p className="text-muted text-[10px] tracking-[0.2em] uppercase mt-1">{profile.role}</p>
          </div>
          <div className="bg-foreground text-background px-2 py-1 text-[8px] font-bold tracking-widest uppercase">
            Signal
          </div>
        </div>

        <div className="space-y-4">
          <p className="text-sm leading-relaxed text-muted-foreground line-clamp-3 italic">
            "{profile.bio}"
          </p>
          
          <div className="flex flex-wrap gap-2">
            {profile.interests?.map((interest, idx) => (
              <span key={idx} className="border border-border px-2 py-1 text-[8px] tracking-widest uppercase text-muted group-hover:border-muted transition-colors">
                {interest}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-8 pt-6 border-t border-border flex justify-between items-center">
        <div className="flex items-center gap-2 text-muted">
          <MapPin size={12} />
          <span className="text-[10px] uppercase tracking-widest">{profile.location || 'GLOBAL'}</span>
        </div>
        
        <button 
          onClick={() => onConnect(profile.uid)}
          className={`flex items-center gap-2 transition-colors uppercase text-[10px] tracking-widest font-bold ${
            isConnected ? 'text-muted hover:text-red-500' : 'text-foreground hover:text-muted'
          }`}
        >
          {isConnected ? (
            <>Disconnect <X size={12} /></>
          ) : (
            <>Connect <Zap size={12} fill="currentColor" /></>
          )}
        </button>
      </div>
    </div>
  );
};

export default React.memo(MatchCard);
