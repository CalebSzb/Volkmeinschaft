import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';

const AVATARS = ['😀', '😎', '🤠', '🥳', '🤓', '😇', '🤔', '🧐', '🤩', '🥸', '🦸', '🧙'];

export default function AvatarSelector({ selectedAvatar, onSelect }) {
  const { theme } = useTheme();

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: theme.colors.text, fontSize: theme.fontSize.body }]}>
        Choose Your Avatar
      </Text>
      <View style={styles.grid}>
        {AVATARS.map((avatar) => (
          <TouchableOpacity
            key={avatar}
            style={[
              styles.avatarButton,
              { 
                backgroundColor: selectedAvatar === avatar ? theme.colors.primary : theme.colors.surfaceVariant,
                borderColor: selectedAvatar === avatar ? theme.colors.primary : 'transparent',
                borderWidth: 2,
              },
              selectedAvatar === avatar && theme.shadows.medium,
            ]}
            onPress={() => onSelect(avatar)}
            activeOpacity={0.7}
          >
            <Text style={styles.avatar}>{avatar}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 16,
  },
  title: {
    fontWeight: '700',
    marginBottom: 16,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  avatarButton: {
    width: '22%',
    aspectRatio: 1,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatar: {
    fontSize: 32,
  },
});