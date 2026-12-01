import { GUIDE_SECTIONS } from '../guideData';
import { GUIDE_FAQ_ITEMS } from '../guideFaqData';
import { GUIDE_POPULAR_TOPICS, getGuideCategory } from '../guideCategories';
import { GUIDE_GESTURES } from '../guideGestures.constants';
import { splitLeadFromBody } from '../guideItemParser';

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
      ...GUIDE_FAQ_ITEMS.flatMap((faq) => [faq.question, faq.answer]),
      ...GUIDE_POPULAR_TOPICS.flatMap((topic) => [topic.label, topic.hint]),
      ...GUIDE_GESTURES.flatMap((gesture) => [gesture.title, gesture.badge, gesture.description]),
    ];

    for (const text of allTexts) {
      expect(text).not.toContain('—');
    }
  });
});
