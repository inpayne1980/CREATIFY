import React, { useState, useRef } from 'react';
import { NeumorphicCard, NeumorphicButton, NeumorphicInput, NeumorphicSelect, Spinner } from '../ui/NeumorphicComponents';
import { generateImage, editImage, analyzeImage } from '../../services/geminiService';
import { ImageAspectRatio, ImageSize } from '../../types';

type Mode = 'GENERATE' | 'EDIT' | 'ANALYZE';

const ImageStudio: React.FC = () => {
  const [mode, setMode] = useState<Mode>('GENERATE');
  
  // States
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [resultText, setResultText] = useState<string | null>(null);
  
  // Options
  const [aspectRatio, setAspectRatio] = useState<ImageAspectRatio>(ImageAspectRatio.SQUARE);
  const [size, setSize] = useState<ImageSize>(ImageSize.K1);
  const [usePro, setUsePro] = useState(false); // Toggle for Pro model
  
  // File Upload
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUploadedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const reset = () => {
    setResultImage(null);
    setResultText(null);
    setLoading(false);
  };

  const handleAction = async () => {
    if (!prompt && mode !== 'ANALYZE') return; // Analyze might just use image
    if (mode !== 'GENERATE' && !uploadedImage) {
        alert("Please upload an image first.");
        return;
    }

    setLoading(true);
    reset();

    try {
      if (mode === 'GENERATE') {
        const img = await generateImage(prompt, aspectRatio, size, usePro);
        setResultImage(img);
      } else if (mode === 'EDIT') {
        if (!uploadedImage) return;
        const img = await editImage(uploadedImage, prompt);
        setResultImage(img);
      } else if (mode === 'ANALYZE') {
        if (!uploadedImage) return;
        const text = await analyzeImage(uploadedImage, prompt);
        setResultText(text || "No analysis returned.");
      }
    } catch (error: any) {
      alert(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <div>
             <h2 className="text-3xl font-bold text-gray-700">Image Studio</h2>
             <p className="text-gray-500 mt-2">Generate, Edit, and Analyze with Nano Banana & Pro</p>
        </div>
        <div className="flex bg-[#F8F8F8] p-1 rounded-xl shadow-[inset_4px_4px_8px_#D1D1D1,inset_-4px_-4px_8px_#FFFFFF]">
          {(['GENERATE', 'EDIT', 'ANALYZE'] as Mode[]).map((m) => (
            <button
              key={m}
              onClick={() => { setMode(m); reset(); setPrompt(''); }}
              className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                mode === m 
                  ? 'bg-[#40E0D0] text-white shadow-md' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Controls */}
        <div className="lg:col-span-1 space-y-6">
          <NeumorphicCard>
            <div className="space-y-4">
              {mode !== 'GENERATE' && (
                <div>
                   <label className="block text-sm font-bold text-gray-600 mb-2">Upload Source Image</label>
                   <input 
                      type="file" 
                      accept="image/*" 
                      ref={fileInputRef}
                      onChange={handleFileChange}
                      className="hidden"
                   />
                   <NeumorphicButton 
                      className="w-full text-sm" 
                      onClick={() => fileInputRef.current?.click()}
                   >
                      {uploadedImage ? 'Change Image' : 'Select Image'}
                   </NeumorphicButton>
                   {uploadedImage && (
                     <div className="mt-4 rounded-lg overflow-hidden border-2 border-gray-200">
                       <img src={uploadedImage} alt="Source" className="w-full h-auto object-cover" />
                     </div>
                   )}
                </div>
              )}

              {mode === 'GENERATE' && (
                <>
                  <div>
                    <label className="block text-sm font-bold text-gray-600 mb-2">Model Quality</label>
                    <div className="flex items-center gap-4">
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input type="radio" checked={!usePro} onChange={() => setUsePro(false)} className="accent-[#40E0D0]" />
                            <span className="text-sm">Fast (Nano Banana)</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input type="radio" checked={usePro} onChange={() => setUsePro(true)} className="accent-[#40E0D0]" />
                            <span className="text-sm">Pro (High Quality)</span>
                        </label>
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-bold text-gray-600 mb-2">Aspect Ratio</label>
                    <NeumorphicSelect value={aspectRatio} onChange={(e) => setAspectRatio(e.target.value as ImageAspectRatio)}>
                      {Object.values(ImageAspectRatio).map((ratio) => (
                        <option key={ratio} value={ratio}>{ratio}</option>
                      ))}
                    </NeumorphicSelect>
                  </div>

                  {usePro && (
                      <div>
                        <label className="block text-sm font-bold text-gray-600 mb-2">Resolution</label>
                        <NeumorphicSelect value={size} onChange={(e) => setSize(e.target.value as ImageSize)}>
                        {Object.values(ImageSize).map((s) => (
                            <option key={s} value={s}>{s}</option>
                        ))}
                        </NeumorphicSelect>
                    </div>
                  )}
                </>
              )}

              <div>
                <label className="block text-sm font-bold text-gray-600 mb-2">
                    {mode === 'ANALYZE' ? 'Question (Optional)' : 'Prompt'}
                </label>
                <NeumorphicInput 
                    value={prompt} 
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder={mode === 'ANALYZE' ? "Describe this image..." : "A futuristic city..."} 
                />
              </div>

              <NeumorphicButton 
                variant="primary" 
                className="w-full mt-4" 
                onClick={handleAction} 
                disabled={loading}
              >
                {loading ? <Spinner /> : (mode === 'GENERATE' ? 'Generate Image' : mode === 'EDIT' ? 'Edit Image' : 'Analyze Image')}
              </NeumorphicButton>
            </div>
          </NeumorphicCard>
        </div>

        {/* Results */}
        <div className="lg:col-span-2">
           <NeumorphicCard className="min-h-[400px] flex items-center justify-center relative overflow-hidden">
              {!resultImage && !resultText && !loading && (
                 <div className="text-gray-400 text-center">
                    <p className="text-xl font-bold mb-2">Output Preview</p>
                    <p>Your generated content will appear here.</p>
                 </div>
              )}
              
              {loading && <Spinner />}

              {resultImage && !loading && (
                <div className="w-full h-full flex flex-col items-center">
                    <img src={resultImage} alt="Generated" className="max-w-full max-h-[500px] rounded-lg shadow-lg object-contain" />
                    <a href={resultImage} download={`gemini_${mode.toLowerCase()}.png`} className="mt-4 text-[#40E0D0] font-bold hover:underline">Download</a>
                </div>
              )}

              {resultText && !loading && (
                  <div className="prose prose-gray max-w-none p-4 w-full">
                      <h3 className="font-bold text-lg mb-2 text-[#40E0D0]">Analysis Result</h3>
                      <p className="text-gray-700 whitespace-pre-wrap">{resultText}</p>
                  </div>
              )}
           </NeumorphicCard>
        </div>
      </div>
    </div>
  );
};

export default ImageStudio;