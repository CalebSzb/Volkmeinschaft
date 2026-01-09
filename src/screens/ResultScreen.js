import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { StorageService } from '../services/StorageService';
import { checkAchievements, ACHIEVEMENTS } from '../utils/achievements';

export default function ResultScreen({ route, navigation }) {
  const { score, feedback, difficulty, mode, situation, userResponse } = route.params;
  const { theme } = useTheme();
  const [newAchievements, setNewAchievements] = useState([]);
  const [scaleAnim] = useState(new Animated.Value(0));

  const saveResult = useCallback(async () => {
    const result = {
      score,
      difficulty,
      mode,
      situation,
      userResponse,
      timestamp: new Date().toISOString(),
    };

    await StorageService.addGameResult(result);

    const history = await StorageService.getGameHistory();
    const unlockedIds = await StorageService.getAchievements();
    const newAchievementIds = checkAchievements(history, unlockedIds);

    for (const id of newAchievementIds) {
      await StorageService.unlockAchievement(id);
    }

    const newAchievementData = ACHIEVEMENTS.filter(a => newAchievementIds.includes(a.id));
    setNewAchievements(newAchievementData);
  }, [score, difficulty, mode, situation, userResponse]);

  useEffect(() => {
    saveResult();
    Animated.spring(scaleAnim, {
      toValue: 1,
      tension: 50,
      friction: 7,
      useNativeDriver: true,
    }).start();
  }, [saveResult, scaleAnim]);

  const getScoreColor = () => {
    if (score >= 80) return theme.colors.success;
    if (score >= 60) return theme.colors.warning;
    return theme.colors.error;
  };

  const getScoreEmoji = () => {
    if (score >= 90) return '🌟';
    if (score >= 80) return '🎉';
    if (score >= 70) return '👍';
    if (score >= 60) return '👌';
    if (score >= 50) return '🤔';
    return '💪';
  };

  const getScoreLabel = () => {
    if (score >= 90) return 'Outstanding!';
    if (score >= 80) return 'Excellent!';
    if (score >= 70) return 'Great Job!';
    if (score >= 60) return 'Good Effort!';
    if (score >= 50) return 'Not Bad!';
    return 'Keep Trying!';
  };

  const difficultyColors = {
    Basic: '#10B981',
    Moderate: '#3B82F6',
    Challenging: '#F59E0B',
    Complex: '#EF4444',
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]} edges={['top', 'left', 'right']}>
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View 
          style={[
            styles.scoreCard,
            { backgroundColor: theme.colors.surface },
            theme.shadows.large,
            { transform: [{ scale: scaleAnim }] }
          ]}
        >
          <Text style={styles.scoreEmoji}>{getScoreEmoji()}</Text>
          <Text style={[styles.scoreLabel, { color: theme.colors.textSecondary, fontSize: theme.fontSize.body }]}>
            {getScoreLabel()}
          </Text>
          <Text style={[styles.score, { color: getScoreColor(), fontSize: theme.fontSize.display + 20 }]}>
            {score}
          </Text>
          <Text style={[styles.scoreSubtext, { color: theme.colors.textSecondary, fontSize: theme.fontSize.base }]}>
            out of 100
          </Text>

          <View style={styles.badgesRow}>
            <View style={[styles.badge, { backgroundColor: difficultyColors[difficulty] + '20' }]}>
              <Text style={[styles.badgeText, { color: difficultyColors[difficulty], fontSize: theme.fontSize.base }]}>
                {difficulty}
              </Text>
            </View>
            <View style={[styles.badge, { backgroundColor: theme.colors.primary + '20' }]}>
              <Text style={[styles.badgeText, { color: theme.colors.primary, fontSize: theme.fontSize.base }]}>
                {mode === 'rapid' ? '⚡ Rapid Fire' : '🎯 Normal'}
              </Text>
            </View>
          </View>
        </Animated.View>

        <View style={[styles.card, { backgroundColor: theme.colors.surface }, theme.shadows.medium]}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardIcon}>💡</Text>
            <Text style={[styles.cardTitle, { color: theme.colors.text, fontSize: theme.fontSize.body + 2 }]}>
              AI Feedback
            </Text>
          </View>
          <Text style={[styles.feedbackText, { color: theme.colors.text, fontSize: theme.fontSize.body }]}>
            {feedback}
          </Text>
        </View>

        {newAchievements.length > 0 && (
          <View style={[styles.achievementsCard, { backgroundColor: theme.colors.success + '15' }, theme.shadows.medium]}>
            <View style={styles.achievementHeader}>
              <Text style={styles.achievementHeaderEmoji}>🎉</Text>
              <Text style={[styles.achievementTitle, { color: theme.colors.success, fontSize: theme.fontSize.body + 2 }]}>
                New Achievements Unlocked!
              </Text>
            </View>
            {newAchievements.map((achievement) => (
              <View key={achievement.id} style={[styles.achievementItem, { backgroundColor: theme.colors.surface }, theme.shadows.small]}>
                <Text style={styles.achievementIcon}>{achievement.icon}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.achievementName, { color: theme.colors.text, fontSize: theme.fontSize.body }]}>
                    {achievement.name}
                  </Text>
                  <Text style={[styles.achievementDesc, { color: theme.colors.textSecondary, fontSize: theme.fontSize.base }]}>
                    {achievement.description}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}

        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.primaryButton, { backgroundColor: theme.colors.primary }, theme.shadows.medium]}
            onPress={() => navigation.navigate('Home')}
            activeOpacity={0.85}
          >
            <Text style={[styles.primaryButtonText, { fontSize: theme.fontSize.body }]}>
              🏠 Back to Home
            </Text>
          </TouchableOpacity>

          <View style={styles.secondaryActions}>
            <TouchableOpacity
              style={[styles.secondaryButton, { backgroundColor: theme.colors.surface }, theme.shadows.small]}
              onPress={() => navigation.navigate('Profile')}
              activeOpacity={0.85}
            >
              <Text style={[styles.secondaryButtonText, { color: theme.colors.text, fontSize: theme.fontSize.body }]}>
                👤 View Profile
              </Text>
            </TouchableOpacity>

            {mode === 'rapid' ? (
              <TouchableOpacity
                style={[styles.secondaryButton, { backgroundColor: theme.colors.surface }, theme.shadows.small]}
                onPress={() => navigation.navigate('RapidFire')}
                activeOpacity={0.85}
              >
                <Text style={[styles.secondaryButtonText, { color: theme.colors.text, fontSize: theme.fontSize.body }]}>
                  ⚡ Play Again
                </Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={[styles.secondaryButton, { backgroundColor: theme.colors.surface }, theme.shadows.small]}
                onPress={() => navigation.navigate('Game', { difficulty, mode: 'normal' })}
                activeOpacity={0.85}
              >
                <Text style={[styles.secondaryButtonText, { color: theme.colors.text, fontSize: theme.fontSize.body }]}>
                  🔄 Try Again
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
    paddingTop: 40,
    paddingBottom: 40,
  },
  scoreCard: {
    alignItems: 'center',
    padding: 32,
    borderRadius: 24,
    marginBottom: 24,
  },
  scoreEmoji: {
    fontSize: 64,
    marginBottom: 12,
  },
  scoreLabel: {
    fontWeight: '600',
    marginBottom: 8,
  },
  score: {
    fontWeight: '900',
    marginBottom: 4,
    letterSpacing: -2,
  },
  scoreSubtext: {
    fontWeight: '600',
    marginBottom: 20,
  },
  badgesRow: {
    flexDirection: 'row',
    gap: 10,
  },
  badge: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
  },
  badgeText: {
    fontWeight: '700',
  },
  card: {
    padding: 24,
    borderRadius: 20,
    marginBottom: 20,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardIcon: {
    fontSize: 24,
    marginRight: 10,
  },
  cardTitle: {
    fontWeight: '700',
  },
  feedbackText: {
    lineHeight: 26,
    fontWeight: '500',
  },
  achievementsCard: {
    padding: 24,
    borderRadius: 20,
    marginBottom: 24,
  },
  achievementHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  achievementHeaderEmoji: {
    fontSize: 28,
    marginRight: 10,
  },
  achievementTitle: {
    fontWeight: '800',
  },
  achievementItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 14,
    marginBottom: 12,
  },
  achievementIcon: {
    fontSize: 36,
    marginRight: 14,
  },
  achievementName: {
    fontWeight: '700',
    marginBottom: 4,
  },
  achievementDesc: {
    fontWeight: '500',
  },
  actions: {
    marginTop: 8,
  },
  primaryButton: {
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 16,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  secondaryActions: {
    flexDirection: 'row',
    gap: 12,
  },
  secondaryButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
  },
  secondaryButtonText: {
    fontWeight: '700',
  },
});