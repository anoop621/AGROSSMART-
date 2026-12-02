
import { useState } from "react";
import "./App.css";
import FarmerDashboard from "./FarmerDashboard";

const API = "http://localhost:5000/api/auth";

const features = [
  { icon: "🌾", title: "Crop Advisory", description: "Get helpful guidance for your crops." },
  { icon: "🐛", title: "Pest Identification", description: "Understand common crop pests." },
  { icon: "📷", title: "Image Recognition", description: "Use crop images to explore problems." },
  { icon: "🧪", title: "Pesticide Advisory", description: "Learn about responsible pesticide use." },
  { icon: "🌱", title: "Organic Farming", description: "Explore natural farming practices." },
  { icon: "📚", title: "Farming Tutorials", description: "Build your farming knowledge." },
  { icon: "🔎", title: "Symptom Search", description: "Explore symptoms affecting crops." },
  { icon: "👨‍🌾", title: "Farmer Community", description: "Connect and share farming knowledge." },
];

function App() {
  const [page, setPage] = useState("home");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [farmer, setFarmer] = useState(null);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    village: "",
    password: "",
    otp: "",
    newPassword: "",
    confirmPassword: "",
  });

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const changePage = (nextPage) => {
    setMessage("");
    setError("");
    setPage(nextPage);
  };

  const request = async (endpoint, data) => {
    const response = await fetch(`${API}/${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(
        result.message || result.error || "Something went wrong. Please try again."
      );
    }

    return result;
  };

  const runRequest = async (callback) => {
    setLoading(true);
    setMessage("");
    setError("");

    try {
      await callback();
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (event) => {
    event.preventDefault();

    if (form.password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    await runRequest(async () => {
      await request("register", {
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        village: form.village.trim(),
        password: form.password,
      });

      await request("send-otp", { email: form.email.trim() });

      setMessage("Registration successful. Please check your email for the OTP.");
      setPage("verify");
    });
  };

  const handleVerifyOTP = async (event) => {
    event.preventDefault();

    await runRequest(async () => {
      await request("verify-otp", {
        email: form.email.trim(),
        otp: form.otp.trim(),
      });

      setMessage("Email verified successfully. You can now log in.");
      setForm((previous) => ({ ...previous, otp: "", password: "" }));
      setPage("login");
    });
  };

  const handleResendOTP = async () => {
    await runRequest(async () => {
      await request("send-otp", { email: form.email.trim() });
      setMessage("A new OTP has been sent to your email.");
    });
  };

  const handleLogin = async (event) => {
    event.preventDefault();

    await runRequest(async () => {
      const result = await request("login", {
        phone: form.phone.trim(),
        password: form.password,
      });

      if (result.token) {
        sessionStorage.setItem("agrosmartToken", result.token);
      }

      setFarmer(result.farmer || null);
      setPage("dashboard");
    });
  };

  const handleForgotPassword = async (event) => {
    event.preventDefault();

    await runRequest(async () => {
      await request("forgot-password", { email: form.email.trim() });
      setMessage("If the account exists, a password reset OTP has been sent.");
      setPage("resetPassword");
    });
  };

  const handleResetPassword = async (event) => {
    event.preventDefault();

    if (form.newPassword.length < 6) {
      setError("New password must contain at least 6 characters.");
      return;
    }

    if (form.newPassword !== form.confirmPassword) {
      setError("The passwords do not match.");
      return;
    }

    await runRequest(async () => {
      await request("reset-password", {
        email: form.email.trim(),
        otp: form.otp.trim(),
        newPassword: form.newPassword,
      });

      setForm((previous) => ({
        ...previous,
        otp: "",
        password: "",
        newPassword: "",
        confirmPassword: "",
      }));

      setMessage("Password changed successfully. Please log in.");
      setPage("login");
    });
  };

  const handleLogout = () => {
    sessionStorage.removeItem("agrosmartToken");
    setFarmer(null);
    setForm({
      name: "",
      email: "",
      phone: "",
      village: "",
      password: "",
      otp: "",
      newPassword: "",
      confirmPassword: "",
    });
    changePage("home");
  };

  const renderHome = () => (
    <main className="welcome-page">
      <div className="welcome-glow glow-one" />
      <div className="welcome-glow glow-two" />

      <nav className="welcome-nav">
        <button className="nav-brand" onClick={() => changePage("home")}>
          <span className="nav-brand-icon">🌿</span>
          <span>Agro<span className="brand-gold">Smart</span></span>
        </button>

        <div className="nav-actions">
          <button className="nav-login" onClick={() => changePage("login")}>
            Login
          </button>
          <button className="nav-register" onClick={() => changePage("register")}>
            Register <span>↗</span>
          </button>
        </div>
      </nav>

      <section className="welcome-hero">
        <div className="hero-logo-wrap">
          <div className="logo-orbit orbit-one" />
          <div className="logo-orbit orbit-two" />
          <div className="hero-logo">
            <svg viewBox="0 0 120 120" role="img" aria-label="AgroSmart leaf logo">
              <path
                d="M60 99 C60 70 57 43 60 18"
                fill="none"
                stroke="#f0d99a"
                strokeWidth="5"
                strokeLinecap="round"
              />
              <path
                d="M59 65 C28 68 16 48 21 23 C45 24 64 39 59 65Z"
                fill="#a9d58d"
              />
              <path
                d="M61 48 C60 20 81 8 105 13 C106 39 88 57 61 48Z"
                fill="#d6e9b5"
              />
              <path
                d="M60 89 C35 91 24 77 27 58 C48 57 62 70 60 89Z"
                fill="#75b96c"
              />
              <path
                d="M60 99 C60 70 57 43 60 18"
                fill="none"
                stroke="#315f3c"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>

        <p className="hero-eyebrow">
          <span /> SMART FARMING · BETTER FUTURE <span />
        </p>

        <h1 className="hero-title">
          Welcome to <span>AgroSmart</span>
        </h1>

        <p className="hero-description">
          Growing a smarter tomorrow with technology, knowledge
          <br className="desktop-break" /> and better farming decisions.
        </p>

        <div className="hero-actions">
          <button className="hero-primary" onClick={() => changePage("login")}>
            Login to your account <span>→</span>
          </button>
          <button className="hero-secondary" onClick={() => changePage("register")}>
            Create farmer account
          </button>
        </div>

        <div className="hero-trust">
          <span>✦</span> Knowledge for farmers. Technology for tomorrow.
        </div>
      </section>

      <section className="features-section">
        <div className="features-heading">
          <p>EXPLORE AGROSMART</p>
          <h2>Everything you need to grow better</h2>
        </div>

        <div className="features-grid">
          {features.map((feature) => (
            <button
              className="feature-card"
              key={feature.title}
              onClick={() => changePage("login")}
            >
              <span className="feature-icon">{feature.icon}</span>
              <span className="feature-title">{feature.title}</span>
              <span className="feature-description">{feature.description}</span>
              <span className="feature-arrow">↗</span>
            </button>
          ))}
        </div>
      </section>

      <footer className="welcome-footer">
        <span className="footer-brand">🌿 AgroSmart</span>
        <span>AgroSmart Community · Smart Farmer Advisory Platform</span>
        <span>Growing knowledge. Supporting farmers.</span>
      </footer>
    </main>
  );

  const renderRegister = () => (
    <AuthCard
      eyebrow="JOIN OUR FARMING COMMUNITY"
      title="Create your account"
      description="Start your journey towards smarter farming."
      onBack={() => changePage("home")}
    >
      <form onSubmit={handleRegister} className="auth-form">
        <label>Full name</label>
        <input name="name" value={form.name} onChange={updateField} placeholder="Enter your full name" required />

        <label>Email address</label>
        <input name="email" type="email" value={form.email} onChange={updateField} placeholder="Enter your email" required />

        <label>Mobile number</label>
        <input name="phone" type="tel" value={form.phone} onChange={updateField} placeholder="Enter your phone number" required />

        <label>Village / Location</label>
        <input name="village" value={form.village} onChange={updateField} placeholder="Enter your village" required />

        <label>Create password</label>
        <input name="password" type="password" value={form.password} onChange={updateField} placeholder="Minimum 6 characters" required minLength={6} />

        <button className="auth-submit" type="submit" disabled={loading}>
          {loading ? "Creating account..." : "Create account →"}
        </button>
      </form>
      <p className="auth-switch">
        Already have an account?{" "}
        <button onClick={() => changePage("login")}>Login</button>
      </p>
    </AuthCard>
  );

  const renderLogin = () => (
    <AuthCard
      eyebrow="WELCOME BACK"
      title="Login to AgroSmart"
      description="Your farming dashboard is waiting for you."
      onBack={() => changePage("home")}
    >
      <form onSubmit={handleLogin} className="auth-form">
        <label>Mobile number</label>
        <input name="phone" type="tel" value={form.phone} onChange={updateField} placeholder="Enter your registered phone number" required />

        <label>Password</label>
        <input name="password" type="password" value={form.password} onChange={updateField} placeholder="Enter your password" required />

        <div className="forgot-row">
          <button type="button" onClick={() => changePage("forgotPassword")}>
            Forgot password?
          </button>
        </div>

        <button className="auth-submit" type="submit" disabled={loading}>
          {loading ? "Logging in..." : "Login to dashboard →"}
        </button>
      </form>
      <p className="auth-switch">
        New to AgroSmart?{" "}
        <button onClick={() => changePage("register")}>Create account</button>
      </p>
    </AuthCard>
  );

  const renderVerify = () => (
    <AuthCard
      eyebrow="EMAIL VERIFICATION"
      title="Verify your email"
      description={`Enter the OTP sent to ${form.email}.`}
      onBack={() => changePage("register")}
    >
      <form onSubmit={handleVerifyOTP} className="auth-form">
        <label>One-time password</label>
        <input name="otp" value={form.otp} onChange={updateField} placeholder="Enter the OTP" required />

        <button className="auth-submit" type="submit" disabled={loading}>
          {loading ? "Verifying..." : "Verify email →"}
        </button>
      </form>
      <p className="auth-switch">
        Didn't receive the OTP?{" "}
        <button type="button" onClick={handleResendOTP} disabled={loading}>
          Resend OTP
        </button>
      </p>
    </AuthCard>
  );

  const renderForgotPassword = () => (
    <AuthCard
      eyebrow="ACCOUNT RECOVERY"
      title="Forgot password?"
      description="Enter your registered email to request a reset OTP."
      onBack={() => changePage("login")}
    >
      <form onSubmit={handleForgotPassword} className="auth-form">
        <label>Email address</label>
        <input name="email" type="email" value={form.email} onChange={updateField} placeholder="Enter your registered email" required />

        <button className="auth-submit" type="submit" disabled={loading}>
          {loading ? "Sending OTP..." : "Send reset OTP →"}
        </button>
      </form>
    </AuthCard>
  );

  const renderResetPassword = () => (
    <AuthCard
      eyebrow="SECURE YOUR ACCOUNT"
      title="Reset password"
      description="Enter the OTP and choose your new password."
      onBack={() => changePage("login")}
    >
      <form onSubmit={handleResetPassword} className="auth-form">
        <label>OTP</label>
        <input name="otp" value={form.otp} onChange={updateField} placeholder="Enter reset OTP" required />

        <label>New password</label>
        <input name="newPassword" type="password" value={form.newPassword} onChange={updateField} placeholder="Minimum 6 characters" required minLength={6} />

        <label>Confirm new password</label>
        <input name="confirmPassword" type="password" value={form.confirmPassword} onChange={updateField} placeholder="Re-enter new password" required minLength={6} />

        <button className="auth-submit" type="submit" disabled={loading}>
          {loading ? "Updating password..." : "Update password →"}
        </button>
      </form>
    </AuthCard>
  );

  if (page === "dashboard") {
    return <FarmerDashboard farmer={farmer} onLogout={handleLogout} />;
  }

  return (
    <div className="app-shell">
      {page !== "home" && (
        <header className="auth-header">
          <button className="nav-brand" onClick={() => changePage("home")}>
            <span className="nav-brand-icon">🌿</span>
            <span>Agro<span className="brand-gold">Smart</span></span>
          </button>
          <button className="back-home" onClick={() => changePage("home")}>
            ← Back to home
          </button>
        </header>
      )}

      {message && <div className="notice success-notice">{message}</div>}
      {error && <div className="notice error-notice">{error}</div>}

      {page === "home" && renderHome()}
      {page === "register" && renderRegister()}
      {page === "login" && renderLogin()}
      {page === "verify" && renderVerify()}
      {page === "forgotPassword" && renderForgotPassword()}
      {page === "resetPassword" && renderResetPassword()}
    </div>
  );
}

function AuthCard({ eyebrow, title, description, onBack, children }) {
  return (
    <main className="auth-page">
      <div className="auth-decoration auth-decoration-one" />
      <div className="auth-decoration auth-decoration-two" />

      <section className="auth-card">
        <button className="auth-back" onClick={onBack}>← Back</button>

        <div className="auth-logo">🌿</div>
        <p className="auth-eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p className="auth-description">{description}</p>

        {children}

        <div className="auth-bottom">
          AgroSmart Community · Smart Farmer Advisory
        </div>
      </section>
    </main>
  );
}

export default App;
