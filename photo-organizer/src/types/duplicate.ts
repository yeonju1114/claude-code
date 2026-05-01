import { Photo } from './photo';

export type DuplicateStatus = 'pending' | 'reviewed' | 'dismissed';

export interface DuplicateGroup {
  id: string;
  photos: Photo[];
  keepId: string;
  status: DuplicateStatus;
  createdAt: number;
}
