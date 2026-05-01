import * as ImageManipulator from 'expo-image-manipulator';
import * as FileSystem from 'expo-file-system';

// dHash: 9×8 픽셀로 리사이즈 후 인접 픽셀 밝기 비교로 64비트 해시 생성
export async function computeDHash(uri: string): Promise<string | null> {
  try {
    const resized = await ImageManipulator.manipulateAsync(
      uri,
      [{ resize: { width: 9, height: 8 } }],
      { compress: 1, format: ImageManipulator.SaveFormat.JPEG, base64: true }
    );

    if (!resized.base64) return null;

    const pixels = await decodeJpegToGrayscale(resized.base64);
    if (!pixels) return null;

    return computeHashFromPixels(pixels);
  } catch {
    return null;
  }
}

async function decodeJpegToGrayscale(base64: string): Promise<number[] | null> {
  try {
    // jpeg-js를 이용한 JPEG 디코딩
    const jpegJs = require('jpeg-js');
    const binaryStr = atob(base64);
    const bytes = new Uint8Array(binaryStr.length);
    for (let i = 0; i < binaryStr.length; i++) {
      bytes[i] = binaryStr.charCodeAt(i);
    }
    const decoded = jpegJs.decode(bytes, { useTArray: true });

    // RGBA → 그레이스케일
    const grayscale: number[] = [];
    for (let i = 0; i < decoded.data.length; i += 4) {
      const r = decoded.data[i];
      const g = decoded.data[i + 1];
      const b = decoded.data[i + 2];
      grayscale.push(Math.round(0.299 * r + 0.587 * g + 0.114 * b));
    }
    return grayscale;
  } catch {
    return null;
  }
}

function computeHashFromPixels(pixels: number[]): string {
  let bits = '';
  // 8행 × 9열 → 각 행에서 인접 8쌍 비교 → 64비트
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const left = pixels[row * 9 + col];
      const right = pixels[row * 9 + col + 1];
      bits += left > right ? '1' : '0';
    }
  }

  // 64비트 → 16자 hex
  let hex = '';
  for (let i = 0; i < 64; i += 4) {
    hex += parseInt(bits.slice(i, i + 4), 2).toString(16);
  }
  return hex;
}

export function hammingDistance(hash1: string, hash2: string): number {
  if (hash1.length !== hash2.length) return Infinity;
  let distance = 0;
  for (let i = 0; i < hash1.length; i++) {
    const xor = parseInt(hash1[i], 16) ^ parseInt(hash2[i], 16);
    distance += xor.toString(2).split('1').length - 1;
  }
  return distance;
}
