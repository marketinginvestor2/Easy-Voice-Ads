import { GoogleGenAI, Modality } from "@google/genai";
import { decodeBase64, createWavBlob } from "../utils/audioUtils";

const API_KEY = process.env.API_KEY || '';

export const generateVoiceover = async (text: string, voiceName: string): Promise<Blob> => {
  if (!API_KEY) {
    throw new Error("API Key is missing. Please set the API_KEY environment variable.");
  }

  const ai = new GoogleGenAI({ apiKey: API_KEY });

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voiceName },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

    if (!base64Audio) {
      throw new Error("No audio data received from Gemini API.");
    }

    const pcmData = decodeBase64(base64Audio);
    
    // Gemini 2.5 Flash TTS typically returns 24kHz mono audio
    const wavBlob = createWavBlob(pcmData, 24000, 1);
    
    return wavBlob;

  } catch (error) {
    console.error("Gemini TTS Error:", error);
    throw error;
  }
};
