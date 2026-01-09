const API_KEY = 'YOUR_ANTHROPIC_API_KEY_HERE'; // Replace with your actual API key

export class AIService {
  static async generateSituation(difficulty) {
    const prompts = {
      Basic: 'Generate a simple, everyday social situation that requires basic communication skills. Keep it realistic and relatable.',
      Moderate: 'Generate a moderately complex situation involving workplace dynamics or social etiquette that requires thoughtful consideration.',
      Challenging: 'Generate a challenging scenario involving conflict resolution, ethical dilemmas, or complex interpersonal dynamics.',
      Complex: 'Generate a highly complex situation with multiple stakeholders, ethical considerations, and potential long-term consequences.'
    };

    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': API_KEY,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 500,
          messages: [{
            role: 'user',
            content: `${prompts[difficulty]} Write it in second-person perspective (using "you"), make it detailed but concise (3-5 sentences), and end with "How would you respond?". Only output the situation, nothing else.`
          }]
        })
      });

      const data = await response.json();
      return data.content[0].text.trim();
    } catch (error) {
      console.error('Error generating situation:', error);
      throw new Error('Failed to generate situation. Check your internet connection.');
    }
  }

  static async scoreResponse(situation, userResponse, difficulty) {
    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': API_KEY,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 600,
          messages: [{
            role: 'user',
            content: `Situation: ${situation}\n\nUser's Response: ${userResponse}\n\nDifficulty Level: ${difficulty}\n\nEvaluate this response on a scale of 0-100 considering: appropriateness, effectiveness, emotional intelligence, and practicality. Respond ONLY with this exact JSON format:\n{\n  "score": <number 0-100>,\n  "feedback": "<2-3 sentences explaining the score and suggesting improvements>"\n}`
          }]
        })
      });

      const data = await response.json();
      const text = data.content[0].text.trim();
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      
      throw new Error('Invalid response format');
    } catch (error) {
      console.error('Error scoring response:', error);
      return {
        score: 50,
        feedback: 'Unable to score response. Please try again.'
      };
    }
  }
}