import { useState } from "react";
import {
  Leaf, Search, Bug, Sprout, Camera, BookOpen,
  Users, ShieldCheck, LayoutDashboard, Menu, X,
  LogOut, Globe, ChevronRight, Sun,
  ArrowUpRight, Send, LoaderCircle, Sparkles,
  Upload, Image as ImageIcon, Trash2
} from "lucide-react";
import FarmingTutorials from "./FarmingTutorials";
import "./FarmerDashboard.css";
import OrganicFarming from "./OrganicFarming";
import FarmerCommunity from "./FarmerCommunity";

const API = "http://localhost:5000/api/advisory/ask";
const SYMPTOM_API = "http://localhost:5000/api/advisory/symptom";
const PEST_API = "http://localhost:5000/api/advisory/pest";
const IMAGE_API = "http://localhost:5000/api/advisory/image";
const PESTICIDE_API = "http://localhost:5000/api/advisory/pesticide";

const modules = [
  {
    id: "crop",
    title: "Crop Search",
    description: "Discover crops, growing conditions, seasons and cultivation information.",
    icon: Sprout,
    number: "01",
    category: "CROP KNOWLEDGE"
  },
  {
    id: "symptom",
    title: "Symptom Search",
    description: "Explore crop symptoms and identify possible plant health problems.",
    icon: Search,
    number: "02",
    category: "PLANT HEALTH"
  },
  {
    id: "pest",
    title: "Pest Identification",
    description: "Learn about agricultural pests, their signs and crop damage.",
    icon: Bug,
    number: "03",
    category: "PEST MANAGEMENT"
  },
  {
    id: "image",
    title: "Image Recognition",
    description: "Use crop photographs to help investigate plant health problems.",
    icon: Camera,
    number: "04",
    category: "SMART TECHNOLOGY"
  },
  {
    id: "pesticide",
    title: "Pesticide Advisory",
    description: "Explore pesticide information, safe application and precautions.",
    icon: ShieldCheck,
    number: "05",
    category: "CROP PROTECTION"
  },
  {
    id: "organic",
    title: "Organic Farming",
    description: "Discover organic cultivation and biological pest management.",
    icon: Leaf,
    number: "06",
    category: "SUSTAINABLE FARMING"
  },
  {
    id: "tutorials",
    title: "Farming Tutorials",
    description: "Improve your farming knowledge with practical learning guides.",
    icon: BookOpen,
    number: "07",
    category: "LEARNING CENTRE"
  },
  {
    id: "community",
    title: "Farmer Community",
    description: "Connect with other farmers and exchange farming experiences.",
    icon: Users,
    number: "08",
    category: "COMMUNITY"
  }
];

const advisoryCard = {
  background: "#ffffff",
  border: "1px solid #e1e9df",
  borderRadius: "18px",
  padding: "24px",
  boxShadow: "0 8px 28px rgba(30,70,40,0.06)"
};

const fieldStyle = {
  width: "100%",
  padding: "13px 14px",
  border: "1px solid #dce6da",
  borderRadius: "9px",
  outline: "none",
  fontSize: "14px",
  color: "#183b2b",
  background: "#fff",
  boxSizing: "border-box"
};

const labelStyle = {
  display: "block",
  marginBottom: "8px",
  fontSize: "13px",
  fontWeight: "600",
  color: "#31543b"
};

// ==========================================
// FORMAT AI RESPONSE

// ==========================================


 // ==========================================
 // FORMAT AI RESPONSE
 // ==========================================

function getAnswerText(value) {
  if (typeof value === "string") return value;

  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }

  if (Array.isArray(value)) {
    return value.map(item => getAnswerText(item)).join("\n");
  }

  if (value && typeof value === "object") {
    if (typeof value.answer === "string") return value.answer;
    if (typeof value.text === "string") return value.text;
    if (typeof value.message === "string") return value.message;

    if (typeof value.content === "string") return value.content;

    if (Array.isArray(value.content)) {
      return value.content.map(item => getAnswerText(item)).join("\n");
    }

    if (value.candidates?.[0]?.content?.parts) {
      return value.candidates[0].content.parts
        .map(part => part.text || "")
        .filter(Boolean)
        .join("\n");
    }

    return JSON.stringify(value, null, 2);
  }

  return "No advisory information was returned.";
}

function formatInline(text) {
  return String(text).split(/(\*\*.*?\*\*)/g).map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    }
    return part;
  });
}

function renderAdvisory(answer) {
  const safeAnswer = getAnswerText(answer);
  const lines = safeAnswer.split("\n");
  const output = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i].trim();

    if (!line || /^[-*_]{3,}$/.test(line)) {
      i++;
      continue;
    }

    if (line.includes("|") && lines[i + 1]?.includes("|")) {
      const rows = [];

      while (i < lines.length && lines[i].trim().includes("|")) {
        const cells = lines[i]
          .trim()
          .replace(/^\||\|$/g, "")
          .split("|")
          .map(cell => cell.trim());

        const isSeparator = cells.every(cell =>
          /^:?-{2,}:?$/.test(cell)
        );

        if (!isSeparator) rows.push(cells);
        i++;
      }

      if (rows.length) {
        output.push(
          <div className="agro-report-table-wrap" key={`table-${i}`}>
            <table className="agro-report-table">
              <thead>
                <tr>
                  {rows[0].map((cell, index) => (
                    <th key={index}>{formatInline(cell)}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.slice(1).map((row, rowIndex) => (
                  <tr key={rowIndex}>
                    {row.map((cell, cellIndex) => (
                      <td key={cellIndex}>{formatInline(cell)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      }
      continue;
    }

    if (/^#{1,3}\s/.test(line)) {
      const level = line.match(/^#+/)[0].length;
      const heading = line.replace(/^#{1,3}\s*/, "");

      output.push(
        level === 1
          ? <h3 key={i}>{formatInline(heading)}</h3>
          : <h4 key={i}>{formatInline(heading)}</h4>
      );

      i++;
      continue;
    }

    if (/^[-*•]\s/.test(line)) {
      const items = [];

      while (i < lines.length && /^[-*•]\s/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*•]\s*/, ""));
        i++;
      }

      output.push(
        <ul key={`list-${i}`}>
          {items.map((item, index) => (
            <li key={index}>{formatInline(item)}</li>
          ))}
        </ul>
      );
      continue;
    }

    if (/^\d+[.)]\s/.test(line)) {
      const items = [];

      while (i < lines.length && /^\d+[.)]\s/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+[.)]\s*/, ""));
        i++;
      }

      output.push(
        <ol key={`numbered-${i}`}>
          {items.map((item, index) => (
            <li key={index}>{formatInline(item)}</li>
          ))}
        </ol>
      );
      continue;
    }

    const paragraph = [];

    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^#{1,3}\s/.test(lines[i].trim()) &&
      !/^[-*•]\s/.test(lines[i].trim()) &&
      !/^\d+[.)]\s/.test(lines[i].trim()) &&
      !/^[-*_]{3,}$/.test(lines[i].trim()) &&
      !(lines[i].includes("|") && lines[i + 1]?.includes("|"))
    ) {
      paragraph.push(lines[i].trim());
      i++;
    }

    if (paragraph.length) {
      output.push(
        <p key={`paragraph-${i}`}>
          {formatInline(paragraph.join(" "))}
        </p>
      );
    }
  }

  return output;
}


// ==========================================
// MAIN DASHBOARD
// ==========================================

export default function FarmerDashboard({ farmer, onLogout }) {
  const [active, setActive] = useState("dashboard");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [search, setSearch] = useState("");

  // CROP FORM
  const [crop, setCrop] = useState("");
  const [location, setLocation] = useState("");
  const [soilType, setSoilType] = useState("");
  const [season, setSeason] = useState("Kharif");
  const [language, setLanguage] = useState("English");
  const [question, setQuestion] = useState("");

  // CROP RESPONSE
  const [loading, setLoading] = useState(false);
  const [answer, setAnswer] = useState("");
  const [provider, setProvider] = useState("");
  const [error, setError] = useState("");

  // SYMPTOM RESPONSE
  const [symptomLoading, setSymptomLoading] = useState(false);
  const [symptomAnswer, setSymptomAnswer] = useState("");
  const [symptomProvider, setSymptomProvider] = useState("");
  const [symptomError, setSymptomError] = useState("");

  // PEST RESPONSE
  const [pestLoading, setPestLoading] = useState(false);
  const [pestAnswer, setPestAnswer] = useState("");
  const [pestProvider, setPestProvider] = useState("");
  const [pestError, setPestError] = useState("");

  // IMAGE RECOGNITION
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [imageLoading, setImageLoading] = useState(false);
  const [imageAnswer, setImageAnswer] = useState("");
  const [imageProvider, setImageProvider] = useState("");
  const [imageError, setImageError] = useState("");

  // PESTICIDE ADVISORY
  const [pesticideCrop, setPesticideCrop] = useState("Tomato");
  const [pesticidePest, setPesticidePest] = useState("");
  const [pesticideLocation, setPesticideLocation] = useState("");
  const [pesticideResponse, setPesticideResponse] = useState("");
  const [pesticideLoading, setPesticideLoading] = useState(false);
  const [pesticideError, setPesticideError] = useState("");

  const selectedModule = modules.find(item => item.id === active);

  const openModule = (id) => {
    setActive(id);
    setSearch("");
    setMobileMenu(false);

    setSymptomAnswer("");
    setSymptomError("");
    setSymptomProvider("");

    setPestAnswer("");
    setPestError("");
    setPestProvider("");

    setImageAnswer("");
    setImageError("");
    setImageProvider("");

    setPesticideResponse("");
    setPesticideError("");
  };

  const searchPlaceholder = {
    symptom: "Describe yellow leaves, spots, wilting...",
    pest: "Search aphids, whitefly, stem borer..."
  };

  // ======================================
  // CROP ADVISORY
  // ======================================

  const generateAdvisory = async (e) => {
    e.preventDefault();

    if (!crop.trim()) {
      setError("Please enter a crop name.");
      return;
    }

    setLoading(true);
    setError("");
    setAnswer("");
    setProvider("");

    const farmerQuestion = question.trim() ||
      `Give me a complete cultivation guide for ${crop}, including suitable growing conditions, irrigation, fertilizers, common pests, diseases and prevention methods.`;

    try {
      const response = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          crop: crop.trim(),
          location: location.trim() || "Not provided",
          soilType: soilType || "Not provided",
          season,
          language,
          question: farmerQuestion
        })
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.details || result.message ||
          "Unable to generate advisory. Please try again."
        );
      }

      setAnswer(
  getAnswerText(result.answer) || "No advisory was returned."
);

setSymptomAnswer(
  getAnswerText(result.answer) || "No analysis was returned."
);

setPestAnswer(
  getAnswerText(result.answer) || "No pest report was returned."
);

setImageAnswer(
  getAnswerText(result.answer) || "No analysis returned."
);

setPesticideResponse(
  getAnswerText(result.answer || result.message) ||
  "No pesticide advisory was returned."
);
      setProvider(result.provider || "AI");
    } catch (err) {
      console.error("Crop advisory error:", err);

      setError(
        err.message === "Failed to fetch"
          ? "Cannot connect to AgroSmart backend. Check whether your backend is running on port 5000."
          : err.message
      );
    } finally {
      setLoading(false);
    }
  };

  const resetAdvisory = () => {
    setAnswer("");
    setError("");
    setProvider("");
  };

  // ======================================
  // SYMPTOM SEARCH
  // ======================================

  const handleSymptomSearch = async () => {
    if (!search.trim()) {
      setSymptomError("Please describe the symptoms you are noticing.");
      setSymptomAnswer("");
      return;
    }

    setSymptomLoading(true);
    setSymptomError("");
    setSymptomAnswer("");
    setSymptomProvider("");

    try {
      const response = await fetch(SYMPTOM_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          crop: "Not specified",
          symptoms: search.trim(),
          location: location.trim() || "Not provided",
          language
        })
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to analyze the symptoms.");
      }

      setSymptomAnswer(result.answer || "No analysis was returned.");
      setSymptomProvider(result.provider || "AI");
    } catch (err) {
      console.error("Symptom search error:", err);

      setSymptomError(
        err.message === "Failed to fetch"
          ? "Cannot connect to AgroSmart backend. Make sure the backend is running on port 5000."
          : err.message
      );
    } finally {
      setSymptomLoading(false);
    }
  };

  // ======================================
  // PEST IDENTIFICATION
  // ======================================

  const handlePestSearch = async () => {
    if (!search.trim()) {
      setPestError("Please enter a pest name or description.");
      setPestAnswer("");
      return;
    }

    setPestLoading(true);
    setPestError("");
    setPestAnswer("");
    setPestProvider("");

    try {
      const response = await fetch(PEST_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pest: search.trim(),
          crop: "Not specified",
          location: location.trim() || "Not provided",
          language
        })
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to identify the pest.");
      }

      setPestAnswer(result.answer || "No pest report was returned.");
      setPestProvider(result.provider || "AI");
    } catch (err) {
      console.error("Pest identification error:", err);

      setPestError(
        err.message === "Failed to fetch"
          ? "Cannot connect to AgroSmart backend. Make sure the backend is running on port 5000."
          : err.message
      );
    } finally {
      setPestLoading(false);
    }
  };

  const resetPestSearch = () => {
    setSearch("");
    setPestAnswer("");
    setPestError("");
    setPestProvider("");
  };

  // ======================================
  // IMAGE RECOGNITION
  // ======================================

  const handleImageSelect = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setImageError("Please select a JPG, PNG or WEBP image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setImageError("Image size must be less than 5 MB.");
      event.target.value = "";
      return;
    }

    setSelectedImage(file);
    setImagePreview(URL.createObjectURL(file));
    setImageAnswer("");
    setImageProvider("");
    setImageError("");
  };

  const handleImageAnalysis = async () => {
    if (!selectedImage) {
      setImageError("Please upload a plant or pest photograph first.");
      return;
    }

    setImageLoading(true);
    setImageError("");
    setImageAnswer("");
    setImageProvider("");

    try {
      const formData = new FormData();

      formData.append("image", selectedImage);
      formData.append("crop", crop.trim() || "Not specified");
      formData.append("location", location.trim() || "Not provided");
      formData.append("language", language);

      const response = await fetch(IMAGE_API, {
        method: "POST",
        body: formData
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Image analysis failed.");
      }

      setImageAnswer(result.answer || "No analysis returned.");
      setImageProvider(result.provider || "Gemini Vision");
    } catch (err) {
      console.error("Image recognition error:", err);

      setImageError(
        err.message === "Failed to fetch"
          ? "Cannot connect to the AgroSmart backend. Check that it is running on port 5000."
          : err.message
      );
    } finally {
      setImageLoading(false);
    }
  };

  const resetImageAnalysis = () => {
    setSelectedImage(null);
    setImagePreview("");
    setImageAnswer("");
    setImageProvider("");
    setImageError("");
  };

  // ======================================
  // PESTICIDE ADVISORY
  // ======================================

  const handlePesticideSearch = async (e) => {
    e.preventDefault();

    if (!pesticideCrop.trim() || !pesticidePest.trim()) {
      setPesticideError("Please enter both crop and pest or disease.");
      return;
    }

    setPesticideLoading(true);
    setPesticideError("");
    setPesticideResponse("");

    try {
      const response = await fetch(PESTICIDE_API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          crop: pesticideCrop.trim(),
          pest: pesticidePest.trim(),
          location: pesticideLocation.trim() || "Not provided",
          language
        })
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to generate pesticide advisory.");
      }

      setPesticideResponse(result.answer || result.message);
    } catch (err) {
      console.error("Pesticide advisory error:", err);

      setPesticideError(
        err.message === "Failed to fetch"
          ? "Cannot connect to AgroSmart backend. Check whether the backend is running on port 5000."
          : err.message
      );
    } finally {
      setPesticideLoading(false);
    }
  };

  const resetPesticideSearch = () => {
    setPesticidePest("");
    setPesticideResponse("");
    setPesticideError("");
  };

  // ======================================
  // DASHBOARD UI
  // ======================================

  return (
    <div className="agro-dashboard">

      {/* SIDEBAR */}

      <aside className={`agro-sidebar ${mobileMenu ? "sidebar-open" : ""}`}>
        <div className="agro-brand">
          <div className="brand-symbol">
            <Leaf size={25} />
          </div>

          <div className="brand-text">
            <h2>AgroSmart<span>.</span></h2>
            <small>SMART FARMING PLATFORM</small>
          </div>

          <button
            className="sidebar-close"
            onClick={() => setMobileMenu(false)}
          >
            <X />
          </button>
        </div>

        <div className="sidebar-section">
          <p className="sidebar-label">WORKSPACE</p>

          <button
            className={`sidebar-link ${active === "dashboard" ? "active" : ""}`}
            onClick={() => openModule("dashboard")}
          >
            <LayoutDashboard />
            <span>Dashboard</span>
          </button>
        </div>

        <div className="sidebar-section">
          <p className="sidebar-label">AGRICULTURE SERVICES</p>

          {modules.map(item => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                className={`sidebar-link ${active === item.id ? "active" : ""}`}
                onClick={() => openModule(item.id)}
              >
                <Icon />
                <span>{item.title}</span>
                <ChevronRight className="sidebar-arrow" />
              </button>
            );
          })}
        </div>

        <div className="sidebar-bottom">
          <div className="sidebar-support">
            <Leaf size={19} />
            <p>Growing a better future through smarter farming.</p>
          </div>

          <button className="sidebar-link logout-link" onClick={onLogout}>
            <LogOut />
            <span>Logout</span>
          </button>
        </div>

        <div className="sidebar-version">
          AGROSMART • FARMER PORTAL
        </div>
      </aside>

      {mobileMenu && (
        <div
          className="sidebar-overlay"
          onClick={() => setMobileMenu(false)}
        />
      )}

      {/* MAIN AREA */}

      <main className="agro-main">

        {/* TOPBAR */}

        <header className="agro-topbar">
          <div className="topbar-left">
            <button
              className="mobile-menu-button"
              onClick={() => setMobileMenu(true)}
            >
              <Menu />
            </button>

            <div>
              <span className="topbar-overline">
                AGRICULTURAL INTELLIGENCE
              </span>

              <h3>
                {active === "dashboard"
                  ? "Farmer Workspace"
                  : selectedModule?.title}
              </h3>
            </div>
          </div>

          <div className="topbar-right">
            <div className="topbar-date">
              <Sun size={17} />
              <span>Growing Together</span>
            </div>

            <div className="topbar-user">
              <span className="user-avatar">👨‍🌾</span>
              <div>
                <strong>{farmer?.name || "Farmer"}</strong>
                <small>
                  <span className="verified-dot"></span>
                  Verified Farmer
                </small>
              </div>
            </div>
          </div>
        </header>

        {active === "dashboard" ? (

          <section className="dashboard-content">

            <div className="dashboard-hero">
              <div className="hero-overlay"></div>

              <div className="hero-content">
                <div className="hero-label">
                  <span className="hero-label-dot"></span>
                  YOUR SMART FARMING COMPANION
                </div>

                <h1>
                  Welcome back,<br />
                  <span>{farmer?.name || "Farmer"}!</span>
                </h1>

                <p>
                  Better knowledge. Healthier crops. Smarter decisions.
                  Explore the tools that help you grow with confidence.
                </p>

                <button
                  className="hero-button"
                  onClick={() => openModule("crop")}
                >
                  Explore Agriculture Tools
                  <ArrowUpRight size={17} />
                </button>
              </div>

              <div className="hero-bottom-note">
                <Leaf size={17} />
                <span>
                  Empowering farmers through knowledge and technology
                </span>
              </div>

              <div className="hero-decoration">
                <Sprout size={100} strokeWidth={0.8} />
              </div>
            </div>

            <div className="section-intro">
              <div>
                <span className="section-overline">
                  DISCOVER YOUR POSSIBILITIES
                </span>
                <h2>Your Farming Toolkit</h2>
                <p>
                  Everything you need to explore smarter agricultural practices.
                </p>
              </div>

              <div className="tool-count">
                <span>08</span>
                <small>AGRICULTURE TOOLS</small>
              </div>
            </div>

            <div className="module-grid">
              {modules.map(item => {
                const Icon = item.icon;

                return (
                  <button
                    className="module-card"
                    key={item.id}
                    onClick={() => openModule(item.id)}
                  >
                    <div className="card-top">
                      <div className="module-icon">
                        <Icon />
                      </div>
                      <span className="card-number">{item.number}</span>
                    </div>

                    <span className="card-category">{item.category}</span>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>

                    <div className="module-explore">
                      <span>Explore service</span>
                      <ArrowUpRight size={17} />
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="dashboard-info">
              <div className="info-icon">
                <Globe size={25} />
              </div>

              <div className="info-text">
                <span>OUR VISION</span>
                <h3>
                  Knowledge for every farmer. A greener future for everyone.
                </h3>
                <p>
                  AgroSmart aims to make useful agricultural knowledge
                  accessible to farming communities around the world.
                </p>
              </div>

              <div className="info-decoration">
                <Sprout size={65} />
              </div>
            </div>

            <footer className="dashboard-footer">
              <span>© AgroSmart – Smart Farming Platform</span>
              <span>Growing Better. Farming Smarter. 🌱</span>
            </footer>

          </section>

        ) : (

          <section className="module-content">

            <button
              className="back-dashboard"
              onClick={() => openModule("dashboard")}
            >
              ← Back to Dashboard
            </button>

            <div className="module-page-heading">
              {selectedModule && (
                <>
                  <div className="module-icon large">
                    {(() => {
                      const Icon = selectedModule.icon;
                      return <Icon />;
                    })()}
                  </div>

                  <span className="card-category">
                    {selectedModule.category}
                  </span>

                  <h1>{selectedModule.title}</h1>
                  <p>{selectedModule.description}</p>
                </>
              )}
            </div>

            {/* CROP ADVISORY */}

            {active === "crop" ? (

              <div style={{ maxWidth: "1000px" }}>

                <div style={{
                  ...advisoryCard,
                  background: "linear-gradient(120deg, #edf7ed, #f8fbf5)",
                  marginBottom: "22px"
                }}>
                  <div style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    marginBottom: "12px"
                  }}>
                    <div style={{
                      width: "44px",
                      height: "44px",
                      borderRadius: "12px",
                      background: "#d9edda",
                      color: "#236b39",
                      display: "grid",
                      placeItems: "center"
                    }}>
                      <Sparkles size={23} />
                    </div>

                    <div>
                      <span style={{
                        fontSize: "11px",
                        fontWeight: "700",
                        color: "#498451",
                        letterSpacing: "1px"
                      }}>
                        POWERED BY AI
                      </span>

                      <h2 style={{
                        margin: "3px 0",
                        color: "#183b2b",
                        fontSize: "23px"
                      }}>
                        Smart Crop Advisory
                      </h2>
                    </div>
                  </div>

                  <p style={{
                    color: "#536b57",
                    fontSize: "14px",
                    lineHeight: "1.7",
                    margin: 0
                  }}>
                    Enter your crop name and get personalized farming
                    guidance, including cultivation, irrigation, nutrients,
                    pests and disease prevention.
                  </p>
                </div>

                <form
                  onSubmit={generateAdvisory}
                  style={{ ...advisoryCard, marginBottom: "22px" }}
                >
                  <h2 style={{
                    fontSize: "19px",
                    color: "#183b2b",
                    marginTop: 0,
                    marginBottom: "22px"
                  }}>
                    Enter Your Farming Details
                  </h2>

                  <div style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                    gap: "18px",
                    marginBottom: "18px"
                  }}>
                    <div>
                      <label style={labelStyle}>Crop Name *</label>
                      <input
                        style={fieldStyle}
                        value={crop}
                        onChange={e => setCrop(e.target.value)}
                        placeholder="Example: Rice, Tomato, Coconut"
                        required
                      />
                    </div>

                    <div>
                      <label style={labelStyle}>Location</label>
                      <input
                        style={fieldStyle}
                        value={location}
                        onChange={e => setLocation(e.target.value)}
                        placeholder="Example: Mangalore, Karnataka"
                      />
                    </div>

                    <div>
                      <label style={labelStyle}>Soil Type</label>
                      <select
                        style={fieldStyle}
                        value={soilType}
                        onChange={e => setSoilType(e.target.value)}
                      >
                        <option value="">Select soil type</option>
                        <option value="Clay soil">Clay soil</option>
                        <option value="Sandy soil">Sandy soil</option>
                        <option value="Loamy soil">Loamy soil</option>
                        <option value="Black soil">Black soil</option>
                        <option value="Red soil">Red soil</option>
                        <option value="Laterite soil">Laterite soil</option>
                        <option value="Alluvial soil">Alluvial soil</option>
                        <option value="Unknown">I don't know</option>
                      </select>
                    </div>

                    <div>
                      <label style={labelStyle}>Growing Season</label>
                      <select
                        style={fieldStyle}
                        value={season}
                        onChange={e => setSeason(e.target.value)}
                      >
                        <option value="Kharif">Kharif</option>
                        <option value="Rabi">Rabi</option>
                        <option value="Zaid">Zaid</option>
                        <option value="Year-round">Year-round</option>
                        <option value="Not sure">Not sure</option>
                      </select>
                    </div>

                    <div>
                      <label style={labelStyle}>Preferred Language</label>
                      <select
                        style={fieldStyle}
                        value={language}
                        onChange={e => setLanguage(e.target.value)}
                      >
                        <option value="English">English</option>
                        <option value="Kannada">Kannada</option>
                        <option value="Hindi">Hindi</option>
                        <option value="Tulu">Tulu</option>
                      </select>
                    </div>
                  </div>

                  <div style={{ marginBottom: "20px" }}>
                    <label style={labelStyle}>
                      What would you like to know? (Optional)
                    </label>

                    <textarea
                      style={{
                        ...fieldStyle,
                        minHeight: "105px",
                        resize: "vertical",
                        fontFamily: "inherit",
                        lineHeight: "1.6"
                      }}
                      value={question}
                      onChange={e => setQuestion(e.target.value)}
                      placeholder="Example: How can I improve crop growth? How do I prevent pests and diseases? Leave blank for a complete crop guide."
                    />
                  </div>

                  {error && (
                    <div style={{
                      background: "#fff0ed",
                      border: "1px solid #f0c7bd",
                      color: "#a33b29",
                      padding: "13px",
                      borderRadius: "9px",
                      marginBottom: "17px",
                      fontSize: "13px"
                    }}>
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    style={{
                      width: "100%",
                      border: "none",
                      borderRadius: "10px",
                      padding: "15px",
                      background: loading ? "#829a85" : "#236b39",
                      color: "#fff",
                      fontSize: "15px",
                      fontWeight: "700",
                      cursor: loading ? "not-allowed" : "pointer",
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      gap: "10px"
                    }}
                  >
                    {loading ? (
                      <>
                        <LoaderCircle size={19} />
                        Generating Your Advisory...
                      </>
                    ) : (
                      <>
                        <Send size={18} />
                        Generate AI Crop Advisory
                      </>
                    )}
                  </button>

                  <p style={{
                    fontSize: "11px",
                    color: "#7a897b",
                    textAlign: "center",
                    margin: "13px 0 0"
                  }}>
                    AI-generated information should be checked against
                    local agricultural guidance and approved product labels.
                  </p>
                </form>

                {answer && (
                  <div className="agro-report">
                    <div className="agro-report-header">
                      <span style={{
                        fontSize: "11px",
                        letterSpacing: "1.8px",
                        fontWeight: "700",
                        color: "#b9e3c2"
                      }}>
                        AGROSMART • AI AGRICULTURAL INTELLIGENCE
                      </span>

                      <h2>🌿 {crop} Farming Report</h2>
                      <p>Your personalized crop cultivation advisory</p>

                      <span style={{
                        display: "inline-block",
                        marginTop: "12px",
                        background: "rgba(255,255,255,0.15)",
                        border: "1px solid rgba(255,255,255,0.25)",
                        padding: "9px 14px",
                        borderRadius: "25px",
                        fontSize: "12px",
                        color: "white"
                      }}>
                        Generated by {provider}
                      </span>
                    </div>

                    <div style={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: "10px",
                      padding: "16px 25px",
                      background: "#f5faf3",
                      borderBottom: "1px solid #e4eee2"
                    }}>
                      {[
                        ["🌱 Crop", crop],
                        ["📍 Location", location || "Not provided"],
                        ["🌾 Soil", soilType || "Not provided"],
                        ["☀️ Season", season]
                      ].map(([label, value]) => (
                        <div key={label} style={{
                          background: "white",
                          border: "1px solid #e0eadf",
                          borderRadius: "8px",
                          padding: "9px 13px",
                          fontSize: "12px",
                          color: "#45634a"
                        }}>
                          <strong>{label}:</strong> {value}
                        </div>
                      ))}
                    </div>

                    <div className="agro-report-content">
                      {renderAdvisory(answer)}
                    </div>

                    <div className="agro-report-footer">
                      <p>
                        <ShieldCheck size={15} style={{
                          verticalAlign: "middle",
                          marginRight: "5px"
                        }} />
                        Verify agricultural and pesticide recommendations
                        with local experts and approved product labels.
                      </p>

                      <button
                        type="button"
                        className="agro-report-button"
                        onClick={resetAdvisory}
                      >
                        + Generate New Report
                      </button>
                    </div>
                  </div>
                )}
              </div>

            ) : active === "symptom" || active === "pest" ? (

              <div className="module-search-card">
                <span className="search-overline">
                  AGRICULTURE KNOWLEDGE
                </span>

                <h2>
                  {active === "symptom"
                    ? "What symptoms are you noticing?"
                    : "Which agricultural pest are you looking for?"}
                </h2>

                <p>
                  {active === "symptom"
                    ? "Describe the symptoms of your crop to receive an AI-powered preliminary plant health analysis."
                    : "Enter a pest name to explore its characteristics, affected crops, signs of damage and management options."}
                </p>

                <div className="search-input-wrapper">
                  <Search size={20} />

                  <input
                    value={search}
                    onChange={e => {
                      setSearch(e.target.value);
                      setSymptomError("");
                      setPestError("");
                    }}
                    onKeyDown={e => {
                      if (e.key === "Enter") {
                        e.preventDefault();

                        if (active === "symptom") {
                          handleSymptomSearch();
                        } else {
                          handlePestSearch();
                        }
                      }
                    }}
                    placeholder={searchPlaceholder[active]}
                  />
                </div>

                <button
                  type="button"
                  className="module-search-button"
                  onClick={
                    active === "symptom"
                      ? handleSymptomSearch
                      : handlePestSearch
                  }
                  disabled={
                    (active === "symptom" && symptomLoading) ||
                    (active === "pest" && pestLoading)
                  }
                >
                  {symptomLoading || pestLoading ? (
                    <>
                      <LoaderCircle size={18} />
                      {active === "symptom"
                        ? "Analyzing Symptoms..."
                        : "Identifying Pest..."}
                    </>
                  ) : (
                    <>
                      <Search size={18} />
                      {active === "symptom"
                        ? "Analyze Symptoms"
                        : "Identify Pest"}
                    </>
                  )}
                </button>

                <div className="search-note">
                  <ShieldCheck size={17} />
                  {active === "symptom"
                    ? "AI provides preliminary guidance. Confirm serious problems with an agricultural expert."
                    : "AI provides preliminary pest identification. Confirm important decisions with a local agricultural expert."}
                </div>

                {active === "symptom" && symptomError && (
                  <div style={{
                    marginTop: "18px",
                    padding: "14px",
                    background: "#fff0ed",
                    border: "1px solid #f0c7bd",
                    color: "#a33b29",
                    borderRadius: "10px",
                    fontSize: "14px"
                  }}>
                    {symptomError}
                  </div>
                )}

                {active === "pest" && pestError && (
                  <div style={{
                    marginTop: "18px",
                    padding: "14px",
                    background: "#fff0ed",
                    border: "1px solid #f0c7bd",
                    color: "#a33b29",
                    borderRadius: "10px",
                    fontSize: "14px"
                  }}>
                    {pestError}
                  </div>
                )}

                {active === "symptom" && symptomAnswer && (
                  <div className="agro-report" style={{ marginTop: "25px" }}>
                    <div className="agro-report-header">
                      <span style={{
                        fontSize: "11px",
                        letterSpacing: "1.5px",
                        fontWeight: "700",
                        color: "#b9e3c2"
                      }}>
                        AGROSMART • PLANT HEALTH INTELLIGENCE
                      </span>

                      <h2>🌿 Plant Health Analysis</h2>
                      <p>Preliminary analysis based on the symptoms you entered</p>

                      <span style={{
                        display: "inline-block",
                        marginTop: "12px",
                        background: "rgba(255,255,255,0.15)",
                        border: "1px solid rgba(255,255,255,0.25)",
                        padding: "8px 13px",
                        borderRadius: "25px",
                        fontSize: "12px",
                        color: "#fff"
                      }}>
                        Generated by {symptomProvider}
                      </span>
                    </div>

                    <div style={{
                      padding: "15px 22px",
                      background: "#f5faf3",
                      borderBottom: "1px solid #e4eee2"
                    }}>
                      <strong style={{ color: "#31543b", fontSize: "13px" }}>
                        Symptoms reported:
                      </strong>

                      <p style={{
                        color: "#536b57",
                        fontSize: "14px",
                        lineHeight: "1.6",
                        margin: "7px 0 0"
                      }}>
                        {search}
                      </p>
                    </div>

                    <div className="agro-report-content">
                      {renderAdvisory(symptomAnswer)}
                    </div>

                    <div className="agro-report-footer">
                      <p>
                        <ShieldCheck size={15} style={{
                          verticalAlign: "middle",
                          marginRight: "5px"
                        }} />
                        This is an AI-generated preliminary assessment,
                        not a confirmed plant disease diagnosis.
                      </p>

                      <button
                        type="button"
                        className="agro-report-button"
                        onClick={() => {
                          setSearch("");
                          setSymptomAnswer("");
                          setSymptomError("");
                          setSymptomProvider("");
                        }}
                      >
                        + New Symptom Search
                      </button>
                    </div>
                  </div>
                )}

                {active === "pest" && pestAnswer && (
                  <div className="agro-report" style={{ marginTop: "25px" }}>
                    <div className="agro-report-header">
                      <span style={{
                        fontSize: "11px",
                        letterSpacing: "1.5px",
                        fontWeight: "700",
                        color: "#b9e3c2"
                      }}>
                        AGROSMART • PEST MANAGEMENT INTELLIGENCE
                      </span>

                      <h2>🐛 Pest Identification Report</h2>
                      <p>Agricultural pest information and management guidance</p>

                      <span style={{
                        display: "inline-block",
                        marginTop: "12px",
                        background: "rgba(255,255,255,0.15)",
                        border: "1px solid rgba(255,255,255,0.25)",
                        padding: "8px 13px",
                        borderRadius: "25px",
                        fontSize: "12px",
                        color: "#fff"
                      }}>
                        Generated by {pestProvider}
                      </span>
                    </div>

                    <div style={{
                      padding: "15px 22px",
                      background: "#f5faf3",
                      borderBottom: "1px solid #e4eee2"
                    }}>
                      <strong style={{ color: "#31543b", fontSize: "13px" }}>
                        Pest searched:
                      </strong>

                      <p style={{
                        color: "#536b57",
                        fontSize: "14px",
                        lineHeight: "1.6",
                        margin: "7px 0 0"
                      }}>
                        {search}
                      </p>

                      <p style={{
                        color: "#536b57",
                        fontSize: "12px",
                        margin: "7px 0 0"
                      }}>
                        Location: {location || "Not provided"}
                      </p>
                    </div>

                    <div className="agro-report-content">
                      {renderAdvisory(pestAnswer)}
                    </div>

                    <div className="agro-report-footer">
                      <p>
                        <ShieldCheck size={15} style={{
                          verticalAlign: "middle",
                          marginRight: "5px"
                        }} />
                        Confirm pest identification with an agricultural expert.
                        Follow locally approved product labels for any chemical treatment.
                      </p>

                      <button
                        type="button"
                        className="agro-report-button"
                        onClick={resetPestSearch}
                      >
                        + New Pest Search
                      </button>
                    </div>
                  </div>
                )}
              </div>

            ) : active === "image" ? (

              <div style={{ maxWidth: "1000px" }}>

                <div style={{
                  ...advisoryCard,
                  background: "linear-gradient(120deg, #edf7ed, #f8fbf5)",
                  marginBottom: "22px"
                }}>
                  <div style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    marginBottom: "12px"
                  }}>
                    <div style={{
                      width: "46px",
                      height: "46px",
                      borderRadius: "12px",
                      background: "#d9edda",
                      color: "#236b39",
                      display: "grid",
                      placeItems: "center"
                    }}>
                      <Camera size={24} />
                    </div>

                    <div>
                      <span style={{
                        fontSize: "11px",
                        fontWeight: "700",
                        color: "#498451",
                        letterSpacing: "1px"
                      }}>
                        AI IMAGE TECHNOLOGY
                      </span>

                      <h2 style={{
                        margin: "3px 0",
                        color: "#183b2b",
                        fontSize: "23px"
                      }}>
                        Smart Plant Image Analysis
                      </h2>
                    </div>
                  </div>

                  <p style={{
                    color: "#536b57",
                    fontSize: "14px",
                    lineHeight: "1.7",
                    margin: 0
                  }}>
                    Upload a clear photograph of your crop, leaf, insect or
                    damaged plant. Our AI will examine visible signs and
                    provide a preliminary assessment with possible causes
                    and management guidance.
                  </p>
                </div>

                <div style={{
                  ...advisoryCard,
                  marginBottom: "22px"
                }}>

                  <h2 style={{
                    color: "#183b2b",
                    fontSize: "19px",
                    marginTop: 0
                  }}>
                    Upload Your Plant Photograph
                  </h2>

                  <p style={{
                    color: "#687d6b",
                    fontSize: "13px",
                    lineHeight: "1.6"
                  }}>
                    For better results, take a clear photograph in good
                    natural light. Include the affected leaves or damaged
                    area in the picture.
                  </p>

                  {!imagePreview ? (
                    <label
                      htmlFor="agro-image-upload"
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "13px",
                        minHeight: "220px",
                        padding: "25px",
                        border: "2px dashed #b7cdb8",
                        borderRadius: "15px",
                        background: "#f8fbf6",
                        cursor: "pointer",
                        textAlign: "center"
                      }}
                    >
                      <div style={{
                        width: "60px",
                        height: "60px",
                        borderRadius: "50%",
                        background: "#e3f0e2",
                        color: "#236b39",
                        display: "grid",
                        placeItems: "center"
                      }}>
                        <Upload size={27} />
                      </div>

                      <strong style={{
                        color: "#31543b",
                        fontSize: "15px"
                      }}>
                        Click to upload your image
                      </strong>

                      <span style={{
                        color: "#829184",
                        fontSize: "12px"
                      }}>
                        JPG, PNG or WEBP • Maximum 5 MB
                      </span>

                      <input
                        id="agro-image-upload"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleImageSelect}
                        style={{ display: "none" }}
                      />
                    </label>
                  ) : (
                    <div style={{
                      border: "1px solid #dce8db",
                      borderRadius: "14px",
                      padding: "15px",
                      background: "#f8fbf6"
                    }}>
                      <div style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: "10px",
                        flexWrap: "wrap",
                        marginBottom: "13px"
                      }}>
                        <strong style={{
                          color: "#31543b",
                          fontSize: "14px"
                        }}>
                          <ImageIcon
                            size={17}
                            style={{ verticalAlign: "middle", marginRight: "7px" }}
                          />
                          Selected Photograph
                        </strong>

                        <button
                          type="button"
                          onClick={resetImageAnalysis}
                          style={{
                            border: "1px solid #edc9c3",
                            background: "#fff4f1",
                            color: "#a33b29",
                            borderRadius: "8px",
                            padding: "8px 12px",
                            display: "flex",
                            alignItems: "center",
                            gap: "6px",
                            cursor: "pointer",
                            fontSize: "12px"
                          }}
                        >
                          <Trash2 size={15} />
                          Remove Image
                        </button>
                      </div>

                      <img
                        src={imagePreview}
                        alt="Selected crop for AI analysis"
                        style={{
                          display: "block",
                          width: "100%",
                          maxHeight: "350px",
                          objectFit: "contain",
                          borderRadius: "10px",
                          background: "#eaf0e8"
                        }}
                      />

                      <p style={{
                        color: "#647b67",
                        fontSize: "12px",
                        margin: "12px 0 0",
                        overflowWrap: "anywhere"
                      }}>
                        {selectedImage?.name}
                      </p>
                    </div>
                  )}

                  <div style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                    gap: "15px",
                    marginTop: "20px"
                  }}>
                    <div>
                      <label style={labelStyle}>Crop Name (Optional)</label>
                      <input
                        style={fieldStyle}
                        value={crop}
                        onChange={e => setCrop(e.target.value)}
                        placeholder="Example: Rice, Tomato, Coconut"
                      />
                    </div>

                    <div>
                      <label style={labelStyle}>Location</label>
                      <input
                        style={fieldStyle}
                        value={location}
                        onChange={e => setLocation(e.target.value)}
                        placeholder="Example: Mangalore, Karnataka"
                      />
                    </div>

                    <div>
                      <label style={labelStyle}>Report Language</label>
                      <select
                        style={fieldStyle}
                        value={language}
                        onChange={e => setLanguage(e.target.value)}
                      >
                        <option value="English">English</option>
                        <option value="Kannada">Kannada</option>
                        <option value="Hindi">Hindi</option>
                        <option value="Tulu">Tulu</option>
                      </select>
                    </div>
                  </div>

                  {imageError && (
                    <div style={{
                      marginTop: "17px",
                      padding: "13px",
                      background: "#fff0ed",
                      border: "1px solid #f0c7bd",
                      color: "#a33b29",
                      borderRadius: "9px",
                      fontSize: "13px"
                    }}>
                      {imageError}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleImageAnalysis}
                    disabled={imageLoading || !selectedImage}
                    style={{
                      width: "100%",
                      marginTop: "20px",
                      border: "none",
                      borderRadius: "10px",
                      padding: "15px",
                      background: imageLoading || !selectedImage
                        ? "#829a85"
                        : "#236b39",
                      color: "#fff",
                      fontSize: "15px",
                      fontWeight: "700",
                      cursor: imageLoading || !selectedImage
                        ? "not-allowed"
                        : "pointer",
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      gap: "10px"
                    }}
                  >
                    {imageLoading ? (
                      <>
                        <LoaderCircle size={19} />
                        Analyzing Your Photograph...
                      </>
                    ) : (
                      <>
                        <Sparkles size={19} />
                        Analyze Image with AI
                      </>
                    )}
                  </button>

                  <p style={{
                    fontSize: "11px",
                    color: "#7a897b",
                    textAlign: "center",
                    lineHeight: "1.6",
                    margin: "13px 0 0"
                  }}>
                    Image analysis is preliminary. AI may not identify
                    every pest or disease correctly. Confirm important
                    decisions with a local agricultural expert.
                  </p>
                </div>

                {imageAnswer && (
                  <div className="agro-report">

                    <div className="agro-report-header">
                      <span style={{
                        fontSize: "11px",
                        letterSpacing: "1.8px",
                        fontWeight: "700",
                        color: "#b9e3c2"
                      }}>
                        AGROSMART • AI IMAGE INTELLIGENCE
                      </span>

                      <h2>📸 Plant Image Analysis Report</h2>

                      <p>
                        Preliminary visual assessment of your uploaded photograph
                      </p>

                      <span style={{
                        display: "inline-block",
                        marginTop: "12px",
                        background: "rgba(255,255,255,0.15)",
                        border: "1px solid rgba(255,255,255,0.25)",
                        padding: "9px 14px",
                        borderRadius: "25px",
                        fontSize: "12px",
                        color: "white"
                      }}>
                        Generated by {imageProvider}
                      </span>
                    </div>

                    <div style={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: "10px",
                      padding: "16px 25px",
                      background: "#f5faf3",
                      borderBottom: "1px solid #e4eee2"
                    }}>
                      <div style={{
                        background: "white",
                        border: "1px solid #e0eadf",
                        borderRadius: "8px",
                        padding: "9px 13px",
                        fontSize: "12px",
                        color: "#45634a"
                      }}>
                        <strong>Crop:</strong> {crop || "Not specified"}
                      </div>

                      <div style={{
                        background: "white",
                        border: "1px solid #e0eadf",
                        borderRadius: "8px",
                        padding: "9px 13px",
                        fontSize: "12px",
                        color: "#45634a"
                      }}>
                        <strong>Location:</strong> {location || "Not provided"}
                      </div>

                      <div style={{
                        background: "white",
                        border: "1px solid #e0eadf",
                        borderRadius: "8px",
                        padding: "9px 13px",
                        fontSize: "12px",
                        color: "#45634a"
                      }}>
                        <strong>Language:</strong> {language}
                      </div>
                    </div>

                    <div className="agro-report-content">
                      {renderAdvisory(imageAnswer)}
                    </div>

                    <div className="agro-report-footer">
                      <p>
                        <ShieldCheck size={15} style={{
                          verticalAlign: "middle",
                          marginRight: "5px"
                        }} />
                        This is a preliminary AI visual assessment, not
                        a confirmed diagnosis. Verify with an agricultural
                        expert before taking treatment decisions.
                      </p>

                      <button
                        type="button"
                        className="agro-report-button"
                        onClick={resetImageAnalysis}
                      >
                        + Analyze Another Image
                      </button>
                    </div>
                  </div>
                )}
              </div>

            ) : active === "pesticide" ? (

              /* ======================================
                 PESTICIDE ADVISORY MODULE
              ====================================== */

              <div style={{ maxWidth: "1000px" }}>

                <div style={{
                  ...advisoryCard,
                  background: "linear-gradient(120deg, #edf7ed, #f8fbf5)",
                  marginBottom: "22px"
                }}>
                  <div style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    marginBottom: "12px"}}>
                    <div style={{
                      width: "46px",
                      height: "46px",
                      borderRadius: "12px",
                      background: "#d9edda",
                      color: "#236b39",
                      display: "grid",
                      placeItems: "center"
                    }}>
                      <ShieldCheck size={24} />
                    </div>

                    <div>
                      <span style={{
                        fontSize: "11px",
                        fontWeight: "700",
                        color: "#498451",
                        letterSpacing: "1px"
                      }}>
                        FARMER SAFETY FIRST
                      </span>

                      <h2 style={{
                        margin: "3px 0",
                        color: "#183b2b",
                        fontSize: "23px"
                      }}>
                        Smart Pesticide Advisory
                      </h2>
                    </div>
                  </div>

                  <p style={{
                    color: "#536b57",
                    fontSize: "14px",
                    lineHeight: "1.7",
                    margin: 0
                  }}>
                    Describe your crop and pest problem to receive
                    preliminary integrated pest management guidance,
                    including prevention and non-chemical management options.
                  </p>
                </div>

                <form
                  onSubmit={handlePesticideSearch}
                  style={{ ...advisoryCard, marginBottom: "22px" }}
                >
                  <h2 style={{
                    fontSize: "19px",
                    color: "#183b2b",
                    marginTop: 0,
                    marginBottom: "20px"
                  }}>
                    Enter Crop Protection Details
                  </h2>

                  <div style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                    gap: "18px",
                    marginBottom: "18px"
                  }}>
                    <div>
                      <label style={labelStyle}>Crop Name *</label>
                      <input
                        style={fieldStyle}
                        value={pesticideCrop}
                        onChange={e => setPesticideCrop(e.target.value)}
                        placeholder="Example: Rice, Tomato, Coconut"
                        required
                      />
                    </div>

                    <div>
                      <label style={labelStyle}>Pest or Disease *</label>
                      <input
                        style={fieldStyle}
                        value={pesticidePest}
                        onChange={e => setPesticidePest(e.target.value)}
                        placeholder="Example: Whitefly, Leaf spot"
                        required
                      />
                    </div>

                    <div>
                      <label style={labelStyle}>Farm Location</label>
                      <input
                        style={fieldStyle}
                        value={pesticideLocation}
                        onChange={e => setPesticideLocation(e.target.value)}
                        placeholder="Example: Mangalore, Karnataka"
                      />
                    </div>

                    <div>
                      <label style={labelStyle}>Preferred Language</label>
                      <select
                        style={fieldStyle}
                        value={language}
                        onChange={e => setLanguage(e.target.value)}
                      >
                        <option value="English">English</option>
                        <option value="Kannada">Kannada</option>
                        <option value="Hindi">Hindi</option>
                        <option value="Tulu">Tulu</option>
                      </select>
                    </div>
                  </div>

                  {pesticideError && (
                    <div style={{
                      background: "#fff0ed",
                      border: "1px solid #f0c7bd",
                      color: "#a33b29",
                      padding: "13px",
                      borderRadius: "9px",
                      marginBottom: "17px",
                      fontSize: "13px"
                    }}>
                      {pesticideError}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={pesticideLoading}
                    style={{
                      width: "100%",
                      border: "none",
                      borderRadius: "10px",
                      padding: "15px",
                      background: pesticideLoading ? "#829a85" : "#236b39",
                      color: "#fff",
                      fontSize: "15px",
                      fontWeight: "700",
                      cursor: pesticideLoading ? "not-allowed" : "pointer",
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      gap: "10px"
                    }}
                  >
                    {pesticideLoading ? (
                      <>
                        <LoaderCircle size={19} />
                        Preparing Safe Advisory...
                      </>
                    ) : (
                      <>
                        <Search size={18} />
                        Get Pesticide Advisory
                      </>
                    )}
                  </button>

                  <div style={{
                    marginTop: "18px",
                    padding: "14px",
                    background: "#fff8e8",
                    border: "1px solid #f0dfb5",
                    borderRadius: "10px",
                    color: "#75591f",
                    fontSize: "12px",
                    lineHeight: "1.7"
                  }}>
                    <strong>Important safety notice</strong>
                    <p style={{ margin: "5px 0 0" }}>
                      AgroSmart currently provides general IPM guidance.
                      Product-specific pesticide recommendations are not
                      available until official registration and approved
                      label information can be verified. Never use a
                      pesticide based only on an AI-generated suggestion.
                    </p>
                  </div>
                </form>

                {pesticideResponse && (
                  <div className="agro-report">

                    <div className="agro-report-header">
                      <span style={{
                        fontSize: "11px",
                        letterSpacing: "1.8px",
                        fontWeight: "700",
                        color: "#b9e3c2"
                      }}>
                        AGROSMART • CROP PROTECTION
                      </span>

                      <h2>🛡️ Crop Protection Advisory</h2>

                      <p>
                        Preliminary integrated pest management guidance
                      </p>
                    </div>

                    <div style={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: "10px",
                      padding: "16px 25px",
                      background: "#f5faf3",
                      borderBottom: "1px solid #e4eee2"
                    }}>
                      <div style={{
                        background: "white",
                        border: "1px solid #e0eadf",
                        borderRadius: "8px",
                        padding: "9px 13px",
                        fontSize: "12px",
                        color: "#45634a"
                      }}>
                        <strong>Crop:</strong> {pesticideCrop}
                      </div>

                      <div style={{
                        background: "white",
                        border: "1px solid #e0eadf",
                        borderRadius: "8px",
                        padding: "9px 13px",
                        fontSize: "12px",
                        color: "#45634a"
                      }}>
                        <strong>Pest/Disease:</strong> {pesticidePest}
                      </div>

                      <div style={{
                        background: "white",
                        border: "1px solid #e0eadf",
                        borderRadius: "8px",
                        padding: "9px 13px",
                        fontSize: "12px",
                        color: "#45634a"
                      }}>
                        <strong>Location:</strong> {pesticideLocation || "Not provided"}
                      </div>
                    </div>

                    <div className="agro-report-content">
                      {renderAdvisory(pesticideResponse)}
                    </div>

                    <div style={{
                      padding: "16px 22px",
                      background: "#fff8e8",
                      borderTop: "1px solid #f0dfb5",
                      color: "#75591f",
                      fontSize: "13px",
                      lineHeight: "1.7"
                    }}>
                      <strong>
                        <ShieldCheck
                          size={16}
                          style={{ verticalAlign: "middle", marginRight: "6px" }}
                        />
                        Product verification status
                      </strong>
                      <p style={{ margin: "6px 0 0" }}>
                        No product-specific pesticide recommendation is
                        verified by this feature yet. Consult your local
                        agriculture officer or KVK before chemical treatment.
                      </p>
                    </div>

                    <div className="agro-report-footer">
                      <p>
                        This AI-generated guidance is preliminary.
                        Follow official agricultural advice and approved
                        product labels.
                      </p>

                      <button
                        type="button"
                        className="agro-report-button"
                        onClick={resetPesticideSearch}
                      >
                        + New Pesticide Search
                      </button>
                    </div>
                  </div>
                )}
              </div>

          ) : active === "organic" ? (

  <OrganicFarming />
) : active === "tutorials" ? (
  <FarmingTutorials />
) : active === "community" ? (
  <FarmerCommunity farmer={farmer} />
) : (

  /* OTHER MODULES */
              /* OTHER MODULES */

              <div className="module-search-card coming-soon">
                <div className="coming-icon">
                  {selectedModule && (() => {
                    const Icon = selectedModule.icon;
                    return <Icon size={35} />;
                  })()}
                </div>

                <span className="search-overline">
                  COMING IN THE NEXT DEVELOPMENT PHASE
                </span>

                <h2>{selectedModule?.title}</h2>

                <p>
                  This service is part of the AgroSmart platform.
                  We will build its features and connect the required
                  database and services step by step.
                </p>

                <button
                  className="back-dashboard"
                  onClick={() => openModule("dashboard")}
                >
                  Return to Dashboard
                </button>
              </div>
            )}

          </section>
        )}

      </main>
    </div>
  );
}