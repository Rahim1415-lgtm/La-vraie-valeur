import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Lazy initialization of GenAI
const getGenAI = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
};

// Fallback Quote Data
const fallbackQuotes = {
  fr: {
    text: "Ne gaspille pas ton énergie à convaincre le monde de ta valeur. Les personnes qui te sous-estiment trouveront toujours une raison de le faire, tandis que celles qui te respectent reconnaîtront tes efforts sans que tu aies besoin de te justifier. La vraie valeur ne se proclame pas, elle se construit dans le silence, la discipline et la persévérance.",
    author: "Sagesse & Discipline",
    segments: [
      "Ne gaspille pas ton énergie à convaincre le monde de ta valeur.",
      "Les personnes qui te sous-estiment trouveront toujours une raison de le faire,",
      "tandis que celles qui te respectent reconnaîtront tes efforts sans que tu aies besoin de te justifier.",
      "La vraie valeur ne se proclame pas,",
      "elle se construit dans le silence, la discipline et la persévérance."
    ],
    pillars: [
      {
        id: "silence",
        title: "Le Silence",
        description: "La vraie valeur n'a pas besoin de faire de bruit pour exister. En se détachant du besoin de validation, on préserve son énergie.",
        quote: "« Le bruit fait peu de bien, le bien fait peu de bruit. »"
      },
      {
        id: "discipline",
        title: "La Discipline",
        description: "Agir avec constance, loin des regards et sans chercher l'approbation immédiate. C'est l'engagement quotidien envers soi-même.",
        quote: "« La discipline est le pont entre les objectifs et la réussite. »"
      },
      {
        id: "perseverance",
        title: "La Persévérance",
        description: "Continuer à bâtir même lorsque le chemin est ingrat ou solitaire. Les fruits les plus durables prennent du temps à mûrir.",
        quote: "« Les grandes œuvres s'accomplissent non par la force, mais par la persévérance. »"
      }
    ]
  },
  en: {
    text: "Do not waste your energy trying to convince the world of your value. People who underestimate you will always find a reason to do so, while those who respect you will recognize your efforts without you needing to justify yourself. True value is not proclaimed; it is built in silence, discipline, and perseverance.",
    author: "Wisdom & Discipline",
    segments: [
      "Do not waste your energy trying to convince the world of your value.",
      "People who underestimate you will always find a reason to do so,",
      "while those who respect you will recognize your efforts without you needing to justify yourself.",
      "True value is not proclaimed;",
      "it is built in silence, discipline, and perseverance."
    ],
    pillars: [
      {
        id: "silence",
        title: "Silence",
        description: "True value does not need to make noise to exist. By detaching from the need for external validation, you protect your inner energy.",
        quote: "« Noise makes no good, and good makes no noise. »"
      },
      {
        id: "discipline",
        title: "Discipline",
        description: "To act consistently, away from the spotlight and without seeking immediate approval. It is a daily commitment to oneself.",
        quote: "« Discipline is the bridge between goals and accomplishment. »"
      },
      {
        id: "perseverance",
        title: "Perseverance",
        description: "To keep building even when the path is thankless or solitary. The most enduring fruits take time to ripen.",
        quote: "« Great works are performed not by strength, but by perseverance. »"
      }
    ]
  }
};

let cachedQuote: any = null;
let cachedDate: string = "";

const getTodayString = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

// Main API Route
app.get("/api/daily-quote", async (req, res) => {
  try {
    const todayStr = getTodayString();

    const force = req.query.force === "true";

    // Check Cache
    if (cachedQuote && cachedDate === todayStr && !force) {
      return res.json(cachedQuote);
    }

    const ai = getGenAI();
    if (!ai) {
      console.log("No Gemini API Key provided, returning fallback quote.");
      return res.json({ date: todayStr, ...fallbackQuotes });
    }

    const prompt = `Generate an inspiring and deeply philosophical daily reflection for the date ${todayStr}.
The reflection should focus on the virtues of silence, discipline, and perseverance, in the style of Zen philosophy or Stoicism.
The response must be in JSON format matching the schema provided.

Key requirements:
1. Provide the content in both French ('fr') and English ('en') so they are perfectly aligned in meaning.
2. For each language, provide:
   - "text": The complete paragraph.
   - "segments": An array of exactly 5 strings (sentences or clauses) that form the text. The first 4 segments are original reflective thoughts.
     CRITICAL: The 5th segment (index 4) MUST be exactly:
       For 'fr': "elle se construit dans le silence, la discipline et la persévérance."
       For 'en': "it is built in silence, discipline, and perseverance."
     The "text" field must be the concatenation of all 5 segments with a space in between.
   - "author": A suitable author attribution (e.g., "Sagesse & Discipline" or "Wisdom & Discipline").
   - "pillars": An array of exactly 3 objects matching the pillars (ids: "silence", "discipline", "perseverance"). Provide a custom, beautiful title, description, and an inspiring quote for each pillar that harmonizes with today's theme.

Return valid JSON conforming to the requested schema. Do not include markdown code block formatting.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            fr: {
              type: Type.OBJECT,
              properties: {
                text: { type: Type.STRING },
                author: { type: Type.STRING },
                segments: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING }
                },
                pillars: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      title: { type: Type.STRING },
                      description: { type: Type.STRING },
                      quote: { type: Type.STRING }
                    },
                    required: ["id", "title", "description", "quote"]
                  }
                }
              },
              required: ["text", "author", "segments", "pillars"]
            },
            en: {
              type: Type.OBJECT,
              properties: {
                text: { type: Type.STRING },
                author: { type: Type.STRING },
                segments: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING }
                },
                pillars: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      title: { type: Type.STRING },
                      description: { type: Type.STRING },
                      quote: { type: Type.STRING }
                    },
                    required: ["id", "title", "description", "quote"]
                  }
                }
              },
              required: ["text", "author", "segments", "pillars"]
            }
          },
          required: ["fr", "en"]
        }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("Empty response from Gemini API");
    }

    const parsed = JSON.parse(text);
    
    // Quick validation of output
    if (parsed.fr && parsed.en) {
      cachedQuote = { date: todayStr, ...parsed };
      cachedDate = todayStr;
      return res.json(cachedQuote);
    } else {
      throw new Error("Invalid structure from Gemini API");
    }

  } catch (error) {
    console.error("Error generating daily quote, using fallback:", error);
    return res.json({ date: getTodayString(), ...fallbackQuotes });
  }
});

async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
