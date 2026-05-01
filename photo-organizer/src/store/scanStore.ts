import { create } from 'zustand';
import { ScanProgress, ScanStatus } from '../types/scan';

interface ScanStore {
  progress: ScanProgress;
  updateProgress: (progress: ScanProgress) => void;
  resetProgress: () => void;
}

const initialProgress: ScanProgress = {
  total: 0,
  scanned: 0,
  hashed: 0,
  classified: 0,
  duplicatesFound: 0,
  status: 'idle',
};

export const useScanStore = create<ScanStore>((set) => ({
  progress: initialProgress,
  updateProgress: (progress) => set({ progress }),
  resetProgress: () => set({ progress: initialProgress }),
}));
