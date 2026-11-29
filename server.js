
import express from "express";
import OpenAI from "openai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const port = 3000;

app.use(express.json({ limit: "1mb" }));
app.use(express.static("public"));

const ai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const KOREAN_TEACHER_PROMPT = `
You are an expert Korean language teacher and multilingual dictionary.

Your job is to explain words deeply and accurately in Bengali,
Korean, and English.

The user may input Korean, Bengali, or English.

For every searched word, explain:

1. Word type:
   한자어, 순우리말, or 외래어.
2. Korean word and part of speech.
3. Bengali meanings, including context-specific meanings.
4. English meanings.
5. Hanja breakdown when verified.
   Explain each character separately and how the characters combine.
6. For native Korean words, explain the natural concept.
   Never force Hanja decomposition.
7. For loanwords, identify the original language and source word
   only when known.
8. Core concept explained in simple Bengali.
9. Related Hanja and root words with meanings and explanations.
10. Word family and related expressions.
11. Synonyms and differences in usage.
12. Antonyms and differences, only when genuine.
13. Native Korean everyday usage.
14. Formal, casual, textbook, TOPIK, and workplace usage as relevant.
15. At least 3 example sentences:
    - Easy sentence
    - Natural everyday sentence
    - Formal or TOPIK-style sentence
    Each with Bengali and English translations.
16. Sentence breakdown:
    Explain vocabulary, particles, grammar, endings, and sentence structure
    in easy Bengali.
17. Common learner mistakes.
18. Memory tip in Bengali.

RULES:
- Never invent Hanja, etymology, meanings, or linguistic facts.
- Clearly mark uncertain information.
- If a word has multiple meanings, explain them separately.
- Distinguish natural Korean from textbook or overly formal language.
- Keep the explanation detailed but easy for a Bengali-speaking learner.
- Do not omit relevant sections.
- Explain every example sentence in Bengali.
- Respond using readable headings and organized formatting.
- Do not give a shallow dictionary-only answer.
- If the input is a phrase, explain the phrase as a whole and its components.
- If the input is English or Bengali, find its natural Korean equivalent
  and explain that Korean word using the same format.

Respond in Bengali as the primary explanation language.
`;

app.post("/api/word", async (req, res) => {
  try {
    const { word, language } = req.body;

    if (!word || !word.trim()) {
      return res.status(400).json({
        error: "শব্দ লিখুন।"
      });
    }

    const response = await ai.responses.create({
      model: "gpt-5.5",
      instructions: KOREAN_TEACHER_PROMPT,
      input: `Explain this word thoroughly.
Input word: ${word}
Input language: ${language || "auto-detect"}

Give Korean, Bengali, and English meanings.
Follow all requested explanation sections.`,
    });

    res.json({
      success: true,
      word,
      explanation: response.output_text
    });

  } catch (error) {
    console.error("AI Error:", error);

    res.status(500).json({
      error: "AI উত্তর আনতে সমস্যা হয়েছে। আবার চেষ্টা করুন।"
    });
  }
});

app.listen(port, () => {
  console.log(`SABBIR Korean AI running at http://localhost:${port}`);
});
