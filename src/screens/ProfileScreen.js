import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { StorageService } from '../services/StorageService';
import { ACHIEVEMENTS } from '../utils/achievements';
import AvatarSelector from '../components/AvatarSelector';

export default function ProfileScreen({ route, navigation }) {
  const { theme, toggleTheme, changeFontSize, fontSize } = useTheme();
  const [profile, setProfile] = useState(null);
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState('😀');
  const [history, setHistory] = useState([]);
  const [unlockedAchievements, setUnlockedAchievements] = useState([]);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const profileData = await StorageService.getProfile();
    const historyData = await StorageService.getGameHistory();
    const achievementIds = await StorageService.getAchievements();

    if (profileData) {
      setProfile(profileData);
      setName(profileData.name);
      setAvatar(profileData.avatar);
    } else {
      setIsEditing(true);
    }

    setHistory(historyData);
    setUnlockedAchievements(achievementIds);
  };

  const handleSave = async () => {
    if (!name.trim()) {
      alert('Please enter a name');
      return;
    }

    const newProfile = { name: name.trim(), avatar };
    await StorageService.saveProfile(newProfile);
    setProfile(newProfile);
    setIsEditing(false);

    if (route.params?.returnTo) {
      navigation.navigate(route.params.returnTo);
    }
  };

  const calculateStats = () => {
    if (history.length === 0) return { avgScore: 0, totalGames: 0, bestScore: 0, recentStreak: 0 };

    const totalScore = history.reduce((sum, game) => sum + game.score, 0);
    const avgScore = Math.round(totalScore / history.length);
    const bestScore = Math.max(...history.map(g => g.score));

    let recentStreak = 0;
    for (let i = 0; i < history.length && history[i].score >= 70; i++) {
      recentStreak++;
    }

    return { avgScore, totalGames: history.length, bestScore, recentStreak };
  };

  const stats = calculateStats();
  const unlockedAchievementData = ACHIEVEMENTS.filter(a => unlockedAchievements.includes(a.id));
  const lockedAchievementData = ACHIEVEMENTS.filter(a => !unlockedAchievements.includes(a.id));

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]} edges={['top', 'left', 'right']}>
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <TouchableOpacity 
            style={[styles.backButton, { backgroundColor: theme.colors.surface }, theme.shadows.small]}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <Text style={[styles.backIcon, { color: theme.colors.text }]}>←</Text>
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: theme.colors.text, fontSize: theme.fontSize.title }]}>
            Profile
          </Text>
          <View style={{ width: 44 }} />
        </View>

        {isEditing ? (
          <View style={[styles.card, { backgroundColor: theme.colors.surface }, theme.shadows.medium]}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardIcon}>✏️</Text>
              <Text style={[styles.cardTitle, { color: theme.colors.text, fontSize: theme.fontSize.body + 2 }]}>
                {profile ? 'Edit Profile' : 'Create Your Profile'}
              </Text>
            </View>
            
            <Text style={[styles.label, { color: theme.colors.text, fontSize: theme.fontSize.body }]}>
Your Name
</Text>
<TextInput
style={[
styles.input,
{
backgroundColor: theme.colors.background,
color: theme.colors.text,
borderColor: theme.colors.border,
fontSize: theme.fontSize.body,
}
]}
value={name}
onChangeText={setName}
placeholder="Enter your name"
placeholderTextColor={theme.colors.textSecondary}
/><AvatarSelector selectedAvatar={avatar} onSelect={setAvatar} />
        
        <TouchableOpacity
          style={[styles.saveButton, { backgroundColor: theme.colors.primary }, theme.shadows.medium]}
          onPress={handleSave}
          activeOpacity={0.85}
        >
          <Text style={[styles.saveButtonText, { fontSize: theme.fontSize.body }]}>
            {profile ? '💾 Save Changes' : '🚀 Start Playing'}
          </Text>
        </TouchableOpacity>
        
        {profile && (
          <TouchableOpacity
            style={[styles.cancelButton, { backgroundColor: theme.colors.surface }]}
            onPress={() => {
              setName(profile.name);
              setAvatar(profile.avatar);
              setIsEditing(false);
            }}
          >
            <Text style={[styles.cancelButtonText, { color: theme.colors.textSecondary, fontSize: theme.fontSize.body }]}>
              Cancel
            </Text>
          </TouchableOpacity>
        )}
      </View>
    ) : (
      <>
        <View style={[styles.profileCard, { backgroundColor: theme.colors.surface }, theme.shadows.large]}>
          <View style={[styles.avatarCircle, { backgroundColor: theme.colors.primary + '15' }]}>
            <Text style={styles.profileAvatar}>{avatar}</Text>
          </View>
          <Text style={[styles.profileName, { color: theme.colors.text, fontSize: theme.fontSize.title + 4 }]}>
            {name}
          </Text>
          <TouchableOpacity 
            style={[styles.editButton, { backgroundColor: theme.colors.primary + '15' }]}
            onPress={() => setIsEditing(true)}
            activeOpacity={0.7}
          >
            <Text style={[styles.editButtonText, { color: theme.colors.primary, fontSize: theme.fontSize.base }]}>
              ✏️ Edit Profile
            </Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.card, { backgroundColor: theme.colors.surface }, theme.shadows.medium]}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardIcon}>📊</Text>
            <Text style={[styles.cardTitle, { color: theme.colors.text, fontSize: theme.fontSize.body + 2 }]}>
              Your Statistics
            </Text>
          </View>
          <View style={styles.statsGrid}>
            <View style={styles.statBox}>
              <Text style={[styles.statValue, { color: theme.colors.primary, fontSize: theme.fontSize.title + 4 }]}>
                {stats.totalGames}
              </Text>
              <Text style={[styles.statLabel, { color: theme.colors.textSecondary, fontSize: theme.fontSize.base }]}>
                Total Games
              </Text>
            </View>
            <View style={styles.statBox}>
              <Text style={[styles.statValue, { color: theme.colors.success, fontSize: theme.fontSize.title + 4 }]}>
                {stats.avgScore}
              </Text>
              <Text style={[styles.statLabel, { color: theme.colors.textSecondary, fontSize: theme.fontSize.base }]}>
                Avg Score
              </Text>
            </View>
            <View style={styles.statBox}>
              <Text style={[styles.statValue, { color: theme.colors.warning, fontSize: theme.fontSize.title + 4 }]}>
                {stats.bestScore}
              </Text>
              <Text style={[styles.statLabel, { color: theme.colors.textSecondary, fontSize: theme.fontSize.base }]}>
                Best Score
              </Text>
            </View>
            <View style={styles.statBox}>
              <Text style={[styles.statValue, { color: theme.colors.error, fontSize: theme.fontSize.title + 4 }]}>
                {stats.recentStreak}
              </Text>
              <Text style={[styles.statLabel, { color: theme.colors.textSecondary, fontSize: theme.fontSize.base }]}>
                Win Streak
              </Text>
            </View>
          </View>
        </View>

        <View style={[styles.card, { backgroundColor: theme.colors.surface }, theme.shadows.medium]}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardIcon}>🏆</Text>
            <Text style={[styles.cardTitle, { color: theme.colors.text, fontSize: theme.fontSize.body + 2 }]}>
              Achievements ({unlockedAchievementData.length}/{ACHIEVEMENTS.length})
            </Text>
          </View>
          
          {unlockedAchievementData.length > 0 && (
            <View style={styles.achievementsSection}>
              <Text style={[styles.achievementSectionTitle, { color: theme.colors.success, fontSize: theme.fontSize.body }]}>
                ✓ Unlocked
              </Text>
              {unlockedAchievementData.map((achievement) => (
                <View key={achievement.id} style={[styles.achievementItem, { backgroundColor: theme.colors.surfaceVariant }]}>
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
          
          {lockedAchievementData.length > 0 && (
            <View style={styles.achievementsSection}>
              <Text style={[styles.achievementSectionTitle, { color: theme.colors.textSecondary, fontSize: theme.fontSize.body }]}>
                🔒 Locked
              </Text>
              {lockedAchievementData.map((achievement) => (
                <View key={achievement.id} style={[styles.achievementItem, { backgroundColor: theme.colors.surfaceVariant, opacity: 0.5 }]}>
                  <Text style={styles.achievementIconLocked}>🔒</Text>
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
          
          {unlockedAchievementData.length === 0 && lockedAchievementData.length === 0 && (
            <Text style={[styles.emptyText, { color: theme.colors.textSecondary, fontSize: theme.fontSize.body }]}>
              No achievements yet. Keep playing!
            </Text>
          )}
        </View>

        <View style={[styles.card, { backgroundColor: theme.colors.surface }, theme.shadows.medium]}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardIcon}>⚙️</Text>
            <Text style={[styles.cardTitle, { color: theme.colors.text, fontSize: theme.fontSize.body + 2 }]}>
              Settings
            </Text>
          </View>
          
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={[styles.settingLabel, { color: theme.colors.text, fontSize: theme.fontSize.body }]}>
                🌙 Dark Mode
              </Text>
              <Text style={[styles.settingDesc, { color: theme.colors.textSecondary, fontSize: theme.fontSize.base }]}>
                {theme.isDark ? 'Enabled' : 'Disabled'}
              </Text>
            </View>
            <Switch
              value={theme.isDark}
              onValueChange={toggleTheme}
              trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={[styles.divider, { backgroundColor: theme.colors.border }]} />

          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={[styles.settingLabel, { color: theme.colors.text, fontSize: theme.fontSize.body }]}>
                🔤 Font Size
              </Text>
              <Text style={[styles.settingDesc, { color: theme.colors.textSecondary, fontSize: theme.fontSize.base }]}>
                Adjust text size
              </Text>
            </View>
          </View>
          <View style={styles.fontSizeButtons}>
            {['small', 'medium', 'large'].map((size) => (
              <TouchableOpacity
                key={size}
                style={[
                  styles.fontSizeButton,
                  {
                    backgroundColor: fontSize === size ? theme.colors.primary : theme.colors.surfaceVariant,
                    borderColor: fontSize === size ? theme.colors.primary : 'transparent',
                  },
                  fontSize === size && theme.shadows.small,
                ]}
                onPress={() => changeFontSize(size)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.fontSizeButtonText,
                    {
                      color: fontSize === size ? '#FFFFFF' : theme.colors.text,
                      fontSize: theme.fontSize.base,
                    }
                  ]}
                >
                  {size === 'small' ? 'A' : size === 'medium' ? 'A' : 'A'}
                </Text>
                <Text
                  style={[
                    styles.fontSizeButtonLabel,
                    {
                      color: fontSize === size ? '#FFFFFF' : theme.colors.textSecondary,
                      fontSize: theme.fontSize.base - 2,
                    }
                  ]}
                >
                  {size.charAt(0).toUpperCase() + size.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </>
    )}
  </ScrollView>
</SafeAreaView>);
}
const styles = StyleSheet.create({
container: {
flex: 1,
},
scrollContent: {
padding: 24,
paddingBottom: 40,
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
headerTitle: {
fontWeight: '800',
},
card: {
padding: 24,
borderRadius: 20,
marginBottom: 20,
},
cardHeader: {
flexDirection: 'row',
alignItems: 'center',
marginBottom: 20,
},
cardIcon: {
fontSize: 24,
marginRight: 10,
},
cardTitle: {
fontWeight: '700',
},
label: {
fontWeight: '700',
marginBottom: 10,
},
input: {
borderWidth: 2,
borderRadius: 12,
padding: 16,
marginBottom: 24,
fontWeight: '600',
},
saveButton: {
paddingVertical: 16,
borderRadius: 12,
alignItems: 'center',
marginTop: 8,
},
saveButtonText: {
color: '#FFFFFF',
fontWeight: '700',
},
cancelButton: {
paddingVertical: 14,
borderRadius: 12,
alignItems: 'center',
marginTop: 12,
},
cancelButtonText: {
fontWeight: '600',
},
profileCard: {
alignItems: 'center',
padding: 32,
borderRadius: 24,
marginBottom: 24,
},
avatarCircle: {
width: 100,
height: 100,
borderRadius: 50,
justifyContent: 'center',
alignItems: 'center',
marginBottom: 16,
},
profileAvatar: {
fontSize: 56,
},
profileName: {
fontWeight: '800',
marginBottom: 16,
letterSpacing: -0.5,
},
editButton: {
paddingHorizontal: 20,
paddingVertical: 10,
borderRadius: 10,
},
editButtonText: {
fontWeight: '700',
},
statsGrid: {
flexDirection: 'row',
flexWrap: 'wrap',
justifyContent: 'space-between',
marginTop: 8,
},
statBox: {
width: '48%',
alignItems: 'center',
marginBottom: 20,
},
statValue: {
fontWeight: '900',
marginBottom: 6,
letterSpacing: -1,
},
statLabel: {
fontWeight: '600',
textAlign: 'center',
},
achievementsSection: {
marginBottom: 20,
},
achievementSectionTitle: {
fontWeight: '700',
marginBottom: 12,
textTransform: 'uppercase',
letterSpacing: 0.5,
},
achievementItem: {
flexDirection: 'row',
alignItems: 'center',
padding: 16,
borderRadius: 14,
marginBottom: 10,
},
achievementIcon: {
fontSize: 32,
marginRight: 14,
},
achievementIconLocked: {
fontSize: 24,
marginRight: 14,
},
achievementName: {
fontWeight: '700',
marginBottom: 4,
},
achievementDesc: {
fontWeight: '500',
},
emptyText: {
fontStyle: 'italic',
textAlign: 'center',
paddingVertical: 20,
},
settingRow: {
flexDirection: 'row',
justifyContent: 'space-between',
alignItems: 'center',
marginBottom: 20,
},
settingInfo: {
flex: 1,
},
settingLabel: {
fontWeight: '700',
marginBottom: 4,
},
settingDesc: {
fontWeight: '500',
},
divider: {
height: 1,
marginVertical: 12,
},
fontSizeButtons: {
flexDirection: 'row',
gap: 12,
marginTop: 8,
},
fontSizeButton: {
flex: 1,
paddingVertical: 12,
borderRadius: 12,
alignItems: 'center',
borderWidth: 2,
},
fontSizeButtonText: {
fontWeight: '700',
marginBottom: 4,
},
fontSizeButtonLabel: {
fontWeight: '600',
},});