export interface GeneratedImage {
  id: string;
  imageUrl: string;
  prompt: string;
  negativePrompt?: string;
  width: number;
  height: number;
  steps: number;
  guidanceScale: number;
  scheduler: string;
  modelVersion: string;
  generatedAt: string;
  metadata?: {
    seed?: number;
    cfgScale?: number;
    sampler?: string;
  };
}

export interface GenerationOptions {
  prompt: string;
  negativePrompt?: string;
  width: number;
  height: number;
  steps: number;
  guidanceScale: number;
  scheduler: string;
  numOutputs: number;
}

export interface GenerationProgress {
  status: 'starting' | 'processing' | 'completed' | 'failed';
  message: string;
  progress?: number;
}

export interface ApiResponse {
  output: string[];
  error?: string;
}
