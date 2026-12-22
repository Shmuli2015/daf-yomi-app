import { GUIDE_SECTIONS } from '../guideData';
import { GUIDE_FAQ_ITEMS } from '../guideFaqData';
import { GUIDE_POPULAR_TOPICS, getGuideCategory } from '../guideCategories';
import { GUIDE_GESTURES } from '../guideGestures.constants';
import type { GuideScreenshotId } from '../guideMedia';
import { splitLeadFromBody } from '../guideItemParser';

const KNOWN_SCREENSHOT_IDS: ReadonlySet<GuideScreenshotId> = new Set([
  'home',
  'reader',
  'calendar',
  'shas',
  'settings',
  'share',
  'siyum_nusach',
]);

describe('guide content integrity', () => {
  it('gives every detailed guide item a parseable lead heading', () => {
    for (const section of GUIDE_SECTIONS) {
      for (const item of section.items) {
        const parsed = splitLeadFromBody(item);
        expect(parsed.lead).not.toBeNull();
        expect(parsed.body.length).toBeGreaterThan(0);
      }
    }
  });

  it('links every popular topic to an existing FAQ item and category', () => {
    const faqById = new Map(GUIDE_FAQ_ITEMS.map((item) => [item.id, item]));
    for (const topic of GUIDE_POPULAR_TOPICS) {
      const faq = faqById.get(topic.faqId);
      expect(faq).toBeDefined();
      expect(faq?.categoryId).toBe(topic.categoryId);
      expect(getGuideCategory(topic.categoryId)).toBeDefined();
    }
  });

  it('contains no em dash characters in guide copy', () => {
    const allTexts: string[] = [
      ...GUIDE_SECTIONS.flatMap((section) => [section.title, section.subtitle, ...section.items]),
      ...GUIDE_FAQ_ITEMS.flatMap((faq) => [faq.question, faq.answer, ...(faq.keywords ?? [])]),
      ...GUIDE_POPULAR_TOPICS.flatMap((topic) => [topic.label, topic.hint]),
      ...GUIDE_GESTURES.flatMap((gesture) => [gesture.title, gesture.badge, gesture.description]),
    ];

    for (const text of allTexts) {
      expect(text).not.toContain('—');
    }
  });

  it('uses unique ids for all guide sections and FAQ items', () => {
    const sectionIds = GUIDE_SECTIONS.map((section) => section.id);
    const faqIds = GUIDE_FAQ_ITEMS.map((faq) => faq.id);
    expect(new Set(sectionIds).size).toBe(sectionIds.length);
    expect(new Set(faqIds).size).toBe(faqIds.length);
  });

  it('references only known screenshot ids', () => {
    const screenshotIds = [
      ...GUIDE_SECTIONS.map((section) => section.screenshotId),
      ...GUIDE_FAQ_ITEMS.map((faq) => faq.screenshotId),
    ].filter((id): id is NonNullable<typeof id> => Boolean(id));

    for (const id of screenshotIds) {
      expect(KNOWN_SCREENSHOT_IDS.has(id)).toBe(true);
    }
  });

  it('does not contain removed outdated share copy', () => {
    const allTexts = [
      ...GUIDE_SECTIONS.flatMap((section) => section.items),
      ...GUIDE_FAQ_ITEMS.map((faq) => faq.answer),
    ];

    for (const text of allTexts) {
      expect(text).not.toContain('ללא טקסט או קישור נוסף');
    }
  });
});
