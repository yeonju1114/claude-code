import { getDatabase } from './database';
import { Photo, PhotoCategory, PhotoStatus } from '../../types/photo';

function rowToPhoto(row: Record<string, unknown>): Photo {
  return {
    id: row.id as string,
    uri: row.uri as string,
    filename: row.filename as string,
    width: row.width as number,
    height: row.height as number,
    fileSize: row.file_size as number,
    mediaType: row.media_type as 'photo' | 'video',
    createdAt: row.created_at as number,
    locationLat: row.location_lat as number | undefined,
    locationLng: row.location_lng as number | undefined,
    dhash: row.dhash as string | undefined,
    status: row.status as PhotoStatus,
    classifiedAt: row.classified_at as number | undefined,
    primaryCategory: row.primary_category as PhotoCategory | undefined,
    confidence: row.confidence as number | undefined,
    hasFaces: Boolean(row.has_faces),
    faceCount: (row.face_count as number) ?? 0,
    isOutdoor: Boolean(row.is_outdoor),
    rawLabels: row.raw_labels ? JSON.parse(row.raw_labels as string) : undefined,
    dominantColors: row.dominant_colors ? JSON.parse(row.dominant_colors as string) : undefined,
  };
}

export async function upsertPhoto(photo: Photo): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    `INSERT OR REPLACE INTO photos
      (id, uri, filename, width, height, file_size, media_type, created_at,
       location_lat, location_lng, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      photo.id, photo.uri, photo.filename, photo.width, photo.height,
      photo.fileSize, photo.mediaType, photo.createdAt,
      photo.locationLat ?? null, photo.locationLng ?? null, photo.status,
    ]
  );
}

export async function updatePhotoHash(id: string, dhash: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    `UPDATE photos SET dhash = ?, status = 'hashed' WHERE id = ?`,
    [dhash, id]
  );
}

export async function updatePhotoClassification(
  id: string,
  category: PhotoCategory,
  confidence: number,
  hasFaces: boolean,
  faceCount: number,
  isOutdoor: boolean,
  rawLabels: string[],
): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    `UPDATE photos
     SET primary_category = ?, confidence = ?, has_faces = ?, face_count = ?,
         is_outdoor = ?, raw_labels = ?, classified_at = ?, status = 'classified'
     WHERE id = ?`,
    [
      category, confidence, hasFaces ? 1 : 0, faceCount,
      isOutdoor ? 1 : 0, JSON.stringify(rawLabels),
      Math.floor(Date.now() / 1000), id,
    ]
  );
}

export async function getPhotos(limit: number, offset: number): Promise<Photo[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<Record<string, unknown>>(
    `SELECT * FROM photos ORDER BY created_at DESC LIMIT ? OFFSET ?`,
    [limit, offset]
  );
  return rows.map(rowToPhoto);
}

export async function getPhotosByCategory(
  category: PhotoCategory,
  limit: number,
  offset: number,
): Promise<Photo[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<Record<string, unknown>>(
    `SELECT * FROM photos WHERE primary_category = ? ORDER BY created_at DESC LIMIT ? OFFSET ?`,
    [category, limit, offset]
  );
  return rows.map(rowToPhoto);
}

export async function getPhotosWithoutHash(): Promise<Photo[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<Record<string, unknown>>(
    `SELECT * FROM photos WHERE dhash IS NULL AND media_type = 'photo' LIMIT 200`
  );
  return rows.map(rowToPhoto);
}

export async function getPhotosWithoutClassification(): Promise<Photo[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<Record<string, unknown>>(
    `SELECT * FROM photos WHERE classified_at IS NULL AND media_type = 'photo' LIMIT 50`
  );
  return rows.map(rowToPhoto);
}

export async function getAllHashes(): Promise<{ id: string; dhash: string }[]> {
  const db = await getDatabase();
  return db.getAllAsync<{ id: string; dhash: string }>(
    `SELECT id, dhash FROM photos WHERE dhash IS NOT NULL`
  );
}

export async function existsById(id: string): Promise<boolean> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<{ count: number }>(
    `SELECT COUNT(*) as count FROM photos WHERE id = ?`,
    [id]
  );
  return (row?.count ?? 0) > 0;
}

export async function getTotalCount(): Promise<number> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<{ count: number }>(
    `SELECT COUNT(*) as count FROM photos`
  );
  return row?.count ?? 0;
}

export async function deletePhoto(id: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(`DELETE FROM photos WHERE id = ?`, [id]);
}
