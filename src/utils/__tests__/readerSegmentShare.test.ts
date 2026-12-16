import {
  buildStopPointFromSegment,
  cleanSegmentPlainText,
  formatSegmentForShare,
} from '../readerSegmentShare';

describe('readerSegmentShare', () => {
  it('strips internal markup tokens, chavruta footnotes, and normalizes whitespace', () => {
    expect(
      cleanSegmentPlainText(
        '**מַתְנִי׳** [[מאימתי]] קורין [[fn:13]] {{12}} <b>את שמע</b>   בערבין [[fn:4א]] .',
      ),
    ).toBe('מַתְנִי׳ מאימתי קורין את שמע בערבין.');
  });

  it('formats segment with location and optional source label', () => {
    expect(
      formatSegmentForShare('ברכות דף ב ע״א', {
        text: '[[מאימתי]] קורין את שמע',
      }),
    ).toBe('ברכות דף ב ע״א:\nמאימתי קורין את שמע');

    expect(
      formatSegmentForShare('ברכות דף ב ע״א', {
        text: 'ביאור שטיינזלץ',
        sourceLabel: 'שטיינזלץ',
      }),
    ).toBe('ברכות דף ב ע״א (שטיינזלץ):\nביאור שטיינזלץ');
  });

  it('builds a concise stop point snippet from opening words', () => {
    expect(
      buildStopPointFromSegment('מאימתי קורין את שמע בערבין משעה שהכהנים נכנסים'),
    ).toBe('מאימתי קורין את שמע בערבין...');
    expect(buildStopPointFromSegment('מאימתי קורין את')).toBe('מאימתי קורין את');
  });
});
