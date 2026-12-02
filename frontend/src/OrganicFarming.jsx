
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useState } from "react";
import {
  Leaf, Sprout, Droplets, Bug, Sparkles,
  BookOpen, ShieldCheck, LoaderCircle, RefreshCw,
  Recycle, Sun, Globe, Wheat
} from "lucide-react";

import "./OrganicFarming.css";

const API = "http://localhost:5000/api/advisory/ask";

const translations = {
  English: {
    title: "Organic Farming",
    subtitle: "Grow naturally. Protect your soil. Build a sustainable future.",
    advisor: "AI Organic Farming Advisor",
    crop: "Crop name",
    location: "Farm location",
    soil: "Soil type",
    season: "Growing season",
    question: "What would you like to know?",
    ask: "Generate Organic Farming Plan",
    loading: "Preparing your organic farming plan...",
    result: "Your Organic Farming Recommendation",
    note: "AI recommendations are preliminary. Verify application methods and local suitability with an agricultural expert.",
    reset: "Reset",
    error: "Unable to generate advice. Please check your backend."
  },
  Kannada: {
    title: "ಸಾವಯವ ಕೃಷಿ",
    subtitle: "ನೈಸರ್ಗಿಕವಾಗಿ ಬೆಳೆಯಿರಿ. ಮಣ್ಣನ್ನು ರಕ್ಷಿಸಿ.",
    advisor: "AI ಸಾವಯವ ಕೃಷಿ ಸಲಹೆಗಾರ",
    crop: "ಬೆಳೆ ಹೆಸರು",
    location: "ಕೃಷಿ ಸ್ಥಳ",
    soil: "ಮಣ್ಣಿನ ವಿಧ",
    season: "ಬೆಳೆಯುವ ಋತು",
    question: "ನಿಮಗೆ ಏನು ತಿಳಿದುಕೊಳ್ಳಬೇಕು?",
    ask: "ಸಾವಯವ ಕೃಷಿ ಯೋಜನೆ ಪಡೆಯಿರಿ",
    loading: "ಯೋಜನೆ ಸಿದ್ಧಪಡಿಸಲಾಗುತ್ತಿದೆ...",
    result: "ನಿಮ್ಮ ಸಾವಯವ ಕೃಷಿ ಸಲಹೆ",
    note: "AI ಸಲಹೆ ಪ್ರಾಥಮಿಕವಾಗಿದೆ. ಕೃಷಿ ತಜ್ಞರಿಂದ ಪರಿಶೀಲಿಸಿ.",
    reset: "ಮರುಹೊಂದಿಸಿ",
    error: "ಸಲಹೆ ಪಡೆಯಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. Backend ಪರಿಶೀಲಿಸಿ."
  },
  Hindi: {
    title: "जैविक खेती",
    subtitle: "प्राकृतिक रूप से उगाएं और मिट्टी की रक्षा करें।",
    advisor: "AI जैविक कृषि सलाहकार",
    crop: "फसल का नाम",
    location: "खेत का स्थान",
    soil: "मिट्टी का प्रकार",
    season: "फसल का मौसम",
    question: "आप क्या जानना चाहते हैं?",
    ask: "जैविक खेती योजना बनाएं",
    loading: "आपकी योजना तैयार की जा रही है...",
    result: "आपकी जैविक खेती की सलाह",
    note: "AI सलाह प्रारंभिक है। कृषि विशेषज्ञ से सत्यापित करें।",
    reset: "रीसेट",
    error: "सलाह नहीं मिल सकी। Backend जांचें।"
  },
  Tulu: {
    title: "ಸಾವಯವ ಕೃಷಿ",
    subtitle: "ನೈಸರ್ಗಿಕ ಕೃಷಿ ಮಲ್ಪುಲೆ, ಮಣ್ಣ್ ರಕ್ಷಣೆ ಮಲ್ಪುಲೆ.",
    advisor: "AI ಸಾವಯವ ಕೃಷಿ ಸಲಹೆ",
    crop: "ಬೆಳೆ ಹೆಸರು",
    location: "ಕೃಷಿ ಸ್ಥಳ",
    soil: "ಮಣ್ಣ್ ಪ್ರಕಾರ",
    season: "ಕೃಷಿ ಋತು",
    question: "ಮೀರ್ ದೆಂಚಿನ ಮಾಹಿತಿ ಬಯಸುವೆರ್?",
    ask: "ಕೃಷಿ ಯೋಜನೆ ತಯಾರ್ ಮಲ್ಪುಲೆ",
    loading: "ಯೋಜನೆ ತಯಾರ್ ಆವೊಂದುಂಡು...",
    result: "ಮೀರ್‌ದ ಕೃಷಿ ಸಲಹೆ",
    note: "AI ಸಲಹೆ ಪ್ರಾಥಮಿಕ. ಕೃಷಿ ತಜ್ಞರೊಟ್ಟಿಗೆ ಪರಿಶೀಲನೆ ಮಲ್ಪುಲೆ.",
    reset: "ಮರುಹೊಂದಿಸಿ",
    error: "ಸಲಹೆ ಪಡೆಯಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ."
  }
};

const guides = [
  {
    icon: Recycle,
    title: "Vermicompost",
    category: "Organic Fertilizer",
    description: "Learn about earthworm-based composting and improving soil organic matter.",
    detail: "Understand suitable organic materials, compost maturity, storage and soil application."
  },
  {
    icon: Sprout,
    title: "Jeevamrutha",
    category: "Soil Health",
    description: "Learn about traditional microbial preparations used in natural farming.",
    detail: "Understand ingredients, preparation hygiene, local suitability and limitations."
  },
  {
    icon: Leaf,
    title: "Neem-based Management",
    category: "Natural Pest Control",
    description: "Explore registered neem-based products and their role in integrated pest management.",
    detail: "Learn about correct product selection, label directions and beneficial insect protection."
  },
  {
    icon: Bug,
    title: "Biological Control",
    category: "Pest Management",
    description: "Understand beneficial insects and biological crop protection.",
    detail: "Learn about natural enemies, monitoring and conservation of beneficial organisms."
  },
  {
    icon: Wheat,
    title: "Crop Rotation",
    category: "Cultivation",
    description: "Learn how crop rotation can support soil health and break pest cycles.",
    detail: "Choose crop sequences according to local soil, climate and water availability."
  },
  {
    icon: Droplets,
    title: "Water Conservation",
    category: "Sustainable Farming",
    description: "Explore mulching, efficient irrigation and water-saving practices.",
    detail: "Learn about moisture monitoring and irrigation planning."
  }
];

function getText(value) {
  if (typeof value === "string") return value;
  if (typeof value === "number") return String(value);

  if (Array.isArray(value)) {
    return value.map(getText).join("\n");
  }

  if (value && typeof value === "object") {
    if (typeof value.answer === "string") return value.answer;
    if (typeof value.text === "string") return value.text;
    if (typeof value.message === "string") return value.message;

    if (Array.isArray(value.content)) {
      return value.content.map(getText).join("\n");
    }

    return JSON.stringify(value, null, 2);
  }

  return "";
}

// Clean common HTML tags returned inside AI-generated Markdown.
function formatMarkdown(text) {
  return String(text || "")
    .replace(/<br\s*\/?>/gi, "  \n")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"');
}

export default function OrganicFarming() {
  const [language, setLanguage] = useState("English");
  const [crop, setCrop] = useState("");
  const [location, setLocation] = useState("");
  const [soil, setSoil] = useState("");
  const [season, setSeason] = useState("Kharif");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedGuide, setSelectedGuide] = useState(null);

  const t = translations[language];

  const generatePlan = async (e) => {
    e.preventDefault();

    if (!crop.trim()) {
      setError("Please enter your crop name.");
      return;
    }

    setLoading(true);
    setError("");
    setAnswer("");

    const prompt = `
You are an agricultural organic farming advisor.

Give advice for the following farmer:

Crop: ${crop}
Location: ${location || "Not provided"}
Soil: ${soil || "Not provided"}
Season: ${season}
Preferred language: ${language}

Farmer question: ${question || "Prepare a complete organic farming guide."}

Format your answer using clean Markdown.

Include:
1. Suitable organic cultivation practices.
2. Soil health and organic matter management.
3. Appropriate organic fertilizer options.
4. Natural and biological pest management.
5. Water management.
6. Crop rotation and preventive practices.
7. Important precautions.
8. Practices that require local agricultural expert verification.

Important:
- Use ## for main headings and ### for subheadings.
- Use bullet points for lists.
- Use proper Markdown tables where comparisons are useful.
- Do not include HTML tags such as <br>.
- Do not invent pesticide dosages.
- Do not promise guaranteed disease cures.
- Distinguish registered organic products from homemade preparations.
- Recommend only locally suitable practices.
- Explain limitations and safety precautions.
- Answer in the requested language: ${language}.
`;

    try {
      const response = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          crop,
          location: location || "Not provided",
          soilType: soil || "Not provided",
          season,
          language,
          question: prompt
        })
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || t.error);
      }

      const answerText = getText(result.answer);

      if (!answerText.trim()) {
        throw new Error("The AI returned an empty response. Please try again.");
      }

      setAnswer(answerText);
    } catch (err) {
      console.error("Organic advisor error:", err);
      setError(err.message || t.error);
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setCrop("");
    setLocation("");
    setSoil("");
    setSeason("Kharif");
    setQuestion("");
    setAnswer("");
    setError("");
  };

  return (
    <div className="organic-page">

      <div className="organic-hero">
        <div className="organic-hero-content">
          <span className="organic-eyebrow">
            <Leaf size={16} /> SUSTAINABLE AGRICULTURE
          </span>

          <h1>{t.title}</h1>
          <p>{t.subtitle}</p>

          <div className="organic-hero-tags">
            <span><Sprout size={15} /> Natural Cultivation</span>
            <span><ShieldCheck size={15} /> Soil Protection</span>
          </div>
        </div>

        <div className="organic-hero-icon">
          <Sprout size={110} />
        </div>
      </div>

      <div className="organic-language">
        <Globe size={19} />
        <span>Choose Language</span>

        <select
          value={language}
          onChange={e => {
            setLanguage(e.target.value);
            setAnswer("");
          }}
        >
          <option>English</option>
          <option>Kannada</option>
          <option>Hindi</option>
          <option>Tulu</option>
        </select>
      </div>

      <div className="organic-section-heading">
        <span>EXPLORE ORGANIC AGRICULTURE</span>
        <h2>Learn. Practice. Grow.</h2>
        <p>Discover practical approaches to sustainable farming.</p>
      </div>

      <div className="organic-guide-grid">
        {guides.map((guide, index) => {
          const Icon = guide.icon;

          return (
            <button
              type="button"
              className={`organic-guide-card ${
                selectedGuide === index ? "selected" : ""
              }`}
              key={guide.title}
              onClick={() =>
                setSelectedGuide(
                  selectedGuide === index ? null : index
                )
              }
            >
              <div className="organic-guide-icon">
                <Icon size={25} />
              </div>

              <span>{guide.category}</span>
              <h3>{guide.title}</h3>
              <p>{guide.description}</p>

              <strong>
                {selectedGuide === index ? "Close guide −" : "Explore guide →"}
              </strong>
            </button>
          );
        })}
      </div>

      {selectedGuide !== null && (
        <div className="organic-guide-detail">
          <BookOpen size={23} />
          <div>
            <h3>{guides[selectedGuide].title}</h3>
            <p>{guides[selectedGuide].detail}</p>
          </div>
        </div>
      )}

      <div className="organic-advisor" id="organic-advisor">

        <div className="organic-advisor-heading">
          <div className="organic-ai-icon">
            <Sparkles size={27} />
          </div>

          <div>
            <span>SMART AGRICULTURAL INTELLIGENCE</span>
            <h2>{t.advisor}</h2>
            <p>Get a crop-specific organic farming recommendation.</p>
          </div>
        </div>

        <form onSubmit={generatePlan}>

          <div className="organic-form-grid">
            <div>
              <label>{t.crop} *</label>
              <input
                value={crop}
                onChange={e => setCrop(e.target.value)}
                placeholder="Example: Rice, Tomato, Coconut"
                required
              />
            </div>

            <div>
              <label>{t.location}</label>
              <input
                value={location}
                onChange={e => setLocation(e.target.value)}
                placeholder="Example: Mangalore, Karnataka"
              />
            </div>

            <div>
              <label>{t.soil}</label>
              <select
                value={soil}
                onChange={e => setSoil(e.target.value)}
              >
                <option value="">Select soil type</option>
                <option>Red soil</option>
                <option>Black soil</option>
                <option>Laterite soil</option>
                <option>Alluvial soil</option>
                <option>Sandy soil</option>
                <option>Clay soil</option>
              </select>
            </div>

            <div>
              <label>{t.season}</label>
              <select
                value={season}
                onChange={e => setSeason(e.target.value)}
              >
                <option>Kharif</option>
                <option>Rabi</option>
                <option>Zaid</option>
                <option>Year-round</option>
              </select>
            </div>
          </div>

          <div className="organic-question">
            <label>{t.question}</label>
            <textarea
              rows="4"
              value={question}
              onChange={e => setQuestion(e.target.value)}
              placeholder="Example: How can I grow tomatoes organically and manage whiteflies?"
            />
          </div>

          {error && (
            <div className="organic-error">
              {error}
            </div>
          )}

          <button
            className="organic-submit"
            type="submit"
            disabled={loading}
          >
            {loading ? (
              <>
                <LoaderCircle className="organic-spinner" />
                {t.loading}
              </>
            ) : (
              <>
                <Sparkles size={19} />
                {t.ask}
              </>
            )}
          </button>
        </form>

        {answer && (
          <div className="organic-result">

            <div className="organic-result-heading">
              <ShieldCheck size={23} />
              <h3>{t.result}</h3>
            </div>

            <div className="organic-result-text">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {formatMarkdown(answer)}
              </ReactMarkdown>
            </div>

            <div className="organic-result-note">
              <ShieldCheck size={18} />
              <span>{t.note}</span>
            </div>

            <button type="button" onClick={reset}>
              <RefreshCw size={16} /> {t.reset}
            </button>

          </div>
        )}
      </div>

      <div className="organic-bottom-note">
        <Sun size={24} />
        <div>
          <h3>Healthy Soil. Healthy Crops. Healthy Future.</h3>
          <p>
            Make informed decisions using sustainable agricultural practices.
          </p>
        </div>
      </div>

    </div>
  );
}
