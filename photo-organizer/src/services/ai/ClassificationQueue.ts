import { GoogleVisionProvider } from './GoogleVisionProvider';
import { updatePhotoClassification } from '../storage/PhotoRepository';
import { Photo } from '../../types/photo';
import { CLASSIFY_CONCURRENCY } from '../../constants/config';

const provider = new GoogleVisionProvider();

type ProgressCallback = (classified: number, total: number) => void;

export async function classifyPhotos(
  photos: Photo[],
  onProgress?: ProgressCallback,
): Promise<void> {
  const available = await provider.isAvailable();
  if (!available) return;

  let done = 0;
  const queue = [...photos];

  async function processOne() {
    const photo = queue.shift();
    if (!photo) return;

    try {
      const result = await provider.classify(photo.uri);
      await updatePhotoClassification(
        photo.id,
        result.primaryCategory,
        result.confidence,
        result.hasFaces,
        result.faceCount,
        result.isOutdoor,
        result.rawLabels,
      );
    } catch {
      // API 오류 시 조용히 넘어감 (재시도는 다음 스캔에서)
    }

    done++;
    onProgress?.(done, photos.length);
    if (queue.length > 0) await processOne();
  }

  const workers = Array.from(
    { length: Math.min(CLASSIFY_CONCURRENCY, photos.length) },
    () => processOne()
  );
  await Promise.all(workers);
}
