import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';

export default function DifficultyButton({ difficulty, onPress }) {
  const { theme } = useTheme();

  const config = {
    Basic: { color: '#10B981', emoji: '🌱', subtitle: 'Easy everyday scenarios' },
    Moderate: { color: '#3B82F6', emoji: '⚖️', subtitle: 'Workplace & social' },
    Challenging: { color: '#F59E0B', emoji: '🔥', subtitle: 'Complex conflicts' },
    Complex: { color: '#EF4444', emoji: '🧠', subtitle: 'Multi-layered dilemmas' },
  };

  const { color, emoji, subtitle } = config[difficulty];

  return (
    <TouchableOpacity
      style={[styles.button, { backgroundColor: color }, theme.shadows.medium]}
      onPress={() => onPress(difficulty)}
      activeOpacity={0.85}
    >
      <View style={styles.content}>
        <Text style={styles.emoji}>{emoji}</Text>
        <View style={styles.textContainer}>
          <Text style={[styles.title, { fontSize: theme.fontSize.body + 2 }]}>
            {difficulty}
          </Text>
          <Text style={[styles.subtitle, { fontSize: theme.fontSize.base }]}>
            {subtitle}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingVertical: 18,
    paddingHorizontal: 20,
    borderRadius: 16,
    marginVertical: 6,
    width: '100%',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  emoji: {
    fontSize: 32,
    marginRight: 16,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    color: '#FFFFFF',
    fontWeight: '700',
    marginBottom: 2,
  },
  subtitle: {
    color: 'rgba(255, 255, 255, 0.85)',
    fontWeight: '500',
  },
});