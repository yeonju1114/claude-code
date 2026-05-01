import { create } from 'zustand';
import { Photo } from '../types/photo';
import { PhotoCategory } from '../types/photo';
import { getPhotos, getPhotosByCategory } from '../services/storage/PhotoRepository';

interface PhotoStore {
  photos: Photo[];
  isLoading: boolean;
  hasMore: boolean;
  page: number;
  activeFilter?: PhotoCategory;
  setFilter: (category?: PhotoCategory) => void;
  loadPhotos: (reset?: boolean) => Promise<void>;
  addPhoto: (photo: Photo) => void;
  removePhoto: (id: string) => void;
}

const PAGE_SIZE = 60;

export const usePhotoStore = create<PhotoStore>((set, get) => ({
  photos: [],
  isLoading: false,
  hasMore: true,
  page: 0,
  activeFilter: undefined,

  setFilter: (category) => {
    set({ activeFilter: category, photos: [], page: 0, hasMore: true });
    get().loadPhotos(true);
  },

  loadPhotos: async (reset = false) => {
    const { isLoading, hasMore, page, activeFilter } = get();
    if (isLoading || (!hasMore && !reset)) return;

    const currentPage = reset ? 0 : page;
    set({ isLoading: true });

    try {
      const fetched = activeFilter
        ? await getPhotosByCategory(activeFilter, PAGE_SIZE, currentPage * PAGE_SIZE)
        : await getPhotos(PAGE_SIZE, currentPage * PAGE_SIZE);

      set((state) => ({
        photos: reset ? fetched : [...state.photos, ...fetched],
        page: currentPage + 1,
        hasMore: fetched.length === PAGE_SIZE,
        isLoading: false,
      }));
    } catch {
      set({ isLoading: false });
    }
  },

  addPhoto: (photo) => set((state) => ({ photos: [photo, ...state.photos] })),

  removePhoto: (id) =>
    set((state) => ({ photos: state.photos.filter((p) => p.id !== id) })),
}));
