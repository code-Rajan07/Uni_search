import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini client with standard telemetry
const ai = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', hasGeminiKey: !!process.env.GEMINI_API_KEY });
});

// University Search & Intelligence AI Endpoint
app.post('/api/university/search', async (req, res) => {
  try {
    const { query } = req.body;
    if (!query || typeof query !== 'string' || !query.trim()) {
      return res.status(400).json({ error: 'Search query is required' });
    }

    const trimmedQuery = query.trim();

    // If Gemini client is not initialized, return error with fallback flag
    if (!ai) {
      return res.status(503).json({
        error: 'Gemini AI API key is not configured on server',
        useFallback: true,
      });
    }

    // Call Gemini 3.7 Flash with structured JSON schema
    const prompt = `You are a world-class admissions counselor and university intelligence database.
Provide authentic, accurate, and structured admissions information for the university: "${trimmedQuery}".
Return detailed information including campus, country, approximate global ranking, overall acceptance rate, portal link, overview description, and 3-5 popular graduate and undergraduate programs.
For each program, include:
- Program name, degree level (Bachelor's, Master's, Ph.D., or MBA), department, and duration
- Realistic typical deadline date (in YYYY-MM-DD format, suitable for next admissions cycle like 2026-12-15 or 2027-01-15)
- Application fee (integer) and currency code (USD, GBP, EUR, CAD, AUD, SGD, CHF)
- Annual tuition estimate (integer in specified currency)
- Specific program acceptance rate percentage (e.g. 8.5) and competitiveness level
- Recommended admissions tier (reach, target, or safety)
- Realistic scholarships & financial aid options (name, amount/coverage, eligibility)
- Comprehensive checklist requirements (official transcripts, SOP with specific guidance, LORs, GRE/TOEFL/IELTS requirements, CV, min GPA)
- Key curriculum highlights, leading faculty/labs, and career placement outcomes.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            name: { type: Type.STRING },
            short: { type: Type.STRING, description: '3-4 letter uppercase abbreviation, e.g. MIT, UCB, TUM' },
            campus: { type: Type.STRING },
            country: { type: Type.STRING },
            globalRanking: { type: Type.INTEGER },
            overallAcceptanceRate: { type: Type.NUMBER, description: 'Overall acceptance rate e.g. 5.5' },
            acceptanceRateLabel: { type: Type.STRING, description: 'e.g. Highly Competitive (~5.5%)' },
            badgeColor: { type: Type.STRING, description: 'Hex color code e.g. #6366f1, #ef4444, #3b82f6' },
            portalUrl: { type: Type.STRING },
            websiteUrl: { type: Type.STRING },
            institutionType: {
              type: Type.STRING,
              enum: ['Public Research', 'Private Research', 'National University', 'Institute of Technology'],
            },
            studentBodySize: { type: Type.STRING },
            cityType: { type: Type.STRING },
            description: { type: Type.STRING },
            programs: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  name: { type: Type.STRING },
                  degree: {
                    type: Type.STRING,
                    enum: ["Bachelor's", "Master's", "Ph.D.", "MBA", "Postdoc"],
                  },
                  department: { type: Type.STRING },
                  duration: { type: Type.STRING },
                  deadlineDate: { type: Type.STRING, description: 'YYYY-MM-DD' },
                  earlyDeadline: { type: Type.STRING, description: 'YYYY-MM-DD' },
                  round: {
                    type: Type.STRING,
                    enum: ['Regular Decision', 'Early Action', 'Early Decision I', 'Early Decision II', 'Rolling', 'Priority'],
                  },
                  appFee: { type: Type.INTEGER },
                  currency: { type: Type.STRING },
                  tuitionPerYear: { type: Type.INTEGER },
                  acceptanceRate: { type: Type.NUMBER },
                  acceptanceRateLevel: {
                    type: Type.STRING,
                    enum: [
                      'Extremely Competitive (<10%)',
                      'Highly Competitive (10-25%)',
                      'Competitive (25-45%)',
                      'Moderate (>45%)',
                    ],
                  },
                  recommendedTier: {
                    type: Type.STRING,
                    enum: ['reach', 'target', 'safety'],
                  },
                  curriculumHighlights: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  scholarships: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        name: { type: Type.STRING },
                        amount: { type: Type.STRING },
                        coverage: { type: Type.STRING },
                        eligibility: { type: Type.STRING },
                        deadline: { type: Type.STRING },
                      },
                      required: ['name', 'amount', 'coverage', 'eligibility'],
                    },
                  },
                  requirements: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        title: { type: Type.STRING },
                        category: {
                          type: Type.STRING,
                          enum: ['transcript', 'essay', 'lor', 'scores', 'portfolio', 'fee', 'custom'],
                        },
                        description: { type: Type.STRING },
                        mandatory: { type: Type.BOOLEAN },
                        minScoreOrGpa: { type: Type.STRING },
                      },
                      required: ['title', 'category', 'description', 'mandatory'],
                    },
                  },
                  overview: { type: Type.STRING },
                  keyFacultyOrLabs: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  careerOutcomes: { type: Type.STRING },
                },
                required: [
                  'id',
                  'name',
                  'degree',
                  'department',
                  'duration',
                  'deadlineDate',
                  'round',
                  'appFee',
                  'currency',
                  'tuitionPerYear',
                  'acceptanceRate',
                  'acceptanceRateLevel',
                  'recommendedTier',
                  'curriculumHighlights',
                  'scholarships',
                  'requirements',
                  'overview',
                ],
              },
            },
          },
          required: [
            'id',
            'name',
            'short',
            'campus',
            'country',
            'globalRanking',
            'overallAcceptanceRate',
            'acceptanceRateLabel',
            'badgeColor',
            'portalUrl',
            'websiteUrl',
            'institutionType',
            'description',
            'programs',
          ],
        },
      },
    });

    const rawText = response.text || '';
    const universityProfile = JSON.parse(rawText);

    return res.json({ profile: universityProfile, source: 'ai' });
  } catch (error: any) {
    console.error('Error generating university profile:', error);
    return res.status(500).json({
      error: error?.message || 'Failed to search university',
      useFallback: true,
    });
  }
});

async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AdmitTrack Server running on http://localhost:${PORT}`);
  });
}

startServer();
