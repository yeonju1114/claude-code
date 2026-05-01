import { getAllHashes, getPhotosWithoutHash, updatePhotoHash } from '../storage/PhotoRepository';
import { saveDuplicateGroup } from '../storage/DuplicateRepository';
import { computeDHash, hammingDistance } from './DHashCalculator';
import { DUPLICATE_HAMMING_THRESHOLD, HASH_CONCURRENCY } from '../../constants/config';
import { Photo } from '../../types/photo';

type ProgressCallback = (hashed: number, total: number) => void;

export async function hashAllPhotos(
  photos: Photo[],
  onProgress?: ProgressCallback,
): Promise<void> {
  let done = 0;
  const queue = [...photos];

  async function processOne() {
    const photo = queue.shift();
    if (!photo) return;
    const hash = await computeDHash(photo.uri);
    if (hash) await updatePhotoHash(photo.id, hash);
    done++;
    onProgress?.(done, photos.length);
    if (queue.length > 0) await processOne();
  }

  const workers = Array.from(
    { length: Math.min(HASH_CONCURRENCY, photos.length) },
    () => processOne()
  );
  await Promise.all(workers);
}

export async function detectDuplicates(): Promise<number> {
  const allHashes = await getAllHashes();
  const groups = new Map<string, string[]>();

  // Exact match grouping
  for (const { id, dhash } of allHashes) {
    const existing = groups.get(dhash) ?? [];
    existing.push(id);
    groups.set(dhash, existing);
  }

  let duplicateGroupCount = 0;

  for (const [, ids] of groups) {
    if (ids.length < 2) continue;
    // 해상도 기준 keep 선택 (DB에서 직접 비교 - 여기선 첫 번째를 keep으로)
    const keepId = ids[0];
    const groupId = `dup_${keepId}`;
    await saveDuplicateGroup(groupId, ids, keepId);
    duplicateGroupCount++;
  }

  return duplicateGroupCount;
}
