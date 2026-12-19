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
import { Buyer } from '../types';
import { formatMoney, parseNum, uid } from '../utils/format';

export default function BuyersScreen() {
  const [buyers, setBuyers] = useState<Buyer[]>([]);
  const [open, setOpen] = useState(false);
  const [bName, setName] = useState('');
  const [bPhone, setPhone] = useState('');
  const [bArea, setArea] = useState('');
  const [bBudget, setBudget] = useState('');
  const [bNote, setNote] = useState('');

  const load = async () => setBuyers(await db.getBuyers());
  useFocusEffect(useCallback(() => { load(); }, []));

  const saveBuyer = async () => {
    if (!bName.trim() || !bPhone.trim()) {
      Alert.alert('خطا', 'نام و شماره تماس خریدار الزامی است.');
      return;
    }
    const next: Buyer[] = [
      {
        id: uid(),
        bName: bName.trim(),
        bPhone: bPhone.trim(),
        bArea: bArea.trim(),
        bBudget: parseNum(bBudget),
        bNote: bNote.trim(),
        createdAt: new Date().toISOString(),
      },
      ...buyers,
    ];
    setBuyers(next);
    await db.saveBuyers(next);
    setName(''); setPhone(''); setArea(''); setBudget(''); setNote('');
    setOpen(false);
  };

  const remove = async (id: string) => {
    const next = buyers.filter((x) => x.id !== id);
    setBuyers(next);
    await db.saveBuyers(next);
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.primaryBtn} onPress={() => setOpen(true)}>
        <Text style={styles.primaryBtnText}>＋ افزودن خریدار جدید</Text>
      </TouchableOpacity>

      <FlatList
        data={buyers}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 24 }}
        ListEmptyComponent={<Text style={styles.empty}>هنوز خریداری ثبت نشده است.</Text>}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.title}>{item.bName}</Text>
            <Text style={styles.sub}>📞 {item.bPhone} {item.bArea ? `· 📍 ${item.bArea}` : ''}</Text>
            <Text style={styles.price}>{formatMoney(item.bBudget)}</Text>
            {!!item.bNote && <Text style={styles.note}>{item.bNote}</Text>}
            <TouchableOpacity style={styles.delBtn} onPress={() => remove(item.id)}>
              <Text style={styles.delText}>حذف</Text>
            </TouchableOpacity>
          </View>
        )}
      />

      <Modal visible={open} animationType="slide" transparent>
        <View style={styles.modalBack}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>ثبت خریدار</Text>
            <TextInput style={styles.input} placeholder="نام خریدار" placeholderTextColor="#6b7280" value={bName} onChangeText={setName} />
            <TextInput style={styles.input} placeholder="شماره تماس" placeholderTextColor="#6b7280" keyboardType="phone-pad" value={bPhone} onChangeText={setPhone} />
            <TextInput style={styles.input} placeholder="منطقه مدنظر" placeholderTextColor="#6b7280" value={bArea} onChangeText={setArea} />
            <TextInput style={styles.input} placeholder="بودجه (تومان)" placeholderTextColor="#6b7280" keyboardType="numeric" value={bBudget} onChangeText={setBudget} />
            <TextInput style={styles.input} placeholder="توضیحات" placeholderTextColor="#6b7280" value={bNote} onChangeText={setNote} />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TouchableOpacity style={[styles.primaryBtn, { flex: 1 }]} onPress={saveBuyer}>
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
});
