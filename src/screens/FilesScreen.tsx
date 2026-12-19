import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { db } from '../storage/localDb';
import { FileCategory, PropertyFile } from '../types';
import { formatMoney, parseNum, uid } from '../utils/format';

export default function FilesScreen() {
  const [files, setFiles] = useState<PropertyFile[]>([]);
  const [open, setOpen] = useState(false);
  const [fTitle, setTitle] = useState('');
  const [fArea, setArea] = useState('');
  const [fPrice, setPrice] = useState('');
  const [fType, setType] = useState<FileCategory>('personal');
  const [fNote, setNote] = useState('');

  const load = async () => setFiles(await db.getFiles());
  useFocusEffect(useCallback(() => { load(); }, []));

  const saveFile = async () => {
    if (!fTitle.trim()) {
      Alert.alert('خطا', 'عنوان فایل الزامی است.');
      return;
    }
    const next: PropertyFile[] = [
      {
        id: uid(),
        fTitle: fTitle.trim(),
        fArea: fArea.trim(),
        fPrice: parseNum(fPrice),
        fType,
        fNote: fNote.trim(),
        createdAt: new Date().toISOString(),
      },
      ...files,
    ];
    setFiles(next);
    await db.saveFiles(next);
    setTitle(''); setArea(''); setPrice(''); setNote('');
    setOpen(false);
  };

  const remove = async (id: string) => {
    const next = files.filter((x) => x.id !== id);
    setFiles(next);
    await db.saveFiles(next);
  };

  const typeLabel = (t: FileCategory) => (t === 'system' ? 'سیستمی' : t === 'target' ? 'هدف' : 'شخصی');

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.primaryBtn} onPress={() => setOpen(true)}>
        <Text style={styles.primaryBtnText}>＋ ثبت فایل ملک جدید</Text>
      </TouchableOpacity>

      <FlatList
        data={files}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 24 }}
        ListEmptyComponent={<Text style={styles.empty}>هنوز فایلی ثبت نشده است.</Text>}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={styles.chip}>{typeLabel(item.fType)}</Text>
              <Text style={styles.title}>{item.fTitle}</Text>
            </View>
            {!!item.fArea && <Text style={styles.sub}>📍 {item.fArea}</Text>}
            <Text style={styles.price}>{formatMoney(item.fPrice)}</Text>
            {!!item.fNote && <Text style={styles.note}>{item.fNote}</Text>}
            <TouchableOpacity style={styles.delBtn} onPress={() => remove(item.id)}>
              <Text style={styles.delText}>حذف</Text>
            </TouchableOpacity>
          </View>
        )}
      />

      <Modal visible={open} animationType="slide" transparent>
        <View style={styles.modalBack}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>ثبت فایل ملک</Text>
            <TextInput style={styles.input} placeholder="عنوان فایل (مثلا آپارتمان ۱۲۰ متری)" placeholderTextColor="#6b7280" value={fTitle} onChangeText={setTitle} />
            <TextInput style={styles.input} placeholder="منطقه / آدرس" placeholderTextColor="#6b7280" value={fArea} onChangeText={setArea} />
            <TextInput style={styles.input} placeholder="قیمت (تومان)" placeholderTextColor="#6b7280" keyboardType="numeric" value={fPrice} onChangeText={setPrice} />
            <View style={{ flexDirection: 'row', gap: 8, marginBottom: 10 }}>
              {(['personal', 'system', 'target'] as FileCategory[]).map((t) => (
                <TouchableOpacity
                  key={t}
                  style={[styles.typeBtn, fType === t && styles.typeBtnActive]}
                  onPress={() => setType(t)}
                >
                  <Text style={{ color: '#fff', fontSize: 13 }}>{typeLabel(t)}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TextInput style={styles.input} placeholder="توضیحات" placeholderTextColor="#6b7280" value={fNote} onChangeText={setNote} />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TouchableOpacity style={[styles.primaryBtn, { flex: 1 }]} onPress={saveFile}>
                <Text style={styles.primaryBtnText}>ذخیره</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.cancelBtn, { flex: 1 }]} onPress={() => setOpen(false)}>
                <Text style={{ color: '#cbd5e1', fontWeight: '700' }}>انصراف</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#07090f', padding: 16 },
  primaryBtn: { backgroundColor: '#6366f1', padding: 13, borderRadius: 12, alignItems: 'center', marginBottom: 14 },
  primaryBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  cancelBtn: { backgroundColor: '#1f2937', padding: 13, borderRadius: 12, alignItems: 'center', marginBottom: 14 },
  card: { backgroundColor: '#111827', borderRadius: 14, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: '#1f2937' },
  title: { color: '#fff', fontSize: 16, fontWeight: '700', textAlign: 'right' },
  chip: { backgroundColor: '#312e81', color: '#c7d2fe', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 8, fontSize: 12, overflow: 'hidden' },
  sub: { color: '#94a3b8', marginTop: 4, textAlign: 'right' },
  price: { color: '#34d399', fontSize: 15, fontWeight: '700', marginTop: 6, textAlign: 'right' },
  note: { color: '#cbd5e1', marginTop: 6, textAlign: 'right' },
  delBtn: { alignSelf: 'flex-start', marginTop: 8 },
  delText: { color: '#f87171', fontSize: 13 },
  empty: { color: '#64748b', textAlign: 'center', marginTop: 40 },
  modalBack: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', padding: 18 },
  modalCard: { backgroundColor: '#111827', borderRadius: 16, padding: 18, borderWidth: 1, borderColor: '#334155' },
  modalTitle: { color: '#fff', fontSize: 18, fontWeight: '800', marginBottom: 12, textAlign: 'right' },
  input: { backgroundColor: '#0f172a', color: '#fff', borderRadius: 10, padding: 11, marginBottom: 10, borderWidth: 1, borderColor: '#334155', textAlign: 'right' },
  typeBtn: { flex: 1, paddingVertical: 9, borderRadius: 8, backgroundColor: '#1f2937', alignItems: 'center' },
  typeBtnActive: { backgroundColor: '#6366f1' },
});
