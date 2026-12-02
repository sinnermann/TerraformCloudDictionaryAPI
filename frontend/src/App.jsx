import { useState, useEffect, useRef } from "react";

const API_URL = import.meta.env.VITE_API_URL;

const FEATURED_TERMS = [
  { key: "ec2", label: "Amazon EC2", tag: "Compute" },
  { key: "s3", label: "Amazon S3", tag: "Storage" },
  { key: "lambda", label: "AWS Lambda", tag: "Serverless" },
];

export default function App() {
  const [term, setTerm] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState([]);
  const inputRef = useRef(null);

  // Press "/" anywhere on the page to focus the search bar
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "/" && document.activeElement !== inputRef.current) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const searchTerm = async (query) => {
    const cleanTerm = query.trim().toLowerCase();
    if (!cleanTerm) return;

    setTerm(cleanTerm);
    setLoading(true);
    setError("");
    setResult(null);
    setCopied(false);

    try {
      const response = await fetch(
        `${API_URL}?term=${encodeURIComponent(cleanTerm)}`,
      );
      const data = await response.json();

      if (!response.ok) {
        setError(data.error || `No definition found for "${cleanTerm}".`);
      } else {
        setResult(data);
        setHistory((prev) =>
          [cleanTerm, ...prev.filter((t) => t !== cleanTerm)].slice(0, 5),
        );
      }
    } catch (err) {
      setError(
        "Unable to reach the API Gateway endpoint. Verify your backend is running.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    searchTerm(term);
  };

  const handleCopy = () => {
    if (!result) return;
    navigator.clipboard.writeText(
      `${result.display_term}: ${result.definition}`,
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={styles.wrapper}>
      {/* Ambient Background Glows */}
      <div style={styles.glowOrange} />
      <div style={styles.glowBlue} />

      <div style={styles.container}>
        {/* Top Architecture Pill */}
        <div style={styles.topBar}>
          <div style={styles.statusBadge}>
            <span style={styles.statusDot} />
            <span>Serverless Backend Online</span>
          </div>
          <span style={styles.stackText}>
            Amplify • API Gateway • Lambda • DynamoDB
          </span>
        </div>

        {/* Hero Header */}
        <header style={styles.header}>
          <h1 style={styles.title}>
            AWS Cloud <span style={styles.titleAccent}>Dictionary</span>
          </h1>
          <p style={styles.subtitle}>
            Instant, low-latency definitions for core cloud infrastructure
            services.
          </p>
        </header>

        {/* Glass Search Box */}
        <form onSubmit={handleSubmit} style={styles.searchBox}>
          <svg
            style={styles.searchIcon}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="Search a cloud term (e.g., ec2, s3, lambda)..."
            style={styles.input}
          />
          {term && (
            <button
              type="button"
              onClick={() => {
                setTerm("");
                setResult(null);
                setError("");
                inputRef.current?.focus();
              }}
              style={styles.clearBtn}
              title="Clear search"
            >
              ✕
            </button>
          )}
          <kbd style={styles.kbd}>/</kbd>
          <button type="submit" disabled={loading} style={styles.searchBtn}>
            {loading ? "Querying..." : "Search"}
          </button>
        </form>

        {/* Featured Quick-Select Cards */}
        <div style={styles.quickSection}>
          <span style={styles.sectionLabel}>Popular Services</span>
          <div style={styles.quickGrid}>
            {FEATURED_TERMS.map((item) => {
              const isActive = result?.term === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => searchTerm(item.key)}
                  style={{
                    ...styles.quickCard,
                    ...(isActive ? styles.quickCardActive : {}),
                  }}
                >
                  <span style={styles.quickTag}>{item.tag}</span>
                  <span style={styles.quickTitle}>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Error Banner */}
        {error && (
          <div className="result-animate" style={styles.errorCard}>
            <span style={styles.errorIcon}>⚠️</span>
            <div>
              <strong style={styles.errorHeading}>Lookup Failed</strong>
              <p style={styles.errorBody}>{error}</p>
            </div>
          </div>
        )}

        {/* Definition Output Card */}
        {result && (
          <div className="result-animate" style={styles.resultCard}>
            <div style={styles.resultTop}>
              <div>
                <span style={styles.keyPill}>KEY: {result.term}</span>
                <h2 style={styles.resultTitle}>{result.display_term}</h2>
              </div>
              <button type="button" onClick={handleCopy} style={styles.copyBtn}>
                {copied ? "✓ Copied" : "Copy Definition"}
              </button>
            </div>

            <div style={styles.divider} />

            <p style={styles.definitionText}>{result.definition}</p>

            <div style={styles.resultFooter}>
              <span>Source: Amazon DynamoDB (`CloudDictionary`)</span>
              <span>Runtime: Python 3.12 on AWS Lambda</span>
            </div>
          </div>
        )}

        {/* Recent Searches */}
        {history.length > 0 && (
          <div style={styles.historyRow}>
            <span style={styles.historyLabel}>Recent lookups:</span>
            {history.map((h) => (
              <button
                key={h}
                type="button"
                onClick={() => searchTerm(h)}
                style={styles.historyChip}
              >
                {h}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  wrapper: {
    position: "relative",
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    padding: "48px 20px 80px",
    overflow: "hidden",
  },
  glowOrange: {
    position: "absolute",
    top: "-140px",
    right: "10%",
    width: "480px",
    height: "480px",
    background:
      "radial-gradient(circle, rgba(255,153,0,0.16) 0%, rgba(255,153,0,0) 70%)",
    pointerEvents: "none",
    animation: "pulseGlow 8s infinite ease-in-out",
  },
  glowBlue: {
    position: "absolute",
    bottom: "-120px",
    left: "8%",
    width: "520px",
    height: "520px",
    background:
      "radial-gradient(circle, rgba(56,189,248,0.14) 0%, rgba(56,189,248,0) 70%)",
    pointerEvents: "none",
  },
  container: {
    position: "relative",
    zIndex: 1,
    width: "100%",
    maxWidth: "680px",
  },
  topBar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "10px",
    marginBottom: "40px",
    padding: "10px 16px",
    backgroundColor: "rgba(15, 23, 42, 0.7)",
    border: "1px solid rgba(148, 163, 184, 0.15)",
    borderRadius: "999px",
    backdropFilter: "blur(12px)",
  },
  statusBadge: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    fontSize: "12px",
    fontWeight: "600",
    color: "#34d399",
  },
  statusDot: {
    width: "8px",
    height: "8px",
    borderRadius: "50%",
    backgroundColor: "#10b981",
    boxShadow: "0 0 8px #10b981",
  },
  stackText: {
    fontSize: "12px",
    fontFamily: "'JetBrains Mono', monospace",
    color: "#94a3b8",
  },
  header: {
    textAlign: "center",
    marginBottom: "36px",
  },
  title: {
    fontSize: "44px",
    fontWeight: "800",
    letterSpacing: "-0.03em",
    lineHeight: "1.15",
    marginBottom: "12px",
    color: "#ffffff",
  },
  titleAccent: {
    background: "linear-gradient(135deg, #ff9900 0%, #fbbf24 100%)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
  },
  subtitle: {
    fontSize: "16px",
    color: "#94a3b8",
    lineHeight: "1.6",
    maxWidth: "500px",
    margin: "0 auto",
  },
  searchBox: {
    display: "flex",
    alignItems: "center",
    backgroundColor: "rgba(15, 23, 42, 0.85)",
    border: "1px solid rgba(255, 153, 0, 0.35)",
    borderRadius: "14px",
    padding: "8px 8px 8px 18px",
    boxShadow:
      "0 20px 40px -15px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(255, 153, 0, 0.1)",
    backdropFilter: "blur(16px)",
    marginBottom: "28px",
  },
  searchIcon: {
    width: "20px",
    height: "20px",
    color: "#ff9900",
    flexShrink: 0,
    marginRight: "12px",
  },
  input: {
    flex: 1,
    backgroundColor: "transparent",
    border: "none",
    outline: "none",
    color: "#f8fafc",
    fontSize: "16px",
    fontFamily: "inherit",
    minWidth: "0",
  },
  clearBtn: {
    background: "none",
    border: "none",
    color: "#64748b",
    fontSize: "14px",
    cursor: "pointer",
    padding: "4px 8px",
  },
  kbd: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: "12px",
    color: "#64748b",
    backgroundColor: "rgba(30, 41, 59, 0.9)",
    border: "1px solid rgba(148, 163, 184, 0.2)",
    borderRadius: "6px",
    padding: "3px 8px",
    marginRight: "10px",
  },
  searchBtn: {
    background: "linear-gradient(135deg, #ff9900 0%, #f59e0b 100%)",
    color: "#090d16",
    border: "none",
    borderRadius: "10px",
    padding: "12px 24px",
    fontSize: "15px",
    fontWeight: "700",
    cursor: "pointer",
    transition: "all 0.2s ease",
  },
  quickSection: {
    marginBottom: "32px",
  },
  sectionLabel: {
    display: "block",
    fontSize: "12px",
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: "0.08em",
    color: "#64748b",
    marginBottom: "12px",
  },
  quickGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: "12px",
  },
  quickCard: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    gap: "6px",
    padding: "14px 16px",
    backgroundColor: "rgba(15, 23, 42, 0.65)",
    border: "1px solid rgba(148, 163, 184, 0.14)",
    borderRadius: "12px",
    cursor: "pointer",
    textAlign: "left",
    transition: "all 0.2s ease",
  },
  quickCardActive: {
    backgroundColor: "rgba(255, 153, 0, 0.12)",
    borderColor: "#ff9900",
  },
  quickTag: {
    fontSize: "11px",
    fontFamily: "'JetBrains Mono', monospace",
    color: "#ff9900",
    backgroundColor: "rgba(255, 153, 0, 0.12)",
    padding: "2px 8px",
    borderRadius: "4px",
  },
  quickTitle: {
    fontSize: "15px",
    fontWeight: "600",
    color: "#f1f5f9",
  },
  errorCard: {
    display: "flex",
    alignItems: "flex-start",
    gap: "14px",
    padding: "18px 20px",
    backgroundColor: "rgba(127, 29, 29, 0.28)",
    border: "1px solid rgba(248, 113, 113, 0.35)",
    borderRadius: "14px",
    marginBottom: "24px",
  },
  errorIcon: {
    fontSize: "20px",
  },
  errorHeading: {
    display: "block",
    fontSize: "15px",
    color: "#fca5a5",
    marginBottom: "4px",
  },
  errorBody: {
    fontSize: "14px",
    color: "#fecaca",
    lineHeight: "1.5",
  },
  resultCard: {
    backgroundColor: "rgba(15, 23, 42, 0.85)",
    border: "1px solid rgba(148, 163, 184, 0.2)",
    borderTop: "3px solid #ff9900",
    borderRadius: "16px",
    padding: "28px",
    boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.65)",
    backdropFilter: "blur(16px)",
  },
  resultTop: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: "16px",
    flexWrap: "wrap",
  },
  keyPill: {
    display: "inline-block",
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: "11px",
    fontWeight: "600",
    color: "#38bdf8",
    backgroundColor: "rgba(56, 189, 248, 0.12)",
    border: "1px solid rgba(56, 189, 248, 0.25)",
    padding: "3px 10px",
    borderRadius: "6px",
    marginBottom: "10px",
  },
  resultTitle: {
    fontSize: "26px",
    fontWeight: "700",
    color: "#ffffff",
    letterSpacing: "-0.02em",
  },
  copyBtn: {
    backgroundColor: "rgba(30, 41, 59, 0.9)",
    color: "#e2e8f0",
    border: "1px solid rgba(148, 163, 184, 0.25)",
    borderRadius: "8px",
    padding: "8px 14px",
    fontSize: "13px",
    fontWeight: "600",
    cursor: "pointer",
  },
  divider: {
    height: "1px",
    backgroundColor: "rgba(148, 163, 184, 0.15)",
    margin: "20px 0",
  },
  definitionText: {
    fontSize: "17px",
    lineHeight: "1.7",
    color: "#cbd5e1",
  },
  resultFooter: {
    display: "flex",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: "10px",
    marginTop: "24px",
    paddingTop: "16px",
    borderTop: "1px dashed rgba(148, 163, 184, 0.15)",
    fontSize: "12px",
    fontFamily: "'JetBrains Mono', monospace",
    color: "#64748b",
  },
  historyRow: {
    display: "flex",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "8px",
    marginTop: "24px",
  },
  historyLabel: {
    fontSize: "13px",
    color: "#64748b",
  },
  historyChip: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: "12px",
    color: "#94a3b8",
    backgroundColor: "rgba(30, 41, 59, 0.6)",
    border: "1px solid rgba(148, 163, 184, 0.18)",
    borderRadius: "999px",
    padding: "4px 12px",
    cursor: "pointer",
  },
};
