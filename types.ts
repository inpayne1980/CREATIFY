import { Modality } from "@google/genai";

export enum AppMode {
  DASHBOARD = 'DASHBOARD',
  TEXT_STUDIO = 'TEXT_STUDIO',
  IMAGE_STUDIO = 'IMAGE_STUDIO',
  VIDEO_STUDIO = 'VIDEO_STUDIO',
  AUDIO_STUDIO = 'AUDIO_STUDIO'
}

export enum ImageAspectRatio {
  SQUARE = '1:1',
  PORTRAIT = '3:4',
  LANDSCAPE = '4:3',
  MOBILE_PORTRAIT = '9:16',
  CINEMATIC = '16:9',
  WIDE = '21:9',
  STANDARD_2_3 = '2:3',
  STANDARD_3_2 = '3:2'
}

export enum ImageSize {
  K1 = '1K',
  K2 = '2K',
  K4 = '4K'
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: number;
  thinking?: boolean;
}

export interface GeneratedImage {
  url: string;
  prompt: string;
  timestamp: number;
}

export interface GeneratedVideo {
  url: string;
  prompt: string;
  timestamp: number;
}
