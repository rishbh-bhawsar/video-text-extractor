export type JobStatus = 'idle' | 'extracting' | 'done' | 'failed' | 'cancelled';

export interface ExtractionSettings {
  intervalSec: number;
  language: string; // 'eng', 'hin', 'eng+hin'
}

export interface TextSegment {
  timestampMs: number;
  text: string;
  confidence: number;
}

export interface ExtractionJob {
  id: string;
  fileName: string;
  file: File;
  durationSec: number;
  settings: ExtractionSettings;
  status: JobStatus;
  progress: { current: number; total: number };
  segments: TextSegment[];
  error?: string;
}
