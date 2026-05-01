import { PhotoCategory } from './photo';

export type AlbumType = 'smart' | 'manual' | 'event' | 'chronological';

export interface Album {
  id: string;
  name: string;
  type: AlbumType;
  coverPhotoId?: string;
  category?: PhotoCategory;
  createdAt: number;
  updatedAt: number;
  photoCount: number;
}
