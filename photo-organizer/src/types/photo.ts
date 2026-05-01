export type PhotoCategory =
  | 'food'
  | 'landscape'
  | 'people'
  | 'animals'
  | 'events'
  | 'travel'
  | 'architecture'
  | 'documents'
  | 'screenshots'
  | 'other';

export type PhotoStatus = 'pending' | 'hashed' | 'classified' | 'error';

export interface Photo {
  id: string;
  uri: string;
  filename: string;
  width: number;
  height: number;
  fileSize: number;
  mediaType: 'photo' | 'video';
  createdAt: number;
  locationLat?: number;
  locationLng?: number;
  dhash?: string;
  status: PhotoStatus;
  classifiedAt?: number;
  primaryCategory?: PhotoCategory;
  confidence?: number;
  hasFaces: boolean;
  faceCount: number;
  isOutdoor: boolean;
  rawLabels?: string[];
  dominantColors?: string[];
}
