import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { apiRequest, ProductItem } from '../services/api';
import { checkoutStyles as styles } from '../styles/checkout.styles';

interface SelectedParamItem {
  productId: string;
  qty: number;
}

const PAYMENT_METHODS: ('Tunai' | 'Non-Tunai')[] = ['Tunai', 'Non-Tunai'];

export default function CheckoutScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ itemsJson?: string }>();

  const [products, setProducts] = useState<ProductItem[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<'Tunai' | 'Non-Tunai'>('Tunai');
  const [cashInput, setCashInput] = useState('');
  const [noteInput, setNoteInput] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const selectedItems = useMemo<SelectedParamItem[]>(() => {
    try {
      const parsed = params.itemsJson ? JSON.parse(String(params.itemsJson)) : [];
      return Array.isArray(parsed) ? (parsed as SelectedParamItem[]) : [];
    } catch {
      return [];
    }
  }, [params.itemsJson]);

  useEffect(() => {
    const fetchProducts = async () => {
      const res = await apiRequest<ProductItem[]>('/products');
      if (res.ok && Array.isArray(res.data)) {
        setProducts(res.data);
      }
    };
    void fetchProducts();
  }, []);

  const lines = useMemo(() => {
    const productMap = new Map(products.map((p) => [p.id, p]));
    return selectedItems
      .map((entry) => {
        const prod = productMap.get(entry.productId);
        if (!prod || entry.qty <= 0) return null;
        return {
          product: prod,
          qty: entry.qty,
          subtotal: prod.price * entry.qty,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [products, selectedItems]);

  const totalAmount = useMemo(
    () => lines.reduce((sum, item) => sum + item.subtotal, 0),
    [lines]
  );

  const cashNumber = Number(cashInput.replace(/\D/g, '') || 0);
  const changeAmount = cashNumber >= totalAmount ? cashNumber - totalAmount : 0;
  const isPayDisabled = submitting || lines.length === 0;

  const handlePay = async () => {
    if (lines.length === 0) {
      Alert.alert('Info', 'Keranjang kosong.');
      return;
    }

    for (const item of lines) {
      if (item.qty > item.product.stock) {
        Alert.alert(
          'Stok tidak cukup',
          `Stok "${item.product.name}" tersisa ${item.product.stock}.`
        );
        return;
      }
    }

    if (paymentMethod === 'Tunai' && cashNumber < totalAmount) {
      Alert.alert('Pembayaran Ditolak', 'Uang bayar kurang dari total belanja.');
      return;
    }

    setSubmitting(true);
    const res = await apiRequest<{
      transactionId: number;
      totalAmount: number;
      changeAmount: number;
    }>('/transactions', {
      method: 'POST',
      body: JSON.stringify({
        items: lines.map((item) => ({
          productId: item.product.id,
          qty: item.qty,
        })),
        paymentMethod,
        cashReceived: paymentMethod === 'Tunai' ? cashNumber : null,
        note:
          paymentMethod === 'Non-Tunai' ? noteInput.trim().slice(0, 100) : null,
      }),
    });
    setSubmitting(false);

    if (!res.ok) {
      Alert.alert('Gagal', res.message);
      return;
    }

    const receiptData = {
      transactionId: res.data?.transactionId ?? Date.now(),
      createdAt: new Date().toISOString(),
      paymentMethod,
      note:
        paymentMethod === 'Non-Tunai' && noteInput.trim()
          ? noteInput.trim().slice(0, 100)
          : null,
      totalAmount,
      cashReceived: paymentMethod === 'Tunai' ? cashNumber : null,
      changeAmount: paymentMethod === 'Tunai' ? changeAmount : null,
      items: lines.map((item) => ({
        name: item.product.name,
        price: item.product.price,
        qty: item.qty,
        subtotal: item.subtotal,
      })),
    };

    router.replace({
      pathname: '/receipt' as never,
      params: { receiptJson: JSON.stringify(receiptData) },
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()} hitSlop={8}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.topBarTitle}>Checkout</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Ringkasan pesanan</Text>

          {lines.length === 0 ? (
            <Text style={styles.emptyText}>Belum ada item dipilih.</Text>
          ) : (
            lines.map((item, index) => (
              <View
                key={item.product.id}
                style={[styles.itemRow, index === lines.length - 1 && styles.itemRowLast]}
              >
                <View style={styles.itemInfo}>
                  <Text style={styles.itemName} numberOfLines={2}>{item.product.name}</Text>
                  <Text style={styles.itemSubMeta}>
                    {item.qty} x Rp {item.product.price.toLocaleString('id-ID')}
                  </Text>
                </View>
                <Text style={styles.itemSubtotal}>
                  Rp {item.subtotal.toLocaleString('id-ID')}
                </Text>
              </View>
            ))
          )}

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalAmount}>Rp {totalAmount.toLocaleString('id-ID')}</Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Metode pembayaran</Text>
          <View style={styles.methodRow}>
            {PAYMENT_METHODS.map((method, index) => {
              const active = paymentMethod === method;
              return (
                <TouchableOpacity
                  key={method}
                  style={[
                    styles.methodOption,
                    index === PAYMENT_METHODS.length - 1 && styles.methodOptionLast,
                    active && styles.methodOptionActive,
                  ]}
                  onPress={() => setPaymentMethod(method)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.methodText, active && styles.methodTextActive]}>
                    {method}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {paymentMethod === 'Tunai' ? (
            <>
              <Text style={styles.label}>Uang diterima</Text>
              <TextInput
                style={styles.input}
                placeholder="Masukkan nominal"
                placeholderTextColor="#94A3B8"
                value={cashInput}
                onChangeText={(v) => setCashInput(v.replace(/\D/g, ''))}
                keyboardType="number-pad"
              />
              <View style={styles.changeRow}>
                <Text style={styles.changeLabel}>Kembalian</Text>
                <Text style={styles.changeValue}>Rp {changeAmount.toLocaleString('id-ID')}</Text>
              </View>
            </>
          ) : (
            <>
              <Text style={styles.label}>Catatan (opsional)</Text>
              <TextInput
                style={styles.input}
                placeholder="Contoh: QRIS / Transfer"
                placeholderTextColor="#94A3B8"
                value={noteInput}
                onChangeText={(v) => setNoteInput(v.slice(0, 100))}
                maxLength={100}
              />
            </>
          )}
        </View>
      </ScrollView>

      <View style={styles.bottomBar}>
        <View style={styles.bottomTotal}>
          <Text style={styles.bottomTotalLabel}>Total bayar</Text>
          <Text style={styles.bottomTotalValue}>Rp {totalAmount.toLocaleString('id-ID')}</Text>
        </View>
        <TouchableOpacity
          style={[styles.payBtn, isPayDisabled && styles.payBtnDisabled]}
          onPress={handlePay}
          disabled={isPayDisabled}
          activeOpacity={0.85}
        >
          <Text style={styles.payBtnText}>{submitting ? 'Memproses...' : 'Bayar'}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
