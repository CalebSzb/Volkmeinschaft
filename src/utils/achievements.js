export const ACHIEVEMENTS = [
  { id: 'first_game', name: 'First Steps', description: 'Complete your first situation', icon: '🎯' },
  { id: 'perfect_score', name: 'Perfect!', description: 'Score 100 on any situation', icon: '💯' },
  { id: 'rapid_fire_5', name: 'Quick Thinker', description: 'Complete 5 rapid fire situations', icon: '⚡' },
  { id: 'games_10', name: 'Getting Started', description: 'Complete 10 situations', icon: '🌟' },
  { id: 'games_50', name: 'Experienced', description: 'Complete 50 situations', icon: '🏆' },
  { id: 'games_100', name: 'Master', description: 'Complete 100 situations', icon: '👑' },
  { id: 'high_scorer', name: 'Consistently Good', description: 'Score 80+ on 10 situations', icon: '🎖️' },
  { id: 'all_difficulties', name: 'Well Rounded', description: 'Complete all difficulty levels', icon: '🎨' },
];

export function checkAchievements(history, unlockedIds) {
  const newAchievements = [];
  
  if (history.length >= 1 && !unlockedIds.includes('first_game')) {
    newAchievements.push('first_game');
  }
  
  if (history.length >= 10 && !unlockedIds.includes('games_10')) {
    newAchievements.push('games_10');
  }
  
  if (history.length >= 50 && !unlockedIds.includes('games_50')) {
    newAchievements.push('games_50');
  }
  
  if (history.length >= 100 && !unlockedIds.includes('games_100')) {
    newAchievements.push('games_100');
  }
  
  const hasPerfect = history.some(h => h.score === 100);
  if (hasPerfect && !unlockedIds.includes('perfect_score')) {
    newAchievements.push('perfect_score');
  }
  
  const rapidFireCount = history.filter(h => h.mode === 'rapid').length;
  if (rapidFireCount >= 5 && !unlockedIds.includes('rapid_fire_5')) {
    newAchievements.push('rapid_fire_5');
  }
  
  const highScores = history.filter(h => h.score >= 80).length;
  if (highScores >= 10 && !unlockedIds.includes('high_scorer')) {
    newAchievements.push('high_scorer');
  }
  
  const difficulties = [...new Set(history.map(h => h.difficulty))];
  if (difficulties.length === 4 && !unlockedIds.includes('all_difficulties')) {
    newAchievements.push('all_difficulties');
  }
  
  return newAchievements;
}