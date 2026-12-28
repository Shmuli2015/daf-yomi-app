export type CatchUpKind = 'unlearned' | 'partial';

export type CatchUpItem = {
  dateStr: string;
  masechet: string;
  daf: string;
  hebDateStr: string;
  kind: CatchUpKind;
  badge: string;
  masechetEn?: string;
  dafNum?: number;
  amud?: 'a' | 'b' | null;
  unit?: 'daf' | 'amud';
};

export type CatchUpListRow =
  | { type: 'header'; key: string; title: string }
  | { type: 'item'; key: string; item: CatchUpItem };

export type PersonalCatchUpMark = {
  dateStr: string;
  masechetEn: string;
  dafNum: number;
  amud: 'a' | 'b' | null;
  unit: 'daf' | 'amud';
};
