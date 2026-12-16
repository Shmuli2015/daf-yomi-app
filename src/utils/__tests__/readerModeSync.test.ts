import {
  extractChavrutaGemaraText,
  findBestMatchingBlockByText,
  findNearestBlockIndexForSegment,
  normalizeSyncHebrewWords,
  resolveBlockIndexForProgress,
  resolveSyncTargetForMode,
} from '../readerModeSync';

describe('readerModeSync', () => {
  describe('normalizeSyncHebrewWords', () => {
    it('strips nikud, punctuation, and markup tokens', () => {
      expect(
        normalizeSyncHebrewWords('**אָמַר רַב עָנָן:** שְׁמַעִית מִינֵּיהּ {{13}} דְּמָר שְׁמוּאֵל'),
      ).toEqual(['אמר', 'רב', 'ענן', 'שמעית', 'מיניה', 'דמר', 'שמואל']);
    });
  });

  describe('extractChavrutaGemaraText', () => {
    it('extracts emphasized gemara words from chavruta paragraphs', () => {
      const extracted = extractChavrutaGemaraText(
        'ומקשינן: **אמר רב ענן** שמעתי מפי **שמואל תרתי** כלומר שני דברים.',
      );
      expect(extracted).toContain('אמר רב ענן');
      expect(extracted).toContain('שמואל תרתי');
      expect(extracted).not.toContain('כלומר שני דברים');
    });
  });

  describe('findBestMatchingBlockByText', () => {
    it('matches exact sugya paragraph even when proportional position differs wildly', () => {
      const chavrutaBlocks = [
        'הקדמה ארוכה מאוד בתחילת העמוד על דיני יובל ושדות',
        'המשך הקדמה והסבר כללי על משנת המוכר שדהו',
        'דיון ראשון בדברי רבי אליעזר על שלש תבואות',
        'אמר רב ענן שמעית מיניה דמר שמואל תרתי חדא הך',
        'אמר רב יוסף ניחזי אנן מדתניא בברייתא',
      ];
      const match = findBestMatchingBlockByText(
        chavrutaBlocks,
        'אָמַר רַב עָנָן: שְׁמַעִית מִינֵּיהּ דְּמָר שְׁמוּאֵל תַּרְתֵּי',
        0.1,
      );
      expect(match).toBe(3);
    });

    it('uses hintProgress to break ties when a phrase appears twice', () => {
      const blocks = [
        'אמר רב ענן שמעית מיניה',
        'קטע אמצעי אחר לגמרי',
        'אמר רב ענן שמעית מיניה',
      ];
      expect(findBestMatchingBlockByText(blocks, 'אמר רב ענן שמעית מיניה', 0.9)).toBe(2);
      expect(findBestMatchingBlockByText(blocks, 'אמר רב ענן שמעית מיניה', 0.1)).toBe(0);
    });

    it('returns null when there is no meaningful text overlap', () => {
      expect(
        findBestMatchingBlockByText(['טקסט לא קשור כלל'], 'מאימתי קורין את שמע', 0.5),
      ).toBeNull();
    });
  });

  describe('resolveSyncTargetForMode', () => {
    it('syncs by segmentIndex and anchorText when switching between classic and steinsaltz', () => {
      const target = resolveSyncTargetForMode(
        'steinsaltz',
        {
          classic: {
            offset: 420,
            segmentIndex: 7,
            anchorText: 'אמר רב ענן',
            progress: 0.45,
            updatedAt: 100,
          },
        },
        'classic',
      );
      expect(target).toEqual({ segmentIndex: 7, anchorText: 'אמר רב ענן', progress: 0.45 });
    });

    it('syncs by anchorText and progress when switching to chavruta', () => {
      const target = resolveSyncTargetForMode(
        'chavruta',
        {
          classic: {
            offset: 500,
            segmentIndex: 6,
            anchorText: 'אמר רב ענן שמעית מיניה',
            progress: 0.5,
            updatedAt: 100,
          },
        },
        'classic',
      );
      expect(target).toEqual({
        segmentIndex: null,
        anchorText: 'אמר רב ענן שמעית מיניה',
        progress: 0.5,
      });
    });

    it('returns null when source is at the top of the page', () => {
      const target = resolveSyncTargetForMode(
        'chavruta',
        {
          classic: {
            offset: 0,
            segmentIndex: 0,
            anchorText: 'משנה',
            progress: 0,
            updatedAt: 100,
          },
        },
        'classic',
      );
      expect(target).toBeNull();
    });

    it('returns null when target already has a newer snapshot', () => {
      const target = resolveSyncTargetForMode(
        'steinsaltz',
        {
          classic: {
            offset: 300,
            segmentIndex: 4,
            anchorText: 'אמר רב',
            progress: 0.3,
            updatedAt: 100,
          },
          steinsaltz: {
            offset: 600,
            segmentIndex: 8,
            anchorText: 'אמר שמואל',
            progress: 0.6,
            updatedAt: 200,
          },
        },
        'classic',
      );
      expect(target).toBeNull();
    });
  });

  describe('findNearestBlockIndexForSegment', () => {
    it('returns exact matching block index when present', () => {
      expect(findNearestBlockIndexForSegment([null, 0, 1, 2, null, 3], 2)).toBe(3);
    });

    it('falls back to nearest segment block when exact segment is absent', () => {
      expect(findNearestBlockIndexForSegment([0, 2, 5, 9], 4)).toBe(2);
    });

    it('returns null when no segment blocks exist', () => {
      expect(findNearestBlockIndexForSegment([null, null], 3)).toBeNull();
    });
  });

  describe('resolveBlockIndexForProgress', () => {
    it('maps progress ratio to valid block index', () => {
      expect(resolveBlockIndexForProgress(11, 0.5)).toBe(5);
      expect(resolveBlockIndexForProgress(11, 1)).toBe(10);
      expect(resolveBlockIndexForProgress(11, 0)).toBe(0);
    });

    it('returns null for empty or single-block lists', () => {
      expect(resolveBlockIndexForProgress(0, 0.5)).toBeNull();
      expect(resolveBlockIndexForProgress(1, 0.5)).toBeNull();
    });
  });
});
