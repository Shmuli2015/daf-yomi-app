import React, { forwardRef } from 'react';
import { View, type ViewInstance , LayoutChangeEvent } from 'react-native';

import type { ShareProgressData } from '../../utils/shareProgressImage';
import {
  DEFAULT_SHARE_ASPECT_RATIO,
  type ShareAspectRatio,
} from '../../utils/shareAspectRatio';
import ShareFrame, { type ShareCardThemeMode } from './ShareFrame';
import ShareStreakContent from './ShareStreakContent';
import ShareShasContent from './ShareShasContent';
import ShareUpcomingMasechetContent from './ShareUpcomingMasechetContent';
import ShareQuoteContent from './ShareQuoteContent';
import SharePersonalMasechetContent from './SharePersonalMasechetContent';
import ShareSiyumContent from './ShareSiyumContent';
import { useAppStore } from '../../store/useAppStore';
import { isPersonalOnlyMode } from '../../utils/studyFocusMode';

const PERSONAL_SHARE_TAGLINE = 'האפליקציה ללימוד ומעקב • הצטרפו ללימוד';
const PERSONAL_SHARE_BRAND = 'מסע דף • מעקב לימוד';

interface ShareProgressCardProps {
  data: ShareProgressData;
  cardTheme?: ShareCardThemeMode;
  aspectRatio?: ShareAspectRatio;
  onLayout?: (e: LayoutChangeEvent) => void;
}

const ShareProgressCard = forwardRef<ViewInstance, ShareProgressCardProps>(
  function ShareProgressCard(
    {
      data,
      cardTheme = 'dark',
      aspectRatio = DEFAULT_SHARE_ASPECT_RATIO,
      onLayout,
    },
    ref,
  ) {
    const studyFocusMode = useAppStore((state) => state.settings?.study_focus_mode);
    const isPersonalOnly = isPersonalOnlyMode({ study_focus_mode: studyFocusMode });
    const shareTagline = isPersonalOnly ? PERSONAL_SHARE_TAGLINE : undefined;
    const shareBrandLabel = isPersonalOnly ? PERSONAL_SHARE_BRAND : undefined;

    if (data.variant === 'streak') {
      return (
        <View ref={ref} collapsable={false} onLayout={onLayout}>
          <ShareFrame
            cardTheme={cardTheme}
            aspectRatio={aspectRatio}
            categoryBadge="הישג רצף לימוד"
            tagline={shareTagline}
            brandLabel={shareBrandLabel}
          >
            <ShareStreakContent
              streak={data.streak}
              hebrewDate={data.hebrewDate}
              cardTheme={cardTheme}
            />
          </ShareFrame>
        </View>
      );
    }

    if (data.variant === 'shas') {
      return (
        <View ref={ref} collapsable={false} onLayout={onLayout}>
          <ShareFrame
            cardTheme={cardTheme}
            aspectRatio={aspectRatio}
            categoryBadge="התקדמות אישית בש״ס"
            tagline={shareTagline}
            brandLabel={shareBrandLabel}
          >
            <ShareShasContent
              progress={data.progress}
              percentage={data.percentage}
              learnedDafim={data.learnedDafim}
              completedMasechtot={data.completedMasechtot}
              cardTheme={cardTheme}
            />
          </ShareFrame>
        </View>
      );
    }

    if (data.variant === 'quote') {
      return (
        <View ref={ref} collapsable={false} onLayout={onLayout}>
          <ShareFrame
            cardTheme={cardTheme}
            aspectRatio={aspectRatio}
            categoryBadge="פנינה יומית"
            tagline={shareTagline}
            brandLabel={shareBrandLabel}
          >
            <ShareQuoteContent
              text={data.text}
              sourceLabel={data.sourceLabel}
              cardTheme={cardTheme}
            />
          </ShareFrame>
        </View>
      );
    }

    if (data.variant === 'personal_masechet') {
      return (
        <View ref={ref} collapsable={false} onLayout={onLayout}>
          <ShareFrame
            cardTheme={cardTheme}
            aspectRatio={aspectRatio}
            categoryBadge="התקדמות במסלול אישי"
            tagline={PERSONAL_SHARE_TAGLINE}
            brandLabel={shareBrandLabel}
          >
            <SharePersonalMasechetContent
              masechetHe={data.masechetHe}
              learnedCount={data.learnedCount}
              totalPages={data.totalPages}
              percentage={data.percentage}
              progress={data.progress}
              cardTheme={cardTheme}
            />
          </ShareFrame>
        </View>
      );
    }

    if (data.variant === 'siyum') {
      return (
        <View ref={ref} collapsable={false} onLayout={onLayout}>
          <ShareFrame
            cardTheme={cardTheme}
            aspectRatio={aspectRatio}
            categoryBadge="סיום מסכת ש״ס"
            tagline={shareTagline}
            brandLabel={shareBrandLabel}
          >
            <ShareSiyumContent
              masechetHe={data.masechetHe}
              totalPages={data.totalPages}
              cardTheme={cardTheme}
            />
          </ShareFrame>
        </View>
      );
    }

    const upcomingCategory =
      data.status === 'just_started' ? 'התחלנו מסכת חדשה' : 'מתחילים מסכת חדשה';

    return (
      <View ref={ref} collapsable={false} onLayout={onLayout}>
        <ShareFrame
          cardTheme={cardTheme}
          aspectRatio={aspectRatio}
          categoryBadge={upcomingCategory}
          tagline={shareTagline}
          brandLabel={shareBrandLabel}
        >
          <ShareUpcomingMasechetContent
            masechetHe={data.masechetHe}
            daysLeft={data.daysLeft}
            startDateFormatted={data.startDateFormatted}
            cardTheme={cardTheme}
            status={data.status}
          />
        </ShareFrame>
      </View>
    );
  },
);

export default ShareProgressCard;
