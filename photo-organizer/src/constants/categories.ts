import { PhotoCategory } from '../types/photo';

export interface CategoryInfo {
  label: string;
  icon: string;
  color: string;
}

export const CATEGORY_INFO: Record<PhotoCategory, CategoryInfo> = {
  food: { label: '음식', icon: '🍽️', color: '#FF6B6B' },
  landscape: { label: '풍경', icon: '🌄', color: '#4ECDC4' },
  people: { label: '사람', icon: '👤', color: '#45B7D1' },
  animals: { label: '동물', icon: '🐾', color: '#96CEB4' },
  events: { label: '이벤트', icon: '🎉', color: '#FFEAA7' },
  travel: { label: '여행', icon: '✈️', color: '#DDA0DD' },
  architecture: { label: '건축', icon: '🏛️', color: '#98D8C8' },
  documents: { label: '문서', icon: '📄', color: '#B8B8B8' },
  screenshots: { label: '스크린샷', icon: '📱', color: '#A8E6CF' },
  other: { label: '기타', icon: '📷', color: '#D4D4D4' },
};

// Google Vision API 라벨 → PhotoCategory 매핑
export const CATEGORY_MAP: Record<string, PhotoCategory> = {
  Food: 'food', Meal: 'food', Restaurant: 'food', Drink: 'food',
  Cuisine: 'food', Dish: 'food', Snack: 'food', Dessert: 'food',
  Sky: 'landscape', Mountain: 'landscape', Nature: 'landscape', Beach: 'landscape',
  Ocean: 'landscape', Forest: 'landscape', Sunset: 'landscape', Lake: 'landscape',
  River: 'landscape', Field: 'landscape', Garden: 'landscape', Park: 'landscape',
  Person: 'people', Face: 'people', Portrait: 'people', Selfie: 'people',
  People: 'people', Human: 'people', Child: 'people', Baby: 'people',
  Dog: 'animals', Cat: 'animals', Animal: 'animals', Bird: 'animals',
  Fish: 'animals', Pet: 'animals', Wildlife: 'animals', Horse: 'animals',
  Party: 'events', Concert: 'events', Wedding: 'events', Birthday: 'events',
  Festival: 'events', Celebration: 'events', Ceremony: 'events',
  Tourism: 'travel', Travel: 'travel', Landmark: 'travel', Monument: 'travel',
  Tower: 'travel', Temple: 'travel',
  Building: 'architecture', Architecture: 'architecture', City: 'architecture',
  Skyscraper: 'architecture', House: 'architecture',
  Document: 'documents', Text: 'documents', Paper: 'documents',
  Screenshot: 'screenshots', 'User interface': 'screenshots', App: 'screenshots',
};
