import { fetchAssetPage } from './MediaLibraryService';
import { upsertPhoto, existsById, getTotalCount } from '../storage/PhotoRepository';
import { ScanProgress } from '../../types/scan';

type ProgressCallback = (progress: ScanProgress) => void;

let isScanning = false;

export function getIsScanning(): boolean {
  return isScanning;
}

export async function startScan(onProgress: ProgressCallback): Promise<void> {
  if (isScanning) return;
  isScanning = true;

  const progress: ScanProgress = {
    total: 0,
    scanned: 0,
    hashed: 0,
    classified: 0,
    duplicatesFound: 0,
    status: 'scanning',
  };

  onProgress(progress);

  try {
    let cursor: string | undefined;
    let hasNextPage = true;
    let newPhotos = 0;

    while (hasNextPage) {
      const page = await fetchAssetPage(cursor);
      hasNextPage = page.hasNextPage;
      cursor = page.endCursor;

      for (const photo of page.photos) {
        const alreadyExists = await existsById(photo.id);
        if (!alreadyExists) {
          await upsertPhoto(photo);
          newPhotos++;
        }
        progress.scanned++;
      }

      progress.total = await getTotalCount();
      onProgress({ ...progress });
    }

    progress.status = 'complete';
    onProgress({ ...progress });
  } catch (error) {
    progress.status = 'error';
    onProgress({ ...progress });
    throw error;
  } finally {
    isScanning = false;
  }
}
