
const express = require("express");
const axios = require("axios");
const multer = require("multer");

const router = express.Router();

// ======================================
// IMAGE UPLOAD CONFIGURATION
// ======================================

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp"
    ];

    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only JPG, PNG and WEBP images are allowed."));
    }
  }
});

// ======================================
// GEMINI AI - TEXT
// ======================================

async function askGemini(prompt, maxTokens = 1200) {
  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL || "gemini-3.8-flash";

  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is missing.");
  }

  const url =
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

  console.log("Connecting to Gemini...");

  const response = await axios.post(
    url,
    {
      contents: [
        {
          parts: [{ text: prompt }]
        }
      ],
      generationConfig: {
        temperature: 0.4,
        maxOutputTokens: maxTokens
      }
    },
    {
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey
      },
      timeout: 30000
    }
  );

  const answer = response.data?.candidates?.[0]?.content?.parts
    ?.map(part => part.text || "")
    .join("\n")
    .trim();

  if (!answer) {
    throw new Error("Gemini returned an empty answer.");
  }

  return answer;
}

// ======================================
// GEMINI VISION - IMAGE ANALYSIS
// ======================================

async function analyzeGeminiImage(prompt, imageBuffer, mimeType) {
  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL || "gemini-3.8-flash";

  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is missing.");
  }

  const url =
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

  const base64Image = imageBuffer.toString("base64");

  console.log("Sending image to Gemini...");

  const response = await axios.post(
    url,
    {
      contents: [
        {
          parts: [
            { text: prompt },
            {
              inlineData: {
                mimeType,
                data: base64Image
              }
            }
          ]
        }
      ],
      generationConfig: {
        temperature: 0.3,
        maxOutputTokens: 1600
      }
    },
    {
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey
      },
      timeout: 60000
    }
  );

  const answer = response.data?.candidates?.[0]?.content?.parts
    ?.map(part => part.text || "")
    .join("\n")
    .trim();

  if (!answer) {
    throw new Error("Gemini returned an empty image analysis.");
  }

  return answer;
}

// ======================================
// GROQ AI - TEXT BACKUP
// ======================================

async function askGroq(prompt, maxTokens = 1200) {
  const apiKey = process.env.GROQ_API_KEY;
  const model = process.env.GROQ_MODEL;

  if (!apiKey) {
    throw new Error("GROQ_API_KEY is missing.");
  }

  if (!model) {
    throw new Error("GROQ_MODEL is missing.");
  }

  console.log("Connecting to Groq...");
  console.log("Groq model:", model);

  const response = await axios.post(
    "https://api.groq.com/openai/v1/chat/completions",
    {
      model,
      messages: [
        {
          role: "system",
          content:
            "You are AgroSmart, a responsible agricultural information assistant. Give practical guidance. Never invent pesticide dosages. Follow approved product labels and recommend agricultural expert consultation when needed."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.4,
      max_completion_tokens: maxTokens
    },
    {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`
      },
      timeout: 30000
    }
  );

  const answer =
    response.data?.choices?.[0]?.message?.content?.trim();

  if (!answer) {
    throw new Error("Groq returned an empty answer.");
  }

  return answer;
}

// ======================================
// GROQ VISION - IMAGE BACKUP
// ======================================

async function analyzeGroqImage(prompt, imageBuffer, mimeType) {
  const apiKey = process.env.GROQ_API_KEY;

  if (!apiKey) {
    throw new Error("GROQ_API_KEY is missing.");
  }

  const model = process.env.GROQ_VISION_MODEL || "qwen/qwen3.8-27b";
  const base64Image = imageBuffer.toString("base64");

  console.log("Sending image to Groq Vision...");
  console.log("Groq Vision model:", model);

  const response = await axios.post(
    "https://api.groq.com/openai/v1/chat/completions",
    {
      model,
      messages: [
        {
          role: "system",
          content:
            "You are AgroSmart, a responsible agricultural image-analysis assistant. Carefully describe visible crop symptoms. Give possible causes, not confirmed diagnoses. Never invent pesticide dosages or application schedules. Prefer safe integrated pest management."
        },
        {
          role: "user",
          content: [
            {
              type: "text",
              text: prompt
            },
            {
              type: "image_url",
              image_url: {
                url: `data:${mimeType};base64,${base64Image}`
              }
            }
          ]
        }
      ],
      temperature: 0.3,
      max_completion_tokens: 1600
    },
    {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`
      },
      timeout: 60000
    }
  );

  const answer =
    response.data?.choices?.[0]?.message?.content?.trim();

  if (!answer) {
    throw new Error("Groq returned an empty image analysis.");
  }

  return answer;
}

// ======================================
// COMMON TEXT AI FUNCTION
// ======================================

async function generateAIResponse(prompt, maxTokens = 1200) {
  try {
    console.log("Trying Gemini...");

    const answer = await askGemini(prompt, maxTokens);

    console.log("Gemini response received.");

    return {
      answer,
      provider: "Gemini"
    };

  } catch (error) {
    console.error(
      "Gemini failed:",
      error.response?.status || error.code || error.message
    );
  }

  try {
    console.log("Gemini unavailable. Trying Groq...");

    const answer = await askGroq(prompt, maxTokens);

    console.log("Groq response received.");

    return {
      answer,
      provider: "Groq"
    };

  } catch (error) {
    console.error(
      "Groq failed:",
      error.response?.data || error.message
    );

    throw new Error("Both AI services are currently unavailable.");
  }
}

// ======================================
// CROP SEARCH
// POST /api/advisory/ask
// ======================================

router.post("/ask", async (req, res) => {
  try {
    const {
      crop,
      location,
      soilType,
      season,
      language,
      question
    } = req.body;

    if (
      typeof crop !== "string" ||
      !crop.trim() ||
      typeof question !== "string" ||
      !question.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a crop and question."
      });
    }

    const prompt = `
You are AgroSmart, a responsible agricultural advisory assistant.

Farmer details:
Crop: ${crop.slice(0, 100)}
Location: ${String(location || "Not provided").slice(0, 150)}
Soil: ${String(soilType || "Not provided").slice(0, 100)}
Season: ${String(season || "Not provided").slice(0, 100)}
Language: ${String(language || "English").slice(0, 40)}

Farmer question:
${question.slice(0, 2000)}

Provide useful advice with these sections:

1. Crop growth
2. Soil and climate
3. Irrigation
4. Fertilizers and nutrients
5. Common pests and diseases
6. Prevention and monitoring
7. Safe farming practices
8. Practical next steps

Reply in the preferred language.
Never invent pesticide dosages.
Follow approved product labels.
Do not claim a certain diagnosis without sufficient evidence.
Use headings and bullet points.
`;

    const result = await generateAIResponse(prompt);

    return res.status(200).json({
      success: true,
      provider: result.provider,
      message: "Agricultural advisory generated successfully.",
      answer: result.answer
    });

  } catch (error) {
    console.error("Crop advisory error:", error.message);

    return res.status(503).json({
      success: false,
      message: "AI services are unavailable. Please try again."
    });
  }
});

// ======================================
// SYMPTOM SEARCH
// POST /api/advisory/symptom
// ======================================

router.post("/symptom", async (req, res) => {
  try {
    const {
      crop,
      symptoms,
      location,
      language
    } = req.body;

    if (
      typeof crop !== "string" ||
      !crop.trim() ||
      typeof symptoms !== "string" ||
      !symptoms.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide the crop name and plant symptoms."
      });
    }

    const prompt = `
You are AgroSmart, a responsible plant-health advisory assistant.

Farmer information:
Crop: ${crop.slice(0, 100)}
Location: ${String(location || "Not provided").slice(0, 150)}
Preferred language: ${String(language || "English").slice(0, 40)}

Symptoms reported by farmer:
${symptoms.slice(0, 2000)}

Analyze the symptoms and respond with these sections:

1. Possible causes
Explain likely nutrient, water, environmental, pest or disease causes.

2. Signs to check
List visible signs that can help distinguish the possible causes.

3. Immediate steps
Give safe, practical steps the farmer can take now.

4. Prevention
Explain ways to reduce the chance of the problem returning.

5. Treatment options
Discuss suitable general management options. Do not invent chemical names, pesticide dosages, or application schedules. Any pesticide use must follow locally approved product labels and agricultural expert advice.

6. When to consult an expert
Explain when the farmer should contact a local agricultural officer or plant pathologist.

Important:
- Reply in the farmer's preferred language.
- This is a preliminary assessment, not a confirmed diagnosis.
- Do not claim certainty from symptoms alone.
- Ask for a clear plant photograph or expert inspection when necessary.
- Use simple language, headings and bullet points.
`;

    const result = await generateAIResponse(prompt);

    return res.status(200).json({
      success: true,
      provider: result.provider,
      message: "Plant symptom analysis generated successfully.",
      answer: result.answer
    });

  } catch (error) {
    console.error("Symptom analysis error:", error.message);

    return res.status(503).json({
      success: false,
      message:
        "Symptom analysis is temporarily unavailable. Please try again."
    });
  }
});

// ======================================
// PEST IDENTIFICATION
// POST /api/advisory/pest
// ======================================

router.post("/pest", async (req, res) => {
  try {
    const {
      pest,
      crop,
      location,
      language
    } = req.body;

    if (typeof pest !== "string" || !pest.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide a pest name or description."
      });
    }

    const prompt = `
You are AgroSmart, a responsible agricultural pest management assistant.

Farmer information:
Pest name or description: ${pest.slice(0, 200)}
Affected crop: ${String(crop || "Not specified").slice(0, 100)}
Location: ${String(location || "Not provided").slice(0, 150)}
Preferred language: ${String(language || "English").slice(0, 40)}

Create a detailed but easy-to-understand pest management report.

Use these sections:

1. Pest identification
2. Crops affected
3. Signs and damage
4. Life cycle and spread
5. Prevention
6. Integrated pest management options
7. Safe treatment guidance
8. When to consult an expert

Never invent pesticide dosages, application schedules or unverified product recommendations.
Follow locally approved product labels and agricultural expert advice.
Reply in the farmer's preferred language.
Use clear headings and simple bullet points.
`;

    const result = await generateAIResponse(prompt);

    return res.status(200).json({
      success: true,
      provider: result.provider,
      message: "Pest identification report generated successfully.",
      answer: result.answer
    });

  } catch (error) {
    console.error("Pest identification error:", error.message);

    return res.status(503).json({
      success: false,
      message:
        "Pest identification is temporarily unavailable. Please try again."
    });
  }
});

// ======================================
// IMAGE RECOGNITION
// POST /api/advisory/image
// ======================================

router.post("/image", (req, res) => {
  upload.single("image")(req, res, async (uploadError) => {

    if (uploadError) {
      return res.status(400).json({
        success: false,
        message: uploadError.message
      });
    }

    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: "Please upload a plant or pest photograph."
        });
      }

      const crop = String(
        req.body.crop || "Not specified"
      ).slice(0, 100);

      const location = String(
        req.body.location || "Not provided"
      ).slice(0, 150);

      const language = String(
        req.body.language || "English"
      ).slice(0, 40);

      const prompt = `
You are AgroSmart, an agricultural image-analysis assistant.

Analyze the uploaded agricultural photograph.

Farmer details:
Crop: ${crop}
Location: ${location}
Preferred language: ${language}

Prepare a useful report with these sections:

1. What is visible in the photograph?
Describe only visible features.

2. Possible pest or disease
Identify possible causes if the image supports it.
If the image is unclear or insufficient, say so.
Do not pretend to be certain.

3. Visible symptoms and damage
Explain the visible signs and possible crop impact.

4. Other possible causes
Mention alternatives such as nutrient deficiency, water stress,
weather damage or physical injury when relevant.

5. Immediate steps
Suggest safe actions the farmer can take.

6. Prevention and management
Prioritize monitoring, sanitation, cultural and biological methods
where appropriate.

7. Safe treatment guidance
Do not invent pesticide names, dosages or application schedules.
Any chemical treatment must follow locally approved product labels
and guidance from a qualified agricultural expert.

8. When to consult an expert
Explain when the farmer should seek help from an agricultural officer
or plant pathologist.

Important:
- Reply in the preferred language.
- Do not claim a confirmed diagnosis from a photograph alone.
- If no plant or pest is visible, clearly explain that.
- Use simple language, headings and bullet points.
`;

      let answer;
      let provider;

      try {
        console.log("Trying Gemini Vision...");

        answer = await analyzeGeminiImage(
          prompt,
          req.file.buffer,
          req.file.mimetype
        );

        provider = "Gemini Vision";

        console.log("Gemini Vision analysis successful.");

      } catch (geminiError) {

        console.error(
          "Gemini Vision failed:",
          geminiError.response?.status ||
          geminiError.code ||
          geminiError.message
        );

        try {
          console.log("Switching to Groq Vision backup...");

          answer = await analyzeGroqImage(
            prompt,
            req.file.buffer,
            req.file.mimetype
          );

          provider = "Groq Vision";

          console.log("Groq Vision analysis successful.");

        } catch (groqError) {

          console.error(
            "Groq Vision failed:",
            groqError.response?.data || groqError.message
          );

          throw new Error(
            "Both Gemini Vision and Groq Vision are currently unavailable."
          );
        }
      }

      return res.status(200).json({
        success: true,
        provider,
        message: "Image analysis completed successfully.",
        answer
      });

    } catch (error) {

      console.error(
        "Image recognition error:",
        error.message
      );

      return res.status(503).json({
        success: false,
        message: error.message ||
          "Image analysis is temporarily unavailable. Please try again."
      });
    }
  });
});

// ==========================================
// VERIFIED PESTICIDE ADVISORY
// POST /api/advisory/pesticide
// ==========================================

router.post("/pesticide", async (req, res) => {
  try {
    const { crop, pest, location, language } = req.body;

    if (!crop || !pest) {
      return res.status(400).json({
        success: false,
        message: "Please provide both crop and pest/disease."
      });
    }

    const prompt = `
You are an agricultural Integrated Pest Management (IPM) assistant.

Farmer information:
Crop: ${crop}
Pest or disease: ${pest}
Location: ${location || "Not provided"}
Language: ${language || "English"}

IMPORTANT SAFETY RULES:
1. Do not invent pesticide product names.
2. Do not provide pesticide doses, concentrations, mixing instructions,
   or spray schedules.
3. Do not claim that a pesticide is officially registered unless
   verified using an authoritative registration record and approved label.
4. Do not present AI-generated pesticide suggestions as verified advice.
5. If official verification is unavailable, clearly state:
   "No verified pesticide recommendation is currently available.
   Please consult your local agriculture officer or KVK."

Provide the response in these sections:

1. Problem Overview
2. Symptoms to Check
3. Immediate Safe Actions
4. Non-Chemical Management
5. Prevention Methods
6. Verified Pesticide Status

For section 6, state that product-specific recommendations are
unavailable until official registration and label verification
has been completed.

Use simple, farmer-friendly ${language || "English"}.
Do not guess the pest identity if the information is insufficient.
`;

    const result = await generateAIResponse(prompt);

    return res.status(200).json({
      success: true,
      verifiedPesticideAvailable: false,
      message: "IPM advisory generated. Product-specific pesticide verification is not yet connected.",
      answer: result.answer
    });

  } catch (error) {
    console.error("Pesticide Advisory Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to generate pesticide advisory right now."
    });
  }
});

// ======================================
// AI CROP FARMING TUTORIAL
// POST /api/advisory/tutorial
// ======================================

router.post("/tutorial", async (req, res) => {
  try {
    const {
      crop,
      location,
      soilType,
      season,
      language,
      farmingMethod
    } = req.body;

    if (
      typeof crop !== "string" ||
      !crop.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter a crop name."
      });
    }

    const safeCrop = crop.trim().slice(0, 100);
    const safeLocation = String(location || "Not provided").slice(0, 150);
    const safeSoil = String(soilType || "Not provided").slice(0, 100);
    const safeSeason = String(season || "Not provided").slice(0, 100);
    const safeLanguage = String(language || "English").slice(0, 40);
    const safeMethod = String(farmingMethod || "General farming").slice(0, 100);

    const prompt = `
You are AgroSmart, an experienced agricultural education assistant.

Create a detailed, practical, beginner-friendly farming tutorial.

FARMER DETAILS:
Crop: ${safeCrop}
Location: ${safeLocation}
Soil type: ${safeSoil}
Season: ${safeSeason}
Farming method: ${safeMethod}
Preferred language: ${safeLanguage}

IMPORTANT:
- Generate a guide specifically for the requested crop.
- Do not assume every crop grows in every climate.
- Explain when information depends on local climate, variety or soil.
- Use simple language that ordinary farmers can understand.
- Use clear headings, numbered steps and bullet points.
- Do not invent scientific facts, fertilizer doses or pesticide dosages.
- Do not recommend unverified pesticide products.
- For chemical treatments, advise farmers to consult local agricultural officers and follow approved product labels.
- If exact local recommendations are uncertain, clearly say so.
- Reply entirely in the farmer's preferred language.

USE THIS STRUCTURE:

# Complete ${safeCrop} Farming Guide

## 1. Introduction
Explain the crop and its uses.

## 2. Suitable Climate
Temperature, rainfall and suitable growing conditions.

## 3. Soil Requirements
Suitable soil types, drainage and soil testing.

## 4. Popular Varieties
Examples of varieties and the importance of selecting locally suitable varieties.

## 5. Land Preparation
Step-by-step field preparation.

## 6. Seed Selection and Sowing
Seed quality, sowing method, spacing and timing where locally applicable.

## 7. Crop Growth Stages
Explain the important stages from planting to maturity.

## 8. Irrigation Management
Water requirements and irrigation practices.

## 9. Fertilizer and Nutrient Management
Explain nutrient requirements and recommend soil-test-based fertilizer planning.
Do not invent exact doses.

## 10. Weed Management
Prevention and safe weed-control methods.

## 11. Common Pests and Diseases
List possible problems, symptoms and safe management methods.
Do not claim a diagnosis without evidence.

## 12. Organic Farming Methods
Compost, farmyard manure, mulching, crop rotation and suitable biological methods.

## 13. Integrated Pest Management
Monitoring, sanitation, cultural and biological control.

## 14. Harvesting
Signs of maturity and suitable harvesting practices.

## 15. Storage and Post-Harvest Management
Safe drying, handling and storage.

## 16. Common Mistakes to Avoid
List practical mistakes farmers should avoid.

## 17. Month-by-Month Farming Calendar
Give a general calendar where appropriate.
Clearly explain that timing varies by region and season.

## 18. Final Advice
Give practical next steps for the farmer.

Keep the tutorial detailed but easy to follow.
`;

    const result = await generateAIResponse(prompt, 2800);

    return res.status(200).json({
      success: true,
      provider: result.provider,
      crop: safeCrop,
      message: "Crop farming tutorial generated successfully.",
      answer: result.answer
    });

  } catch (error) {
    console.error("Farming tutorial error:", error.message);

    return res.status(503).json({
      success: false,
      message: "Unable to generate the farming tutorial. Please try again."
    });
  }
});

// ======================================
// EXPORT ROUTER
// ======================================

module.exports = router;
