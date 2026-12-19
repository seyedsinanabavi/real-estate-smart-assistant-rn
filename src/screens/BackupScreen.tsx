import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { exportBackupToDownloads, restoreBackupFromPicker } from '../storage/backup';

export default function BackupScreen() {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');
  const [isError, setIsError] = useState(false);

  const handleExport = async () => {
    setLoading(true);
    setStatus('');
    const res = await exportBackupToDownloads();
    setLoading(false);
    setIsError(!res.ok);
    setStatus(res.message);
  };

  const handleRestore = async () => {
    setLoading(true);
    setStatus('');
    const res = await restoreBackupFromPicker();
    setLoading(false);
    setIsError(!res.ok);
    setStatus(res.message);
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>پشتیبان‌گیری در Downloads</Text>
        <Text style={styles.desc}>
          فایل بک‌آپ با فرمت JSON خارج از حافظه داخلی اپلیکیشن (در پوشه Downloads گوشی) ذخیره
          می‌شود؛ بنابراین حتی اگر اپ را پاک کنید و دوباره نصب کنید، اطلاعاتتان کاملاً محفوظ است.
        </Text>

        <TouchableOpacity style={styles.primaryBtn} onPress={handleExport} disabled={loading}>
          <Text style={styles.primaryBtnText}>⬇ ذخیره بک‌آپ در Downloads</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.secondaryBtn} onPress={handleRestore} disabled={loading}>
          <Text style={styles.secondaryBtnText}>⬆ بازیابی از فایل بک‌آپ</Text>
        </TouchableOpacity>

        {loading && <ActivityIndicator color="#818cf8" style={{ marginTop: 14 }} />}

        {!!status && (
          <View style={[styles.statusBox, isError ? styles.errBox : styles.okBox]}>
            <Text style={styles.statusText}>{status}</Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#07090f', padding: 16, justifyContent: 'center' },
  card: {
    backgroundColor: '#111827',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#1f2937',
  },
  title: { color: '#fff', fontSize: 19, fontWeight: '800', textAlign: 'right', marginBottom: 10 },
  desc: { color: '#94a3b8', fontSize: 14, lineHeight: 22, textAlign: 'right', marginBottom: 20 },
  primaryBtn: {
    backgroundColor: '#6366f1',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  primaryBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  secondaryBtn: {
    backgroundColor: '#1e293b',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  secondaryBtnText: { color: '#e2e8f0', fontWeight: '700', fontSize: 15 },
  statusBox: { marginTop: 16, padding: 12, borderRadius: 10 },
  okBox: { backgroundColor: 'rgba(16,185,129,0.15)', borderWidth: 1, borderColor: '#10b981' },
  errBox: { backgroundColor: 'rgba(239,68,68,0.15)', borderWidth: 1, borderColor: '#ef4444' },
  statusText: { color: '#f8fafc', textAlign: 'right', fontSize: 13, lineHeight: 20 },
});
