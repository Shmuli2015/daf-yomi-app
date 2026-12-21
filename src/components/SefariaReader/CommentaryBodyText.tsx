import React, { useMemo } from 'react';
import { Text, StyleSheet, type StyleProp, type TextStyle } from 'react-native';
import {
  emphasizeRashiDibur,
  parseCommentaryRuns,
  prepareSteinsaltzPlainText,
  stripEmDash,
} from '../../utils/commentaryEmphasis';
import { buildRunHighlightSpans } from '../../utils/textSearch';
import { rtlBodyTextProps, rtlNestedRunStyle } from '../../utils/rtlBodyText';
import { useTheme } from '../../theme';
import type { SefariaCommentatorKey } from '../../utils/sefariaCommentators';
import { getSearchHighlightTextStyles } from './SearchHighlightText.styles';

interface CommentaryBodyTextProps {
  text: string;
  commentator?: SefariaCommentatorKey;
  baseStyle: StyleProp<TextStyle>;
  accentColor: string;
  searchQuery?: string;
  activeOccurrenceIndex?: number | null;
  gemaraMatchTexts?: ReadonlyArray<string>;
  selectable?: boolean;
}

const CommentaryBodyText = React.memo(function CommentaryBodyText({
  text,
  commentator,
  baseStyle,
  accentColor,
  searchQuery = '',
  activeOccurrenceIndex = null,
  gemaraMatchTexts,
  selectable = true,
}: CommentaryBodyTextProps) {
  const theme = useTheme();
  const hasSearchQuery = searchQuery.trim().length > 0;
  const highlightStyles = hasSearchQuery ? getSearchHighlightTextStyles(theme) : null;
  const runs = useMemo(() => {
    const sanitized = stripEmDash(text);
    const prepared =
      commentator === 'steinsaltz'
        ? prepareSteinsaltzPlainText(sanitized, gemaraMatchTexts)
        : commentator
          ? emphasizeRashiDibur(sanitized)
          : sanitized;
    return parseCommentaryRuns(prepared);
  }, [commentator, gemaraMatchTexts, text]);
  const runHighlights = useMemo(
    () => (hasSearchQuery ? buildRunHighlightSpans(runs, searchQuery) : null),
    [hasSearchQuery, runs, searchQuery],
  );

  return (
    <Text style={baseStyle} selectable={selectable} {...rtlBodyTextProps}>
      {'\u200F'}
      {runs.map((run, runIndex) => {
        const isGemara = run.isGemara;
        const runStyle = isGemara
          ? [rtlNestedRunStyle, styles.gemaraRun, { color: accentColor }]
          : rtlNestedRunStyle;

        if (!runHighlights) {
          return (
            <Text key={runIndex} style={runStyle}>
              {run.text}
            </Text>
          );
        }

        const spans = runHighlights[runIndex] ?? [];
        return (
          <Text key={runIndex} style={runStyle}>
            {spans.map((span, spanIndex) => {
              const isMatch = span.isMatch;
              const isActiveMatch =
                isMatch &&
                activeOccurrenceIndex != null &&
                span.occurrenceIndex === activeOccurrenceIndex;

              return (
                <Text
                  key={`${runIndex}-${spanIndex}`}
                  style={[
                    rtlNestedRunStyle,
                    isMatch &&
                      highlightStyles &&
                      (isActiveMatch ? highlightStyles.activeMatch : highlightStyles.match),
                  ]}
                >
                  {span.text}
                </Text>
              );
            })}
          </Text>
        );
      })}
    </Text>
  );
});

export default CommentaryBodyText;

const styles = StyleSheet.create({
  gemaraRun: {
    fontWeight: '800',
  },
});
