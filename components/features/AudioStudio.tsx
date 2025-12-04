import React, { useState, useRef, useEffect } from 'react';
import { NeumorphicCard, NeumorphicButton, NeumorphicTextArea, Spinner } from '../ui/NeumorphicComponents';
import { transcribeAudio, generateSpeech } from '../../services/geminiService';

const AudioStudio: React.FC = () => {
    const [mode, setMode] = useState<'TTS' | 'TRANSCRIBE'>('TTS');
    
    // TTS
    const [ttsText, setTtsText] = useState('');
    const [ttsLoading, setTtsLoading] = useState(false);
    
    // Transcribe
    const [recording, setRecording] = useState(false);
    const [transcription, setTranscription] = useState('');
    const [transcribeLoading, setTranscribeLoading] = useState(false);
    
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);
    const [audioContext, setAudioContext] = useState<AudioContext | null>(null);

    useEffect(() => {
        setAudioContext(new (window.AudioContext || (window as any).webkitAudioContext)());
    }, []);

    const playAudio = async (arrayBuffer: ArrayBuffer) => {
        if (!audioContext) return;
        try {
            const decodedAudio = await audioContext.decodeAudioData(arrayBuffer);
            const source = audioContext.createBufferSource();
            source.buffer = decodedAudio;
            source.connect(audioContext.destination);
            source.start(0);
        } catch (e) {
            console.error("Playback error", e);
        }
    };

    const handleTTS = async () => {
        if (!ttsText) return;
        setTtsLoading(true);
        try {
            const buffer = await generateSpeech(ttsText);
            if (buffer) {
                await playAudio(buffer as ArrayBuffer);
            }
        } catch (e: any) {
            alert(e.message);
        } finally {
            setTtsLoading(false);
        }
    };

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaRecorderRef.current = new MediaRecorder(stream);
            audioChunksRef.current = [];

            mediaRecorderRef.current.ondataavailable = (event) => {
                audioChunksRef.current.push(event.data);
            };

            mediaRecorderRef.current.onstop = async () => {
                const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' }); // Default typically webm/ogg but we'll try to treat generic
                // Convert blob to base64
                const reader = new FileReader();
                reader.readAsDataURL(audioBlob);
                reader.onloadend = async () => {
                    const base64 = reader.result as string;
                    // Gemini expects mimeType. Recorder usually gives audio/webm;codecs=opus in Chrome
                    const mimeType = mediaRecorderRef.current?.mimeType || 'audio/webm';
                    
                    setTranscribeLoading(true);
                    try {
                        const text = await transcribeAudio(base64, mimeType);
                        setTranscription(text || "No transcription available.");
                    } catch (e: any) {
                        setTranscription(`Error: ${e.message}`);
                    } finally {
                        setTranscribeLoading(false);
                    }
                };
            };

            mediaRecorderRef.current.start();
            setRecording(true);
        } catch (err) {
            console.error("Mic error", err);
            alert("Could not access microphone.");
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && recording) {
            mediaRecorderRef.current.stop();
            setRecording(false);
            // Stop tracks
            mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                <div>
                    <h2 className="text-3xl font-bold text-gray-700">Audio Studio</h2>
                    <p className="text-gray-500 mt-2">Speak & Listen with Gemini 2.5 Flash</p>
                </div>
                <div className="flex bg-[#F8F8F8] p-1 rounded-xl shadow-[inset_4px_4px_8px_#D1D1D1,inset_-4px_-4px_8px_#FFFFFF]">
                    <button
                    onClick={() => setMode('TTS')}
                    className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${mode === 'TTS' ? 'bg-[#40E0D0] text-white shadow-md' : 'text-gray-500'}`}
                    >
                    Text-to-Speech
                    </button>
                    <button
                    onClick={() => setMode('TRANSCRIBE')}
                    className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${mode === 'TRANSCRIBE' ? 'bg-[#40E0D0] text-white shadow-md' : 'text-gray-500'}`}
                    >
                    Transcribe
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6">
                {mode === 'TTS' && (
                    <NeumorphicCard>
                        <h3 className="text-xl font-bold text-gray-600 mb-4">Generate Speech</h3>
                        <NeumorphicTextArea 
                            rows={4} 
                            placeholder="Enter text to speak..." 
                            value={ttsText}
                            onChange={(e) => setTtsText(e.target.value)}
                        />
                        <div className="mt-4 flex justify-end">
                            <NeumorphicButton onClick={handleTTS} disabled={ttsLoading || !ttsText} variant="primary">
                                {ttsLoading ? <Spinner /> : "Speak"}
                            </NeumorphicButton>
                        </div>
                    </NeumorphicCard>
                )}

                {mode === 'TRANSCRIBE' && (
                    <NeumorphicCard>
                        <h3 className="text-xl font-bold text-gray-600 mb-4">Live Transcription</h3>
                        <div className="flex flex-col items-center justify-center p-8 gap-6">
                            <button
                                onClick={recording ? stopRecording : startRecording}
                                className={`w-24 h-24 rounded-full flex items-center justify-center transition-all ${
                                    recording 
                                    ? 'bg-red-500 shadow-[inset_4px_4px_8px_#9b2c2c,inset_-4px_-4px_8px_#ff9b9b] animate-pulse' 
                                    : 'bg-[#F8F8F8] shadow-[8px_8px_16px_#D1D1D1,-8px_-8px_16px_#FFFFFF] hover:shadow-[10px_10px_20px_#D1D1D1,-10px_-10px_20px_#FFFFFF]'
                                }`}
                            >
                                <span className={`material-icons text-3xl ${recording ? 'text-white' : 'text-gray-600'}`}>
                                    {recording ? 'mic_off' : 'mic'}
                                </span>
                            </button>
                            <p className="text-sm text-gray-500">{recording ? "Listening... Click to stop." : "Click to start recording"}</p>
                        </div>
                        
                        {(transcription || transcribeLoading) && (
                            <div className="mt-6 p-4 rounded-xl bg-gray-50 border border-gray-100 min-h-[100px]">
                                {transcribeLoading ? <Spinner /> : <p className="text-gray-700">{transcription}</p>}
                            </div>
                        )}
                    </NeumorphicCard>
                )}
            </div>
        </div>
    );
};

export default AudioStudio;
