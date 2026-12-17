import * as Sharing from 'expo-sharing';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useRef } from 'react';
import {
    Alert,
    ScrollView,
    Share,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { captureRef } from 'react-native-view-shot';
import { receiptStyles as styles } from '../styles/receipt.styles';

interface ReceiptLineItem {
  name: string;
  price: number;
  qty: number;
  subtotal: number;
}

interface ReceiptPayload {
  transactionId: string | number;
  createdAt: string;
  paymentMethod: 'Tunai' | 'Non-Tunai';
  note: string | null;
  totalAmount: number;
  cashReceived: number | null;
  changeAmount: number | null;
  items: ReceiptLineItem[];
}

export default function ReceiptScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ receiptJson?: string }>();
  const receiptRef = useRef<any>(null);

  const receipt = useMemo<ReceiptPayload | null>(() => {
    try {
      if (!params.receiptJson) return null;
      return JSON.parse(String(params.receiptJson)) as ReceiptPayload;
    } catch {
      return null;
    }
  }, [params.receiptJson]);

  const formattedDate = useMemo(() => {
    if (!receipt?.createdAt) return '-';
    const d = new Date(receipt.createdAt);
    return d.toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }, [receipt]);

  const buildReceiptText = () => {
    if (!receipt) return '';
    const itemLines = receipt.items
      .map(
        (it) =>
          `${it.name}\n  ${it.qty} x Rp ${it.price.toLocaleString('id-ID')}  =  Rp ${it.subtotal.toLocaleString('id-ID')}`
      )
      .join('\n');

    const paymentLines =
      receipt.paymentMethod === 'Tunai'
        ? `Tunai      : Rp ${(receipt.cashReceived ?? 0).toLocaleString('id-ID')}\nKembali    : Rp ${(receipt.changeAmount ?? 0).toLocaleString('id-ID')}`
        : `Metode     : Non-Tunai${receipt.note ? ` (${receipt.note})` : ''}`;

    return [
      'KASVORA',
      '--------------------------------',
      `No. Transaksi : ${receipt.transactionId}`,
      `Tanggal       : ${formattedDate}`,
      '--------------------------------',
      itemLines,
      '--------------------------------',
      `TOTAL      : Rp ${receipt.totalAmount.toLocaleString('id-ID')}`,
      paymentLines,
      '--------------------------------',
      'Terima kasih',
    ].join('\n');
  };

  const handleShareReceipt = async () => {
    if (!receipt) return;
    try {
      const uri = await captureRef(receiptRef, { format: 'png', quality: 1, result: 'tmpfile' });
      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: 'Bagikan Nota' });
        return;
      }
    } catch {
      // fallback ke share teks
    }
    try {
      await Share.share({ message: buildReceiptText() });
    } catch {
      Alert.alert('Gagal', 'Tidak dapat membagikan nota.');
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.paperCard} ref={receiptRef} collapsable={false}>
          <Text style={styles.storeTitle}>KASVORA</Text>

          <View style={styles.dashedDivider} />

          <View style={styles.metaRow}>
            <Text style={styles.metaLabel}>No. Transaksi</Text>
            <Text style={styles.metaValue}>{receipt?.transactionId ?? '-'}</Text>
          </View>
          <View style={styles.metaRow}>
            <Text style={styles.metaLabel}>Tanggal</Text>
            <Text style={styles.metaValue}>{formattedDate}</Text>
          </View>
          <View style={styles.metaRow}>
            <Text style={styles.metaLabel}>Pembayaran</Text>
            <Text style={styles.metaValue}>{receipt?.paymentMethod ?? '-'}</Text>
          </View>
          {receipt?.paymentMethod === 'Non-Tunai' && receipt?.note ? (
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Keterangan</Text>
              <Text style={styles.metaValue}>{receipt.note}</Text>
            </View>
          ) : null}

          <View style={styles.dashedDivider} />

          {(receipt?.items ?? []).map((item, idx) => (
            <View key={`${item.name}-${idx}`} style={styles.itemBlock}>
              <Text style={styles.itemName} numberOfLines={2}>{item.name}</Text>
              <View style={styles.itemRow}>
                <Text style={styles.itemQtyPrice}>
                  {item.qty} x Rp {item.price.toLocaleString('id-ID')}
                </Text>
                <Text style={styles.itemSubtotal}>
                  Rp {item.subtotal.toLocaleString('id-ID')}
                </Text>
              </View>
            </View>
          ))}

          <View style={styles.dashedDivider} />

          <View style={styles.summaryRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>
              Rp {(receipt?.totalAmount ?? 0).toLocaleString('id-ID')}
            </Text>
          </View>

          {receipt?.paymentMethod === 'Tunai' ? (
            <>
              <View style={styles.summaryRow}>
                <Text style={styles.payDetailLabel}>Tunai</Text>
                <Text style={styles.payDetailValue}>
                  Rp {(receipt.cashReceived ?? 0).toLocaleString('id-ID')}
                </Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.payDetailLabel}>Kembali</Text>
                <Text style={styles.changeValue}>
                  Rp {(receipt.changeAmount ?? 0).toLocaleString('id-ID')}
                </Text>
              </View>
            </>
          ) : null}

          <View style={styles.dashedDivider} />

          <Text style={styles.footerNote}>Terima kasih</Text>
        </View>

        <View style={styles.actionGroup}>
          <TouchableOpacity style={styles.shareBtn} onPress={handleShareReceipt}>
            <Text style={styles.shareBtnText}>Bagikan</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.doneBtn}
            onPress={() => router.replace('/products' as never)}
          >
            <Text style={styles.doneBtnText}>Selesai</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}