import { GoogleGenAI, Modality, Type } from "@google/genai";
import { ImageAspectRatio, ImageSize } from "../types";

// Helper to get client with current key
const getClient = () => {
  // Use environment variable as primary source, fallback is handled by logic if needed but per instructions strictly use env
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

// --- Text & Thinking ---

export const generateTextWithThinking = async (prompt: string, useThinking: boolean = false) => {
  const ai = getClient();
  const modelId = useThinking ? 'gemini-3-pro-preview' : 'gemini-2.5-flash';
  
  const config: any = {};
  if (useThinking) {
    config.thinkingConfig = { thinkingBudget: 32768 }; // Max for pro
    // Do not set maxOutputTokens when using thinking
  }

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config
    });
    return response.text;
  } catch (error) {
    console.error("Text generation error:", error);
    throw error;
  }
};

// --- Image Generation & Editing ---

export const generateImage = async (
  prompt: string, 
  aspectRatio: ImageAspectRatio, 
  size: ImageSize,
  usePro: boolean
) => {
  const ai = getClient();
  // gemini-3-pro-image-preview for high quality/sizing, gemini-2.5-flash-image for fast
  const modelId = usePro ? 'gemini-3-pro-image-preview' : 'gemini-2.5-flash-image';
  
  const config: any = {
    imageConfig: {
      aspectRatio: aspectRatio,
    }
  };

  // Image size only supported on Pro
  if (usePro) {
    config.imageConfig.imageSize = size;
  }

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: {
        parts: [{ text: prompt }]
      },
      config
    });

    // Extract image
    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
    }
    throw new Error("No image generated");
  } catch (error) {
    console.error("Image generation error:", error);
    throw error;
  }
};

export const editImage = async (base64Image: string, prompt: string) => {
  const ai = getClient();
  const modelId = 'gemini-2.5-flash-image'; // Nano Banana

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/png', // Assuming PNG for simplicity in base64
              data: base64Image.split(',')[1] // Remove header
            }
          },
          { text: prompt }
        ]
      }
    });

    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
    }
    throw new Error("No edited image returned");
  } catch (error) {
    console.error("Image edit error:", error);
    throw error;
  }
};

export const analyzeImage = async (base64Image: string, prompt: string) => {
  const ai = getClient();
  // gemini-3-pro-preview for analysis
  const modelId = 'gemini-3-pro-preview';

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg', // Generic mime, works for png too mostly with Gemini
              data: base64Image.split(',')[1]
            }
          },
          { text: prompt || "Analyze this image." }
        ]
      }
    });
    return response.text;
  } catch (error) {
    console.error("Image analysis error:", error);
    throw error;
  }
};

// --- Video Generation & Understanding ---

export const generateVideo = async (
    prompt: string | undefined, 
    image: string | undefined, // base64
    aspectRatio: '16:9' | '9:16'
) => {
    // Re-instantiate to capture latest key if selected via UI
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const modelId = 'veo-3.1-fast-generate-preview';

    const inputData: any = {};
    if (prompt) inputData.prompt = prompt;
    if (image) {
        inputData.image = {
            imageBytes: image.split(',')[1],
            mimeType: 'image/png' 
        };
    }

    const config = {
        numberOfVideos: 1,
        resolution: '720p', // standard for fast preview
        aspectRatio: aspectRatio
    };

    try {
        let operation = await ai.models.generateVideos({
            model: modelId,
            ...inputData,
            config
        });

        // Polling
        while (!operation.done) {
            await new Promise(resolve => setTimeout(resolve, 5000));
            operation = await ai.operations.getVideosOperation({ operation });
        }

        const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
        if (!videoUri) throw new Error("Video generation failed to return URI");

        // Fetch with API key
        const response = await fetch(`${videoUri}&key=${process.env.API_KEY}`);
        const blob = await response.blob();
        return URL.createObjectURL(blob);
    } catch (error) {
        console.error("Video generation error:", error);
        throw error;
    }
};

export const analyzeVideo = async (videoBase64: string, prompt: string) => {
    const ai = getClient();
    const modelId = 'gemini-3-pro-preview';

    // Note: For large videos, File API is preferred. For this demo we use inlineData 
    // assuming the user uploads a small snippet or low res video.
    try {
        const response = await ai.models.generateContent({
            model: modelId,
            contents: {
                parts: [
                    {
                        inlineData: {
                            mimeType: 'video/mp4',
                            data: videoBase64.split(',')[1]
                        }
                    },
                    { text: prompt || "Describe this video." }
                ]
            }
        });
        return response.text;
    } catch (error) {
        console.error("Video analysis error:", error);
        throw error;
    }
}


// --- Audio ---

export const transcribeAudio = async (audioBase64: string, mimeType: string) => {
  const ai = getClient();
  const modelId = 'gemini-2.5-flash';

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: audioBase64.split(',')[1]
            }
          },
          { text: "Transcribe this audio." }
        ]
      }
    });
    return response.text;
  } catch (error) {
    console.error("Transcription error:", error);
    throw error;
  }
};

export const generateSpeech = async (text: string) => {
  const ai = getClient();
  const modelId = 'gemini-2.5-flash-preview-tts';

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: {
        parts: [{ text: text }]
      },
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' },
            },
        },
      }
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) throw new Error("No audio generated");
    
    // Decode logic helper
    const binaryString = atob(base64Audio);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
    }
    
    // Create Blob URL
    const blob = new Blob([bytes], { type: 'audio/pcm' }); 
    // Note: Raw PCM isn't playable directly in <audio> tag usually without conversion. 
    // However, Gemini TTS usually returns WAV if configured or wrapped. 
    // The instructions say "The audio bytes returned by the API is raw PCM data".
    // We need to wrap it in a WAV container or use AudioContext to play. 
    // For simplicity in UI, let's use AudioContext to play immediately.
    return bytes.buffer; // Return ArrayBuffer
  } catch (error) {
    console.error("TTS error:", error);
    throw error;
  }
};
