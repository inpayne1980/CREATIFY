import React, { useState } from 'react';
import { AppMode } from './types';
import { NeumorphicCard } from './components/ui/NeumorphicComponents';
import TextStudio from './components/features/TextStudio';
import ImageStudio from './components/features/ImageStudio';
import VideoStudio from './components/features/VideoStudio';
import AudioStudio from './components/features/AudioStudio';

// Helper for Material Icons
const Icon: React.FC<{ name: string; className?: string }> = ({ name, className = '' }) => (
    <span className={`material-symbols-outlined ${className}`} style={{ fontFamily: 'Material Symbols Outlined' }}>
        {name}
    </span>
);

const App: React.FC = () => {
  const [mode, setMode] = useState<AppMode>(AppMode.DASHBOARD);

  const NavButton: React.FC<{ target: AppMode; icon: string; label: string }> = ({ target, icon, label }) => (
    <button
      onClick={() => setMode(target)}
      className={`flex flex-col items-center justify-center p-4 rounded-2xl transition-all w-24 h-24 sm:w-28 sm:h-28 
        ${mode === target 
          ? 'bg-[#F8F8F8] shadow-[inset_6px_6px_12px_#D1D1D1,inset_-6px_-6px_12px_#FFFFFF] text-[#40E0D0]' 
          : 'bg-[#F8F8F8] shadow-[6px_6px_12px_#D1D1D1,-6px_-6px_12px_#FFFFFF] hover:shadow-[8px_8px_16px_#D1D1D1,-8px_-8px_16px_#FFFFFF] text-gray-500'
        }`}
    >
      <span className="text-3xl mb-2">{icon}</span>
      <span className="text-xs font-bold">{label}</span>
    </button>
  );

  return (
    <div className="min-h-screen bg-[#F8F8F8] pb-20">
      {/* Load Icons */}
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,0,0" />

      {/* Header */}
      <header className="sticky top-0 z-50 bg-[#F8F8F8]/80 backdrop-blur-md border-b border-gray-200/50 px-6 py-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => setMode(AppMode.DASHBOARD)}>
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#40E0D0] to-[#FF7F50] flex items-center justify-center text-white font-bold text-lg shadow-lg">
                UB
            </div>
            <h1 className="text-xl font-bold text-gray-700 tracking-tight">UGC BUILD</h1>
        </div>
        <div className="hidden sm:flex gap-4">
             {/* Simple nav state indicator */}
             <span className="px-3 py-1 rounded-full bg-gray-100 text-xs font-bold text-gray-500 tracking-wide uppercase">
                 {mode.replace('_', ' ')}
             </span>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {mode === AppMode.DASHBOARD && (
            <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-12 animate-fade-in">
                <div className="text-center max-w-2xl">
                    <h2 className="text-4xl md:text-5xl font-bold text-gray-800 mb-6 leading-tight">
                        The Cinematic <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#40E0D0] to-[#FF7F50]">UGC Studio</span>
                    </h2>
                    <p className="text-gray-500 text-lg">
                        Create scroll-stopping videos, images, and audio with the power of Gemini 2.5 & 3 Pro.
                    </p>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    <NavButton target={AppMode.TEXT_STUDIO} icon="psychology" label="Think & Text" />
                    <NavButton target={AppMode.IMAGE_STUDIO} icon="palette" label="Image Studio" />
                    <NavButton target={AppMode.VIDEO_STUDIO} icon="movie" label="Video Studio" />
                    <NavButton target={AppMode.AUDIO_STUDIO} icon="mic" label="Audio Studio" />
                </div>
            </div>
        )}

        {mode === AppMode.TEXT_STUDIO && <TextStudio />}
        {mode === AppMode.IMAGE_STUDIO && <ImageStudio />}
        {mode === AppMode.VIDEO_STUDIO && <VideoStudio />}
        {mode === AppMode.AUDIO_STUDIO && <AudioStudio />}
      </main>

      {/* Persistent Bottom Nav (Mobile) */}
      <div className="fixed bottom-0 left-0 right-0 bg-[#F8F8F8] border-t border-gray-200 p-4 flex justify-around sm:hidden z-40">
        <button onClick={() => setMode(AppMode.DASHBOARD)} className={`p-2 ${mode === AppMode.DASHBOARD ? 'text-[#40E0D0]' : 'text-gray-400'}`}>
            <span className="material-symbols-outlined">home</span>
        </button>
        <button onClick={() => setMode(AppMode.TEXT_STUDIO)} className={`p-2 ${mode === AppMode.TEXT_STUDIO ? 'text-[#40E0D0]' : 'text-gray-400'}`}>
            <span className="material-symbols-outlined">psychology</span>
        </button>
        <button onClick={() => setMode(AppMode.IMAGE_STUDIO)} className={`p-2 ${mode === AppMode.IMAGE_STUDIO ? 'text-[#40E0D0]' : 'text-gray-400'}`}>
            <span className="material-symbols-outlined">palette</span>
        </button>
        <button onClick={() => setMode(AppMode.VIDEO_STUDIO)} className={`p-2 ${mode === AppMode.VIDEO_STUDIO ? 'text-[#40E0D0]' : 'text-gray-400'}`}>
            <span className="material-symbols-outlined">movie</span>
        </button>
        <button onClick={() => setMode(AppMode.AUDIO_STUDIO)} className={`p-2 ${mode === AppMode.AUDIO_STUDIO ? 'text-[#40E0D0]' : 'text-gray-400'}`}>
            <span className="material-symbols-outlined">mic</span>
        </button>
      </div>

      <style>{`
        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
            animation: fadeIn 0.5s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default App;