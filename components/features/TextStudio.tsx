import React, { useState } from 'react';
import { NeumorphicCard, NeumorphicButton, NeumorphicTextArea, Spinner } from '../ui/NeumorphicComponents';
import { generateTextWithThinking } from '../../services/geminiService';

const TextStudio: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);
  const [thinkingMode, setThinkingMode] = useState(false);

  const handleGenerate = async () => {
    if (!prompt) return;
    setLoading(true);
    setResponse('');
    try {
      const result = await generateTextWithThinking(prompt, thinkingMode);
      setResponse(result || 'No response generated.');
    } catch (error: any) {
      setResponse(`Error: ${error.message || 'Something went wrong'}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
            <h2 className="text-3xl font-bold text-gray-700">Text Studio</h2>
            <p className="text-gray-500 mt-2">Powered by Gemini 3 Pro (Thinking) & 2.5 Flash</p>
        </div>
        <div className="flex items-center gap-3">
             <span className={`text-sm font-bold ${thinkingMode ? 'text-[#40E0D0]' : 'text-gray-400'}`}>
                Thinking Mode {thinkingMode ? 'ON' : 'OFF'}
            </span>
             <button 
                onClick={() => setThinkingMode(!thinkingMode)}
                className={`w-14 h-8 rounded-full p-1 transition-all duration-300 shadow-[inset_3px_3px_6px_#D1D1D1,inset_-3px_-3px_6px_#FFFFFF] ${thinkingMode ? 'bg-gray-100' : 'bg-gray-100'}`}
            >
                <div className={`w-6 h-6 rounded-full shadow-md transform transition-transform duration-300 ${thinkingMode ? 'translate-x-6 bg-[#40E0D0]' : 'bg-gray-400'}`}></div>
            </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        <NeumorphicCard>
          <div className="flex flex-col gap-4">
            <NeumorphicTextArea 
              rows={5}
              placeholder={thinkingMode ? "Ask a complex question requiring deep reasoning..." : "Ask me anything..."}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
            />
            <div className="flex justify-end">
              <NeumorphicButton 
                onClick={handleGenerate} 
                disabled={loading || !prompt}
                variant="primary"
                className="w-full sm:w-auto"
              >
                {loading ? <Spinner /> : (thinkingMode ? 'Think & Generate' : 'Generate')}
              </NeumorphicButton>
            </div>
          </div>
        </NeumorphicCard>

        {response && (
          <NeumorphicCard className="animate-fade-in">
            <h3 className="text-lg font-bold text-gray-600 mb-4">Gemini Response</h3>
            <div className="prose prose-gray max-w-none whitespace-pre-wrap text-gray-700 leading-relaxed">
              {response}
            </div>
          </NeumorphicCard>
        )}
      </div>
    </div>
  );
};

export default TextStudio;