import { create } from 'zustand';
import api from '../services/api';
import { Category, Transaction, FinanceReport } from '../types';

interface FinanceState {
  categories: Category[];
  transactions: Transaction[];
  report: FinanceReport | null;
  isLoadingCategories: boolean;
  isLoadingMoreCategories: boolean;
  isLoadingTransactions: boolean;
  isLoadingReport: boolean;
  isSaving: boolean;
  error: string | null;

  // Pagination State
  currentPageCategories: number;
  lastPageCategories: number;

  // Actions
  loadCategories: () => Promise<void>;
  createCategory: (name: string) => Promise<boolean>;
  updateCategory: (id: number, name: string) => Promise<boolean>;
  deleteCategory: (id: number) => Promise<boolean>;
  loadMoreCategories: () => Promise<void>;
  loadTransactions: () => Promise<void>;
  createTransaction: (data: {
    kategori_id: number;
    tipe: 'in' | 'out';
    nama_pelaku: string;
    nominal: number;
    tanggal: string;
    keterangan?: string;
  }) => Promise<boolean>;
  loadReport: () => Promise<void>;
  loadAll: () => Promise<void>;
  getTransactionsByCategory: (categoryId: number) => Transaction[];
}

export const useFinanceStore = create<FinanceState>((set, get) => ({
  categories: [],
  transactions: [],
  report: null,
  isLoadingCategories: false,
  isLoadingMoreCategories: false,
  isLoadingTransactions: false,
  isLoadingReport: false,
  isSaving: false,
  error: null,
  currentPageCategories: 1,
  lastPageCategories: 1,

  loadCategories: async () => {
    set({ 
      isLoadingCategories: true, 
      error: null,
      currentPageCategories: 1,
    });

    try {
      const data = await api.getCategories({ page: 1 });
      set({
        categories: data.data,
        currentPageCategories: data.current_page,
        lastPageCategories: data.last_page,
        isLoadingCategories: false,
      });
    } catch {
      set({
        isLoadingCategories: false,
        error: 'Gagal memuat kategori',
      });
    }
  },

  loadMoreCategories: async () => {
    const { currentPageCategories, lastPageCategories, isLoadingMoreCategories } = get();
    if (currentPageCategories >= lastPageCategories || isLoadingMoreCategories) return;

    set({ isLoadingMoreCategories: true });

    try {
      const nextPage = currentPageCategories + 1;
      const data = await api.getCategories({ page: nextPage });
      
      set((state) => ({
        categories: [...state.categories, ...data.data],
        currentPageCategories: data.current_page,
        lastPageCategories: data.last_page,
        isLoadingMoreCategories: false,
      }));
    } catch {
      set({ isLoadingMoreCategories: false });
    }
  },

  createCategory: async (name: string) => {
    set({ isSaving: true, error: null });

    try {
      await api.createCategory(name);
      set({ isSaving: false });
      await get().loadCategories();
      return true;
    } catch {
      set({
        isSaving: false,
        error: 'Gagal membuat kategori',
      });
      return false;
    }
  },

  updateCategory: async (id: number, name: string) => {
    set({ isSaving: true, error: null });

    try {
      await api.updateCategory(id, name);
      set({ isSaving: false });
      await get().loadCategories();
      return true;
    } catch {
      set({
        isSaving: false,
        error: 'Gagal mengupdate kategori',
      });
      return false;
    }
  },

  deleteCategory: async (id: number) => {
    set({ isSaving: true, error: null });

    try {
      await api.deleteCategory(id);
      set({ isSaving: false });
      await get().loadCategories();
      return true;
    } catch {
      set({
        isSaving: false,
        error: 'Gagal menghapus kategori',
      });
      return false;
    }
  },

  loadTransactions: async () => {
    set({ isLoadingTransactions: true, error: null });

    try {
      const data = await api.getTransactions({ per_page: 100 });
      set({
        transactions: data.data,
        isLoadingTransactions: false,
      });
    } catch {
      set({
        isLoadingTransactions: false,
        error: 'Gagal memuat transaksi',
      });
    }
  },

  createTransaction: async (data) => {
    set({ isSaving: true, error: null });

    try {
      await api.createTransaction(data);
      set({ isSaving: false });
      await get().loadTransactions();
      await get().loadReport();
      return true;
    } catch {
      set({
        isSaving: false,
        error: 'Gagal menyimpan transaksi',
      });
      return false;
    }
  },

  loadReport: async () => {
    set({ isLoadingReport: true });

    try {
      const data = await api.getFinanceReport();
      set({
        report: data,
        isLoadingReport: false,
      });
    } catch {
      set({ isLoadingReport: false });
    }
  },

  loadAll: async () => {
    await Promise.all([
      get().loadCategories(),
      get().loadTransactions(),
      get().loadReport(),
    ]);
  },

  getTransactionsByCategory: (categoryId: number) => {
    const txs = get().transactions;
    return txs.filter(t => {
      // Check nested category object
      if (t.category?.id == categoryId) return true;
      // Check if there's a direct foreign key property (common in Laravel APIs)
      // @ts-ignore - Check for implicit foreign key that might not be in the strict type yet
      if (t.kategori_id == categoryId) return true;
      // @ts-ignore
      if (t.category_id == categoryId) return true;
      return false;
    });
  },
}));
