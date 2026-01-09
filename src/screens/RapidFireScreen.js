import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { AIService } from '../services/AIService';

const DIFFICULTIES = ['Basic', 'Moderate', 'Challenging', 'Complex'];
const TIME_LIMIT = 20;

export default function RapidFireScreen({ navigation }) {
  const { theme } = useTheme();
  const [situation, setSituation] = useState('');
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [timeLeft, setTimeLeft] = useState(TIME_LIMIT);
  const [difficulty, setDifficulty] = useState('');

  const handleTimeout = useCallback(() => {
    navigation.replace('Result', {
      score: 0,
      feedback: 'Time ran out! Try to respond faster next time. In rapid fire mode, quick thinking is essential.',
      difficulty,
      mode: 'rapid',
      situation,
      userResponse: response || '(No response)',
    });
  }, [navigation, difficulty, situation, response]);

  const generateSituation = useCallback(async () => {
    setLoading(true);
    const randomDifficulty = DIFFICULTIES[Math.floor(Math.random() * DIFFICULTIES.length)];
    setDifficulty(randomDifficulty);
    
    try {
      const newSituation = await AIService.generateSituation(randomDifficulty);
      setSituation(newSituation);
      setTimeLeft(TIME_LIMIT);
    } catch (error) {
      alert(error.message);
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  }, [navigation]);

  useEffect(() => {
    generateSituation();
  }, [generateSituation]);

  useEffect(() => {
    if (loading || submitting) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          handleTimeout();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [loading, submitting, handleTimeout]);

  const handleSubmit = async () => {
    if (!response.trim()) {
      alert('Please enter a response');
      return;
    }

    setSubmitting(true);
    try {
      const result = await AIService.scoreResponse(situation, response, difficulty);
      navigation.replace('Result', {
        ...result,
        difficulty,
        mode: 'rapid',
        situation,
        userResponse: response,
      });
    } catch (error) {
      alert('Failed to score response. Please try again.');
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]} edges={['top', 'left', 'right']}>
        <View style={styles.centerContent}>
          <View style={[styles.loadingCircle, { backgroundColor: theme.colors.primary + '20' }]}>
            <Text style={styles.loadingEmoji}>⚡</Text>
          </View>
          <Text style={[styles.loadingText, { color: theme.colors.text, fontSize: theme.fontSize.body }]}>
            Rapid Fire Loading...
          </Text>
          <Text style={[styles.loadingSubtext, { color: theme.colors.textSecondary, fontSize: theme.fontSize.base }]}>
            Get ready for a quick challenge!
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const timerColor = timeLeft <= 5 ? theme.colors.error : timeLeft <= 10 ? theme.colors.warning : theme.colors.success;
  const progress = (timeLeft / TIME_LIMIT) * 100;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]} edges={['top', 'left', 'right']}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.header}>
            <TouchableOpacity 
              style={[styles.backButton, { backgroundColor: theme.colors.surface }, theme.shadows.small]}
              onPress={() => navigation.goBack()}
              activeOpacity={0.7}
            >
              <Text style={[styles.backIcon, { color: theme.colors.text }]}>←</Text>
            </TouchableOpacity>
            <View style={[styles.timerContainer, { backgroundColor: timerColor + '15', borderColor: timerColor }, theme.shadows.medium]}>
              <View style={[styles.timerProgress, { width: `${progress}%`, backgroundColor: timerColor }]} />
              <View style={styles.timerContent}>
                <Text style={styles.timerEmoji}>⏱</Text>
                <Text style={[styles.timerText, { color: timerColor, fontSize: theme.fontSize.title }]}>
                  {timeLeft}s
                </Text>
              </View>
            </View>
          </View>

          <View style={[styles.rapidBadge, { backgroundColor: theme.colors.primary + '15' }]}>
            <Text style={styles.rapidBadgeEmoji}>⚡</Text>
            <View>
              <Text style={[styles.rapidBadgeTitle, { color: theme.colors.primary, fontSize: theme.fontSize.body }]}>
                Rapid Fire Mode
              </Text>
              <Text style={[styles.rapidBadgeSubtitle, { color: theme.colors.textSecondary, fontSize: theme.fontSize.base }]}>
                {difficulty} Difficulty
              </Text>
            </View>
          </View>

          <View style={[styles.situationCard, { backgroundColor: theme.colors.surface }, theme.shadows.medium]}>
            <View style={styles.situationHeader}>
              <Text style={styles.situationIcon}>💭</Text>
              <Text style={[styles.situationLabel, { color: theme.colors.textSecondary, fontSize: theme.fontSize.base }]}>
                Quick Scenario
              </Text>
            </View>
            <Text style={[styles.situationText, { color: theme.colors.text, fontSize: theme.fontSize.body }]}>
              {situation}
            </Text>
          </View>

          <View style={styles.responseSection}>
            <Text style={[styles.label, { color: theme.colors.text, fontSize: theme.fontSize.body + 2 }]}>
              ⚡ Quick Response
            </Text>
            <View style={[styles.inputContainer, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }, theme.shadows.small]}>
              <TextInput
                style={[
                  styles.input,
                  {
                    color: theme.colors.text,
                    fontSize: theme.fontSize.body,
                  }
                ]}
                multiline
                numberOfLines={6}
                value={response}
                onChangeText={setResponse}
                placeholder="Type fast! Time is ticking..."
                placeholderTextColor={theme.colors.textSecondary}
                textAlignVertical="top"
              />
            </View>
          </View>

          <TouchableOpacity
            style={[
              styles.submitButton,
              { backgroundColor: theme.colors.primary },
              theme.shadows.large,
              submitting && styles.submitButtonDisabled
            ]}
            onPress={handleSubmit}
            disabled={submitting}
            activeOpacity={0.85}
          >
            {submitting ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <View style={styles.submitContent}>
                <Text style={[styles.submitText, { fontSize: theme.fontSize.body }]}>
                  Submit Now
                </Text>
                <Text style={styles.submitIcon}>⚡</Text>
              </View>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 40,
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  loadingCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  loadingEmoji: {
    fontSize: 48,
  },
  loadingText: {
    fontWeight: '700',
    marginBottom: 8,
  },
  loadingSubtext: {
    fontWeight: '500',
    opacity: 0.8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    marginTop: 10,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backIcon: {
    fontSize: 24,
    fontWeight: '600',
  },
  timerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 2,
    position: 'relative',
    overflow: 'hidden',
  },
  timerProgress: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    opacity: 0.2,
  },
  timerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 1,
  },
  timerEmoji: {
    fontSize: 24,
    marginRight: 8,
  },
  timerText: {
    fontWeight: '800',
  },
  rapidBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 14,
    marginBottom: 20,
  },
  rapidBadgeEmoji: {
    fontSize: 28,
    marginRight: 12,
  },
  rapidBadgeTitle: {
    fontWeight: '700',
    marginBottom: 2,
  },
  rapidBadgeSubtitle: {
    fontWeight: '600',
  },
  situationCard: {
    padding: 24,
    borderRadius: 20,
    marginBottom: 24,
  },
  situationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  situationIcon: {
    fontSize: 24,
    marginRight: 10,
  },
  situationLabel: {
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  situationText: {
    lineHeight: 26,
    fontWeight: '500',
  },
  responseSection: {
    marginBottom: 24,
  },
  label: {
    fontWeight: '700',
    marginBottom: 12,
  },
  inputContainer: {
    borderRadius: 16,
    borderWidth: 2,
    overflow: 'hidden',
  },
  input: {
    padding: 20,
    minHeight: 140,
    fontWeight: '500',
  },
  submitButton: {
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: 'center',
  },
  submitButtonDisabled: {
    opacity: 0.7,
  },
  submitContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  submitText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  submitIcon: {
    fontSize: 20,
    marginLeft: 8,
  },
});