import React, { useState, useEffect } from 'react';
import { Mic2, Wand2, History, Trash2, AlertCircle, Volume2 } from 'lucide-react';
import { generateVoiceover } from './services/geminiService';
import VoiceSelector from './components/VoiceSelector';
import AudioPlayer from './components/AudioPlayer';
import { GeneratedAudio, VOICES } from './types';

const MAX_CHARS = 1000;

function App() {
  const [text, setText] = useState('');
  const [selectedVoiceId, setSelectedVoiceId] = useState(VOICES[0].id);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<GeneratedAudio[]>([]);
  const [activeAudio, setActiveAudio] = useState<GeneratedAudio | null>(null);

  // Clean up blob URLs when history items are removed or app unmounts
  useEffect(() => {
    return () => {
      history.forEach(item => URL.revokeObjectURL(item.audioUrl));
    };
  }, []);

  const handleGenerate = async () => {
    if (!text.trim()) return;
    
    setIsGenerating(true);
    setError(null);
    setActiveAudio(null);

    try {
      const wavBlob = await generateVoiceover(text, selectedVoiceId);
      const audioUrl = URL.createObjectURL(wavBlob);
      
      const newItem: GeneratedAudio = {
        id: crypto.randomUUID(),
        text: text,
        voiceId: selectedVoiceId,
        audioUrl: audioUrl,
        createdAt: Date.now(),
      };

      setHistory(prev => [newItem, ...prev]);
      setActiveAudio(newItem);
    } catch (err: any) {
      setError(err.message || "Failed to generate voiceover. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDelete = (id: string) => {
    setHistory(prev => {
      const itemToDelete = prev.find(item => item.id === id);
      if (itemToDelete) {
        URL.revokeObjectURL(itemToDelete.audioUrl);
      }
      return prev.filter(item => item.id !== id);
    });
    if (activeAudio?.id === id) {
      setActiveAudio(null);
    }
  };

  const handleSelectFromHistory = (item: GeneratedAudio) => {
    setActiveAudio(item);
    // Optional: Load text back into editor?
    // setText(item.text);
    // setSelectedVoiceId(item.voiceId);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 selection:bg-indigo-500/30">
      
      {/* Header */}
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white shadow-lg shadow-indigo-600/20">
              <Mic2 size={20} />
            </div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-indigo-700 to-slate-700 bg-clip-text text-transparent">
              Easy Voice Ads
            </h1>
          </div>
          <div className="text-xs font-mono text-slate-400">
            Powered by Gemini 2.5 Flash
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Input & Controls */}
        <div className="lg:col-span-7 space-y-8">
          
          {/* Script Input */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-slate-500 uppercase tracking-wider">
                Script
              </label>
              <span className={`text-xs font-mono ${text.length > MAX_CHARS ? 'text-red-500' : 'text-slate-400'}`}>
                {text.length}/{MAX_CHARS}
              </span>
            </div>
            <div className="relative group">
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value.slice(0, MAX_CHARS))}
                placeholder="Enter your text here to convert to speech..."
                className="w-full h-48 bg-white border-2 border-slate-200 rounded-xl p-4 text-lg leading-relaxed resize-none focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all placeholder:text-slate-400 text-slate-800 shadow-sm"
                disabled={isGenerating}
              />
            </div>
          </section>

          {/* Voice Selection */}
          <section className="space-y-3">
            <label className="text-sm font-medium text-slate-500 uppercase tracking-wider">
              Select Voice
            </label>
            <VoiceSelector 
              selectedVoiceId={selectedVoiceId} 
              onSelect={setSelectedVoiceId} 
              disabled={isGenerating}
            />
          </section>

          {/* Error Message */}
          {error && (
            <div className="p-4 bg-red-50 border border-red-100 rounded-lg flex items-center gap-3 text-red-600">
              <AlertCircle size={20} className="shrink-0" />
              <p className="text-sm">{error}</p>
            </div>
          )}

          {/* Generate Button */}
          <button
            onClick={handleGenerate}
            disabled={isGenerating || !text.trim()}
            className={`
              w-full py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-3 transition-all
              ${isGenerating || !text.trim()
                ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-600/25 hover:shadow-indigo-600/30 hover:scale-[1.02] active:scale-[0.98]'
              }
            `}
          >
            {isGenerating ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Generating Audio...
              </>
            ) : (
              <>
                <Wand2 size={20} />
                Generate Voiceover
              </>
            )}
          </button>
        </div>

        {/* Right Column: Output & History */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Active Result Card */}
          {activeAudio ? (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
               <div className="flex items-center justify-between mb-3">
                  <label className="text-sm font-medium text-indigo-600 uppercase tracking-wider flex items-center gap-2">
                    <Volume2 size={16} />
                    Current Result
                  </label>
                  <span className="text-xs bg-indigo-50 text-indigo-700 px-2 py-1 rounded-full border border-indigo-100 font-medium">
                     {VOICES.find(v => v.id === activeAudio.voiceId)?.name}
                  </span>
               </div>
               <AudioPlayer 
                  audioUrl={activeAudio.audioUrl} 
                  fileName={`easy-voice-ads-${activeAudio.id.slice(0, 8)}`} 
               />
               <div className="mt-4 p-4 bg-white rounded-lg border border-slate-200 shadow-sm">
                  <p className="text-sm text-slate-600 italic line-clamp-3">
                    "{activeAudio.text}"
                  </p>
               </div>
            </div>
          ) : (
            <div className="bg-slate-100 border-2 border-dashed border-slate-300 rounded-xl p-8 flex flex-col items-center justify-center text-center space-y-4 h-[300px]">
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center text-slate-400 shadow-sm">
                <Volume2 size={32} />
              </div>
              <div>
                <h3 className="text-lg font-medium text-slate-700">Ready to Generate</h3>
                <p className="text-sm text-slate-500 max-w-[200px] mx-auto mt-1">
                  Select a voice and enter your script to create professional audio.
                </p>
              </div>
            </div>
          )}

          {/* History List */}
          <div className="pt-6 border-t border-slate-200">
            <div className="flex items-center gap-2 mb-4 text-slate-500">
              <History size={16} />
              <h3 className="text-sm font-medium uppercase tracking-wider">Recent Generations</h3>
            </div>
            
            <div className="space-y-3">
              {history.length === 0 ? (
                <p className="text-sm text-slate-400 text-center py-4">No history yet.</p>
              ) : (
                history.map((item) => (
                  <div 
                    key={item.id}
                    className={`
                      group flex items-center gap-3 p-3 rounded-lg border transition-all cursor-pointer shadow-sm
                      ${activeAudio?.id === item.id 
                        ? 'bg-indigo-50 border-indigo-200' 
                        : 'bg-white border-slate-200 hover:border-slate-300 hover:shadow-md'
                      }
                    `}
                    onClick={() => handleSelectFromHistory(item)}
                  >
                    <div className={`
                      w-10 h-10 rounded flex items-center justify-center shrink-0 border
                      ${activeAudio?.id === item.id ? 'bg-indigo-100 border-indigo-200 text-indigo-600' : 'bg-slate-50 border-slate-100 text-slate-500'}
                    `}>
                       <span className="text-xs font-bold">
                         {item.voiceId[0]}
                       </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm truncate font-medium ${activeAudio?.id === item.id ? 'text-indigo-900' : 'text-slate-700'}`}>
                        {item.text}
                      </p>
                      <p className="text-xs text-slate-400 flex items-center gap-2">
                        {VOICES.find(v => v.id === item.voiceId)?.name} • {new Date(item.createdAt).toLocaleTimeString()}
                      </p>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(item.id);
                      }}
                      className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                      title="Delete"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}

export default App;