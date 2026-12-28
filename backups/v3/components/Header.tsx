import React from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing } from '../theme';

interface HeaderProps {
  title: string;
  subtitle?: string;
  savedCount?: number;
}

export function Header({ title, subtitle, savedCount }: HeaderProps) {
  return (
    <View style={styles.container}>
      <View style={styles.topBand}>
        <View style={styles.brandRow}>
          <View style={styles.emblem}>
            <Ionicons name="scale-outline" size={20} color={colors.gold} />
          </View>
          <View style={styles.brandTextWrap}>
            <Text style={styles.courtLabel} numberOfLines={1}>
              HIGH COURT OF PUNJAB & HARYANA
            </Text>
            <Text style={styles.title} numberOfLines={1}>
              {title}
            </Text>
            {subtitle ? (
              <Text style={styles.subtitle} numberOfLines={1}>
                {subtitle}
              </Text>
            ) : null}
          </View>
          {typeof savedCount === 'number' ? (
            <View style={styles.badge}>
              <Text style={styles.badgeValue}>{savedCount}</Text>
              <Text style={styles.badgeLabel}>Saved</Text>
            </View>
          ) : null}
        </View>
      </View>
      <View style={styles.goldLine} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.navy,
  },
  topBand: {
    paddingHorizontal: spacing.lg,
    paddingTop: Platform.OS === 'web' ? spacing.lg : spacing.md,
    paddingBottom: spacing.lg,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  emblem: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    backgroundColor: 'rgba(198, 146, 44, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(198, 146, 44, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandTextWrap: {
    flex: 1,
  },
  courtLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.9,
    color: 'rgba(255, 255, 255, 0.7)',
    marginBottom: 2,
  },
  title: {
    fontSize: 19,
    fontWeight: '700',
    color: colors.white,
    letterSpacing: 0.1,
  },
  subtitle: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.76)',
    marginTop: 1,
  },
  badge: {
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderRadius: radius.md,
    paddingHorizontal: 10,
    paddingVertical: 6,
    alignItems: 'center',
    minWidth: 50,
  },
  badgeValue: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.white,
  },
  badgeLabel: {
    fontSize: 9,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.78)',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  goldLine: {
    height: 3,
    backgroundColor: colors.gold,
  },
});
