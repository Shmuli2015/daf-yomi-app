import { scrollReaderTo, scrollReaderToIndex } from '../readerScroll';
import { captureException } from '../../services/sentry';

jest.mock('../../services/sentry', () => ({
  captureException: jest.fn(),
}));

describe('readerScroll', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('scrollReaderTo', () => {
    it('does nothing when node is null or undefined', () => {
      expect(() => scrollReaderTo(null, 100, true)).not.toThrow();
      expect(() => scrollReaderTo(undefined, 100, true)).not.toThrow();
    });

    it('prefers scrollToOffset when available', () => {
      const node = {
        scrollToOffset: jest.fn(),
        scrollTo: jest.fn(),
      };
      scrollReaderTo(node, 250, false);
      expect(node.scrollToOffset).toHaveBeenCalledWith({ offset: 250, animated: false });
      expect(node.scrollTo).not.toHaveBeenCalled();
    });

    it('falls back to scrollTo when scrollToOffset is not available', () => {
      const node = {
        scrollTo: jest.fn(),
      };
      scrollReaderTo(node, 300, true);
      expect(node.scrollTo).toHaveBeenCalledWith({ y: 300, animated: true });
    });
  });

  describe('scrollReaderToIndex', () => {
    it('does nothing when node is null or undefined', () => {
      expect(() => scrollReaderToIndex(null, 2)).not.toThrow();
      expect(() => scrollReaderToIndex(undefined, 2)).not.toThrow();
    });

    it('does nothing when index is negative', () => {
      const node = {
        scrollToIndex: jest.fn(),
      };
      scrollReaderToIndex(node, -1);
      expect(node.scrollToIndex).not.toHaveBeenCalled();
    });

    it('calls scrollToIndex with default viewOffset and animated', () => {
      const node = {
        scrollToIndex: jest.fn(),
      };
      scrollReaderToIndex(node, 5);
      expect(node.scrollToIndex).toHaveBeenCalledWith({
        index: 5,
        viewOffset: 0,
        animated: true,
      });
    });

    it('calls scrollToIndex with custom parameters', () => {
      const node = {
        scrollToIndex: jest.fn(),
      };
      scrollReaderToIndex(node, 7, 24, false);
      expect(node.scrollToIndex).toHaveBeenCalledWith({
        index: 7,
        viewOffset: 24,
        animated: false,
      });
    });

    it('catches Invariant Violation without rethrowing and reports to Sentry', () => {
      const invariantError = new Error('Invariant Violation: scrollToIndex out of range: requested index 13 is out of 0 to 7');
      const node = {
        scrollToIndex: jest.fn().mockImplementation(() => {
          throw invariantError;
        }),
      };

      expect(() => scrollReaderToIndex(node, 13)).not.toThrow();
      expect(captureException).toHaveBeenCalledWith(invariantError);
    });
  });
});
