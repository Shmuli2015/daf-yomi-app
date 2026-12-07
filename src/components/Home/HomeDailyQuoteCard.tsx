import React, { useMemo, useCallback } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import Animated from 'react-native-reanimated';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../theme';
import { triggerImpact } from '../../utils/haptics';
import { useDailyQuote } from '../../hooks/useDailyQuote';
import { useQuoteActions } from '../../hooks/useQuoteActions';
import { useDailyQuoteAnimation } from '../../hooks/useDailyQuoteAnimation';
import SharePreviewModal from '../Share/SharePreviewModal';
import { createHomeDailyQuoteCardStyles } from './HomeDailyQuoteCard.styles';

const QUOTE_ACTION_HIT_SLOP = { top: 6, bottom: 6, left: 3, right: 3 };

const HomeDailyQuoteCard = React.memo(function HomeDailyQuoteCard() {
  const theme = useTheme();
  const styles = useMemo(() => createHomeDailyQuoteCardStyles(theme), [theme]);
  const { quote, shuffleQuote } = useDailyQuote();
  const {
    copied,
    sourceLabel,
    imageShareData,
    imageShareVisible,
    handleCopy,
    openImageShare,
    closeImageShare,
    shareAsText,
  } = useQuoteActions(quote);
  const { animatedCardStyle, animatedQuoteStyle, animatedDiceStyle, animateQuoteChange } =
    useDailyQuoteAnimation();

  const handleShuffle = useCallback(() => {
    void triggerImpact('light');
    animateQuoteChange(shuffleQuote);
  }, [animateQuoteChange, shuffleQuote]);

  const secondaryAction = useMemo(
    () => ({ label: 'שתף כטקסט', onPress: shareAsText }),
    [shareAsText],
  );

  return (
    <Animated.View style={[styles.card, animatedCardStyle]}>
      <View pointerEvents="none" style={styles.wash} />
      <View pointerEvents="none" style={styles.quoteMark}>
        <MaterialCommunityIcons name="format-quote-close" size={72} color={theme.colors.accent} />
      </View>
      <View style={styles.header}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBox}>
            <Ionicons name="sparkles" size={18} color={theme.colors.accent} />
          </View>
          <Text style={styles.title}>פנינה יומית</Text>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={handleCopy}
            activeOpacity={0.7}
            hitSlop={QUOTE_ACTION_HIT_SLOP}
            accessibilityRole="button"
            accessibilityLabel={copied ? 'הועתק' : 'העתק פנינה יומית'}
          >
            <Ionicons
              name={copied ? 'checkmark' : 'copy-outline'}
              size={copied ? 18 : 16}
              color={copied ? theme.colors.success : theme.colors.textSecondary}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={openImageShare}
            activeOpacity={0.7}
            hitSlop={QUOTE_ACTION_HIT_SLOP}
            accessibilityRole="button"
            accessibilityLabel="שתף פנינה יומית"
          >
            <Ionicons name="share-social-outline" size={16} color={theme.colors.textSecondary} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={handleShuffle}
            activeOpacity={0.7}
            hitSlop={QUOTE_ACTION_HIT_SLOP}
            accessibilityRole="button"
            accessibilityLabel="החלף פנינה"
          >
            <Animated.View style={animatedDiceStyle}>
              <Ionicons name="shuffle-outline" size={17} color={theme.colors.accent} />
            </Animated.View>
          </TouchableOpacity>
        </View>
      </View>

      <Animated.View style={animatedQuoteStyle}>
        <View style={styles.quoteBody}>
          <Text style={styles.quoteText}>{quote.text}</Text>
        </View>

        {sourceLabel && (
          <View style={styles.footer}>
            <Text style={styles.sourceText}>{sourceLabel}</Text>
          </View>
        )}
      </Animated.View>

      <SharePreviewModal
        visible={imageShareVisible}
        onClose={closeImageShare}
        data={imageShareData}
        secondaryAction={secondaryAction}
      />
    </Animated.View>
  );
});

export default HomeDailyQuoteCard;
