import AsyncStorage from '@react-native-async-storage/async-storage';

export class StorageService {
  static async getProfile() {
    try {
      const data = await AsyncStorage.getItem('profile');
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Error loading profile:', error);
      return null;
    }
  }

  static async saveProfile(profile) {
    try {
      await AsyncStorage.setItem('profile', JSON.stringify(profile));
    } catch (error) {
      console.error('Error saving profile:', error);
    }
  }

  static async getSettings() {
    try {
      const data = await AsyncStorage.getItem('settings');
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Error loading settings:', error);
      return null;
    }
  }

  static async saveSettings(settings) {
    try {
      await AsyncStorage.setItem('settings', JSON.stringify(settings));
    } catch (error) {
      console.error('Error saving settings:', error);
    }
  }

  static async getGameHistory() {
    try {
      const data = await AsyncStorage.getItem('gameHistory');
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error loading history:', error);
      return [];
    }
  }

  static async addGameResult(result) {
    try {
      const history = await this.getGameHistory();
      history.unshift(result);
      await AsyncStorage.setItem('gameHistory', JSON.stringify(history.slice(0, 100)));
    } catch (error) {
      console.error('Error saving result:', error);
    }
  }

  static async getAchievements() {
    try {
      const data = await AsyncStorage.getItem('achievements');
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error loading achievements:', error);
      return [];
    }
  }

  static async unlockAchievement(achievementId) {
    try {
      const achievements = await this.getAchievements();
      if (!achievements.includes(achievementId)) {
        achievements.push(achievementId);
        await AsyncStorage.setItem('achievements', JSON.stringify(achievements));
      }
    } catch (error) {
      console.error('Error unlocking achievement:', error);
    }
  }
}