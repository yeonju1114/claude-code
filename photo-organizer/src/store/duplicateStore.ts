import { create } from 'zustand';
import { DuplicateGroup } from '../types/duplicate';
import { getDuplicateGroups, updateGroupStatus } from '../services/storage/DuplicateRepository';

interface DuplicateStore {
  groups: DuplicateGroup[];
  isLoading: boolean;
  loadGroups: () => Promise<void>;
  dismissGroup: (groupId: string) => Promise<void>;
  markReviewed: (groupId: string) => Promise<void>;
}

export const useDuplicateStore = create<DuplicateStore>((set, get) => ({
  groups: [],
  isLoading: false,

  loadGroups: async () => {
    set({ isLoading: true });
    try {
      const groups = await getDuplicateGroups();
      set({ groups, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  dismissGroup: async (groupId) => {
    await updateGroupStatus(groupId, 'dismissed');
    set((state) => ({
      groups: state.groups.filter((g) => g.id !== groupId),
    }));
  },

  markReviewed: async (groupId) => {
    await updateGroupStatus(groupId, 'reviewed');
    set((state) => ({
      groups: state.groups.filter((g) => g.id !== groupId),
    }));
  },
}));
