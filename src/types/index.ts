// User model
export interface User {
  id: number;
  name: string;
  email: string;
}

// Warga model
export interface Warga {
  id: number;
  nama_lengkap: string;
  nik: string;
  no_kk: string;
  tempat_lahir: string;
  tanggal_lahir: string;
  alamat: string;
  domisili: 'RT' | 'Luar';
}

export interface WargaListResponse {
  data: Warga[];
  current_page: number;
  last_page: number;
  total: number;
}

// Category model
export interface Category {
  id: number;
  nama_kategori: string;
  transactions_count: number;
  total_in: number;
  total_out: number;
  balance: number;
}

export interface CategoryListResponse {
  data: Category[];
  current_page: number;
  last_page: number;
  total: number;
}

// Transaction model
export interface Transaction {
  id: number;
  tanggal: string;
  tipe: 'in' | 'out';
  nama_pelaku: string;
  nominal: number;
  keterangan: string;
  category?: {
    id: number;
    nama_kategori: string;
  };
}

export interface TransactionListResponse {
  data: Transaction[];
  current_page: number;
  last_page: number;
  total: number;
}

// Finance report
export interface FinanceReport {
  total_in: number;
  total_out: number;
  balance: number;
}

// Navigation types
export type RootStackParamList = {
  Login: undefined;
  Main: undefined;
  WargaDetail: { id: number };
};

export type MainTabParamList = {
  Home: undefined;
  Warga: undefined;
  Finance: undefined;
};
