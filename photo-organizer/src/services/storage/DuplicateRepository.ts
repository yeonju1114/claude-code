import { getDatabase } from './database';
import { DuplicateGroup, DuplicateStatus } from '../../types/duplicate';
import { Photo } from '../../types/photo';
import { getPhotos } from './PhotoRepository';

export async function saveDuplicateGroup(
  groupId: string,
  photoIds: string[],
  keepId: string,
): Promise<void> {
  const db = await getDatabase();
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `INSERT OR IGNORE INTO duplicate_groups (id, keep_id) VALUES (?, ?)`,
      [groupId, keepId]
    );
    for (const photoId of photoIds) {
      await db.runAsync(
        `INSERT OR IGNORE INTO duplicate_group_photos (group_id, photo_id) VALUES (?, ?)`,
        [groupId, photoId]
      );
    }
  });
}

export async function getDuplicateGroups(): Promise<DuplicateGroup[]> {
  const db = await getDatabase();
  const groups = await db.getAllAsync<{ id: string; keep_id: string; status: string; created_at: number }>(
    `SELECT * FROM duplicate_groups WHERE status = 'pending' ORDER BY created_at DESC`
  );

  const result: DuplicateGroup[] = [];
  for (const group of groups) {
    const photoRows = await db.getAllAsync<{ photo_id: string }>(
      `SELECT photo_id FROM duplicate_group_photos WHERE group_id = ?`,
      [group.id]
    );
    const photoIds = photoRows.map((r) => r.photo_id);

    const photos: Photo[] = [];
    for (const photoId of photoIds) {
      const photoRow = await db.getFirstAsync<Record<string, unknown>>(
        `SELECT * FROM photos WHERE id = ?`, [photoId]
      );
      if (photoRow) {
        photos.push({
          id: photoRow.id as string,
          uri: photoRow.uri as string,
          filename: photoRow.filename as string,
          width: (photoRow.width as number) ?? 0,
          height: (photoRow.height as number) ?? 0,
          fileSize: (photoRow.file_size as number) ?? 0,
          mediaType: (photoRow.media_type as 'photo' | 'video') ?? 'photo',
          createdAt: (photoRow.created_at as number) ?? 0,
          status: (photoRow.status as import('../../types/photo').PhotoStatus) ?? 'pending',
          hasFaces: Boolean(photoRow.has_faces),
          faceCount: (photoRow.face_count as number) ?? 0,
          isOutdoor: Boolean(photoRow.is_outdoor),
        });
      }
    }

    result.push({
      id: group.id,
      photos,
      keepId: group.keep_id,
      status: group.status as DuplicateStatus,
      createdAt: group.created_at,
    });
  }
  return result;
}

export async function updateGroupStatus(groupId: string, status: DuplicateStatus): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    `UPDATE duplicate_groups SET status = ? WHERE id = ?`,
    [status, groupId]
  );
}

export async function getPendingGroupCount(): Promise<number> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<{ count: number }>(
    `SELECT COUNT(*) as count FROM duplicate_groups WHERE status = 'pending'`
  );
  return row?.count ?? 0;
}
