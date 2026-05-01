import { PhotoCategory } from '../../types/photo';
import { CATEGORY_MAP } from '../../constants/categories';

export function mapLabelsToCategory(labels: string[]): { category: PhotoCategory; confidence: number } {
  const scores = new Map<PhotoCategory, number>();

  for (const label of labels) {
    const category = CATEGORY_MAP[label];
    if (category) {
      scores.set(category, (scores.get(category) ?? 0) + 1);
    }
  }

  if (scores.size === 0) return { category: 'other', confidence: 0.5 };

  let bestCategory: PhotoCategory = 'other';
  let bestScore = 0;
  for (const [cat, score] of scores) {
    if (score > bestScore) {
      bestScore = score;
      bestCategory = cat;
    }
  }

  return {
    category: bestCategory,
    confidence: Math.min(bestScore / labels.length, 1.0),
  };
}
