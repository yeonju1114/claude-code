import * as ImageManipulator from 'expo-image-manipulator';
import * as FileSystem from 'expo-file-system';
import axios from 'axios';
import { AIProvider, ClassificationResult } from './AIProvider';
import { mapLabelsToCategory } from './CategoryMapper';
import { GOOGLE_VISION_API_KEY, GOOGLE_VISION_URL } from '../../constants/config';

export class GoogleVisionProvider implements AIProvider {
  async isAvailable(): Promise<boolean> {
    return GOOGLE_VISION_API_KEY.length > 0;
  }

  async classify(imageUri: string): Promise<ClassificationResult> {
    // 512px로 리사이즈 후 base64 인코딩
    const resized = await ImageManipulator.manipulateAsync(
      imageUri,
      [{ resize: { width: 512, height: 512 } }],
      { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG, base64: true }
    );

    const base64 = resized.base64;
    if (!base64) throw new Error('Failed to encode image');

    const response = await axios.post(
      `${GOOGLE_VISION_URL}?key=${GOOGLE_VISION_API_KEY}`,
      {
        requests: [{
          image: { content: base64 },
          features: [
            { type: 'LABEL_DETECTION', maxResults: 20 },
            { type: 'FACE_DETECTION', maxResults: 10 },
            { type: 'IMAGE_PROPERTIES', maxResults: 5 },
          ],
        }],
      },
      { timeout: 15000 }
    );

    const result = response.data.responses?.[0];
    if (!result) throw new Error('Empty Vision API response');

    const labels: string[] = (result.labelAnnotations ?? []).map(
      (l: { description: string }) => l.description
    );
    const faces = result.faceAnnotations ?? [];
    const { category, confidence } = mapLabelsToCategory(labels);

    const isOutdoor = labels.some((l) =>
      ['Outdoor', 'Sky', 'Nature', 'Mountain', 'Beach', 'Field'].includes(l)
    );

    return {
      primaryCategory: category,
      confidence,
      rawLabels: labels,
      hasFaces: faces.length > 0,
      faceCount: faces.length,
      isOutdoor,
    };
  }
}
