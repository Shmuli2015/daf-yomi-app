import * as FileSystem from 'expo-file-system/legacy';

import { invalidateChavrutaMemoryCache } from './chavrutaApi';
import { clearReaderPrefetchInFlight } from './readerPrefetch';
import { invalidateSefariaChaptersMemoryCache } from './sefariaChapters';
import { invalidateSefariaTextMemoryCache } from './sefariaTextApi';

export interface StorageUsageSummary {
  totalBytes: number;
  formattedSize: string;
  sefariaTextBytes: number;
  chavrutaBytes: number;
  updatesBytes: number;
}

function getLegacyTzuratDirectories(): string[] {
  const documentBase = FileSystem.documentDirectory ?? '';
  const cacheBase = FileSystem.cacheDirectory ?? '';
  const dirs: string[] = [];
  if (documentBase) dirs.push(`${documentBase}tzurat-hadaf/`);
  if (cacheBase && cacheBase !== documentBase) dirs.push(`${cacheBase}tzurat-hadaf/`);
  return dirs;
}

function getCacheDirectories(): string[] {
  const documentBase = FileSystem.documentDirectory ?? '';
  const cacheBase = FileSystem.cacheDirectory ?? '';
  const dirs = new Set<string>(getLegacyTzuratDirectories());

  if (documentBase) {
    dirs.add(`${documentBase}sefaria-text/`);
    dirs.add(`${documentBase}chavruta/`);
  }
  if (cacheBase) {
    dirs.add(`${cacheBase}sefaria-text/`);
    dirs.add(`${cacheBase}chavruta/`);
    dirs.add(`${cacheBase}updates/`);
  }

  return Array.from(dirs);
}

export function formatStorageBytes(bytes: number): string {
  if (bytes <= 0) {
    return '0 B';
  }
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const STAT_BATCH_SIZE = 16;

async function calculateDirectoryBytes(dirPath: string): Promise<number> {
  try {
    const dirInfo = await FileSystem.getInfoAsync(dirPath);
    if (!dirInfo.exists) {
      return 0;
    }

    const fileNames = await FileSystem.readDirectoryAsync(dirPath);
    let total = 0;
    for (let i = 0; i < fileNames.length; i += STAT_BATCH_SIZE) {
      const batch = fileNames.slice(i, i + STAT_BATCH_SIZE);
      const sizes = await Promise.all(
        batch.map(async (fileName) => {
          try {
            const entryPath = `${dirPath}${fileName}`;
            const fileInfo = await FileSystem.getInfoAsync(entryPath);
            if (!fileInfo.exists) return 0;
            if (fileInfo.isDirectory) {
              return calculateDirectoryBytes(`${entryPath}/`);
            }
            return fileInfo.size ?? 0;
          } catch {
            return 0;
          }
        }),
      );
      for (const size of sizes) {
        total += size;
      }
    }
    return total;
  } catch {
    return 0;
  }
}

async function deleteDirectories(dirs: string[]): Promise<void> {
  await Promise.all(
    dirs.map(async (dirPath) => {
      try {
        const info = await FileSystem.getInfoAsync(dirPath);
        if (info.exists) {
          await FileSystem.deleteAsync(dirPath, { idempotent: true });
        }
      } catch {
      }
    }),
  );
}

export async function deleteLegacyTzuratHadafCache(): Promise<void> {
  await deleteDirectories(getLegacyTzuratDirectories());
  const accessIndexPath = `${FileSystem.documentDirectory ?? FileSystem.cacheDirectory ?? ''}tzurat-hadaf-access.json`;
  try {
    const info = await FileSystem.getInfoAsync(accessIndexPath);
    if (info.exists) {
      await FileSystem.deleteAsync(accessIndexPath, { idempotent: true });
    }
  } catch {
  }
}

export async function getStorageUsageSummary(): Promise<StorageUsageSummary> {
  const documentBase = FileSystem.documentDirectory ?? '';
  const cacheBase = FileSystem.cacheDirectory ?? '';

  const sefariaDirs = [
    ...(documentBase ? [`${documentBase}sefaria-text/`] : []),
    ...(cacheBase && cacheBase !== documentBase ? [`${cacheBase}sefaria-text/`] : []),
  ];

  const chavrutaDirs = [
    ...(documentBase ? [`${documentBase}chavruta/`] : []),
    ...(cacheBase && cacheBase !== documentBase ? [`${cacheBase}chavruta/`] : []),
  ];

  const updateDirs = cacheBase ? [`${cacheBase}updates/`] : [];

  const [sefariaSizes, chavrutaSizes, updateSizes] = await Promise.all([
    Promise.all(sefariaDirs.map(calculateDirectoryBytes)),
    Promise.all(chavrutaDirs.map(calculateDirectoryBytes)),
    Promise.all(updateDirs.map(calculateDirectoryBytes)),
  ]);

  const sefariaTextBytes = sefariaSizes.reduce((acc, curr) => acc + curr, 0);
  const chavrutaBytes = chavrutaSizes.reduce((acc, curr) => acc + curr, 0);
  const updatesBytes = updateSizes.reduce((acc, curr) => acc + curr, 0);
  const totalBytes = sefariaTextBytes + chavrutaBytes + updatesBytes;

  return {
    totalBytes,
    formattedSize: formatStorageBytes(totalBytes),
    sefariaTextBytes,
    chavrutaBytes,
    updatesBytes,
  };
}

export async function clearStorageCache(): Promise<void> {
  clearReaderPrefetchInFlight();
  invalidateChavrutaMemoryCache();
  invalidateSefariaChaptersMemoryCache();
  invalidateSefariaTextMemoryCache();
  await deleteDirectories(getCacheDirectories());
}

export const DEFAULT_MAX_CACHE_BYTES = 150 * 1024 * 1024;
export const DEFAULT_TARGET_CACHE_BYTES = 120 * 1024 * 1024;

type CachedFileEntry = {
  path: string;
  fileName: string;
  size: number;
  modificationTime: number;
};

async function collectDirectoryFiles(dirPath: string): Promise<CachedFileEntry[]> {
  try {
    const dirInfo = await FileSystem.getInfoAsync(dirPath);
    if (!dirInfo.exists) {
      return [];
    }

    const fileNames = await FileSystem.readDirectoryAsync(dirPath);
    const entries: CachedFileEntry[] = [];
    for (let i = 0; i < fileNames.length; i += STAT_BATCH_SIZE) {
      const batch = fileNames.slice(i, i + STAT_BATCH_SIZE);
      const batchEntries = await Promise.all(
        batch.map(async (fileName): Promise<CachedFileEntry | null> => {
          try {
            const entryPath = `${dirPath}${fileName}`;
            const fileInfo = await FileSystem.getInfoAsync(entryPath);
            if (!fileInfo.exists || fileInfo.isDirectory) {
              return null;
            }
            const modTime =
              'modificationTime' in fileInfo && typeof fileInfo.modificationTime === 'number'
                ? fileInfo.modificationTime
                : 0;
            return {
              path: entryPath,
              fileName,
              size: fileInfo.size ?? 0,
              modificationTime: modTime,
            };
          } catch {
            return null;
          }
        }),
      );
      for (const entry of batchEntries) {
        if (entry) {
          entries.push(entry);
        }
      }
    }
    return entries;
  } catch {
    return [];
  }
}

export async function pruneStorageCacheIfNeeded(options?: {
  maxBytes?: number;
  targetBytes?: number;
  protectedPrefixes?: string[];
}): Promise<{ deletedCount: number; freedBytes: number }> {
  const maxBytes = options?.maxBytes ?? DEFAULT_MAX_CACHE_BYTES;
  const targetBytes = Math.min(options?.targetBytes ?? DEFAULT_TARGET_CACHE_BYTES, maxBytes);
  const normalizedPrefixes = (options?.protectedPrefixes ?? [])
    .map((prefix) => prefix.trim().toLowerCase())
    .filter(Boolean);

  const documentBase = FileSystem.documentDirectory ?? '';
  const cacheBase = FileSystem.cacheDirectory ?? '';
  const sefariaDirs = [
    ...(documentBase ? [`${documentBase}sefaria-text/`] : []),
    ...(cacheBase && cacheBase !== documentBase ? [`${cacheBase}sefaria-text/`] : []),
  ];

  const entryGroups = await Promise.all(sefariaDirs.map(collectDirectoryFiles));
  const allEntries = entryGroups.flat();
  let totalBytes = allEntries.reduce((sum, entry) => sum + entry.size, 0);

  if (totalBytes <= maxBytes) {
    return { deletedCount: 0, freedBytes: 0 };
  }

  allEntries.sort((a, b) => a.modificationTime - b.modificationTime);

  let deletedCount = 0;
  let freedBytes = 0;

  for (const entry of allEntries) {
    if (totalBytes <= targetBytes) {
      break;
    }
    const lowerName = entry.fileName.toLowerCase();
    if (normalizedPrefixes.some((prefix) => lowerName.startsWith(prefix))) {
      continue;
    }
    try {
      await FileSystem.deleteAsync(entry.path, { idempotent: true });
      totalBytes -= entry.size;
      freedBytes += entry.size;
      deletedCount += 1;
    } catch {
    }
  }

  return { deletedCount, freedBytes };
}
