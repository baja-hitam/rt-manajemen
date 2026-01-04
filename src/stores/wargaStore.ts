import { create } from 'zustand';
import api from '../services/api';
import { Warga } from '../types';

interface WargaState {
  list: Warga[];
  selected: Warga | null;
  isLoading: boolean;
  isLoadingDetail: boolean;
  error: string | null;
  total: number;
  currentPage: number;
  lastPage: number;
  searchQuery: string;
  domisiliFilter: string | null;

  // Actions
  search: (query?: string, domisili?: string) => Promise<void>;
  isLoadingMore: boolean;
  loadMore: () => Promise<void>;
  getDetail: (id: number) => Promise<Warga | null>;
  clearSelected: () => void;
  clearSearch: () => void;
}

export const useWargaStore = create<WargaState>((set, get) => ({
  list: [],
  selected: null,
  isLoading: false,
  isLoadingDetail: false,
  isLoadingMore: false,
  error: null,
  total: 0,
  currentPage: 1,
  lastPage: 1,
  searchQuery: '',
  domisiliFilter: null,



  search: async (query?: string, domisili?: string) => {
    set({ 
      isLoading: true, 
      error: null,
      searchQuery: query || '',
      domisiliFilter: domisili || null,
      currentPage: 1, // Reset page
      list: [], // Reset list
    });

    try {
      const data = await api.getWargaList({
        search: query,
        domisili: domisili,
        page: 1,
      });

      set({
        list: data.data,
        total: data.total,
        currentPage: data.current_page,
        lastPage: data.last_page,
        isLoading: false,
      });
    } catch (error: any) {
      set({
        isLoading: false,
        error: 'Gagal memuat data warga',
      });
    }
  },

  loadMore: async () => {
    const { currentPage, lastPage, searchQuery, domisiliFilter, isLoadingMore } = get();
    if (currentPage >= lastPage || isLoadingMore) return;

    set({ isLoadingMore: true });

    try {
      const nextPage = currentPage + 1;
      const data = await api.getWargaList({
        search: searchQuery,
        domisili: domisiliFilter || undefined,
        page: nextPage,
      });

      set((state) => ({
        list: [...state.list, ...data.data],
        currentPage: data.current_page,
        lastPage: data.last_page,
        isLoadingMore: false,
      }));
    } catch (error) {
      set({ isLoadingMore: false });
    }
  },

  getDetail: async (id: number) => {
    set({ isLoadingDetail: true, error: null });

    try {
      const data = await api.getWargaDetail(id);
      set({
        selected: data,
        isLoadingDetail: false,
      });
      return data;
    } catch (error: any) {
      set({
        isLoadingDetail: false,
        error: 'Gagal memuat detail warga',
      });
      return null;
    }
  },

  clearSelected: () => set({ selected: null }),

  clearSearch: () => set({
    list: [],
    searchQuery: '',
    domisiliFilter: null,
    total: 0,
    currentPage: 1,
    lastPage: 1,
  }),
}));
