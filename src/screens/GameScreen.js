import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { AIService } from '../services/AIService';

export default function GameScreen({ route, navigation }) {
  const { difficulty, mode } = route.params;
  const { theme } = useTheme();
  const [situation, setSituation] = useState('');
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const generateSituation = useCallback(async () => {
    setLoading(true);
    try {
      const newSituation = await AIService.generateSituation(difficulty);
      setSituation(newSituation);
    } catch (error) {
      alert(error.message);
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  }, [difficulty, navigation]);

  useEffect(() => {
    generateSituation();
  }, [generateSituation]);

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
        mode,
        situation,
        userResponse: response,
      });
    } catch (error) {
      alert('Failed to score response. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]} edges={['top', 'left', 'right']}>
        <View style={styles.centerContent}>
          <View style={[styles.loadingCircle, { backgroundColor: theme.colors.primary + '20' }]}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
          </View>
          <Text style={[styles.loadingText, { color: theme.colors.text, fontSize: theme.fontSize.body }]}>
            Generating your situation...
          </Text>
          <Text style={[styles.loadingSubtext, { color: theme.colors.textSecondary, fontSize: theme.fontSize.base }]}>
            AI is crafting a {difficulty.toLowerCase()} scenario
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const difficultyColors = {
    Basic: '#10B981',
    Moderate: '#3B82F6',
    Challenging: '#F59E0B',
    Complex: '#EF4444',
  };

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
            <View style={[styles.badge, { backgroundColor: difficultyColors[difficulty] }, theme.shadows.small]}>
              <Text style={[styles.badgeText, { fontSize: theme.fontSize.base }]}>{difficulty}</Text>
            </View>
          </View>

          <View style={[styles.situationCard, { backgroundColor: theme.colors.surface }, theme.shadows.medium]}>
            <View style={styles.situationHeader}>
              <Text style={styles.situationIcon}>💭</Text>
              <Text style={[styles.situationLabel, { color: theme.colors.textSecondary, fontSize: theme.fontSize.base }]}>
                Your Situation
              </Text>
            </View>
            <Text style={[styles.situationText, { color: theme.colors.text, fontSize: theme.fontSize.body }]}>
              {situation}
            </Text>
          </View>

          <View style={styles.responseSection}>
            <Text style={[styles.label, { color: theme.colors.text, fontSize: theme.fontSize.body + 2 }]}>
              💬 Your Response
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
                numberOfLines={8}
                value={response}
                onChangeText={setResponse}
                placeholder="Type your thoughtful response here..."
                placeholderTextColor={theme.colors.textSecondary}
                textAlignVertical="top"
              />
              <View style={styles.inputFooter}>
                <Text style={[styles.charCount, { color: theme.colors.textSecondary, fontSize: theme.fontSize.base }]}>
                  {response.length} characters
                </Text>
              </View>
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
              <View style={styles.submittingContent}>
                <ActivityIndicator color="#FFFFFF" />
                <Text style={[styles.submitText, { fontSize: theme.fontSize.body, marginLeft: 12 }]}>
                  AI is evaluating...
                </Text>
              </View>
            ) : (
              <View style={styles.submitContent}>
                <Text style={[styles.submitText, { fontSize: theme.fontSize.body }]}>
                  Submit Response
                </Text>
                <Text style={styles.submitIcon}>→</Text>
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
    marginBottom: 24,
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
  badge: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
  },
  badgeText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  situationCard: {
    padding: 24,
    borderRadius: 20,
    marginBottom: 32,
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
    minHeight: 180,
    fontWeight: '500',
  },
  inputFooter: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
  },
  charCount: {
    fontWeight: '600',
  },
  submitButton: {
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  submitButtonDisabled: {
    opacity: 0.7,
  },
  submitContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  submittingContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  submitText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  submitIcon: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '600',
    marginLeft: 8,
  },
});