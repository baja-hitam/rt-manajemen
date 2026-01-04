import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { RouteProp, useRoute, useNavigation } from '@react-navigation/native';
import { useWargaStore } from '../stores/wargaStore';
import { pdfGenerator } from '../utils/pdfGenerator';
import { colors, spacing, borderRadius } from '../utils/theme';
import { RootStackParamList } from '../types';

type WargaDetailRouteProp = RouteProp<RootStackParamList, 'WargaDetail'>;

export default function WargaDetailScreen() {
  const navigation = useNavigation();
  const route = useRoute<WargaDetailRouteProp>();
  const { id } = route.params;
  
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const { selected, isLoadingDetail, getDetail } = useWargaStore();

  useEffect(() => {
    getDetail(id);
  }, [id]);

  const handleGeneratePdf = async () => {
    if (!selected) return;
    
    setIsGeneratingPdf(true);
    try {
      await pdfGenerator.generateSuratPengantar(selected);
      Alert.alert('Sukses', 'Surat pengantar berhasil dibuat');
    } catch (error) {
      Alert.alert('Error', 'Gagal membuat surat pengantar');
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const getInitials = (name: string) => {
    const parts = name.split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name[0]?.toUpperCase() || '?';
  };

  if (isLoadingDetail || !selected) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Custom Header */}
      <View style={styles.customHeader}>
        <TouchableOpacity 
          style={styles.backButton} 
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Detail Warga</Text>
        <View style={styles.headerSpacer} /> 
      </View>

      <ScrollView>
        {/* Header */}
        <LinearGradient
          colors={[colors.primary, colors.secondary]}
          style={styles.header}
        >
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{getInitials(selected.nama_lengkap)}</Text>
          </View>
          <Text style={styles.name}>{selected.nama_lengkap}</Text>
          <View style={styles.statusBadge}>
            <Text style={styles.statusText}>
              {selected.domisili === 'RT' ? '🏠 Warga RT' : '📍 Luar RT'}
            </Text>
          </View>
        </LinearGradient>

        {/* Details */}
        <View style={styles.content}>
          <DetailRow icon="🆔" label="NIK" value={selected.nik} />
          <DetailRow icon="👨‍👩‍👧‍👦" label="No. KK" value={selected.no_kk} />
          <DetailRow icon="📍" label="Tempat Lahir" value={selected.tempat_lahir} />
          <DetailRow icon="🎂" label="Tanggal Lahir" value={selected.tanggal_lahir} />
          <DetailRow icon="🏡" label="Alamat" value={selected.alamat} />
        </View>

        {/* Generate PDF Button */}
        <View style={styles.actionContainer}>
          <TouchableOpacity
            style={styles.pdfButton}
            onPress={handleGeneratePdf}
            disabled={isGeneratingPdf}
          >
            <LinearGradient
              colors={[colors.success, '#14B8A6']}
              style={styles.pdfButtonGradient}
            >
              {isGeneratingPdf ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Text style={styles.pdfButtonIcon}>📄</Text>
                  <Text style={styles.pdfButtonText}>Cetak Surat Pengantar</Text>
                </>
              )}
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function DetailRow({
  icon,
  label,
  value,
}: {
  icon: string;
  label: string;
  value: string;
}) {
  return (
    <View style={styles.detailRow}>
      <View style={styles.detailIcon}>
        <Text style={styles.detailIconText}>{icon}</Text>
      </View>
      <View style={styles.detailContent}>
        <Text style={styles.detailLabel}>{label}</Text>
        <Text style={styles.detailValue}>{value || '-'}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  customHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: borderRadius.md,
    backgroundColor: colors.background,
  },
  backButtonText: {
    fontSize: 28,
    color: colors.primary,
    fontWeight: '300',
    marginTop: -2,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  headerSpacer: {
    width: 40,
  },
  header: {
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
  },
  avatar: {
    width: 100,
    height: 100,
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  avatarText: {
    color: '#fff',
    fontSize: 36,
    fontWeight: 'bold',
  },
  name: {
    fontSize: 22,
    fontWeight: '700',
    color: '#fff',
    textAlign: 'center',
    marginBottom: spacing.sm,
    letterSpacing: 0.5,
  },
  statusBadge: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: borderRadius.full,
  },
  statusText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 13,
  },
  content: {
    padding: spacing.md,
    marginTop: spacing.md,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  detailIcon: {
    width: 44,
    height: 44,
    backgroundColor: `${colors.primary}10`,
    borderRadius: borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  detailIconText: {
    fontSize: 20,
  },
  detailContent: {
    flex: 1,
    marginLeft: spacing.md,
    justifyContent: 'center',
  },
  detailLabel: {
    fontSize: 11,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  detailValue: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  actionContainer: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xl,
  },
  pdfButton: {
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
    shadowColor: colors.success,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 6,
  },
  pdfButtonGradient: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: spacing.md + 2,
    paddingHorizontal: spacing.lg,
  },
  pdfButtonIcon: {
    fontSize: 20,
    marginRight: spacing.sm,
  },
  pdfButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});
