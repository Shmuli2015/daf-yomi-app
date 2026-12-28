import { getDateStr } from './dafYomi';
import { shouldShowYesterdayNudge } from './yesterdayNudge';
import type { CatchUpItem } from './catchUpTypes';

export type HomeCatchUpNudge =
  | { kind: 'none' }
  | { kind: 'yesterday'; dateStr: string }
  | { kind: 'catchUp'; count: number };

type HistoryLike = { date: string; status?: string | null };

export function resolveHomeCatchUpNudge(params: {
  isToday: boolean;
  dismissed: boolean;
  openItems: CatchUpItem[];
  previousStudyDateStr: string;
  history?: HistoryLike[] | Map<string, HistoryLike>;
  today: Date;
  useDafYomiYesterdayRule: boolean;
}): HomeCatchUpNudge {
  if (!params.isToday || params.dismissed || params.openItems.length === 0) {
    return { kind: 'none' };
  }

  const onlyItem = params.openItems.length === 1 ? params.openItems[0] : null;
  const isPreviousStudyDay = onlyItem?.dateStr === params.previousStudyDateStr;
  const yesterdayRulePasses = params.useDafYomiYesterdayRule
    ? shouldShowYesterdayNudge(params.history ?? [], params.today)
    : Boolean(onlyItem && onlyItem.kind === 'unlearned');

  if (onlyItem && isPreviousStudyDay && onlyItem.kind === 'unlearned' && yesterdayRulePasses) {
    return { kind: 'yesterday', dateStr: onlyItem.dateStr };
  }

  return { kind: 'catchUp', count: params.openItems.length };
}

export function previousCivilDateStr(today: Date): string {
  const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1, 12);
  return getDateStr(yesterday);
}
