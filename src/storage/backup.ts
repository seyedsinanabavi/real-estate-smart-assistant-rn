import { Platform } from 'react-native';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import { db } from './localDb';
import { BackupPayload } from '../types';

export interface BackupResult {
  ok: boolean;
  message: string;
  fileName?: string;
}

/**
 * ذخیره فایل بک‌آپ در پوشه Downloads گوشی (در اندروید از طریق StorageAccessFramework)
 * تا حتی با پاک شدن اپلیکیشن، فایل در حافظه گوشی باقی بماند.
 */
export async function exportBackupToDownloads(): Promise<BackupResult> {
  try {
    const [buyers, files, todos, follows] = await Promise.all([
      db.getBuyers(),
      db.getFiles(),
      db.getTodos(),
      db.getFollows(),
    ]);

    const payload: BackupPayload = {
      app: 'real-estate-smart-assistant',
      version: 1,
      exportedAt: new Date().toISOString(),
      data: { buyers, files, todos, follows },
    };

    const json = JSON.stringify(payload, null, 2);
    const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
    const fileName = `real-estate-backup-${stamp}.json`;

    // اندروید: درخواست دسترسی مستقیم به پوشه Downloads کاربر
    if (Platform.OS === 'android' && FileSystem.StorageAccessFramework) {
      const permissions =
        await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();

      if (!permissions.granted) {
        return {
          ok: false,
          message: 'دسترسی به پوشه انتخاب‌شده داده نشد.',
        };
      }

      const fileUri = await FileSystem.StorageAccessFramework.createFileAsync(
        permissions.directoryUri,
        fileName,
        'application/json'
      );

      await FileSystem.writeAsStringAsync(fileUri, json, {
        encoding: FileSystem.EncodingType.UTF8,
      });

      return {
        ok: true,
        fileName,
        message: `بک‌آپ با موفقیت در پوشه انتخابی (Downloads) ذخیره شد: ${fileName}`,
      };
    }

    // iOS / Fallback: ذخیره موقت و باز کردن Share Sheet برای ذخیره در Files / Downloads
    const tempUri = `${FileSystem.documentDirectory}${fileName}`;
    await FileSystem.writeAsStringAsync(tempUri, json, {
      encoding: FileSystem.EncodingType.UTF8,
    });

    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(tempUri, {
        mimeType: 'application/json',
        dialogTitle: 'ذخیره بک‌آپ املاک در Files یا Downloads',
      });
    }

    return {
      ok: true,
      fileName,
      message: 'پنجره ذخیره فایل باز شد. پوشه Downloads یا Files را انتخاب کنید.',
    };
  } catch (err: any) {
    return {
      ok: false,
      message: err?.message || 'خطا در ساخت فایل پشتیبان.',
    };
  }
}

/**
 * بازیابی اطلاعات از فایل بک‌آپ ذخیره‌شده در Downloads یا حافظه گوشی
 */
export async function restoreBackupFromPicker(): Promise<BackupResult> {
  try {
    const picked = await DocumentPicker.getDocumentAsync({
      type: ['application/json', 'text/plain', '*/*'],
      copyToCacheDirectory: true,
    });

    if (picked.canceled || !picked.assets?.length) {
      return { ok: false, message: 'انتخاب فایل لغو شد.' };
    }

    const fileUri = picked.assets[0].uri;
    const raw = await FileSystem.readAsStringAsync(fileUri, {
      encoding: FileSystem.EncodingType.UTF8,
    });

    const parsed = JSON.parse(raw) as Partial<BackupPayload>;
    if (!parsed?.data) {
      return { ok: false, message: 'فرمت فایل بک‌آپ معتبر نیست.' };
    }

    const { buyers = [], files = [], todos = [], follows = [] } = parsed.data;
    await Promise.all([
      db.saveBuyers(Array.isArray(buyers) ? buyers : []),
      db.saveFiles(Array.isArray(files) ? files : []),
      db.saveTodos(Array.isArray(todos) ? todos : []),
      db.saveFollows(Array.isArray(follows) ? follows : []),
    ]);

    return {
      ok: true,
      message: `بازیابی انجام شد (${buyers.length} خریدار، ${files.length} فایل).`,
    };
  } catch (err: any) {
    return {
      ok: false,
      message: err?.message || 'خطا در خواندن یا بازیابی فایل پشتیبان.',
    };
  }
}
