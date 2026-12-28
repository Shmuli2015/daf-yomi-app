export function formatCatchUpHomeTitle(count: number, noun: string): string {
  if (count === 1) {
    return noun === 'יעדים' ? 'יש לך יעד אחד להשלמה' : 'יש לך דף אחד להשלמה';
  }
  return `יש לך ${count} ${noun} להשלמה`;
}

export function formatCatchUpPromptTitle(count: number, noun: string): string {
  if (count === 1) {
    return noun === 'יעדים' ? 'יש יעד אחד להשלמה' : 'יש דף אחד להשלמה';
  }
  return `ישנם ${count} ${noun} להשלמה`;
}

export function formatCatchUpConfirmLabel(count: number, noun: string): string {
  if (count === 1) {
    return noun === 'יעדים' ? 'סמן יעד אחד כנלמד' : 'סמן דף אחד כנלמד';
  }
  return `סמן ${count} ${noun} כנלמדים`;
}
