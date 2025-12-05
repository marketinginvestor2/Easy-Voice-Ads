import React from 'react';
import { VoiceOption, VOICES, VoiceGender } from '../types';
import { Mic, User } from 'lucide-react';

interface VoiceSelectorProps {
  selectedVoiceId: string;
  onSelect: (voiceId: string) => void;
  disabled?: boolean;
}

const VoiceSelector: React.FC<VoiceSelectorProps> = ({ selectedVoiceId, onSelect, disabled }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {VOICES.map((voice) => (
        <button
          key={voice.id}
          onClick={() => onSelect(voice.id)}
          disabled={disabled}
          className={`
            relative p-4 rounded-xl border-2 text-left transition-all duration-200 shadow-sm
            ${selectedVoiceId === voice.id 
              ? 'border-indigo-500 bg-indigo-50 shadow-md shadow-indigo-100' 
              : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
            }
            ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
          `}
        >
          <div className="flex items-center justify-between mb-2">
            <div className={`
              p-2 rounded-lg 
              ${selectedVoiceId === voice.id ? 'bg-indigo-500 text-white' : 'bg-slate-100 text-slate-500'}
            `}>
              {voice.gender === VoiceGender.Male ? <User size={20} /> : <User size={20} className="transform rotate-180" />} {/* Simple distinction */}
            </div>
            {selectedVoiceId === voice.id && (
              <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">Selected</span>
            )}
          </div>
          <h3 className={`text-lg font-semibold ${selectedVoiceId === voice.id ? 'text-indigo-900' : 'text-slate-900'}`}>
            {voice.name}
          </h3>
          <p className={`text-sm mt-1 ${selectedVoiceId === voice.id ? 'text-indigo-700' : 'text-slate-500'}`}>
            {voice.description}
          </p>
        </button>
      ))}
    </div>
  );
};

export default VoiceSelector;