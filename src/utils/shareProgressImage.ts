import { Alert, Platform, Share } from 'react-native';
import { captureRef } from 'react-native-view-shot';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import type { RefObject } from 'react';
import type { ViewInstance } from 'react-native';
import { shareImageWithTextNative } from '../../modules/share-with-text';
import {
  DEFAULT_SHARE_ASPECT_RATIO,
  getShareDimensions,
  type ShareAspectRatio,
} from './shareAspectRatio';

export const CARD_SIZE = 1080;

export function toFileSharingUrl(pathOrUri: string): string {
  const trimmed = pathOrUri.trim();
  if (trimmed.startsWith('file://')) return trimmed;
  const path = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return `file://${path}`;
}

export type StreakShareData = {
  variant: 'streak';
  streak: number;
  hebrewDate: string;
};

export type ShasShareData = {
  variant: 'shas';
  progress: number;
  percentage: string;
  learnedDafim: number;
  completedMasechtot: number;
};

export type UpcomingMasechetShareData = {
  variant: 'upcoming_masechet';
  masechetHe: string;
  daysLeft: number;
  startDateFormatted: string;
  hebrewDate: string;
  status?: 'upcoming' | 'starting_today' | 'just_started';
};

export type QuoteShareData = {
  variant: 'quote';
  text: string;
  sourceLabel?: string;
};

export type PersonalMasechetShareData = {
  variant: 'personal_masechet';
  masechetHe: string;
  learnedCount: number;
  totalPages: number;
  percentage: string;
  progress: number;
};

export type SiyumShareData = {
  variant: 'siyum';
  masechetHe: string;
  totalPages: number;
};

export type ShareProgressData =
  | StreakShareData
  | ShasShareData
  | UpcomingMasechetShareData
  | QuoteShareData
  | PersonalMasechetShareData
  | SiyumShareData;

function waitForIdle(): Promise<void> {
  return new Promise((resolve) => {
    if (typeof requestIdleCallback === 'function') {
      requestIdleCallback(() => resolve());
      return;
    }
    requestAnimationFrame(() => resolve());
  });
}

export async function waitForShareCaptureReady(captureLaidOut: boolean): Promise<void> {
  await waitForIdle();
  await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
  await new Promise<void>((resolve) => setTimeout(resolve, 50));
  if (!captureLaidOut) {
    await new Promise<void>((resolve) => setTimeout(resolve, 120));
  }
}

function isUserCancel(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const message = 'message' in error ? String((error as { message: unknown }).message) : '';
  return (
    message.includes('cancel') ||
    message.includes('Cancel') ||
    message.includes('User did not share')
  );
}

export interface CaptureAndShareOptions {
  aspectRatio?: ShareAspectRatio;
  message?: string;
}

export async function captureAndShare(
  ref: RefObject<ViewInstance | null>,
  options?: CaptureAndShareOptions,
): Promise<boolean> {
  if (!ref.current) return false;

  const aspectRatio = options?.aspectRatio ?? DEFAULT_SHARE_ASPECT_RATIO;
  const dimensions = getShareDimensions(aspectRatio);
  const message = options?.message?.trim() || undefined;

  try {
    const uri = await captureRef(ref as any, {
      format: 'png',
      quality: 1,
      width: dimensions.width,
      height: dimensions.height,
    });

    const cacheDir = FileSystem.cacheDirectory;
    if (!cacheDir) {
      throw new Error('Cache directory unavailable');
    }

    const dest = `${cacheDir}share-progress-${Date.now()}.png`;
    await FileSystem.copyAsync({ from: uri, to: dest });

    const shareUrl = toFileSharingUrl(dest);

    if (Platform.OS === 'ios' && message) {
      await Share.share({ url: shareUrl, message, title: 'מסע דף' });
      return true;
    }

    if (Platform.OS === 'android' && message) {
      const nativeHandled = await shareImageWithTextNative(shareUrl, message, 'שתף תמונה');
      if (nativeHandled) {
        return true;
      }
    }

    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(shareUrl, {
        mimeType: 'image/png',
        dialogTitle: 'שתף תמונה',
      });
    } else {
      await Share.share({ url: shareUrl, message, title: 'מסע דף' });
    }

    return true;
  } catch (error) {
    if (!isUserCancel(error)) {
      Alert.alert('שגיאה', 'לא הצלחנו ליצור את התמונה. נסה שוב.');
    }
    return false;
  }
}
