export enum VoiceGender {
  Male = 'Male',
  Female = 'Female'
}

export interface VoiceOption {
  id: string;
  name: string;
  gender: VoiceGender;
  description: string;
}

export interface GeneratedAudio {
  id: string;
  text: string;
  voiceId: string;
  audioUrl: string; // Blob URL
  createdAt: number;
  duration?: number;
}

export const VOICES: VoiceOption[] = [
  { id: 'Kore', name: 'Kore', gender: VoiceGender.Female, description: 'Calm, soothing, and clear.' },
  { id: 'Fenrir', name: 'Fenrir', gender: VoiceGender.Male, description: 'Deep, authoritative, and resonant.' },
  { id: 'Puck', name: 'Puck', gender: VoiceGender.Male, description: 'Energetic, youthful, and friendly.' },
  { id: 'Zephyr', name: 'Zephyr', gender: VoiceGender.Female, description: 'Soft, gentle, and melodic.' },
];
