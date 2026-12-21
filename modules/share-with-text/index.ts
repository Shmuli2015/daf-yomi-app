import { requireOptionalNativeModule } from 'expo';

type ShareWithTextNativeModule = {
  shareImageWithTextAsync: (
    fileUri: string,
    message: string,
    dialogTitle: string,
  ) => Promise<boolean>;
};

const NativeShareWithText = requireOptionalNativeModule<ShareWithTextNativeModule>(
  'ShareWithText',
);

export async function shareImageWithTextNative(
  fileUri: string,
  message: string,
  dialogTitle: string,
): Promise<boolean | null> {
  if (!NativeShareWithText) return null;
  return NativeShareWithText.shareImageWithTextAsync(fileUri, message, dialogTitle);
}
