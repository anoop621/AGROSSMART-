
import { useState } from "react";
import {
  Search,
  Sprout,
  BookOpen,
  Leaf,
  Tractor,
  CalendarDays,
  Clock,
  Lightbulb,
  LoaderCircle,
  AlertCircle,
  Sparkles,
  RefreshCw,
  Sun,
} from "lucide-react";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import "./FarmingTutorials.css";

// Correct backend API endpoint
const API = "http://localhost:5000/api/advisory/ask";

const popularCrops = [
  "Rice",
  "Ragi",
  "Tomato",
  "Coconut",
  "Banana",
  "Arecanut",
  "Coffee",
  "Mango",
  "Wheat",
  "Maize",
  "Chilli",
  "Sugarcane",
];

const translations = {
  English: {
    heading: "AI Farming Tutorials",
    subtitle: "Search any crop and get a complete AI-powered farming guide.",
    search: "Enter any crop name (e.g. Ragi, Coffee, Mango...)",
    searchButton: "Generate Guide",
    popular: "Popular searches",
    language: "Choose language",
    location: "Your farming location",
    locationPlaceholder: "e.g. Mangalore, Karnataka",
    soil: "Soil type",
    soilPlaceholder: "e.g. Red soil, Black soil",
    season: "Growing season",
    seasonPlaceholder: "e.g. Kharif, Rabi, Summer",
    method: "Farming method",
    general: "General farming",
    organic: "Organic farming",
    conventional: "Conventional farming",
    generate: "Generate Farming Guide",
    loading: "AI is preparing your farming guide...",
    loadingText: "Analysing crop requirements and preparing cultivation steps.",
    result: "Your Complete Farming Guide",
    provider: "AI provider",
    newSearch: "Search another crop",
    error: "Unable to generate the farming guide.",
    tryAgain: "Please check your backend server and try again.",
    disclaimer: "Agricultural guidance is educational. Actual crop requirements depend on local climate, soil, variety and farming conditions. Confirm important decisions with your local KVK or agriculture officer.",
    empty: "Enter a crop name to generate its farming guide.",
  },

  Kannada: {
    heading: "AI ಕೃಷಿ ಪಾಠಗಳು",
    subtitle: "ಯಾವುದೇ ಬೆಳೆಯನ್ನು ಹುಡುಕಿ ಸಂಪೂರ್ಣ ಕೃಷಿ ಮಾರ್ಗದರ್ಶಿ ಪಡೆಯಿರಿ.",
    search: "ಯಾವುದೇ ಬೆಳೆಯ ಹೆಸರನ್ನು ನಮೂದಿಸಿ",
    searchButton: "ಮಾರ್ಗದರ್ಶಿ ರಚಿಸಿ",
    popular: "ಜನಪ್ರಿಯ ಹುಡುಕಾಟಗಳು",
    language: "ಭಾಷೆ ಆಯ್ಕೆಮಾಡಿ",
    location: "ನಿಮ್ಮ ಕೃಷಿ ಸ್ಥಳ",
    locationPlaceholder: "ಉದಾ: ಮಂಗಳೂರು, ಕರ್ನಾಟಕ",
    soil: "ಮಣ್ಣಿನ ವಿಧ",
    soilPlaceholder: "ಉದಾ: ಕೆಂಪು ಮಣ್ಣು",
    season: "ಬೆಳೆಯುವ ಕಾಲ",
    seasonPlaceholder: "ಉದಾ: ಮುಂಗಾರು",
    method: "ಕೃಷಿ ವಿಧಾನ",
    general: "ಸಾಮಾನ್ಯ ಕೃಷಿ",
    organic: "ಸಾವಯವ ಕೃಷಿ",
    conventional: "ಸಾಂಪ್ರದಾಯಿಕ ಕೃಷಿ",
    generate: "ಕೃಷಿ ಮಾರ್ಗದರ್ಶಿ ರಚಿಸಿ",
    loading: "AI ನಿಮ್ಮ ಕೃಷಿ ಮಾರ್ಗದರ್ಶಿಯನ್ನು ಸಿದ್ಧಪಡಿಸುತ್ತಿದೆ...",
    loadingText: "ಬೆಳೆಯ ಅಗತ್ಯಗಳನ್ನು ವಿಶ್ಲೇಷಿಸಲಾಗುತ್ತಿದೆ.",
    result: "ನಿಮ್ಮ ಸಂಪೂರ್ಣ ಕೃಷಿ ಮಾರ್ಗದರ್ಶಿ",
    provider: "AI ಸೇವೆ",
    newSearch: "ಮತ್ತೊಂದು ಬೆಳೆ ಹುಡುಕಿ",
    error: "ಕೃಷಿ ಮಾರ್ಗದರ್ಶಿ ರಚಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.",
    tryAgain: "ಬ್ಯಾಕೆಂಡ್ ಸರ್ವರ್ ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
    disclaimer: "ಈ ಮಾಹಿತಿ ಶೈಕ್ಷಣಿಕ ಉದ್ದೇಶಕ್ಕಾಗಿ ಮಾತ್ರ. ಸ್ಥಳೀಯ ಕೃಷಿ ಇಲಾಖೆ ಅಥವಾ KVK ಸಲಹೆ ಪಡೆಯಿರಿ.",
    empty: "ಕೃಷಿ ಮಾರ್ಗದರ್ಶಿ ಪಡೆಯಲು ಬೆಳೆಯ ಹೆಸರನ್ನು ನಮೂದಿಸಿ.",
  },

  Hindi: {
    heading: "AI खेती ट्यूटोरियल",
    subtitle: "कोई भी फसल खोजें और पूरी खेती की जानकारी पाएं।",
    search: "किसी भी फसल का नाम लिखें",
    searchButton: "गाइड बनाएं",
    popular: "लोकप्रिय खोज",
    language: "भाषा चुनें",
    location: "आपका खेती का स्थान",
    locationPlaceholder: "उदाहरण: मंगलुरु, कर्नाटक",
    soil: "मिट्टी का प्रकार",
    soilPlaceholder: "उदाहरण: लाल मिट्टी",
    season: "फसल का मौसम",
    seasonPlaceholder: "उदाहरण: खरीफ",
    method: "खेती का तरीका",
    general: "सामान्य खेती",
    organic: "जैविक खेती",
    conventional: "पारंपरिक खेती",
    generate: "खेती की गाइड बनाएं",
    loading: "AI आपकी खेती की गाइड तैयार कर रहा है...",
    loadingText: "फसल की आवश्यकताओं का विश्लेषण किया जा रहा है।",
    result: "आपकी पूरी खेती की गाइड",
    provider: "AI सेवा",
    newSearch: "दूसरी फसल खोजें",
    error: "खेती की गाइड तैयार नहीं हो सकी।",
    tryAgain: "बैकएंड सर्वर जांचें और दोबारा प्रयास करें।",
    disclaimer: "यह जानकारी केवल शैक्षिक उद्देश्य के लिए है। स्थानीय कृषि अधिकारी या KVK से सलाह लें।",
    empty: "खेती की गाइड पाने के लिए फसल का नाम लिखें।",
  },

  Tulu: {
    heading: "AI ಕೃಷಿ ಪಾಠೊಲು",
    subtitle: "ಯಾವುದೇ ಬೆಳೆ ಹುಡುಕಿ ಸಂಪೂರ್ಣ ಕೃಷಿ ಮಾಹಿತಿ ಪಡೆಯಿರಿ.",
    search: "ಯಾವುದೇ ಬೆಳೆನ ಪುದರ್ ನಮೂದಿಸಲೆ",
    searchButton: "ಮಾರ್ಗದರ್ಶಿ ತಯಾರ್ ಮಲ್ಪುಲೆ",
    popular: "ಜನಪ್ರಿಯ ಹುಡುಕಾಟೊಲು",
    language: "ಭಾಷೆ ಆಯ್ಕೆ ಮಲ್ಪುಲೆ",
    location: "ಮೀರ್ ಕೃಷಿ ಮಲ್ಪುನ ಸ್ಥಳ",
    locationPlaceholder: "ಉದಾ: ಮಂಗಳೂರು, ಕರ್ನಾಟಕ",
    soil: "ಮಣ್ಣ್ ವಿಧ",
    soilPlaceholder: "ಉದಾ: ಕೆಂಪು ಮಣ್ಣ್",
    season: "ಬೆಳೆನ ಕಾಲ",
    seasonPlaceholder: "ಉದಾ: ಮುಂಗಾರು",
    method: "ಕೃಷಿ ವಿಧಾನ",
    general: "ಸಾಮಾನ್ಯ ಕೃಷಿ",
    organic: "ಸಾವಯವ ಕೃಷಿ",
    conventional: "ಸಾಂಪ್ರದಾಯಿಕ ಕೃಷಿ",
    generate: "ಕೃಷಿ ಮಾರ್ಗದರ್ಶಿ ತಯಾರ್ ಮಲ್ಪುಲೆ",
    loading: "AI ಮೀರ್ ಕೃಷಿ ಮಾರ್ಗದರ್ಶಿನ್ ತಯಾರ್ ಮಲ್ಪುಂಡು...",
    loadingText: "ಬೆಳೆನ ಅಗತ್ಯೊಲೆನ್ ಪರಿಶೀಲನೆ ಮಲ್ಪುಂಡು.",
    result: "ಮೀರ್ ಸಂಪೂರ್ಣ ಕೃಷಿ ಮಾರ್ಗದರ್ಶಿ",
    provider: "AI ಸೇವೆ",
    newSearch: "ಇನ್ನೊಂದು ಬೆಳೆ ಹುಡುಕುಲೆ",
    error: "ಕೃಷಿ ಮಾಹಿತಿ ತಯಾರ್ ಮಲ್ಪರೆ ಆಯಿಜಿ.",
    tryAgain: "ಸರ್ವರ್ ಪರಿಶೀಲನೆ ಮಲ್ಪುಲೆ, ಮತ್ತೆ ಪ್ರಯತ್ನ ಮಲ್ಪುಲೆ.",
    disclaimer: "ಈ ಮಾಹಿತಿ ಕಲಿಕೆಗ್ ಮಾತ್ರ. ಸ್ಥಳೀಯ ಕೃಷಿ ಅಧಿಕಾರಿ ಅಥವಾ KVK ಸಲಹೆ ಪಡೆಯಿರಿ.",
    empty: "ಕೃಷಿ ಮಾರ್ಗದರ್ಶಿ ಪಡೆಯಲು ಬೆಳೆನ ಪುದರ್ ನಮೂದಿಸಲೆ.",
  },
};

export default function FarmingTutorials() {
  const [language, setLanguage] = useState("English");

  const [searchText, setSearchText] = useState("");
  const [location, setLocation] = useState("");
  const [soilType, setSoilType] = useState("");
  const [season, setSeason] = useState("");
  const [farmingMethod, setFarmingMethod] = useState("General farming");

  const [loading, setLoading] = useState(false);
  const [guide, setGuide] = useState("");
  const [cropName, setCropName] = useState("");
  const [provider, setProvider] = useState("");
  const [error, setError] = useState("");

  const t = translations[language];

  async function generateGuide(crop = searchText) {
    const selectedCrop = crop.trim();

    if (!selectedCrop) {
      setError("Please enter a crop name first.");
      return;
    }

    setSearchText(selectedCrop);
    setLoading(true);
    setError("");
    setGuide("");
    setProvider("");
    setCropName(selectedCrop);

    const question = `
Create a complete, detailed and beginner-friendly farming tutorial for the crop: ${selectedCrop}.

FARMER DETAILS:

Location: ${location || "India"}
Soil type: ${soilType || "Not specified"}
Growing season: ${season || "Not specified"}
Farming method: ${farmingMethod}

IMPORTANT INSTRUCTIONS:

Do not reject a crop just because it is not in a predefined crop list.
Generate a crop-specific guide for the crop entered by the farmer.
If the crop name is ambiguous, explain the likely interpretation.

Prepare the tutorial in ${language}.

Include these sections:

1. Introduction to the crop
2. Suitable climate and temperature
3. Suitable soil conditions
4. Recommended varieties
5. Seed selection and preparation
6. Land preparation
7. Sowing and planting methods
8. Plant spacing and planting requirements
9. Irrigation and water management
10. Fertilizer and nutrient management
11. Organic manure recommendations
12. Weed management
13. Common insect pests
14. Common crop diseases
15. Integrated pest management
16. Organic pest and disease management
17. Crop growth stages
18. Crop cultivation calendar
19. Harvesting methods
20. Storage and post-harvest management
21. Expected challenges
22. Common mistakes farmers should avoid
23. Practical tips to improve crop health and yield
24. Final checklist for farmers

CONTENT REQUIREMENTS:

- Use clear headings and subheadings.
- Use simple language suitable for beginner farmers.
- Use bullet points and tables wherever useful.
- Give practical, step-by-step instructions.
- Make the information specific to the selected crop.
- Consider the farmer's location, soil and growing season.
- Do not invent exact fertilizer doses or pesticide dosages.
- Do not invent pesticide brands or unsafe chemical combinations.
- Recommend following registered product labels and local agricultural expert advice.
- Recommend soil testing and local KVK guidance for location-specific recommendations.

Make the result comprehensive and useful for an actual farmer.
`;

    try {
      const response = await fetch(API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          crop: selectedCrop,
          location: location || "India",
          soilType: soilType || "Not specified",
          season: season || "Not specified",
          language,
          question,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || `Backend error: ${response.status}`
        );
      }

      if (!data.answer || typeof data.answer !== "string") {
        throw new Error(
          "The AI did not return a farming guide. Please try again."
        );
      }

      setGuide(data.answer);
      setProvider(data.provider || "AgroSmart AI");
      setCropName(data.crop || selectedCrop);

    } catch (err) {
      console.error("Farming tutorial error:", err);

      if (err instanceof TypeError) {
        setError(
          "Cannot connect to the backend. Make sure your Node.js server is running on port 5000."
        );
      } else {
        setError(err.message || t.tryAgain);
      }

    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    generateGuide();
  }

  function resetGuide() {
    setGuide("");
    setError("");
    setCropName("");
    setProvider("");
    setSearchText("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  return (
    <div className="ft-page">

      {/* HERO SECTION */}

      <div className="ft-hero">
        <div className="ft-hero-content">

          <span className="ft-eyebrow">
            <Sprout size={17} />
            AGROGUARD AI FARMER LEARNING
          </span>

          <h1>{t.heading}</h1>

          <p>{t.subtitle}</p>

          <form className="ft-search-box" onSubmit={handleSubmit}>
            <Search size={21} />

            <input
              type="text"
              placeholder={t.search}
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
              required
            />

            <button type="submit" disabled={loading}>
              {loading ? (
                <LoaderCircle className="ft-spin" size={18} />
              ) : (
                <Sparkles size={18} />
              )}

              {t.searchButton}
            </button>
          </form>

          <div className="ft-popular">
            <span>{t.popular}:</span>

            {popularCrops.map((crop) => (
              <button
                key={crop}
                type="button"
                onClick={() => {
                  setSearchText(crop);
                  generateGuide(crop);
                }}
                disabled={loading}
              >
                {crop}
              </button>
            ))}
          </div>

        </div>

        <div className="ft-hero-art">
          <div className="ft-art-circle">
            <Sprout size={88} strokeWidth={1.2} />
          </div>

          <span className="ft-art-leaf leaf-one">🌿</span>
          <span className="ft-art-leaf leaf-two">🌱</span>
        </div>
      </div>

      {/* LANGUAGE SELECTION */}

      <div className="ft-language-bar">
        <span>🌐 {t.language}</span>

        <div className="ft-language-options">
          {Object.keys(translations).map((name) => (
            <button
              key={name}
              type="button"
              className={language === name ? "active" : ""}
              onClick={() => setLanguage(name)}
            >
              {name}
            </button>
          ))}
        </div>
      </div>

      {/* FARMER DETAILS */}

      <div className="ft-input-card">

        <div className="ft-section-heading">
          <div>
            <span className="ft-small-label">
              PERSONALIZED FARMING
            </span>

            <h2>Farmer Details</h2>

            <p>
              Add these details to receive more relevant crop guidance.
            </p>
          </div>

          <div className="ft-section-icon">
            <Tractor size={25} />
          </div>
        </div>

        <div className="ft-details-grid">

          <div className="ft-field">
            <label>
              <Sun size={16} /> {t.location}
            </label>

            <input
              type="text"
              placeholder={t.locationPlaceholder}
              value={location}
              onChange={(event) => setLocation(event.target.value)}
            />
          </div>

          <div className="ft-field">
            <label>
              <Leaf size={16} /> {t.soil}
            </label>

            <input
              type="text"
              placeholder={t.soilPlaceholder}
              value={soilType}
              onChange={(event) => setSoilType(event.target.value)}
            />
          </div>

          <div className="ft-field">
            <label>
              <CalendarDays size={16} /> {t.season}
            </label>

            <input
              type="text"
              placeholder={t.seasonPlaceholder}
              value={season}
              onChange={(event) => setSeason(event.target.value)}
            />
          </div>

          <div className="ft-field">
            <label>
              <Sprout size={16} /> {t.method}
            </label>

            <select
              value={farmingMethod}
              onChange={(event) => setFarmingMethod(event.target.value)}
            >
              <option value="General farming">{t.general}</option>
              <option value="Organic farming">{t.organic}</option>
              <option value="Conventional farming">{t.conventional}</option>
            </select>
          </div>

        </div>

        <button
          type="button"
          className="ft-generate-button"
          onClick={() => generateGuide()}
          disabled={loading || !searchText.trim()}
        >
          {loading ? (
            <LoaderCircle className="ft-spin" size={19} />
          ) : (
            <Sparkles size={19} />
          )}

          {t.generate}
        </button>

      </div>

      {/* EMPTY STATE */}

      {!guide && !loading && !error && (
        <div className="ft-empty">

          <div className="ft-empty-icon">
            <BookOpen size={42} />
          </div>

          <h2>Explore Any Crop</h2>

          <p>{t.empty}</p>

          <div className="ft-empty-crops">
            {popularCrops.map((crop) => (
              <button
                type="button"
                key={crop}
                onClick={() => {
                  setSearchText(crop);
                  generateGuide(crop);
                }}
              >
                {crop}
              </button>
            ))}
          </div>

        </div>
      )}

      {/* LOADING STATE */}

      {loading && (
        <div className="ft-loading-card">

          <div className="ft-loading-icon">
            <LoaderCircle className="ft-spin" size={42} />
          </div>

          <h2>{t.loading}</h2>

          <p>{t.loadingText}</p>

          <div className="ft-loading-bar">
            <div />
          </div>

          <span>
            <Sparkles size={15} />
            Powered by AgroSmart AI
          </span>

        </div>
      )}

      {/* ERROR STATE */}

      {error && !loading && (
        <div className="ft-error-card">

          <AlertCircle size={35} />

          <h2>{t.error}</h2>

          <p>{error}</p>

          <button
            type="button"
            onClick={() => generateGuide()}
          >
            <RefreshCw size={17} />
            {t.tryAgain}
          </button>

        </div>
      )}

      {/* AI GENERATED FARMING GUIDE */}

      {guide && !loading && (
        <div className="ft-ai-result">

          <div className="ft-result-header">

            <div className="ft-result-icon">
              <Sprout size={31} />
            </div>

            <div>
              <span className="ft-small-label">
                <Sparkles size={14} /> AGROSMART AI GENERATED
              </span>

              <h2>{cropName} Farming Guide</h2>

              <p>{t.result}</p>
            </div>

          </div>

          <div className="ft-result-meta">

            <span>
              <Leaf size={16} />
              {cropName}
            </span>

            <span>
              <Sparkles size={16} />
              {t.provider}: {provider}
            </span>

            <span>
              <Clock size={16} />
              AI generated
            </span>

          </div>

          <div className="ft-ai-content">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {guide}
            </ReactMarkdown>
          </div>

          <div className="ft-bottom-note">
            <Lightbulb size={22} />
            <p>{t.disclaimer}</p>
          </div>

          <button
            type="button"
            className="ft-new-search"
            onClick={resetGuide}
          >
            <Search size={18} />
            {t.newSearch}
          </button>

        </div>
      )}

    </div>
  );
}
