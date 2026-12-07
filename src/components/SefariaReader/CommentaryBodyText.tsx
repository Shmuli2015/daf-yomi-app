import React, { useMemo } from 'react';
import { Text, StyleSheet, type StyleProp, type TextStyle } from 'react-native';
import {
  emphasizeRashiDibur,
  parseCommentaryRuns,
  prepareSteinsaltzPlainText,
  stripEmDash,
} from '../../utils/commentaryEmphasis';
import { buildHighlightSpans } from '../../utils/textSearch';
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
}

export default function CommentaryBodyText({
  text,
  commentator,
  baseStyle,
  accentColor,
  searchQuery = '',
  activeOccurrenceIndex = null,
  gemaraMatchTexts,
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
  let occurrenceCursor = -1;

  return (
    <Text style={baseStyle} selectable {...rtlBodyTextProps}>
      {'\u200F'}
      {runs.map((run, runIndex) => {
        const isGemara = run.isGemara;
        const runStyle = isGemara
          ? [rtlNestedRunStyle, styles.gemaraRun, { color: accentColor }]
          : rtlNestedRunStyle;

        if (!hasSearchQuery) {
          return (
            <Text key={runIndex} style={runStyle}>
              {run.text}
            </Text>
          );
        }

        const spans = buildHighlightSpans(run.text, searchQuery);
        return (
          <Text key={runIndex} style={runStyle}>
            {spans.map((span, spanIndex) => {
              const isMatch = span.isMatch;
              if (isMatch) {
                occurrenceCursor += 1;
              }
              const isActiveMatch =
                isMatch &&
                activeOccurrenceIndex != null &&
                occurrenceCursor === activeOccurrenceIndex;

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
}

const styles = StyleSheet.create({
  gemaraRun: {
    fontWeight: '800',
  },
});
