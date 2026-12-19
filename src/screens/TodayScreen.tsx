import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { db } from '../storage/localDb';
import { TodoItem } from '../types';
import { toFaDigits, todayFa, uid } from '../utils/format';

export default function TodayScreen() {
  const [stats, setStats] = useState({ buyers: 0, files: 0, system: 0, personal: 0, target: 0 });
  const [todos, setTodos] = useState<TodoItem[]>([]);
  const [todoText, setTodoText] = useState('');

  const load = async () => {
    const [b, f, t] = await Promise.all([db.getBuyers(), db.getFiles(), db.getTodos()]);
    setStats({
      buyers: b.length,
      files: f.length,
      system: f.filter((x) => x.fType === 'system').length,
      personal: f.filter((x) => x.fType === 'personal').length,
      target: f.filter((x) => x.fType === 'target').length,
    });
    setTodos(t);
  };

  useFocusEffect(
    useCallback(() => {
      load();
    }, [])
  );

  const addTodo = async () => {
    const text = todoText.trim();
    if (!text) return;
    const next: TodoItem[] = [
      { id: uid(), text, done: false, createdAt: new Date().toISOString() },
      ...todos,
    ];
    setTodos(next);
    setTodoText('');
    await db.saveTodos(next);
  };

  const toggleTodo = async (id: string) => {
    const next = todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
    setTodos(next);
    await db.saveTodos(next);
  };

  const removeTodo = async (id: string) => {
    const next = todos.filter((t) => t.id !== id);
    setTodos(next);
    await db.saveTodos(next);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16 }}>
      <View style={styles.hero}>
        <Text style={styles.heroTitle}>دستیار هوشمند املاک</Text>
        <Text style={styles.heroSub}>{todayFa()}</Text>
      </View>

      <View style={styles.statsGrid}>
        <StatCard label="همه خریداران" value={stats.buyers} />
        <StatCard label="کل فایل‌ها" value={stats.files} />
        <StatCard label="سیستمی" value={stats.system} />
        <StatCard label="شخصی" value={stats.personal} />
        <StatCard label="فایل هدف" value={stats.target} />
      </View>

      <View style={styles.panel}>
        <Text style={styles.panelTitle}>کارهای امروز ({toFaDigits(todos.length)})</Text>
        <View style={styles.addRow}>
          <TextInput
            style={styles.input}
            placeholder="کاری که باید امروز انجام شود..."
            placeholderTextColor="#6b7280"
            value={todoText}
            onChangeText={setTodoText}
            onSubmitEditing={addTodo}
          />
          <TouchableOpacity style={styles.addBtn} onPress={addTodo}>
            <Text style={styles.addBtnText}>＋</Text>
          </TouchableOpacity>
        </View>

        {todos.length === 0 ? (
          <Text style={styles.empty}>هنوز کاری برای امروز ثبت نشده است.</Text>
        ) : (
          todos.map((item) => (
            <View key={item.id} style={styles.todoRow}>
              <TouchableOpacity style={{ flex: 1 }} onPress={() => toggleTodo(item.id)}>
                <Text style={[styles.todoText, item.done && styles.todoDone]}>
                  {item.done ? '✓ ' : '○ '}
                  {item.text}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => removeTodo(item.id)}>
                <Text style={styles.delText}>حذف</Text>
              </TouchableOpacity>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statValue}>{toFaDigits(value)}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#07090f' },
  hero: {
    backgroundColor: '#1e293b',
    borderRadius: 16,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#334155',
  },
  heroTitle: { color: '#fff', fontSize: 20, fontWeight: '800', textAlign: 'right' },
  heroSub: { color: '#94a3b8', marginTop: 6, textAlign: 'right' },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 16 },
  statCard: {
    width: '31%',
    backgroundColor: '#111827',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#1f2937',
    alignItems: 'center',
  },
  statValue: { color: '#818cf8', fontSize: 22, fontWeight: '800' },
  statLabel: { color: '#cbd5e1', fontSize: 12, marginTop: 4, textAlign: 'center' },
  panel: {
    backgroundColor: '#111827',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#1f2937',
  },
  panelTitle: { color: '#fff', fontSize: 16, fontWeight: '700', marginBottom: 12, textAlign: 'right' },
  addRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  input: {
    flex: 1,
    backgroundColor: '#0f172a',
    color: '#fff',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#334155',
    textAlign: 'right',
  },
  addBtn: {
    backgroundColor: '#6366f1',
    borderRadius: 10,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  addBtnText: { color: '#fff', fontSize: 20, fontWeight: '700' },
  todoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#1f2937',
  },
  todoText: { color: '#f1f5f9', fontSize: 15, textAlign: 'right' },
  todoDone: { color: '#64748b', textDecorationLine: 'line-through' },
  delText: { color: '#f87171', fontSize: 13, marginLeft: 12 },
  empty: { color: '#64748b', textAlign: 'center', paddingVertical: 16 },
});
