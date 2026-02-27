
import { GoogleGenAI, Modality } from "@google/genai";
import { EfficiencyProfile, ModelParameters } from "./types";

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function analyzeAsset(base64Data: string, mimeType: string, profile: EfficiencyProfile) {
  const ai = getAI();
  const model = profile === EfficiencyProfile.BACTERIA ? 'gemini-3-flash-preview' : 'gemini-3-pro-preview';
  
  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [
        { inlineData: { mimeType, data: base64Data } },
        { text: "AUDIT: Extract motion vectors, latent geometry, and semantic anchors. Provide raw technical JSON-like structure. No conversational filler." }
      ]
    },
    config: { temperature: 0.1 }
  });

  return response.text;
}

export async function generateAudio(text: string, voiceName: string) {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName },
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!base64Audio) throw new Error("AUDIO_SYNTH_FAILED: NO_DATA");
  
  // Return as data URI for simple storage/playback
  return `data:audio/pcm;base64,${base64Audio}`;
}

export async function generateMotion(
  base64Image: string, 
  prompt: string, 
  profile: EfficiencyProfile, 
  thermalLoad: number,
  params: ModelParameters
) {
  const ai = getAI();
  let model = 'veo-3.1-fast-generate-preview';
  if (profile === EfficiencyProfile.SUPERNOVA && thermalLoad < 60) {
    model = 'veo-3.1-generate-preview';
  }

  const operation = await ai.models.generateVideos({
    model,
    prompt,
    image: { imageBytes: base64Image, mimeType: 'image/png' },
    config: { 
      resolution: '720p', 
      aspectRatio: '16:9'
    }
  });

  return operation;
}

export async function pollVideoOperation(operationId: any) {
  const ai = getAI();
  let operation = operationId;
  while (!operation.done) {
    await new Promise(resolve => setTimeout(resolve, 5000));
    operation = await ai.operations.getVideosOperation({ operation: operation });
  }
  return operation.response?.generatedVideos?.[0]?.video?.uri;
}

export async function generateImageVariant(
  base64Image: string, 
  prompt: string, 
  profile: EfficiencyProfile, 
  thermalLoad: number,
  params: ModelParameters
) {
  const ai = getAI();
  
  let modelName = 'gemini-3-flash-preview';
  if (profile === EfficiencyProfile.BACTERIA) {
    modelName = 'gemini-3-flash-preview';
  } else if (profile === EfficiencyProfile.SUPERNOVA && thermalLoad < 80) {
    modelName = 'gemini-3-pro-image-preview';
  } else {
    modelName = thermalLoad > 50 ? 'gemini-3-flash-preview' : 'gemini-2.5-flash-image';
  }

  const tools: any[] = [];
  if (params.enableSearch) tools.push({ googleSearch: {} });
  if (params.enableMaps) tools.push({ googleMaps: {} });

  const response = await ai.models.generateContent({
    model: modelName,
    contents: {
      parts: [
        { inlineData: { mimeType: 'image/png', data: base64Image } },
        { text: prompt }
      ]
    },
    config: {
      temperature: params.temperature,
      topK: params.topK,
      topP: params.topP,
      seed: params.seed,
      thinkingConfig: { thinkingBudget: params.thinkingBudget },
      maxOutputTokens: params.maxOutputTokens || undefined,
      systemInstruction: params.systemInstruction || undefined,
      safetySettings: params.safetySettings,
      tools: tools.length > 0 ? tools : undefined
    }
  });

  let imageUrl = null;
  let groundingUrls: string[] = [];
  let thinking: string | undefined = undefined;

  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData) {
      imageUrl = `data:image/png;base64,${part.inlineData.data}`;
    }
  }

  const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
  if (chunks) {
    groundingUrls = chunks
      .map((c: any) => c.web?.uri || c.maps?.uri)
      .filter((u: string | undefined) => !!u);
  }

  return { imageUrl, groundingUrls, text: response.text, thinking };
}

export async function getSuggestions(context: string) {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `BACTERIA_SUGGEST: "${context}". Return 3 short commands. Newlines only.`,
  });
  return response.text?.split('\n').filter(s => s.trim().length > 0) || [];
}
