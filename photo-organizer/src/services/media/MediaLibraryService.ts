import * as MediaLibrary from 'expo-media-library';
import { Photo } from '../../types/photo';
import { SCAN_PAGE_SIZE } from '../../constants/config';

export interface AssetPage {
  photos: Photo[];
  hasNextPage: boolean;
  endCursor?: string;
}

export async function requestPermissions(): Promise<boolean> {
  const { status } = await MediaLibrary.requestPermissionsAsync();
  return status === 'granted';
}

export async function getPermissionStatus(): Promise<MediaLibrary.PermissionStatus> {
  const { status } = await MediaLibrary.getPermissionsAsync();
  return status;
}

export async function fetchAssetPage(cursor?: string): Promise<AssetPage> {
  const result = await MediaLibrary.getAssetsAsync({
    first: SCAN_PAGE_SIZE,
    after: cursor,
    mediaType: [MediaLibrary.MediaType.photo],
    sortBy: MediaLibrary.SortBy.creationTime,
  });

  const photos: Photo[] = result.assets.map((asset) => ({
    id: asset.id,
    uri: asset.uri,
    filename: asset.filename,
    width: asset.width,
    height: asset.height,
    fileSize: 0,
    mediaType: 'photo',
    createdAt: asset.creationTime,
    locationLat: (asset as any).location?.latitude,
    locationLng: (asset as any).location?.longitude,
    status: 'pending',
    hasFaces: false,
    faceCount: 0,
    isOutdoor: false,
  }));

  return {
    photos,
    hasNextPage: result.hasNextPage,
    endCursor: result.endCursor,
  };
}

export async function deleteAssets(ids: string[]): Promise<boolean> {
  try {
    await MediaLibrary.deleteAssetsAsync(ids);
    return true;
  } catch {
    return false;
  }
}
