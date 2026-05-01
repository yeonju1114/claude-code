import { PhotoCategory } from '../../types/photo';

export interface ClassificationResult {
  primaryCategory: PhotoCategory;
  confidence: number;
  rawLabels: string[];
  hasFaces: boolean;
  faceCount: number;
  isOutdoor: boolean;
}

export interface AIProvider {
  classify(imageUri: string): Promise<ClassificationResult>;
  isAvailable(): Promise<boolean>;
}
