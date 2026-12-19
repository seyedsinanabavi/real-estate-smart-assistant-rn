import AsyncStorage from '@react-native-async-storage/async-storage';
import { Buyer, PropertyFile, TodoItem, FollowUp } from '../types';

export const KEYS = {
  buyers: 'mahoor_buyers',
  files: 'mahoor_files',
  todos: 'mahoor_todos',
  follows: 'mahoor_follows',
};

async function readArray<T>(key: string): Promise<T[]> {
  try {
    const raw = await AsyncStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export const db = {
  getBuyers: () => readArray<Buyer>(KEYS.buyers),
  saveBuyers: (list: Buyer[]) => AsyncStorage.setItem(KEYS.buyers, JSON.stringify(list)),

  getFiles: () => readArray<PropertyFile>(KEYS.files),
  saveFiles: (list: PropertyFile[]) => AsyncStorage.setItem(KEYS.files, JSON.stringify(list)),

  getTodos: () => readArray<TodoItem>(KEYS.todos),
  saveTodos: (list: TodoItem[]) => AsyncStorage.setItem(KEYS.todos, JSON.stringify(list)),

  getFollows: () => readArray<FollowUp>(KEYS.follows),
  saveFollows: (list: FollowUp[]) => AsyncStorage.setItem(KEYS.follows, JSON.stringify(list)),
};
