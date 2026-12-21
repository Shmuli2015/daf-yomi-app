import { subDays } from 'date-fns';
import { DailyRecord, PersonalTrackRecord, SettingsRecord, getSettings } from '../db/database';
import { SHAS_MASECHTOT, Seder, SEDARIM } from '../data/shas';
import { getMasechetDafim, getDafDateStr, stripNiqqud } from './shas';
import { getDafDayDate } from './dafDayBoundary';
import { getDateStr } from './dafYomi';
import { getRecordProgress } from './dafStatus';
import {
  getCurrentDafYomiCycleNumber,
  getCycleInfoForDate,
  SHAS_TOTAL_PAGES,
} from './dafYomiCycle';

export interface SederProgressData {
  totalDafim: number;
  learnedDafim: number;
  completedMasechtot: number;
  totalMasechtot: number;
  percentage: number;
}

export interface MasechetProgressInfo {
  learned: number;
  total: number;
  dafYomiLearned: number;
  personalLearned: number;
}

export interface TotalShasProgress {
  learnedCount: number;
  totalPages: number;
  percentage: number;
  dafYomiCount: number;
  personalCount: number;
  isShasCompleted: boolean;
}

export interface ProgressCache {
  historyHash: string;
  cycleNumber: number;
  presentCycleNumbers: number[];
  masechetProgress: Map<string, MasechetProgressInfo>;
  sederProgress: Map<Seder, SederProgressData>;
  totalShasProgress: TotalShasProgress;
  streak: number;
}

function collectPresentCycleNumbers(
  history: DailyRecord[],
  activeCycleNumber: number,
): number[] {
  const set = new Set<number>([activeCycleNumber]);
  for (let i = 0; i < history.length; i += 1) {
    const r = history[i];
    if (r.status === 'learned' || r.status === 'partial') {
      set.add(getCycleInfoForDate(r.date).cycleNumber);
    }
  }
  return Array.from(set).sort((a, b) => b - a);
}

function getDafYomiProgressAcrossCycles(
  masechetHe: string,
  dafNum: number,
  cycleNumbers: number[],
  historyByDate: Map<string, DailyRecord>,
): number {
  let maxProg = 0;
  for (let i = 0; i < cycleNumbers.length; i += 1) {
    const dateStr = getDafDateStr(masechetHe, dafNum, cycleNumbers[i]);
    if (!dateStr) continue;
    const record = historyByDate.get(dateStr);
    if (!record) continue;
    const prog = getRecordProgress(record);
    if (prog > maxProg) maxProg = prog;
    if (maxProg >= 1) return 1;
  }
  return maxProg;
}

let cachedResult: ProgressCache | null = null;

function normalizeMasechetKey(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[\s_-]+/g, '')
    .replace(/kh/g, 'ch')
    .replace(/v/g, 'b');
}

const shasMasechetByLookup = new Map<string, typeof SHAS_MASECHTOT[0]>();
for (const m of SHAS_MASECHTOT) {
  shasMasechetByLookup.set(normalizeMasechetKey(m.en), m);
  shasMasechetByLookup.set(m.en.toLowerCase(), m);
  shasMasechetByLookup.set(stripNiqqud(m.he), m);
}

function findShasMasechet(name: string) {
  const direct =
    shasMasechetByLookup.get(name) ||
    shasMasechetByLookup.get(name.trim().toLowerCase()) ||
    shasMasechetByLookup.get(normalizeMasechetKey(name)) ||
    shasMasechetByLookup.get(stripNiqqud(name));
  if (direct) return direct;
  const clean = normalizeMasechetKey(name);
  return SHAS_MASECHTOT.find(
    m =>
      normalizeMasechetKey(m.en) === clean ||
      m.en.toLowerCase() === name.trim().toLowerCase() ||
      stripNiqqud(m.he) === stripNiqqud(name)
  );
}

function hashStringValue(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function generateHistoryHash(
  history: DailyRecord[],
  personalRecords: PersonalTrackRecord[] = [],
  dafTodayStr = '',
  activeCycleNumber = 14,
): string {
  let progressSum = 0;
  let historyFingerprint = 0;
  for (let i = 0; i < history.length; i += 1) {
    const r = history[i];
    const progress = getRecordProgress(r);
    progressSum += progress;
    const statusWeight = r.status === 'learned' ? 3 : r.status === 'partial' ? 1 : 0;
    const amudWeight = r.amud === 'a' ? 7 : r.amud === 'b' ? 11 : 1;
    const entryHash = hashStringValue(`${r.date}|${statusWeight}|${amudWeight}|${r.percentage ?? 0}`);
    historyFingerprint = (historyFingerprint + entryHash) % 1000000007;
  }

  let personalLearnedCount = 0;
  let personalPartialCount = 0;
  let personalFingerprint = 0;
  for (let i = 0; i < personalRecords.length; i += 1) {
    const r = personalRecords[i];
    if (r.status === 'learned') personalLearnedCount += 1;
    else if (r.status === 'partial') personalPartialCount += 1;
    const statusWeight = r.status === 'learned' ? 3 : r.status === 'partial' ? 1 : 0;
    const amudWeight = r.amud === 'a' ? 7 : r.amud === 'b' ? 11 : 1;
    const entryHash = hashStringValue(`${r.masechet}|${r.daf_num}|${statusWeight}|${amudWeight}`);
    personalFingerprint = (personalFingerprint + entryHash) % 1000000007;
  }
  const firstDate = history[0]?.date || '';
  const lastDate = history[history.length - 1]?.date || '';
  return `${dafTodayStr}-${activeCycleNumber}-${history.length}-${progressSum.toFixed(2)}-${historyFingerprint}-${firstDate}-${lastDate}-${personalRecords.length}-${personalLearnedCount}-${personalPartialCount}-${personalFingerprint}`;
}

function calculateStreak(
  recordsOrMap: DailyRecord[] | Map<string, DailyRecord>,
  existingSettings?: SettingsRecord | null,
): number {
  const recordByDate = recordsOrMap instanceof Map
    ? recordsOrMap
    : new Map(recordsOrMap.map(r => [r.date, r]));
  const settings = existingSettings ?? getSettings();
  const dafToday = getDafDayDate(new Date(), settings);
  const todayStr = getDateStr(dafToday);
  const yesterdayStr = getDateStr(subDays(dafToday, 1));

  let current = new Date(dafToday);
  current.setHours(0, 0, 0, 0);

  let streak = 0;

  while (current.getFullYear() >= 2005) {
    const dateStr = getDateStr(current);
    const status = recordByDate.get(dateStr)?.status;

    if (status === 'learned') {
      streak++;
    } else if (status !== 'partial') {
      if (streak > 0) break;
      if (dateStr === todayStr) {
        current.setDate(current.getDate() - 1);
        continue;
      }
      if (dateStr === yesterdayStr) break;
      break;
    }

    current.setDate(current.getDate() - 1);
  }

  return streak;
}

export function buildProgressCache(
  history: DailyRecord[],
  personalRecords: PersonalTrackRecord[] = [],
  existingHistoryByDate?: Map<string, DailyRecord>,
  existingSettings?: SettingsRecord | null,
): ProgressCache {
  const settings = existingSettings ?? getSettings();
  const dafTodayStr = getDateStr(getDafDayDate(new Date(), settings));
  const activeCycleNumber = getCurrentDafYomiCycleNumber(dafTodayStr);
  const historyHash = generateHistoryHash(history, personalRecords, dafTodayStr, activeCycleNumber);
  
  if (cachedResult && cachedResult.historyHash === historyHash) {
    return cachedResult;
  }

  const presentCycleNumbers = collectPresentCycleNumbers(history, activeCycleNumber);

  const historyByDate = existingHistoryByDate ?? new Map<string, DailyRecord>();
  if (!existingHistoryByDate) {
    for (const r of history) {
      historyByDate.set(r.date, r);
    }
  }

  const personalByKey = new Map<string, PersonalTrackRecord>();
  for (const r of personalRecords) {
    const matched = findShasMasechet(r.masechet);
    const masechetKey = matched ? matched.en : r.masechet;
    personalByKey.set(`${masechetKey}_${r.daf_num}`, r);
  }

  const masechetProgress = new Map<string, MasechetProgressInfo>();
  let totalLearnedCount = 0;
  let totalDafYomiCount = 0;
  let totalPersonalCount = 0;

  for (const masechet of SHAS_MASECHTOT) {
    const dafim = getMasechetDafim(masechet.he);
    let masechetLearned = 0;
    let dafYomiLearned = 0;
    let personalLearned = 0;

    for (const dafNum of dafim) {
      const personalRecord = personalByKey.get(`${masechet.en}_${dafNum}`);

      const dafYomiProg = getDafYomiProgressAcrossCycles(
        masechet.he,
        dafNum,
        presentCycleNumbers,
        historyByDate,
      );
      const personalProg = personalRecord?.status === 'learned' ? 1 : personalRecord?.status === 'partial' ? 0.5 : 0;

      if (dafYomiProg > 0) dafYomiLearned += dafYomiProg;
      if (personalProg > 0) personalLearned += personalProg;

      const combinedProg = Math.max(dafYomiProg, personalProg);
      masechetLearned += combinedProg;
    }

    masechetProgress.set(masechet.he, {
      learned: masechetLearned,
      total: masechet.pages,
      dafYomiLearned,
      personalLearned,
    });

    totalLearnedCount += masechetLearned;
    totalDafYomiCount += dafYomiLearned;
    totalPersonalCount += personalLearned;
  }

  const sederProgress = new Map<Seder, SederProgressData>();
  
  for (const seder of SEDARIM) {
    const sederMasechtot = SHAS_MASECHTOT.filter(m => m.seder === seder.id);
    
    let totalDafim = 0;
    let learnedDafim = 0;
    let completedMasechtot = 0;
    
    for (const masechet of sederMasechtot) {
      const progress = masechetProgress.get(masechet.he);
      if (progress) {
        totalDafim += progress.total;
        learnedDafim += progress.learned;
        
        if (progress.total > 0 && progress.learned >= progress.total) {
          completedMasechtot++;
        }
      }
    }
    
    const percentage = totalDafim > 0 
      ? Math.round((learnedDafim / totalDafim) * 100) 
      : 0;
    
    sederProgress.set(seder.id, {
      totalDafim,
      learnedDafim,
      completedMasechtot,
      totalMasechtot: sederMasechtot.length,
      percentage
    });
  }

  const totalPages = SHAS_TOTAL_PAGES;
  const percentage = Math.round((totalLearnedCount / totalPages) * 100);
  
  const totalShasProgress: TotalShasProgress = {
    learnedCount: totalLearnedCount,
    totalPages,
    percentage,
    dafYomiCount: totalDafYomiCount,
    personalCount: totalPersonalCount,
    isShasCompleted: totalLearnedCount >= totalPages,
  };

  const streak = calculateStreak(historyByDate, existingSettings);

  cachedResult = {
    historyHash,
    cycleNumber: activeCycleNumber,
    presentCycleNumbers,
    masechetProgress,
    sederProgress,
    totalShasProgress,
    streak
  };

  return cachedResult;
}

export function invalidateProgressCache(): void {
  cachedResult = null;
}

export function getMasechetProgressFromCache(
  cache: ProgressCache,
  masechetHe: string
): MasechetProgressInfo {
  return cache.masechetProgress.get(masechetHe) || { learned: 0, total: 0, dafYomiLearned: 0, personalLearned: 0 };
}

export function getSederProgressFromCache(
  cache: ProgressCache,
  seder: Seder
): SederProgressData {
  return cache.sederProgress.get(seder) || {
    totalDafim: 0,
    learnedDafim: 0,
    completedMasechtot: 0,
    totalMasechtot: 0,
    percentage: 0
  };
}

export function updateMasechetProgressInCache(
  cache: ProgressCache | null,
  masechetIdentifier: string,
  history: DailyRecord[],
  personalRecords: PersonalTrackRecord[] = [],
  existingHistoryByDate?: Map<string, DailyRecord>,
  existingSettings?: SettingsRecord | null,
): ProgressCache {
  if (!cache) {
    return buildProgressCache(history, personalRecords, existingHistoryByDate, existingSettings);
  }

  const masechet = findShasMasechet(masechetIdentifier);
  if (!masechet) {
    return buildProgressCache(history, personalRecords, existingHistoryByDate, existingSettings);
  }

  const historyByDate = existingHistoryByDate ?? new Map<string, DailyRecord>();
  if (!existingHistoryByDate) {
    for (const r of history) {
      historyByDate.set(r.date, r);
    }
  }

  const personalByKey = new Map<string, PersonalTrackRecord>();
  for (const r of personalRecords) {
    if (r.masechet === masechet.en || normalizeMasechetKey(r.masechet) === normalizeMasechetKey(masechet.en)) {
      personalByKey.set(`${masechet.en}_${r.daf_num}`, r);
    }
  }

  const oldMasechetInfo = cache.masechetProgress.get(masechet.he) || {
    learned: 0,
    total: masechet.pages,
    dafYomiLearned: 0,
    personalLearned: 0,
  };

  const settings = existingSettings ?? getSettings();
  const dafTodayStr = getDateStr(getDafDayDate(new Date(), settings));
  const activeCycleNumber = getCurrentDafYomiCycleNumber(dafTodayStr);
  const presentCycleNumbers =
    cache.cycleNumber === activeCycleNumber && cache.presentCycleNumbers.length > 0
      ? cache.presentCycleNumbers
      : collectPresentCycleNumbers(history, activeCycleNumber);

  const dafim = getMasechetDafim(masechet.he);
  let masechetLearned = 0;
  let dafYomiLearned = 0;
  let personalLearned = 0;

  for (const dafNum of dafim) {
    const personalRecord = personalByKey.get(`${masechet.en}_${dafNum}`);

    const dafYomiProg = getDafYomiProgressAcrossCycles(
      masechet.he,
      dafNum,
      presentCycleNumbers,
      historyByDate,
    );
    const personalProg = personalRecord?.status === 'learned' ? 1 : personalRecord?.status === 'partial' ? 0.5 : 0;

    if (dafYomiProg > 0) dafYomiLearned += dafYomiProg;
    if (personalProg > 0) personalLearned += personalProg;

    const combinedProg = Math.max(dafYomiProg, personalProg);
    masechetLearned += combinedProg;
  }

  const newMasechetInfo: MasechetProgressInfo = {
    learned: masechetLearned,
    total: masechet.pages,
    dafYomiLearned,
    personalLearned,
  };

  const diffLearned = newMasechetInfo.learned - oldMasechetInfo.learned;
  const diffDafYomi = newMasechetInfo.dafYomiLearned - oldMasechetInfo.dafYomiLearned;
  const diffPersonal = newMasechetInfo.personalLearned - oldMasechetInfo.personalLearned;

  const newMasechetProgress = new Map(cache.masechetProgress);
  newMasechetProgress.set(masechet.he, newMasechetInfo);

  const newSederProgress = new Map(cache.sederProgress);
  const oldSederInfo = cache.sederProgress.get(masechet.seder);
  if (oldSederInfo) {
    const wasCompleted = oldMasechetInfo.total > 0 && oldMasechetInfo.learned >= oldMasechetInfo.total;
    const isCompleted = newMasechetInfo.total > 0 && newMasechetInfo.learned >= newMasechetInfo.total;
    const completedDelta = (isCompleted ? 1 : 0) - (wasCompleted ? 1 : 0);

    const newLearnedDafim = Math.max(0, oldSederInfo.learnedDafim + diffLearned);
    const newCompletedMasechtot = Math.max(0, oldSederInfo.completedMasechtot + completedDelta);
    const percentage = oldSederInfo.totalDafim > 0
      ? Math.round((newLearnedDafim / oldSederInfo.totalDafim) * 100)
      : 0;

    newSederProgress.set(masechet.seder, {
      ...oldSederInfo,
      learnedDafim: newLearnedDafim,
      completedMasechtot: newCompletedMasechtot,
      percentage,
    });
  }

  const totalLearnedCount = Math.max(0, cache.totalShasProgress.learnedCount + diffLearned);
  const totalDafYomiCount = Math.max(0, cache.totalShasProgress.dafYomiCount + diffDafYomi);
  const totalPersonalCount = Math.max(0, cache.totalShasProgress.personalCount + diffPersonal);
  const totalPages = SHAS_TOTAL_PAGES;
  const totalPercentage = Math.round((totalLearnedCount / totalPages) * 100);

  const streak = calculateStreak(historyByDate, existingSettings);
  const historyHash = generateHistoryHash(history, personalRecords, dafTodayStr, activeCycleNumber);

  const updatedCache: ProgressCache = {
    historyHash,
    cycleNumber: activeCycleNumber,
    presentCycleNumbers,
    masechetProgress: newMasechetProgress,
    sederProgress: newSederProgress,
    totalShasProgress: {
      learnedCount: totalLearnedCount,
      totalPages,
      percentage: totalPercentage,
      dafYomiCount: totalDafYomiCount,
      personalCount: totalPersonalCount,
      isShasCompleted: totalLearnedCount >= totalPages,
    },
    streak,
  };

  cachedResult = updatedCache;
  return updatedCache;
}
