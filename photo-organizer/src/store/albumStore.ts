import { create } from 'zustand';
import { Album } from '../types/album';
import { getAlbums } from '../services/storage/AlbumRepository';

interface AlbumStore {
  albums: Album[];
  isLoading: boolean;
  loadAlbums: () => Promise<void>;
}

export const useAlbumStore = create<AlbumStore>((set) => ({
  albums: [],
  isLoading: false,

  loadAlbums: async () => {
    set({ isLoading: true });
    try {
      const albums = await getAlbums();
      set({ albums, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },
}));
