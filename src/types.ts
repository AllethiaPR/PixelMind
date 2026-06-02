export type ActiveView =
  | 'generate'
  | 'dashboard'
  | 'gallery'
  | 'favorites'
  | 'styles'
  | 'batch'
  | 'upscale'
  | 'variations'
  | 'history'
  | 'analytics'
  | 'prompts'
  | 'profile'
  | 'billing'
  | 'settings'
  | 'export_files';

export interface GeneratedImage {
  id: string;
  url: string;
  prompt: string;
  negativePrompt?: string;
  style: string;
  ratio: string;
  createdTime: string;
  isFavorite: boolean;
  resolution?: string;
}

export interface PromptTemplate {
  id: string;
  category: 'Sci-Fi' | 'Nature' | 'Characters' | 'Architectural' | 'Abstract';
  title: string;
  promptText: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
}

export interface VisualStyle {
  id: string;
  name: string;
  tag: string;
  icon: string;
  description: string;
}

export interface GenerationHistoryItem {
  id: string;
  prompt: string;
  status: 'success' | 'failed' | 'processing';
  time: string;
  error?: string;
}
