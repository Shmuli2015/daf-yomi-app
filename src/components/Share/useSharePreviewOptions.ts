import { useEffect, useMemo, useState } from 'react';
import { useAppStore } from '../../store/useAppStore';
import { useTheme } from '../../theme';
import {
  normalizeShareAspectRatio,
  type ShareAspectRatio,
} from '../../utils/shareAspectRatio';
import { buildShareCaption } from '../../utils/shareCaption';
import type { ShareProgressData } from '../../utils/shareProgressImage';
import type { ShareCardThemeMode } from './ShareFrame';

export function useSharePreviewOptions(
  visible: boolean,
  data: ShareProgressData | null,
) {
  const theme = useTheme();
  const storedAspectRatio = useAppStore((state) => state.settings?.share_aspect_ratio);
  const storedIncludeText = useAppStore((state) => state.settings?.share_include_text);
  const storedIncludeStoreLink = useAppStore(
    (state) => state.settings?.share_include_store_link,
  );
  const persistAspectRatio = useAppStore((state) => state.setShareAspectRatio);
  const persistIncludeText = useAppStore((state) => state.setShareIncludeText);
  const persistIncludeStoreLink = useAppStore((state) => state.setShareIncludeStoreLink);

  const [cardTheme, setCardTheme] = useState<ShareCardThemeMode>(() =>
    theme.isDark ? 'dark' : 'light',
  );

  const aspectRatio: ShareAspectRatio = normalizeShareAspectRatio(storedAspectRatio);
  const includeDefaultText = storedIncludeText !== 0;
  const includeStoreLink = storedIncludeStoreLink !== 0;

  useEffect(() => {
    if (visible) {
      setCardTheme(theme.isDark ? 'dark' : 'light');
    }
  }, [visible, data, theme.isDark]);

  const caption = useMemo(() => {
    if (!data) return undefined;
    return buildShareCaption(data, { includeDefaultText, includeStoreLink });
  }, [data, includeDefaultText, includeStoreLink]);

  return {
    cardTheme,
    setCardTheme,
    aspectRatio,
    setAspectRatio: persistAspectRatio,
    includeDefaultText,
    setIncludeDefaultText: persistIncludeText,
    includeStoreLink,
    setIncludeStoreLink: persistIncludeStoreLink,
    caption,
  };
}
