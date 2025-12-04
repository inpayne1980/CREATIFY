import React, { useState, useRef } from 'react';
import { NeumorphicCard, NeumorphicButton, NeumorphicInput, NeumorphicSelect, Spinner } from '../ui/NeumorphicComponents';
import { generateVideo, analyzeVideo } from '../../services/geminiService';

// Define interface locally for type safety when casting
interface AIStudio {
  hasSelectedApiKey: () => Promise<boolean>;
  openSelectKey: () => Promise<void>;
}

const VideoStudio: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'VEO' | 'ANALYZE'>('VEO');

  // Veo State
  const [veoPrompt, setVeoPrompt] = useState('');
  const [veoAspectRatio, setVeoAspectRatio] = useState<'16:9' | '9:16'>('16:9');
  const [veoImage, setVeoImage] = useState<string | null>(null);
  const [veoLoading, setVeoLoading] = useState(false);
  const [generatedVideo, setGeneratedVideo] = useState<string | null>(null);
  
  // Analyze State
  const [analyzePrompt, setAnalyzePrompt] = useState('');
  const [analyzeVideoFile, setAnalyzeVideoFile] = useState<string | null>(null);
  const [analyzeLoading, setAnalyzeLoading] = useState(false);
  const [analyzeResult, setAnalyzeResult] = useState<string | null>(null);

  const veoFileInputRef = useRef<HTMLInputElement>(null);
  const analyzeFileInputRef = useRef<HTMLInputElement>(null);

  // Check API Key for Veo
  const checkKeyAndGenerate = async () => {
    if (!veoPrompt && !veoImage) {
        alert("Please provide a prompt or an image.");
        return;
    }

    // Verify key selection
    try {
        // Access aistudio via explicit cast to avoid global type conflicts
        const aistudio = (window as any).aistudio as AIStudio;
        const hasKey = await aistudio.hasSelectedApiKey();
        if (!hasKey) {
            await aistudio.openSelectKey();
            // Assume success after dialog per prompt instructions
        }
    } catch (e) {
        console.error("Key selection error", e);
        // Fallback or ignore if running outside of capable environment for demo
    }

    setVeoLoading(true);
    setGeneratedVideo(null);
    try {
        const url = await generateVideo(veoPrompt, veoImage || undefined, veoAspectRatio);
        setGeneratedVideo(url);
    } catch (e: any) {
        if (e.message?.includes('Requested entity was not found')) {
            alert("API Key issue. Please select your key again.");
            try { await (window as any).aistudio.openSelectKey(); } catch {}
        } else {
            alert(`Error: ${e.message}`);
        }
    } finally {
        setVeoLoading(false);
    }
  };

  const handleAnalyze = async () => {
      if (!analyzeVideoFile) {
          alert("Please upload a video file.");
          return;
      }
      setAnalyzeLoading(true);
      setAnalyzeResult(null);
      try {
          const result = await analyzeVideo(analyzeVideoFile, analyzePrompt);
          setAnalyzeResult(result || "No description generated.");
      } catch (e: any) {
          alert(`Error: ${e.message}`);
      } finally {
          setAnalyzeLoading(false);
      }
  };

  const handleVeoFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setVeoImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyzeFile = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          const reader = new FileReader();
          reader.onloadend = () => setAnalyzeVideoFile(reader.result as string);
          reader.readAsDataURL(file);
      }
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8">
       <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <div>
             <h2 className="text-3xl font-bold text-gray-700">Video Studio</h2>
             <p className="text-gray-500 mt-2">Create with Veo 3 & Analyze with Gemini Pro</p>
        </div>
        <div className="flex bg-[#F8F8F8] p-1 rounded-xl shadow-[inset_4px_4px_8px_#D1D1D1,inset_-4px_-4px_8px_#FFFFFF]">
            <button
              onClick={() => setActiveTab('VEO')}
              className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'VEO' ? 'bg-[#FF7F50] text-white shadow-md' : 'text-gray-500'}`}
            >
              Generate (Veo 3)
            </button>
            <button
              onClick={() => setActiveTab('ANALYZE')}
              className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'ANALYZE' ? 'bg-[#FF7F50] text-white shadow-md' : 'text-gray-500'}`}
            >
              Analyze (Pro)
            </button>
        </div>
      </div>

      {activeTab === 'VEO' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <NeumorphicCard>
                  <h3 className="text-xl font-bold text-gray-600 mb-6">Generate Video</h3>
                  <div className="space-y-6">
                      <div>
                          <label className="block text-sm font-bold text-gray-600 mb-2">Prompt</label>
                          <NeumorphicInput 
                            value={veoPrompt}
                            onChange={(e) => setVeoPrompt(e.target.value)}
                            placeholder="A neon hologram of a cat..."
                          />
                      </div>
                      
                      <div>
                          <label className="block text-sm font-bold text-gray-600 mb-2">Starting Image (Optional)</label>
                          <input type="file" ref={veoFileInputRef} onChange={handleVeoFile} accept="image/*" className="hidden" />
                          <NeumorphicButton onClick={() => veoFileInputRef.current?.click()} className="w-full text-sm">
                              {veoImage ? "Change Image" : "Upload Image"}
                          </NeumorphicButton>
                          {veoImage && <img src={veoImage} alt="Start" className="mt-4 h-32 object-cover rounded-lg" />}
                      </div>

                      <div>
                          <label className="block text-sm font-bold text-gray-600 mb-2">Aspect Ratio</label>
                          <NeumorphicSelect value={veoAspectRatio} onChange={(e) => setVeoAspectRatio(e.target.value as any)}>
                              <option value="16:9">Landscape (16:9)</option>
                              <option value="9:16">Portrait (9:16)</option>
                          </NeumorphicSelect>
                      </div>

                      <NeumorphicButton variant="secondary" onClick={checkKeyAndGenerate} disabled={veoLoading} className="w-full">
                          {veoLoading ? <Spinner /> : "Generate Video"}
                      </NeumorphicButton>

                      <p className="text-xs text-gray-400 text-center">
                          Requires paid API key selection via Google AI Studio. 
                          <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" className="underline ml-1">Learn more</a>
                      </p>
                  </div>
              </NeumorphicCard>

              <NeumorphicCard className="flex items-center justify-center min-h-[400px]">
                  {generatedVideo ? (
                      <div className="w-full">
                        <video controls src={generatedVideo} className="w-full rounded-lg shadow-lg" autoPlay loop />
                        <a href={generatedVideo} download="veo_generation.mp4" className="block text-center mt-4 text-[#FF7F50] font-bold">Download Video</a>
                      </div>
                  ) : (
                      <div className="text-gray-400 text-center">
                          {veoLoading ? (
                              <div className="flex flex-col items-center">
                                  <Spinner />
                                  <p className="mt-4">Dreaming up your video... This may take a minute.</p>
                              </div>
                          ) : (
                              <p>Video output will appear here.</p>
                          )}
                      </div>
                  )}
              </NeumorphicCard>
          </div>
      )}

      {activeTab === 'ANALYZE' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
             <NeumorphicCard>
                  <h3 className="text-xl font-bold text-gray-600 mb-6">Analyze Video</h3>
                  <div className="space-y-6">
                       <div>
                          <label className="block text-sm font-bold text-gray-600 mb-2">Upload Video (Small size)</label>
                          <input type="file" ref={analyzeFileInputRef} onChange={handleAnalyzeFile} accept="video/*" className="hidden" />
                          <NeumorphicButton onClick={() => analyzeFileInputRef.current?.click()} className="w-full text-sm">
                              {analyzeVideoFile ? "Change Video" : "Select Video"}
                          </NeumorphicButton>
                          {analyzeVideoFile && <p className="text-xs text-green-500 mt-2 text-center">Video loaded</p>}
                      </div>
                      <div>
                          <label className="block text-sm font-bold text-gray-600 mb-2">Question (Optional)</label>
                          <NeumorphicInput 
                            value={analyzePrompt}
                            onChange={(e) => setAnalyzePrompt(e.target.value)}
                            placeholder="What is happening in this video?"
                          />
                      </div>
                      <NeumorphicButton variant="secondary" onClick={handleAnalyze} disabled={analyzeLoading} className="w-full">
                          {analyzeLoading ? <Spinner /> : "Analyze"}
                      </NeumorphicButton>
                  </div>
             </NeumorphicCard>

             <NeumorphicCard className="min-h-[400px]">
                 {analyzeResult ? (
                     <div className="prose prose-gray">
                         <h3 className="text-lg font-bold text-[#FF7F50] mb-2">Insights</h3>
                         <p>{analyzeResult}</p>
                     </div>
                 ) : (
                     <div className="h-full flex items-center justify-center text-gray-400">
                         {analyzeLoading ? <Spinner /> : "Analysis results will appear here."}
                     </div>
                 )}
             </NeumorphicCard>
          </div>
      )}
    </div>
  );
};

export default VideoStudio;