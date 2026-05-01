import { getDatabase } from './database';
import { Album, AlbumType } from '../../types/album';
import { PhotoCategory } from '../../types/photo';
import { Photo } from '../../types/photo';

function rowToAlbum(row: Record<string, unknown>): Album {
  return {
    id: row.id as string,
    name: row.name as string,
    type: row.type as AlbumType,
    coverPhotoId: row.cover_photo_id as string | undefined,
    category: row.category as PhotoCategory | undefined,
    createdAt: row.created_at as number,
    updatedAt: row.updated_at as number,
    photoCount: row.photo_count as number,
  };
}

export async function upsertAlbum(album: Album): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    `INSERT OR REPLACE INTO albums (id, name, type, cover_photo_id, category, photo_count, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [album.id, album.name, album.type, album.coverPhotoId ?? null, album.category ?? null,
     album.photoCount, Math.floor(Date.now() / 1000)]
  );
}

export async function addPhotosToAlbum(albumId: string, photoIds: string[]): Promise<void> {
  const db = await getDatabase();
  await db.withTransactionAsync(async () => {
    for (const photoId of photoIds) {
      await db.runAsync(
        `INSERT OR IGNORE INTO album_photos (album_id, photo_id) VALUES (?, ?)`,
        [albumId, photoId]
      );
    }
    await db.runAsync(
      `UPDATE albums SET photo_count = (SELECT COUNT(*) FROM album_photos WHERE album_id = ?),
       updated_at = ? WHERE id = ?`,
      [albumId, Math.floor(Date.now() / 1000), albumId]
    );
  });
}

export async function getAlbums(): Promise<Album[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<Record<string, unknown>>(
    `SELECT * FROM albums ORDER BY updated_at DESC`
  );
  return rows.map(rowToAlbum);
}

export async function getAlbumPhotos(albumId: string, limit: number, offset: number): Promise<Photo[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<Record<string, unknown>>(
    `SELECT p.* FROM photos p
     JOIN album_photos ap ON p.id = ap.photo_id
     WHERE ap.album_id = ?
     ORDER BY p.created_at DESC LIMIT ? OFFSET ?`,
    [albumId, limit, offset]
  );
  return rows.map((row) => ({
    id: row.id as string,
    uri: row.uri as string,
    filename: row.filename as string,
    width: row.width as number,
    height: row.height as number,
    fileSize: row.file_size as number,
    mediaType: row.media_type as 'photo' | 'video',
    createdAt: row.created_at as number,
    status: row.status as import('../../types/photo').PhotoStatus,
    hasFaces: Boolean(row.has_faces),
    faceCount: (row.face_count as number) ?? 0,
    isOutdoor: Boolean(row.is_outdoor),
  }));
}

export async function deleteSmartAlbums(): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(`DELETE FROM albums WHERE type IN ('smart', 'event', 'chronological')`);
}
