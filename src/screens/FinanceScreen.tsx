import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  TextInput,
  Modal,
  FlatList,
  RefreshControl,
} from 'react-native';
import Toast from 'react-native-toast-message';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useFinanceStore } from '../stores/financeStore';
import { pdfGenerator } from '../utils/pdfGenerator';
import { colors, spacing, borderRadius } from '../utils/theme';
import { Category, Transaction } from '../types';

type TabType = 'categories' | 'transactions';

export default function FinanceScreen() {
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [showAddTransaction, setShowAddTransaction] = useState(false);
  const [showCategorySelect, setShowCategorySelect] = useState(false);
  const [categoryName, setCategoryName] = useState('');
  const [txForm, setTxForm] = useState({
    kategori_id: 0,
    tipe: 'in' as 'in' | 'out',
    nama_pelaku: '',
    nominal: '',
  });

  const {
    categories,
    transactions,
    report,
    isLoadingCategories,
    isLoadingMoreCategories,
    isLoadingTransactions,
    isSaving,
    loadCategories,
    loadMoreCategories,
    loadTransactions,
    loadReport,
    loadAll,
    getTransactionsByCategory,
    createCategory,
    deleteCategory,
    createTransaction,
  } = useFinanceStore();

  // State for Transaction Tab Navigation
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);

  useEffect(() => {
    loadAll();
  }, []); // Only initial load

  // Refresh handlers replaced by specific actions
  const onRefreshCategories = async () => {
    loadCategories();
  };

  const onRefreshTransactions = async () => {
    loadTransactions();
  };

  const formatCurrency = (amount: number | string) => {
    const num = typeof amount === 'string' ? parseFloat(amount) : amount;
    return `Rp ${num.toLocaleString('id-ID')}`;
  };

  /* helpers */
  const formatInputCurrency = (value: string) => {
    const numericValue = value.replace(/\D/g, '');
    if (!numericValue) return '';
    return parseInt(numericValue, 10).toLocaleString('id-ID').replace(/,/g, '.');
  };

  const parseInputCurrency = (maskedValue: string) => {
    return maskedValue.replace(/\./g, '');
  };

  const handleAddCategory = async () => {
    if (!categoryName.trim()) return;
    const success = await createCategory(categoryName.trim());
    if (success) {
      setCategoryName('');
      setShowAddCategory(false);
      Toast.show({
        type: 'success',
        text1: 'Berhasil',
        text2: 'Kategori berhasil ditambahkan',
      });
    } else {
      Toast.show({
        type: 'error',
        text1: 'Gagal',
        text2: 'Gagal menambahkan kategori',
      });
    }
  };

  /* helpers */
  const onRefresh = async () => {
    loadAll();
  };

  const handleAddTransaction = async () => {
    const rawNominal = parseInputCurrency(txForm.nominal);
    if (!txForm.kategori_id || !txForm.nama_pelaku || !rawNominal) {
      Alert.alert('Error', 'Semua field wajib diisi');
      return;
    }
    
    const today = new Date().toISOString().split('T')[0];
    const success = await createTransaction({
      kategori_id: txForm.kategori_id,
      tipe: txForm.tipe,
      nama_pelaku: txForm.nama_pelaku,
      nominal: parseInt(rawNominal),
      tanggal: today,
    });
    
    if (success) {
      setTxForm({ kategori_id: 0, tipe: 'in', nama_pelaku: '', nominal: '' });
      setShowAddTransaction(false);
      Toast.show({
        type: 'success',
        text1: 'Berhasil',
        text2: 'Transaksi berhasil disimpan',
      });
    } else {
       Toast.show({
        type: 'error',
        text1: 'Gagal',
        text2: 'Gagal menyimpan transaksi',
      });
    }
  };

  const handleGenerateReport = async (category: Category) => {
    const txs = getTransactionsByCategory(category.id);
    try {
      await pdfGenerator.generateLaporanKeuangan(category, txs);
      Toast.show({
        type: 'success',
        text1: 'Berhasil',
        text2: 'Laporan berhasil dibuat',
      });
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Gagal',
        text2: 'Gagal membuat laporan',
      });
    }
  };

  const handleDeleteCategory = (category: Category) => {
    Alert.alert(
      'Hapus Kategori',
      `Yakin ingin menghapus "${category.nama_kategori}"?`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: async () => {
            const success = await deleteCategory(category.id);
            if (success) {
              Toast.show({
                type: 'success',
                text1: 'Berhasil',
                text2: 'Kategori berhasil dihapus',
              });
            } else {
               Toast.show({
                type: 'error',
                text1: 'Gagal',
                text2: 'Gagal menghapus kategori',
              });
            }
          },
        },
      ]
    );
  };

  const renderCategoryItem = ({ item }: { item: Category }) => (
    <TouchableOpacity
      style={styles.categoryCard}
      onPress={() => setSelectedCategory(item)}
      activeOpacity={0.7}
    >
      <View style={styles.categoryHeader}>
        <Text style={styles.categoryName}>{item.nama_kategori}</Text>
        <View style={styles.categoryActions}>
          <TouchableOpacity 
            onPress={(e) => {
              e.stopPropagation();
              handleGenerateReport(item);
            }}
            style={styles.actionButton}
          >
            <Text style={styles.actionIcon}>📄</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            onPress={(e) => {
              e.stopPropagation();
              handleDeleteCategory(item);
            }}
            style={styles.actionButton}
          >
            <Text style={styles.actionIcon}>🗑️</Text>
          </TouchableOpacity>
        </View>
      </View>
      <View style={styles.categoryStats}>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Masuk</Text>
          <Text style={[styles.statValue, { color: colors.success }]}>
            {formatCurrency(item.total_in)}
          </Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Keluar</Text>
          <Text style={[styles.statValue, { color: colors.danger }]}>
            {formatCurrency(item.total_out)}
          </Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Saldo</Text>
          <Text style={[styles.statValue, { color: colors.primary }]}>
            {formatCurrency(item.balance)}
          </Text>
        </View>
      </View>
      <View style={styles.categoryFooter}>
        <Text style={styles.categoryFooterText}>Ketuk untuk lihat transaksi</Text>
        <Text style={styles.chevronIcon}>›</Text>
      </View>
    </TouchableOpacity>
  );

  const renderCategorySelectionItem = ({ item }: { item: Category }) => (
    <TouchableOpacity
      style={styles.categoryCard}
      onPress={() => {
        setSelectedCategory(item);
      }}
    >
      <View style={styles.categoryHeader}>
        <Text style={styles.categoryName}>{item.nama_kategori}</Text>
        <Text style={styles.chevronIcon}>›</Text>
      </View>
      <View style={styles.categoryStats}>
        <Text style={styles.statLabel}>Saldo: </Text>
        <Text style={[styles.statValue, { color: colors.primary }]}>
          {formatCurrency(item.balance)}
        </Text>
      </View>
    </TouchableOpacity>
  );

  const renderTransaction = ({ item }: { item: Transaction }) => (
    <View style={styles.card}>
      <View style={[
        styles.cardIcon,
        { backgroundColor: item.tipe === 'in' ? `${colors.success}20` : `${colors.danger}20` }
      ]}>
        <Text style={styles.cardIconText}>{item.tipe === 'in' ? '📥' : '📤'}</Text>
      </View>
      <View style={styles.cardContent}>
        <Text style={styles.cardTitle}>{item.nama_pelaku}</Text>
        <Text style={styles.cardSubtitle}>{item.category?.nama_kategori || '-'}</Text>
      </View>
      <View style={styles.cardBalance}>
        <Text style={[
          styles.cardBalanceValue,
          { color: item.tipe === 'in' ? colors.success : colors.danger }
        ]}>
          {item.tipe === 'in' ? '+' : '-'} {formatCurrency(item.nominal)}
        </Text>
        <Text style={styles.cardSubtitle}>{item.tanggal}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Summary Card */}


      {/* Content */}
      <View style={styles.content}>
        {!selectedCategory ? (
          /* Category List */
          isLoadingCategories && categories.length === 0 ? (
            <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 20 }} />
          ) : (
            <FlatList
              data={categories}
              keyExtractor={(item) => item.id.toString()}
              renderItem={renderCategoryItem}
              contentContainerStyle={styles.listContent}
              refreshControl={
                <RefreshControl refreshing={isLoadingCategories} onRefresh={onRefreshCategories} />
              }
              onEndReached={loadMoreCategories}
              onEndReachedThreshold={0.5}
              ListFooterComponent={
                isLoadingMoreCategories ? (
                  <View style={{ padding: spacing.md }}>
                    <ActivityIndicator size="small" color={colors.primary} />
                  </View>
                ) : null
              }
              ListEmptyComponent={<EmptyState message="Belum ada kategori" icon="📂" />}
            />
          )
        ) : (
          /* Transaction Details for Selected Category */
          <View style={{ flex: 1 }}>
            {/* Header with Back Button */}
            <View style={styles.detailHeader}>
              <TouchableOpacity onPress={() => setSelectedCategory(null)} style={styles.backButton}>
                <Text style={styles.backButtonText}>‹ Kembali</Text>
              </TouchableOpacity>
              <Text style={styles.detailTitle}>{selectedCategory.nama_kategori}</Text>
            </View>

            {/* Summary Card for this Category */}
            <LinearGradient
              colors={[colors.primary, colors.secondary]}
              style={styles.summaryCard}
            >
              <View style={styles.summaryRow}>
                <SummaryItem label="📥 Masuk" value={formatCurrency(selectedCategory.total_in)} />
                <View style={styles.summaryDivider} />
                <SummaryItem label="📤 Keluar" value={formatCurrency(selectedCategory.total_out)} />
                <View style={styles.summaryDivider} />
                <SummaryItem label="💰 Saldo" value={formatCurrency(selectedCategory.balance)} />
              </View>
            </LinearGradient>

            {/* Transactions List */}
            <FlatList
              data={getTransactionsByCategory(selectedCategory.id)}
              keyExtractor={(item) => item.id.toString()}
              renderItem={renderTransaction}
              contentContainerStyle={styles.listContent}
              refreshControl={
                <RefreshControl refreshing={isLoadingTransactions} onRefresh={onRefreshTransactions} />
              }
              ListEmptyComponent={<EmptyState message="Belum ada transaksi" icon="📋" />}
            />
          </View>
        )}
      </View>

      {/* FAB - Show Add Category when no category selected, Add Transaction when category selected */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => selectedCategory ? setShowAddTransaction(true) : setShowAddCategory(true)}
      >
        <Text style={styles.fabIcon}>+</Text>
      </TouchableOpacity>

      {/* Add Category Modal */}
      <Modal visible={showAddCategory} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Tambah Kategori</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Nama Kategori"
              value={categoryName}
              onChangeText={setCategoryName}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalButtonCancel}
                onPress={() => setShowAddCategory(false)}
              >
                <Text style={styles.modalButtonCancelText}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalButtonSave}
                onPress={handleAddCategory}
                disabled={isSaving}
              >
                {isSaving ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <Text style={styles.modalButtonSaveText}>Simpan</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Add Transaction Modal */}
      <Modal visible={showAddTransaction} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Tambah Transaksi</Text>
            
            {/* Type Selection */}
            <View style={styles.typeRow}>
              <TouchableOpacity
                style={[styles.typeButton, txForm.tipe === 'in' && styles.typeButtonActiveIn]}
                onPress={() => setTxForm({ ...txForm, tipe: 'in' })}
              >
                <Text style={[styles.typeButtonText, txForm.tipe === 'in' && styles.typeButtonTextActive]}>
                  📥 Masuk
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.typeButton, txForm.tipe === 'out' && styles.typeButtonActiveOut]}
                onPress={() => setTxForm({ ...txForm, tipe: 'out' })}
              >
                <Text style={[styles.typeButtonText, txForm.tipe === 'out' && styles.typeButtonTextActive]}>
                  📤 Keluar
                </Text>
              </TouchableOpacity>
            </View>

            {/* Category Select Button */}
            <TouchableOpacity
              style={styles.selectButton}
              onPress={() => setShowCategorySelect(true)}
            >
              <Text style={[
                styles.selectButtonText,
                !txForm.kategori_id && { color: colors.textSecondary }
              ]}>
                {categories.find(c => c.id === txForm.kategori_id)?.nama_kategori || 'Pilih Kategori'}
              </Text>
              <Text style={styles.selectButtonIcon}>▼</Text>
            </TouchableOpacity>

            <TextInput
              style={styles.modalInput}
              placeholder="Nama"
              value={txForm.nama_pelaku}
              onChangeText={(v) => setTxForm({ ...txForm, nama_pelaku: v })}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Nominal (Rp)"
              keyboardType="numeric"
              value={txForm.nominal}
              onChangeText={(v) => {
                const formatted = formatInputCurrency(v);
                setTxForm({ ...txForm, nominal: formatted });
              }}
            />
            
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalButtonCancel}
                onPress={() => setShowAddTransaction(false)}
              >
                <Text style={styles.modalButtonCancelText}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.modalButtonSave,
                  { backgroundColor: txForm.tipe === 'in' ? colors.success : colors.danger }
                ]}
                onPress={handleAddTransaction}
                disabled={isSaving}
              >
                {isSaving ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <Text style={styles.modalButtonSaveText}>Simpan</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Category Select Modal */}
      <Modal visible={showCategorySelect} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Pilih Kategori</Text>
            <FlatList
              data={categories}
              keyExtractor={(item) => item.id.toString()}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.selectItem,
                    txForm.kategori_id === item.id && styles.selectItemActive
                  ]}
                  onPress={() => {
                    setTxForm({ ...txForm, kategori_id: item.id });
                    setShowCategorySelect(false);
                  }}
                >
                  <Text style={[
                    styles.selectItemText,
                    txForm.kategori_id === item.id && styles.selectItemTextActive
                  ]}>
                    {item.nama_kategori}
                  </Text>
                  {txForm.kategori_id === item.id && (
                    <Text style={styles.selectItemCheck}>✓</Text>
                  )}
                </TouchableOpacity>
              )}
              style={{ maxHeight: 300 }}
            />
            <TouchableOpacity
              style={[styles.modalButtonCancel, { marginTop: spacing.md }]}
              onPress={() => setShowCategorySelect(false)}
            >
              <Text style={styles.modalButtonCancelText}>Tutup</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function SummaryItem({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.summaryItem}>
      <Text style={styles.summaryLabel}>{label}</Text>
      <Text style={styles.summaryValue}>{value}</Text>
    </View>
  );
}

function EmptyState({ message, icon }: { message: string; icon: string }) {
  return (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyIcon}>{icon}</Text>
      <Text style={styles.emptyText}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { flex: 1 },
  summaryCard: { margin: spacing.md, padding: spacing.lg, borderRadius: borderRadius.xl },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center' },
  summaryDivider: { width: 1, height: 40, backgroundColor: 'rgba(255,255,255,0.3)' },
  summaryItem: { alignItems: 'center' },
  summaryLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 12 },
  summaryValue: { color: '#fff', fontSize: 14, fontWeight: 'bold', marginTop: 4 },
  
  // New Styles
  categoryCard: {
    backgroundColor: '#fff',
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.textPrimary,
  },
  deleteIcon: {
    fontSize: 18,
  },
  categoryStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  statItem: {
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  statValue: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  printButton: {
    backgroundColor: `${colors.primary}10`,
    padding: spacing.sm,
    borderRadius: borderRadius.sm,
    alignItems: 'center',
  },
  printButtonText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '600',
  },
  chevronIcon: {
    fontSize: 20,
    color: colors.textSecondary,
    fontWeight: 'bold',
  },
  detailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backButton: {
    marginRight: spacing.md,
    padding: spacing.xs,
  },
  backButtonText: {
    color: colors.primary,
    fontWeight: 'bold',
    fontSize: 16,
  },
  detailTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textPrimary,
  },
  tabContainer: { flexDirection: 'row', marginHorizontal: spacing.md, backgroundColor: colors.surface, borderRadius: borderRadius.md, padding: 4 },
  tab: { flex: 1, paddingVertical: spacing.sm, alignItems: 'center', borderRadius: borderRadius.sm },
  tabActive: { backgroundColor: colors.primary },
  tabText: { fontSize: 14, color: colors.textSecondary },
  tabTextActive: { color: '#fff', fontWeight: '600' },
  loader: { flex: 1, justifyContent: 'center' },
  listContent: { padding: spacing.md, flexGrow: 1 },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, borderRadius: borderRadius.lg, padding: spacing.md, marginBottom: spacing.sm },
  cardIcon: { width: 44, height: 44, backgroundColor: `${colors.primary}15`, borderRadius: borderRadius.md, justifyContent: 'center', alignItems: 'center' },
  cardIconText: { fontSize: 20 },
  cardContent: { flex: 1, marginLeft: spacing.md },
  cardTitle: { fontSize: 15, fontWeight: '600', color: colors.textPrimary },
  cardSubtitle: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  cardBalance: { alignItems: 'flex-end' },
  cardBalanceLabel: { fontSize: 10, color: colors.textSecondary },
  cardBalanceValue: { fontSize: 14, fontWeight: 'bold' },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingVertical: 60 },
  emptyIcon: { fontSize: 64, marginBottom: spacing.md },
  emptyText: { fontSize: 16, color: colors.textSecondary },
  fab: { position: 'absolute', right: spacing.lg, bottom: spacing.lg, width: 56, height: 56, backgroundColor: colors.primary, borderRadius: 28, justifyContent: 'center', alignItems: 'center', elevation: 4 },
  fabIcon: { fontSize: 28, color: '#fff' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: colors.surface, borderTopLeftRadius: borderRadius.xl, borderTopRightRadius: borderRadius.xl, padding: spacing.lg },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: colors.textPrimary, marginBottom: spacing.lg, textAlign: 'center' },
  modalInput: { backgroundColor: colors.background, borderRadius: borderRadius.md, padding: spacing.md, marginBottom: spacing.md, borderWidth: 1, borderColor: colors.border },
  modalActions: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.md },
  modalButtonCancel: { flex: 1, padding: spacing.md, borderRadius: borderRadius.md, backgroundColor: colors.background, alignItems: 'center' },
  modalButtonCancelText: { color: colors.textSecondary, fontWeight: '600' },
  modalButtonSave: { flex: 1, padding: spacing.md, borderRadius: borderRadius.md, backgroundColor: colors.primary, alignItems: 'center' },
  modalButtonSaveText: { color: '#fff', fontWeight: '600' },
  typeRow: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.md },
  typeButton: { flex: 1, padding: spacing.md, borderRadius: borderRadius.md, backgroundColor: colors.background, alignItems: 'center', borderWidth: 2, borderColor: colors.border },
  typeButtonActiveIn: { borderColor: colors.success, backgroundColor: `${colors.success}15` },
  typeButtonActiveOut: { borderColor: colors.danger, backgroundColor: `${colors.danger}15` },
  typeButtonText: { fontWeight: '600', color: colors.textSecondary },
  typeButtonTextActive: { color: colors.textPrimary },
  selectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.background,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  selectButtonText: { fontSize: 16, color: colors.textPrimary },
  selectButtonIcon: { fontSize: 12, color: colors.textSecondary },
  selectItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  selectItemActive: { backgroundColor: `${colors.primary}10` },
  selectItemText: { fontSize: 16, color: colors.textPrimary },
  selectItemTextActive: { color: colors.primary, fontWeight: 'bold' },
  selectItemCheck: { color: colors.primary, fontWeight: 'bold' },
  categoryPicker: { marginBottom: spacing.md },
  categoryChip: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm, backgroundColor: colors.background, borderRadius: borderRadius.full, marginRight: spacing.sm, borderWidth: 1, borderColor: colors.border },
  categoryChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  categoryChipText: { fontSize: 13, color: colors.textSecondary },
  categoryChipTextActive: { color: '#fff' },
  categoryActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  actionButton: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
    borderRadius: borderRadius.md,
  },
  actionIcon: {
    fontSize: 16,
  },
  categoryFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    marginTop: spacing.sm,
  },
  categoryFooterText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
});
