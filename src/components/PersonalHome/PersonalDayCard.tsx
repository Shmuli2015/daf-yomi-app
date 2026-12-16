import React from 'react';
import PersonalGoalCard from './PersonalGoalCard';
import PersonalOffDayCard from './PersonalOffDayCard';
import PersonalPickMasechetCard from './PersonalPickMasechetCard';
import PersonalSiyumCard from './PersonalSiyumCard';
import { formatNextStudyDayLabel, formatPersonalTargetLabel, getMasechetHeByEn } from '../../utils/personalLabels';
import { formatProgressCount } from '../../utils/dafStatus';
import type { PersonalDayPlan } from '../../utils/personalPace';
import type { PersonalPickerIntent } from '../../hooks/useHomeScreenModals';

type MasechetStats = {
  learnedCount: number;
  totalPages: number;
  percentage: number;
  animatedProgressStyle: object;
};

interface PersonalDayCardProps {
  plan: PersonalDayPlan;
  studyDate: Date;
  stats: MasechetStats;
  stopPoint?: string | null;
  queuedNextMasechetHe?: string | null;
  onOpenReader: () => void;
  onOpenOffDayReader: () => void;
  onToggleDone: () => void;
  onOpenMasechet: () => void;
  onOpenPicker: (intent?: PersonalPickerIntent) => void;
}

export default function PersonalDayCard({
  plan,
  studyDate,
  stats,
  stopPoint = null,
  queuedNextMasechetHe,
  onOpenReader,
  onOpenOffDayReader,
  onToggleDone,
  onOpenMasechet,
  onOpenPicker,
}: PersonalDayCardProps) {
  if (plan.kind === 'noMasechet') {
    return (
      <PersonalPickMasechetCard
        title="בחר מסכת ללימוד"
        subtitle="בחר את המסכת שאתה רוצה ללמוד, והאפליקציה תקבע לך יעד לכל יום לפי הקצב שבחרת."
        buttonLabel="בחירת מסכת"
        onPressButton={onOpenPicker}
      />
    );
  }

  if (plan.kind === 'siyum') {
    return (
      <PersonalSiyumCard
        masechetHe={getMasechetHeByEn(plan.masechet)}
        queuedNextMasechetHe={queuedNextMasechetHe}
        onPressChoose={() => onOpenPicker('queueNext')}
      />
    );
  }

  if (plan.kind === 'offDay') {
    return (
      <PersonalOffDayCard
        masechetHe={getMasechetHeByEn(plan.masechet)}
        nextTargetLabel={plan.nextTarget ? formatPersonalTargetLabel(plan.nextTarget) : null}
        nextStudyDayLabel={formatNextStudyDayLabel(studyDate, plan.daysUntilNextStudyDay)}
        onOpenReader={onOpenOffDayReader}
      />
    );
  }

  return (
    <PersonalGoalCard
      masechetHe={getMasechetHeByEn(plan.goal.masechet)}
      targetLabel={formatPersonalTargetLabel({ dafNum: plan.goal.daf_num, amud: plan.goal.amud })}
      status={plan.goal.status}
      unit={plan.goal.unit}
      stopPoint={stopPoint}
      learnedLabel={formatProgressCount(stats.learnedCount)}
      totalPages={stats.totalPages}
      percentage={stats.percentage}
      animatedProgressStyle={stats.animatedProgressStyle}
      onOpenReader={onOpenReader}
      onToggleDone={onToggleDone}
      onOpenMasechet={onOpenMasechet}
    />
  );
}
