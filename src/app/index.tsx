import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { BrandColors } from '../constants/theme';
import { apiRequest, SECURITY_QUESTIONS } from '../services/api';

type AuthMode = 'login' | 'register' | 'forgot';

const isValidEmail = (value: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

export default function AuthScreen() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [securityQuestion, setSecurityQuestion] = useState('');
  const [securityAnswer, setSecurityAnswer] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const validateForm = () => {
    const cleanEmail = email.trim();
    if (!cleanEmail || !isValidEmail(cleanEmail)) {
      Alert.alert('Validasi', 'Masukkan format email yang valid.');
      return false;
    }
    if (mode !== 'forgot' && password.length < 6) {
      Alert.alert('Validasi', 'Sandi minimal 6 karakter.');
      return false;
    }
    if (mode !== 'login' && !securityQuestion) {
      Alert.alert('Validasi', 'Pilih pertanyaan keamanan.');
      return false;
    }
    if (mode !== 'login' && !securityAnswer.trim()) {
      Alert.alert('Validasi', 'Masukkan jawaban keamanan.');
      return false;
    }
    if (mode === 'forgot' && newPassword.length < 6) {
      Alert.alert('Validasi', 'Sandi baru minimal 6 karakter.');
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    const cleanEmail = email.trim();
    setLoading(true);

    if (mode === 'forgot') {
      const result = await apiRequest('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({
          email: cleanEmail,
          securityQuestion,
          securityAnswer,
          newPassword,
        }),
      });
      setLoading(false);

      if (!result.ok) {
        Alert.alert('Gagal', result.message);
        return;
      }

      Alert.alert('Sandi Berhasil Diubah', result.message, [
        {
          text: 'OK',
          onPress: () => {
            setNewPassword('');
            setSecurityAnswer('');
            setMode('login');
          },
        },
      ]);
      return;
    }

    const endpoint = mode === 'login' ? '/auth/login' : '/auth/register';
    const result = await apiRequest<{ token?: string }>(endpoint, {
      method: 'POST',
      body: JSON.stringify({
        email: cleanEmail,
        password,
        securityQuestion,
        securityAnswer,
      }),
    });
    setLoading(false);

    if (!result.ok) {
      Alert.alert('Gagal', result.message);
      return;
    }

    router.replace('/products' as never);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.hero}>
          <View style={styles.heroGlow} />
          <View style={styles.logoFrame}>
            <Image
              source={require('../../assets/images/icon.png')}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>
          <Text style={styles.wordmark}>Kasvora</Text>
          <Text style={styles.heroTagline}>
            Catat penjualan, kelola stok, cetak nota.
          </Text>
        </View>

        <View style={styles.formArea}>
          <Text style={styles.formEyebrow}>
            {mode === 'login'
              ? 'Selamat datang kembali'
              : mode === 'register'
              ? 'Buat akun toko'
              : 'Pulihkan akses'}
          </Text>
          <Text style={styles.formTitle}>
            {mode === 'login'
              ? 'Masuk ke Kasvora'
              : mode === 'register'
              ? 'Daftar Kasvora'
              : 'Reset sandi'}
          </Text>
          <Text style={styles.formSubtitle}>
            {mode === 'login' && 'Masuk menggunakan email dan sandi Anda.'}
            {mode === 'register' && 'Siapkan pertanyaan keamanan untuk pemulihan.'}
            {mode === 'forgot' && 'Jawab pertanyaan keamanan untuk membuat sandi baru.'}
          </Text>

          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          {mode !== 'forgot' && (
            <>
              <Text style={styles.label}>Sandi</Text>
              <TextInput
                style={styles.input}
                value={password}
                onChangeText={setPassword}
                secureTextEntry
              />
            </>
          )}

          {mode !== 'login' && (
            <>
              <Text style={styles.label}>Pertanyaan Keamanan</Text>
              <View style={styles.questionOptions}>
                {SECURITY_QUESTIONS.map((question) => (
                  <TouchableOpacity
                    key={question}
                    style={[
                      styles.questionOption,
                      securityQuestion === question &&
                        styles.questionOptionSelected,
                    ]}
                    onPress={() => setSecurityQuestion(question)}
                  >
                    <Text
                      style={[
                        styles.questionOptionText,
                        securityQuestion === question &&
                          styles.questionOptionTextSelected,
                      ]}
                    >
                      {question}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.label}>Jawaban Keamanan</Text>
              <TextInput
                style={styles.input}
                placeholder="Masukkan jawaban Anda"
                value={securityAnswer}
                onChangeText={setSecurityAnswer}
                autoCapitalize="none"
                autoCorrect={false}
              />
            </>
          )}

          {mode === 'forgot' && (
            <>
              <Text style={styles.label}>Sandi Baru</Text>
              <TextInput
                style={styles.input}
                placeholder="Minimal 6 karakter"
                value={newPassword}
                onChangeText={setNewPassword}
                secureTextEntry
                autoComplete="new-password"
              />
            </>
          )}

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleSubmit}
            disabled={loading}
          >
            <Text style={styles.buttonText}>
              {loading
                ? 'Memproses...'
                : mode === 'login'
                ? 'Masuk'
                : mode === 'register'
                ? 'Buat Akun'
                : 'Simpan Sandi Baru'}
            </Text>
          </TouchableOpacity>

          <View style={styles.linkRow}>
            {mode === 'login' ? (
              <>
                <TouchableOpacity onPress={() => setMode('forgot')}>
                  <Text style={styles.linkText}>Lupa sandi?</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setMode('register')}>
                  <Text style={styles.linkTextStrong}>Buat akun</Text>
                </TouchableOpacity>
              </>
            ) : (
              <TouchableOpacity onPress={() => setMode('login')}>
                <Text style={styles.linkTextStrong}>Kembali ke masuk</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BrandColors.surface,
  },
  scrollContent: {
    flexGrow: 1,
  },
  hero: {
    backgroundColor: BrandColors.navy,
    paddingTop: 56,
    paddingBottom: 34,
    paddingHorizontal: 24,
    alignItems: 'center',
    overflow: 'hidden',
  },
  heroGlow: {
    position: 'absolute',
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: BrandColors.secondary,
    top: -150,
    right: -80,
    opacity: 0.5,
  },
  logoFrame: {
    width: 66,
    height: 66,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 44,
    height: 44,
  },
  wordmark: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: -0.6,
    marginTop: 12,
  },
  heroTagline: {
    color: BrandColors.navyLight,
    fontSize: 13,
    marginTop: 4,
    textAlign: 'center',
  },
  formArea: {
    paddingHorizontal: 24,
    paddingTop: 26,
    paddingBottom: 32,
  },
  formEyebrow: {
    color: BrandColors.secondary,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  formTitle: {
    color: BrandColors.navy,
    fontSize: 23,
    fontWeight: '700',
    letterSpacing: -0.4,
    marginTop: 4,
  },
  formSubtitle: {
    color: BrandColors.muted,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 6,
    marginBottom: 24,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: BrandColors.navy,
    marginBottom: 7,
  },
  input: {
    borderWidth: 1,
    borderColor: BrandColors.line,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: BrandColors.navy,
    marginBottom: 18,
    backgroundColor: BrandColors.surface,
  },
  questionOptions: {
    marginBottom: 18,
  },
  questionOption: {
    borderBottomWidth: 1,
    borderBottomColor: BrandColors.line,
    paddingVertical: 9,
  },
  questionOptionSelected: {
    borderBottomColor: BrandColors.primary,
  },
  questionOptionText: {
    fontSize: 14,
    color: BrandColors.muted,
  },
  questionOptionTextSelected: {
    color: BrandColors.secondary,
    fontWeight: '700',
  },
  button: {
    backgroundColor: BrandColors.primary,
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  linkRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 18,
  },
  linkText: {
    color: BrandColors.muted,
    fontSize: 13,
  },
  linkTextStrong: {
    color: BrandColors.secondary,
    fontSize: 13,
    fontWeight: '700',
  },
});