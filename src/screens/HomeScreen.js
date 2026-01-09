import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { StorageService } from '../services/StorageService';
import DifficultyButton from '../components/DifficultyButton';

export default function HomeScreen({ navigation }) {
  const { theme } = useTheme();
  const [profile, setProfile] = useState(null);

  const loadProfile = useCallback(async () => {
    const data = await StorageService.getProfile();
    setProfile(data);
  }, []);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', loadProfile);
    return unsubscribe;
  }, [navigation, loadProfile]);

  const handleDifficultySelect = (difficulty) => {
    if (!profile) {
      navigation.navigate('Profile', { returnTo: 'Home' });
      return;
    }
    navigation.navigate('Game', { difficulty, mode: 'normal' });
  };

  const handleRapidFire = () => {
    if (!profile) {
      navigation.navigate('Profile', { returnTo: 'Home' });
      return;
    }
    navigation.navigate('RapidFire');
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      edges={['top', 'left', 'right']}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={[styles.logoContainer, { backgroundColor: theme.colors.primary + '15' }]}>
            <Text style={styles.logoEmoji}>💭</Text>
          </View>

          <Text style={[styles.title, { color: theme.colors.text, fontSize: theme.fontSize.display }]}>
            Situational
          </Text>

          <Text style={[styles.subtitle, { color: theme.colors.textSecondary, fontSize: theme.fontSize.body }]}>
            Master real-life scenarios with AI feedback
          </Text>
        </View>

        {profile && (
          <TouchableOpacity
            style={[
              styles.profileCard,
              { backgroundColor: theme.colors.surface },
              theme.shadows.medium,
            ]}
            onPress={() => navigation.navigate('Profile')}
            activeOpacity={0.8}
          >
            <View style={styles.profileContent}>
              <View style={[styles.avatarContainer, { backgroundColor: theme.colors.primary + '15' }]}>
                <Text style={styles.profileAvatar}>{profile.avatar}</Text>
              </View>

              <View style={styles.profileInfo}>
                <Text style={[styles.profileName, { color: theme.colors.text, fontSize: theme.fontSize.body + 2 }]}>
                  {profile.name}
                </Text>
                <Text style={[styles.profileSubtext, { color: theme.colors.textSecondary, fontSize: theme.fontSize.base }]}>
                  Tap to view profile
                </Text>
              </View>
            </View>

            <Text style={[styles.arrow, { color: theme.colors.textSecondary }]}>›</Text>
          </TouchableOpacity>
        )}

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text, fontSize: theme.fontSize.title }]}>
            Choose Your Challenge
          </Text>

          <DifficultyButton difficulty="Basic" onPress={handleDifficultySelect} />
          <DifficultyButton difficulty="Moderate" onPress={handleDifficultySelect} />
          <DifficultyButton difficulty="Challenging" onPress={handleDifficultySelect} />
          <DifficultyButton difficulty="Complex" onPress={handleDifficultySelect} />
        </View>

        <TouchableOpacity
          style={[
            styles.rapidButton,
            { backgroundColor: theme.colors.primary },
            theme.shadows.large,
          ]}
          onPress={handleRapidFire}
          activeOpacity={0.85}
        >
          <View style={styles.rapidContent}>
            <Text style={styles.rapidEmoji}>⚡</Text>
            <View>
              <Text style={[styles.rapidTitle, { fontSize: theme.fontSize.body + 2 }]}>
                Rapid Fire Mode
              </Text>
              <Text style={[styles.rapidSubtitle, { fontSize: theme.fontSize.base }]}>
                Random difficulty • 20 seconds
              </Text>
            </View>
          </View>
        </TouchableOpacity>

        {!profile && (
          <TouchableOpacity
            style={[
              styles.createProfileButton,
              { backgroundColor: theme.colors.surface },
              theme.shadows.medium,
            ]}
            onPress={() => navigation.navigate('Profile')}
            activeOpacity={0.8}
          >
            <Text style={[styles.createProfileText, { color: theme.colors.primary, fontSize: theme.fontSize.body }]}>
              👤 Create Profile to Start Playing
            </Text>
          </TouchableOpacity>
        )}

        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: theme.colors.textSecondary, fontSize: theme.fontSize.base }]}>
            Powered by AI • All data stored locally
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { padding: 24, paddingBottom: 40 },
  header: { alignItems: 'center', marginTop: 20, marginBottom: 32 },
  logoContainer: { width: 72, height: 72, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  logoEmoji: { fontSize: 40 },
  title: { fontWeight: '800', marginBottom: 8, letterSpacing: -0.5 },
  subtitle: { fontWeight: '500', textAlign: 'center', opacity: 0.8 },
  profileCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderRadius: 16, marginBottom: 32 },
  profileContent: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  avatarContainer: { width: 52, height: 52, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginRight: 14 },
  profileAvatar: { fontSize: 28 },
  profileInfo: { flex: 1 },
  profileName: { fontWeight: '700', marginBottom: 2 },
  profileSubtext: { fontWeight: '500' },
  arrow: { fontSize: 28, fontWeight: '300' },
  section: { marginBottom: 24 },
  sectionTitle: { fontWeight: '700', marginBottom: 16 },
  rapidButton: { paddingVertical: 20, paddingHorizontal: 20, borderRadius: 16, marginBottom: 24 },
  rapidContent: { flexDirection: 'row', alignItems: 'center' },
  rapidEmoji: { fontSize: 36, marginRight: 16 },
  rapidTitle: { color: '#FFFFFF', fontWeight: '700', marginBottom: 2 },
  rapidSubtitle: { color: 'rgba(255,255,255,0.85)', fontWeight: '500' },
  createProfileButton: { paddingVertical: 18, borderRadius: 16, alignItems: 'center', marginBottom: 24 },
  createProfileText: { fontWeight: '700' },
  footer: { alignItems: 'center', marginTop: 16 },
  footerText: { fontWeight: '500', opacity: 0.6 },
});
