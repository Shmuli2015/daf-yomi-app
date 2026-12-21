import Constants from 'expo-constants';
import * as FileSystem from 'expo-file-system/legacy';
import * as IntentLauncher from 'expo-intent-launcher';
import { Platform } from 'react-native';

const UPDATES_DIR = `${FileSystem.cacheDirectory ?? ''}updates/`;

export type DownloadProgress = {
  totalBytes: number;
  downloadedBytes: number;
  progress: number;
};

export type ApkInstallErrorCode =
  | 'not_android'
  | 'download_failed'
  | 'install_failed'
  | 'permission_needed';

export class ApkInstallError extends Error {
  code: ApkInstallErrorCode;

  constructor(code: ApkInstallErrorCode, message: string) {
    super(message);
    this.name = 'ApkInstallError';
    this.code = code;
  }
}

const TRUSTED_RELEASE_HOST = 'github.com';
const TRUSTED_RELEASE_PATH_REGEX =
  /^\/Shmuli2015\/daf-yomi-app\/releases\/download\/[A-Za-z0-9._-]+\/[A-Za-z0-9._-]+\.apk$/;
const MINIMUM_VALID_APK_SIZE_BYTES = 5 * 1024 * 1024;
const SAFE_APK_FILE_NAME = /^[A-Za-z0-9._-]+\.apk$/;

export function isTrustedApkDownloadUrl(url: string): boolean {
  if (typeof url !== 'string' || url.includes('..')) return false;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:' || parsed.hostname !== TRUSTED_RELEASE_HOST) {
      return false;
    }
    if (parsed.port || parsed.username || parsed.password || parsed.search || parsed.hash) {
      return false;
    }
    return TRUSTED_RELEASE_PATH_REGEX.test(parsed.pathname);
  } catch {
    return false;
  }
}

export function sanitizeApkFileName(fileName: string): string | null {
  if (typeof fileName !== 'string') {
    return null;
  }
  const baseName = fileName.replace(/\\/g, '/').split('/').pop()?.trim() ?? '';
  if (!SAFE_APK_FILE_NAME.test(baseName)) {
    return null;
  }
  return baseName;
}

export function getDownloadPageUrl(): string {
  const extra = Constants.expoConfig?.extra as { downloadPageUrl?: string } | undefined;
  return extra?.downloadPageUrl ?? 'https://shmuli2015.github.io/daf-yomi-app/';
}

async function ensureUpdatesDir(): Promise<void> {
  const info = await FileSystem.getInfoAsync(UPDATES_DIR);
  if (!info.exists) {
    await FileSystem.makeDirectoryAsync(UPDATES_DIR, { intermediates: true });
  }
}

export async function cleanupOldApkDownloads(keepFileName?: string): Promise<void> {
  try {
    await ensureUpdatesDir();
    const names = await FileSystem.readDirectoryAsync(UPDATES_DIR);
    await Promise.all(
      names
        .filter(name => name.endsWith('.apk') && name !== keepFileName)
        .map(name => FileSystem.deleteAsync(`${UPDATES_DIR}${name}`, { idempotent: true })),
    );
  } catch {}
}

export async function cleanupAllApkDownloads(): Promise<void> {
  try {
    await ensureUpdatesDir();
    const names = await FileSystem.readDirectoryAsync(UPDATES_DIR);
    await Promise.all(
      names
        .filter(name => name.endsWith('.apk'))
        .map(name => FileSystem.deleteAsync(`${UPDATES_DIR}${name}`, { idempotent: true })),
    );
  } catch {}
}

export async function downloadApk(
  url: string,
  fileName: string,
  onProgress?: (progress: DownloadProgress) => void,
): Promise<string> {
  if (!isTrustedApkDownloadUrl(url)) {
    throw new ApkInstallError('download_failed', 'כתובת ההורדה אינה מאושרת.');
  }

  const safeFileName = sanitizeApkFileName(fileName);
  if (!safeFileName) {
    throw new ApkInstallError('download_failed', 'שם קובץ ההתקנה אינו תקין.');
  }

  await ensureUpdatesDir();
  await cleanupOldApkDownloads(safeFileName);

  const localUri = `${UPDATES_DIR}${safeFileName}`;
  const callback = onProgress
    ? (data: FileSystem.DownloadProgressData) => {
        const total =
          data.totalBytesExpectedToWrite > 0 ? data.totalBytesExpectedToWrite : 0;
        onProgress({
          totalBytes: total,
          downloadedBytes: data.totalBytesWritten,
          progress: total > 0 ? data.totalBytesWritten / total : 0,
        });
      }
    : undefined;

  const resumable = FileSystem.createDownloadResumable(url, localUri, {}, callback);
  let result: FileSystem.FileSystemDownloadResult | undefined;
  try {
    result = await resumable.downloadAsync();
  } catch (error) {
    await FileSystem.deleteAsync(localUri, { idempotent: true }).catch(() => {});
    throw error;
  }
  if (!result?.uri) {
    await FileSystem.deleteAsync(localUri, { idempotent: true }).catch(() => {});
    throw new ApkInstallError('download_failed', 'ההורדה נכשלה. נסו שוב או הורידו מהדפדפן.');
  }
  if (typeof result.status === 'number' && result.status !== 200) {
    await FileSystem.deleteAsync(result.uri, { idempotent: true });
    throw new ApkInstallError('download_failed', 'ההורדה נכשלה. נסו שוב או הורידו מהדפדפן.');
  }

  const downloadedInfo = await FileSystem.getInfoAsync(result.uri);
  if (!downloadedInfo.exists || (downloadedInfo.size ?? 0) < MINIMUM_VALID_APK_SIZE_BYTES) {
    await FileSystem.deleteAsync(result.uri, { idempotent: true });
    throw new ApkInstallError('download_failed', 'קובץ ההתקנה שהורד פגום או לא שלם.');
  }

  return result.uri;
}

export async function installDownloadedApk(localUri: string): Promise<void> {
  if (Platform.OS !== 'android') {
    throw new ApkInstallError('not_android', 'התקנה זמינה רק באנדרואיד.');
  }

  try {
    const contentUri = await FileSystem.getContentUriAsync(localUri);
    await IntentLauncher.startActivityAsync('android.intent.action.VIEW', {
      data: contentUri,
      flags: 1,
      type: 'application/vnd.android.package-archive',
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    if (/unknown sources|install packages|REQUEST_INSTALL/i.test(msg)) {
      throw new ApkInstallError(
        'permission_needed',
        'יש לאשר למסע דף התקנה ממקורות לא ידועים בהגדרות המכשיר.',
      );
    }
    throw new ApkInstallError('install_failed', 'לא הצלחנו לפתוח את מסך ההתקנה.');
  }
}

export async function openUnknownSourcesSettings(): Promise<void> {
  if (Platform.OS !== 'android') return;
  const pkg = Constants.expoConfig?.android?.package ?? 'com.masadaf.app';
  try {
    await IntentLauncher.startActivityAsync(IntentLauncher.ActivityAction.MANAGE_UNKNOWN_APP_SOURCES, {
      data: `package:${pkg}`,
    });
  } catch {
    try {
      await IntentLauncher.startActivityAsync('android.settings.MANAGE_UNKNOWN_APP_SOURCES');
    } catch {
    }
  }
}

export async function downloadAndInstallApk(
  url: string,
  fileName: string,
  onProgress?: (progress: DownloadProgress) => void,
): Promise<void> {
  const localUri = await downloadApk(url, fileName, onProgress);
  await installDownloadedApk(localUri);
}
