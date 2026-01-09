const GROQ_API_URL = process.env.GROQ_API_URL || 'https://api.groq.ai/v1/complete';
const GROQ_API_KEY = process.env.GROQ_API_KEY; // Set this in your environment; do NOT commit the key

export class AIService {
  // Generate a social situation based on difficulty. Uses GROQ-compatible API; set GROQ_API_KEY and GROQ_API_URL in environment.
  static async generateSituation(difficulty = 'Basic') {
    const prompts = {
      Basic: 'Generate a simple, everyday social situation that requires basic communication skills. Keep it realistic and relatable.',
      Moderate: 'Generate a moderately complex situation involving workplace dynamics or social etiquette that requires thoughtful consideration.',
      Challenging: 'Generate a challenging scenario involving conflict resolution, ethical dilemmas, or complex interpersonal dynamics.',
      Complex: 'Generate a highly complex situation with multiple stakeholders, ethical considerations, and potential long-term consequences.'
    };

    if (!GROQ_API_KEY) {
      throw new Error('GROQ_API_KEY is not set. Please set process.env.GROQ_API_KEY to your Groq API key. Do NOT commit the key to source control.');
    }

    const prompt = `${prompts[difficulty] || prompts.Basic} Write it in second-person perspective (using "you"), make it detailed but concise (3-5 sentences), and end with "How would you respond?" Only output the situation text, without any additional explanation or JSON.`;

    try {
      const res = await fetch(GROQ_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${GROQ_API_KEY}`
        },
        body: JSON.stringify({
          model: 'groq-1',
          prompt,
          max_tokens: 500,
          temperature: 0.7
        })
      });

      const data = await res.json();

      // Groq responses may vary in structure. Try common shapes.
      if (data.output && Array.isArray(data.output)) {
        return data.output.join('').trim();
      }

      if (data.choices && Array.isArray(data.choices) && data.choices[0].text) {
        return data.choices[0].text.trim();
      }

      if (data.result) {
        return String(data.result).trim();
      }

      // Fallback: try to stringify and return
      return JSON.stringify(data);

    } catch (error) {
      console.error('Error generating situation:', error);
      throw new Error('Failed to generate situation. Check your internet connection and GROQ_API_KEY/GROQ_API_URL settings.');
    }
  }

  // Score a user's response to a situation. Returns an object { score: number, feedback: string }
  static async scoreResponse(situation, userResponse, difficulty = 'Basic') {
    if (!GROQ_API_KEY) {
      throw new Error('GROQ_API_KEY is not set. Please set process.env.GROQ_API_KEY to your Groq API key. Do NOT commit the key to source control.');
    }

    const evaluationPrompt = `You are an expert evaluator. Situation: ${situation}\n\nUser's Response: ${userResponse}\n\nDifficulty Level: ${difficulty}\n\nEvaluate this response on a scale of 0-100 (0 = completely inappropriate/ineffective, 100 = exemplary). Consider appropriateness, effectiveness, empathy, clarity, and potential consequences. Provide a JSON object only, with keys: score (integer), feedback (brief string, 1-3 sentences), and suggestions (array of 1-3 concise actionable suggestions). Example output: {"score":85, "feedback":"Good balance of empathy and clarity.", "suggestions":["Be more specific about next steps.", "Acknowledge the other person's perspective."]}`;

    try {
      const res = await fetch(GROQ_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${GROQ_API_KEY}`
        },
        body: JSON.stringify({
          model: 'groq-1',
          prompt: evaluationPrompt,
          max_tokens: 600,
          temperature: 0.0
        })
      });

      const data = await res.json();

      const text = (data.output && Array.isArray(data.output)) ? data.output.join('').trim()
        : (data.choices && data.choices[0] && data.choices[0].text) ? data.choices[0].text.trim()
        : (data.result ? String(data.result).trim() : JSON.stringify(data));

      // Try to extract JSON object from model output
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        try {
          const parsed = JSON.parse(jsonMatch[0]);
          // Normalize score
          if (typeof parsed.score === 'string') parsed.score = parseInt(parsed.score, 10);
          return parsed;
        } catch (err) {
          console.warn('Failed to parse JSON from model output:', err);
        }
      }

      // If parsing failed, return a safe default with the model's raw text as feedback
      return {
        score: 50,
        feedback: 'Unable to parse model output into structured score. Raw output provided.',
        suggestions: [],
        raw: text
      };

    } catch (error) {
      console.error('Error scoring response:', error);
      return {
        score: 50,
        feedback: 'Unable to score response. Please try again.',
        suggestions: []
      };
    }
  }
}

// NOTE: Do NOT store API keys in source control. Set GROQ_API_KEY and (optionally) GROQ_API_URL in your environment (e.g., .env, CI secrets, or deployment platform secrets).
