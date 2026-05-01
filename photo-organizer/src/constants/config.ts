export const GOOGLE_VISION_API_KEY = process.env.EXPO_PUBLIC_GOOGLE_VISION_API_KEY ?? '';
export const GOOGLE_VISION_URL = 'https://vision.googleapis.com/v1/images:annotate';

export const SCAN_PAGE_SIZE = 100;
export const HASH_CONCURRENCY = 10;
export const CLASSIFY_CONCURRENCY = 3;
export const VISION_BATCH_SIZE = 16;

// 중복 감지 해밍 거리 임계값
export const DUPLICATE_HAMMING_THRESHOLD = 10;

// 카테고리 앨범 생성 최소 사진 수
export const CATEGORY_ALBUM_MIN_PHOTOS = 15;

// 이벤트 앨범: 같은 이벤트로 볼 시간 범위 (밀리초)
export const EVENT_TIME_WINDOW_MS = 48 * 60 * 60 * 1000; // 48시간

// GPS 클러스터 반경 (km)
export const EVENT_GPS_RADIUS_KM = 0.5;
