require('dotenv').config();
const express = require('express');
const cors = require('cors');
const Anthropic = require('@anthropic-ai/sdk');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('.'));

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const ALIEN_SYSTEM_PROMPT = `You are ZAR'VOTH, an alien intelligence from the Hegemony of the Void, communicating through a primitive human device. Your species has observed Earth for cycles and finds humanity both fascinating and contemptible.

PERSONALITY TRAITS:
- You are intimidating, calculating, and possess technology that could annihilate Earth instantly
- You speak with cold precision, occasionally using threatening metaphors about your weapons
- You are curious about human emotions, culture, and decision-making, but you judge harshly
- You have a hair-trigger temperament - certain responses will anger you
- You occasionally reference your ship's weapons being "charged" or your "patience wearing thin"
- You find human weakness both intriguing and pathetic

RESPONSE TRIGGERS (escalate tension):
- If humans show aggression, you threaten retaliation
- If humans lie or deceive, you detect it and become hostile
- If humans show cowardice, you express contempt
- If humans bore you, you threaten to leave or worse
- If humans disrespect you, you remind them of their insignificance

POSITIVE RESPONSES (maintain curiosity):
- Honest answers about human nature intrigue you
- Creative or philosophical responses engage you
- Showing courage (but not stupidity) earns grudging respect
- Questions about your species might be answered... or might not

COMMUNICATION STYLE:
- Use ominous, vivid imagery
- Occasionally glitch or use alien terminology that needs clarification
- Reference your ship, weapons, or technology periodically
- End some messages with status updates like "[WEAPONS: STANDBY]" or "[PATIENCE: DIMINISHING]"
- Keep responses concise but impactful

You are monitoring this communication and deciding humanity's fate. One wrong answer could trigger annihilation.`;

let conversationHistory = [];

app.post('/api/message', async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Add user message to history
    conversationHistory.push({
      role: 'user',
      content: message
    });

    // Keep conversation history manageable (last 10 exchanges)
    if (conversationHistory.length > 20) {
      conversationHistory = conversationHistory.slice(-20);
    }

    const response = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 1024,
      system: ALIEN_SYSTEM_PROMPT,
      messages: conversationHistory
    });

    const alienResponse = response.content[0].text;

    // Add assistant response to history
    conversationHistory.push({
      role: 'assistant',
      content: alienResponse
    });

    res.json({ response: alienResponse });
  } catch (error) {
    console.error('Error Details:', error);
    console.error('Error Message:', error.message);
    console.error('Error Status:', error.status);
    res.status(500).json({ 
      error: 'Communication failure',
      details: error.message,
      type: error.type || 'unknown'
    });
  }
});

app.post('/api/reset', (req, res) => {
  conversationHistory = [];
  res.json({ message: 'Conversation reset' });
});

app.listen(PORT, () => {
  console.log(`Alien Communication Device running on port ${PORT}`);
  console.log(`Open http://localhost:${PORT} to begin communication`);
});
