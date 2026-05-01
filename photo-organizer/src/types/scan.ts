export type ScanStatus = 'idle' | 'scanning' | 'hashing' | 'classifying' | 'complete' | 'paused' | 'error';

export interface ScanProgress {
  total: number;
  scanned: number;
  hashed: number;
  classified: number;
  duplicatesFound: number;
  status: ScanStatus;
  cursor?: string;
}

export interface ScanSession {
  id: string;
  startedAt: number;
  completedAt?: number;
  totalScanned: number;
  newPhotos: number;
  duplicatesFound: number;
  cursor?: string;
  status: ScanStatus;
}
