// Statuts possibles d'un appel renvoyés par le backend FastAPI
export type CallStatus = 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';

// Représente un appel dans la liste renvoyée par GET /api/calls/
export interface CallListItem {
  id: number;
  user_id?: number;
  original_filename?: string;
  filename?: string;
  storage_key?: string;
  content_type?: string;
  status: CallStatus;
  duration_seconds: number | null;
  language: string | null;
  created_at: string;
}

// Réponse renvoyée après l'upload d'un fichier audio (POST /api/calls/upload)
export interface UploadCallResponse {
  message: string;
  call_id: number;
  status: CallStatus;
  filename: string;
}

// Segment horodaté de la transcription
export interface TranscriptionSegment {
  start_time: number;
  end_time: number;
  text: string;
  speaker_id: number | null;
}

// Transcription complète associée à un appel
export interface CallTranscription {
  full_text: string;
  language: string | null;
  provider: string | null;
  segments: TranscriptionSegment[];
}

// Interlocuteur identifié lors de la diarisation
export interface CallSpeaker {
  id: number;
  label: string;
  display_name: string | null;
}

// Résultat de l'analyse IA (Gemini)
export interface CallAnalysis {
  summary: string | null;
  sentiment: string | null;
  sentiment_score: number | null;
  key_topics: {
    topics?: string[];
  } | null;
  action_items: {
    items?: string[];
  } | null;
}

// Détail complet d'un appel renvoyé par GET /api/calls/{call_id}
export interface CallDetails {
  id: number;
  filename: string;
  status: CallStatus;
  duration_seconds: number | null;
  language: string | null;
  created_at: string;
  transcription: CallTranscription | null;
  speakers: CallSpeaker[];
  analysis: CallAnalysis | null;
}
