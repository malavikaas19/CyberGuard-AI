
import { useState, useEffect, useCallback } from "react";
import ReactMarkdown from "react-markdown";
import SimulationLab from "./SimulationLab";

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useNavigate
} from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Profile from "./pages/Profile";
import { logoutUser } from "./auth";

import {
  Shield,
  LayoutDashboard,
  Activity,
  ScanSearch,
  Bot,
  ShieldAlert,
  History,
  Settings,
  Bell,
  Search,
  Menu,
  ChevronRight,
  CheckCircle,
  AlertTriangle,
  Lock,
  Send,
  Eye,
  Network,
  Zap,
  RefreshCw,
  FileText,
  KeyRound,
  UserCheck,
  ShieldCheck,
  FlaskConical
} from "lucide-react";

import {
  getSecurityEvents,
  addSecurityEvent,
  askAIAssistant
} from "./api";

import "./App.css";


function DashboardApp() {
  const navigate = useNavigate();

  const [page, setPage] = useState("Dashboard");
  const [menuOpen, setMenuOpen] = useState(false);

  const [eventText, setEventText] = useState("");
  const [result, setResult] = useState(null);

  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [chatLoading, setChatLoading] = useState(false);

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // SIDEBAR NAVIGATION
  const navigation = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Threat Detection", icon: ScanSearch },
    { name: "Simulation Lab", icon: FlaskConical },
    { name: "AI Assistant", icon: Bot },
    { name: "Prevention", icon: ShieldAlert },
    { name: "Attack History", icon: History },
    { name: "Reports", icon: FileText },
    { name: "Settings", icon: Settings },
    { name: "Profile", icon: UserCheck }
  ];

  // LOAD DATABASE EVENTS
  const loadEvents = useCallback(async () => {
    try {
      setApiError("");

      const data = await getSecurityEvents();

      setEvents(Array.isArray(data) ? data : []);
    } catch (error) {
      setApiError(
        "Cannot connect to Django. Check that the backend server is running."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  // EVENT STATISTICS
  const suspiciousEvents = events.filter(event =>
    ["SUSPICIOUS", "UNDER_REVIEW"].includes(event.status) ||
    ["MEDIUM", "HIGH", "CRITICAL"].includes(event.risk_level)
  );

  const normalEvents = events.length - suspiciousEvents.length;

  // CYBERSECURITY RISK SCORE
  const riskWeights = {
    LOW: 10,
    MEDIUM: 40,
    HIGH: 70,
    CRITICAL: 100
  };

  const riskCounts = {
    LOW: events.filter(e => e.risk_level === "LOW").length,
    MEDIUM: events.filter(e => e.risk_level === "MEDIUM").length,
    HIGH: events.filter(e => e.risk_level === "HIGH").length,
    CRITICAL: events.filter(e => e.risk_level === "CRITICAL").length
  };

  const riskScore = events.length
    ? Math.round(
        events.reduce(
          (total, event) =>
            total + (riskWeights[event.risk_level] || 0),
          0
        ) / events.length
      )
    : 0;

  const riskStatus =
    events.length === 0 ? "No Data" :
    riskScore <= 25 ? "Low Risk" :
    riskScore <= 50 ? "Moderate Risk" :
    riskScore <= 75 ? "High Risk" :
    "Critical Risk";

  const eventCategories = [
    "LOGIN",
    "NETWORK",
    "SYSTEM",
    "APPLICATION",
    "SYNTHETIC"
  ];

  const categoryCounts = eventCategories.map(category => ({
    name: category,
    count: events.filter(e => e.event_type === category).length
  }));

  function formatDate(dateValue) {
    if (!dateValue) return "—";

    return new Date(dateValue).toLocaleString();
  }

  // THREAT DETECTION
  async function analyzeEvent() {
    if (!eventText.trim()) {
      alert("Please enter a synthetic security event.");
      return;
    }

    setSubmitting(true);
    setResult(null);

    try {
      const savedEvent = await addSecurityEvent({
        event_name: "Synthetic Security Event",
        event_type: "LOGIN",
        description: eventText.trim()
      });

      setResult({
        status: savedEvent.status,
        risk: savedEvent.risk_level,
        confidence: savedEvent.confidence,

        explanation:
          `ML Model classified this event as ${savedEvent.status}. ` +
          `Risk Level: ${savedEvent.risk_level}. ` +
          `Model Confidence: ${savedEvent.confidence}%. ` +
          "The event was successfully saved in the Django database.",

        time: formatDate(savedEvent.created_at)
      });

      setEventText("");

      await loadEvents();
    } catch (error) {
      setResult({
        status: "Submission Failed",
        risk: "Unknown",

        explanation:
          "The event could not be saved. Check your Django server and API connection.",

        time: new Date().toLocaleString()
      });
    } finally {
      setSubmitting(false);
    }
  }

  // OLLAMA AI ASSISTANT
  async function sendMessage() {
    if (!question.trim() || chatLoading) return;

    const userQuestion = question.trim();

    setMessages(previous => [
      ...previous,
      { role: "user", text: userQuestion }
    ]);

    setQuestion("");
    setChatLoading(true);

    setMessages(previous => [
      ...previous,
      { role: "assistant", text: "Thinking..." }
    ]);

    try {
      const response = await askAIAssistant(userQuestion);

      setMessages(previous => [
        ...previous.slice(0, -1),
        {
          role: "assistant",
          text: response.answer || "No response was received."
        }
      ]);
    } catch (error) {
      setMessages(previous => [
        ...previous.slice(0, -1),
        {
          role: "assistant",
          text:
            "Unable to connect to the AI Assistant. Check whether Ollama and Django are running."
        }
      ]);
    } finally {
      setChatLoading(false);
    }
  }

  // PREVENTION RECOMMENDATIONS
  function getPreventionRecommendations(event) {
    const description = (event.description || "").toLowerCase();

    const recommendations = [];

    if (
      description.includes("login") ||
      description.includes("password") ||
      description.includes("authentication")
    ) {
      recommendations.push(
        "Review recent login activity and verify whether the activity is expected.",
        "Use strong, unique passwords and enable multi-factor authentication.",
        "Review account recovery and authentication settings."
      );
    }

    if (
      description.includes("phishing") ||
      description.includes("email") ||
      description.includes("message")
    ) {
      recommendations.push(
        "Verify the sender before responding to unexpected messages.",
        "Avoid opening unexpected attachments or links.",
        "Report suspicious messages to the appropriate security team."
      );
    }

    if (
      description.includes("network") ||
      description.includes("traffic") ||
      description.includes("connection")
    ) {
      recommendations.push(
        "Review network activity using authorized monitoring tools.",
        "Check whether the activity matches expected application behaviour.",
        "Keep network security software and systems updated."
      );
    }

    if (
      description.includes("file") ||
      description.includes("application") ||
      description.includes("software")
    ) {
      recommendations.push(
        "Verify that applications and files come from trusted sources.",
        "Keep operating systems and applications updated.",
        "Use reputable security software to review unexpected files."
      );
    }

    if (recommendations.length === 0) {
      recommendations.push(
        "Review the event details and confirm whether the activity is expected.",
        "Follow your organization's cybersecurity policies.",
        "Monitor related events for unusual patterns."
      );
    }

    return [...new Set(recommendations)];
  }

  // CSV REPORT
  function downloadReport() {
    if (events.length === 0) return;

    const headers = [
      "Event Name",
      "Event Type",
      "Description",
      "Risk Level",
      "Status",
      "Confidence",
      "Created At"
    ];

    const rows = events.map(event => [
      event.event_name,
      event.event_type,
      event.description,
      event.risk_level,
      event.status,
      event.confidence,
      event.created_at
    ]);

    const csv = [headers, ...rows]
      .map(row =>
        row.map(value =>
          `"${String(value ?? "").replace(/"/g, '""')}"`
        ).join(",")
      )
      .join("\n");

    const blob = new Blob(
      ["\uFEFF" + csv],
      { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "CyberGuard_Security_Report.csv";

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  }

  // EVENT TABLE
  function renderEventTable() {
    if (loading) {
      return <p>Loading events from Django...</p>;
    }

    if (apiError) {
      return <p className="disclaimer">{apiError}</p>;
    }

    if (events.length === 0) {
      return <p>No events have been recorded yet.</p>;
    }

    return (
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Event</th>
              <th>Category</th>
              <th>Risk Level</th>
              <th>Status</th>
              <th>Time</th>
            </tr>
          </thead>

          <tbody>
            {events.map(event => (
              <tr key={event.id}>
                <td>{event.event_name}</td>
                <td>{event.event_type}</td>

                <td>
                  <span
                    className={`risk ${(event.risk_level || "low").toLowerCase()}`}
                  >
                    {event.risk_level || "LOW"}
                  </span>
                </td>

                <td>
                  {(event.status || "NORMAL").replaceAll("_", " ")}
                </td>

                <td>{formatDate(event.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }


  // PAGE RENDERING
  function renderPage() {

    // SYNTHETIC THREAT SIMULATION LAB
    if (page === "Simulation Lab") {
      return (
        <section>
          <SimulationLab onEventCreated={loadEvents} />
        </section>
      );
    }

    // THREAT DETECTION
    if (page === "Threat Detection") {
      return (
        <section>
          <PageHeading
            title="Threat Detection"
            subtitle="Analyze and record synthetic security events."
          />

          <div className="panel scan-panel">
            <div className="panel-title">
              <ScanSearch />
              <h3>Security Event Analyzer</h3>
            </div>

            <p>Enter a synthetic security event below.</p>

            <textarea
              value={eventText}
              onChange={e => setEventText(e.target.value)}
              placeholder="Example: Multiple unsuccessful login attempts detected..."
            />

            <button
              className="primary-btn"
              onClick={analyzeEvent}
              disabled={submitting}
            >
              <ScanSearch size={17} />
              {submitting ? "Analyzing..." : "Analyze and Save Event"}
            </button>

            {result && (
              <div className="result-box">
                <h3>
                  {result.status === "NORMAL"
                    ? <CheckCircle />
                    : <AlertTriangle />}

                  {result.status}
                </h3>

                <p>
                  <strong>Risk level:</strong> {result.risk}
                </p>

                {result.confidence !== undefined && (
                  <p>
                    <strong>Model confidence:</strong> {result.confidence}%
                  </p>
                )}

                <p>{result.explanation}</p>
                <small>{result.time}</small>
              </div>
            )}
          </div>
        </section>
      );
    }

    // AI ASSISTANT
    if (page === "AI Assistant") {
      return (
        <section>
          <PageHeading
            title="AI Security Assistant"
            subtitle="Your intelligent cybersecurity analysis companion."
          />

          <div className="panel assistant-panel">
            <div className="assistant-welcome">
              <div className="bot-avatar">
                <Bot size={30} />
              </div>

              <h3>CyberGuard AI</h3>

              <p>
                Ask questions about cybersecurity and threat analysis.
              </p>

              <span className="integration-label">
                Ollama AI Connected
              </span>
            </div>

            <div className="chat-area">
              {messages.length === 0 && (
                <div className="empty-chat">
                  <Bot size={35} />
                  <p>Start a conversation with your AI assistant.</p>
                </div>
              )}

              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`message ${message.role}`}
                >
                  <strong>
                    {message.role === "user"
                      ? "You"
                      : "CyberGuard AI"}
                  </strong>

                  <div className="markdown-response">
                    <ReactMarkdown>
                      {message.text}
                    </ReactMarkdown>
                  </div>
                </div>
              ))}
            </div>

            <div className="chat-input">
              <input
                value={question}
                onChange={e => setQuestion(e.target.value)}
                onKeyDown={e =>
                  e.key === "Enter" && sendMessage()
                }
                placeholder="Ask a cybersecurity question..."
                disabled={chatLoading}
              />

              <button
                onClick={sendMessage}
                disabled={chatLoading || !question.trim()}
              >
                <Send size={18} />
              </button>
            </div>
          </div>
        </section>
      );
    }

    // PREVENTION
    if (page === "Prevention") {
      return (
        <section>
          <PageHeading
            title="Threat Prevention"
            subtitle="Personalized defensive recommendations based on detected events."
          />

          <div className="stats-grid">
            <Stat
              icon={<Activity />}
              label="Events Monitored"
              value={events.length}
              detail="Database records"
              color="blue"
            />

            <Stat
              icon={<ShieldAlert />}
              label="Events Requiring Review"
              value={suspiciousEvents.length}
              detail="Suspicious or elevated risk"
              color="red"
            />

            <Stat
              icon={<ShieldCheck />}
              label="Normal Events"
              value={normalEvents}
              detail="Classified as normal"
              color="green"
            />
          </div>

          <div className="panel">
            <div className="panel-title">
              <div>
                <h3>Recommended Security Measures</h3>
                <p>
                  General defensive guidance for your detected events.
                </p>
              </div>

              <ShieldCheck size={25} />
            </div>

            <Response
              icon={<KeyRound />}
              title="Strengthen authentication"
              description="Use unique passwords and multi-factor authentication."
              status="Recommended"
            />

            <Response
              icon={<Eye />}
              title="Monitor suspicious activity"
              description="Review unusual events and verify whether they are expected."
              status="Recommended"
            />

            <Response
              icon={<UserCheck />}
              title="Review account activity"
              description="Check account activity and report anything unexpected."
              status="Recommended"
            />

            <Response
              icon={<Lock />}
              title="Maintain system security"
              description="Keep applications and operating systems updated."
              status="Recommended"
            />
          </div>

          <div className="panel recent-panel">
            <div className="panel-title">
              <div>
                <h3>Event-Based Prevention Recommendations</h3>
                <p>
                  Recommendations generated from suspicious database records.
                </p>
              </div>

              <button className="link-btn" onClick={loadEvents}>
                <RefreshCw size={15} /> Refresh
              </button>
            </div>

            {loading ? (
              <p>Loading security events...</p>
            ) : apiError ? (
              <p className="disclaimer">{apiError}</p>
            ) : suspiciousEvents.length === 0 ? (
              <div className="empty-chat">
                <CheckCircle size={30} />
                <p>No suspicious events currently require review.</p>
              </div>
            ) : (
              suspiciousEvents.map(event => (
                <div className="prevention-event" key={event.id}>
                  <div className="panel-title">
                    <div>
                      <h3>{event.event_name}</h3>
                      <p>
                        {event.event_type} · {formatDate(event.created_at)}
                      </p>
                    </div>

                    <span
                      className={`risk ${(event.risk_level || "medium").toLowerCase()}`}
                    >
                      {event.risk_level}
                    </span>
                  </div>

                  <p>{event.description}</p>

                  <h4>Suggested preventive measures</h4>

                  <ul>
                    {getPreventionRecommendations(event).map(
                      (recommendation, index) => (
                        <li key={index}>{recommendation}</li>
                      )
                    )}
                  </ul>
                </div>
              ))
            )}

            <p className="disclaimer">
              These are advisory recommendations for a prototype. They do not
              automatically block accounts, change network settings, or modify
              external systems. Review findings before taking action.
            </p>
          </div>
        </section>
      );
    }

    // ATTACK HISTORY
    if (page === "Attack History") {
      return (
        <section>
          <PageHeading
            title="Attack History"
            subtitle="Review events stored in the Django database."
          />

          <div className="panel recent-panel">
            <div className="panel-title">
              <div>
                <h3>Recorded Security Events</h3>
                <p>Total database records: {events.length}</p>
              </div>

              <button className="link-btn" onClick={loadEvents}>
                <RefreshCw size={15} /> Refresh
              </button>
            </div>

            {renderEventTable()}
          </div>
        </section>
      );
    }

    // REPORTS
    if (page === "Reports") {
      const total = events.length;
      const suspicious = suspiciousEvents.length;
      const normal = normalEvents;

      const highRisk = events.filter(event =>
        ["HIGH", "CRITICAL"].includes(event.risk_level)
      ).length;

      return (
        <section>
          <PageHeading
            title="Security Reports"
            subtitle="Security analysis reports generated from your Django database."
          />

          {loading ? (
            <div className="panel">
              <p>Loading report data...</p>
            </div>
          ) : apiError ? (
            <div className="panel">
              <p>{apiError}</p>

              <button className="link-btn" onClick={loadEvents}>
                <RefreshCw size={16} /> Retry
              </button>
            </div>
          ) : (
            <>
              <div className="stats-grid">
                <Stat
                  icon={<Activity />}
                  label="Total Events"
                  value={total}
                  detail="All recorded events"
                  color="blue"
                />

                <Stat
                  icon={<ShieldAlert />}
                  label="Suspicious Events"
                  value={suspicious}
                  detail="Events requiring review"
                  color="red"
                />

                <Stat
                  icon={<CheckCircle />}
                  label="Normal Events"
                  value={normal}
                  detail="Events classified as normal"
                  color="green"
                />

                <Stat
                  icon={<AlertTriangle />}
                  label="High/Critical Risk"
                  value={highRisk}
                  detail="Higher-risk classifications"
                  color="purple"
                />
              </div>

              <div className="panel recent-panel">
                <div className="panel-title">
                  <div>
                    <h3>Security Event Report</h3>
                    <p>Generated using stored database records</p>
                  </div>

                  <button
                    className="primary-btn"
                    onClick={downloadReport}
                    disabled={events.length === 0}
                  >
                    <FileText size={17} />
                    Download CSV Report
                  </button>
                </div>

                <div className="report-summary">
                  <h3>Report Summary</h3>

                  <p>
                    Total events analyzed: <strong>{total}</strong>
                  </p>

                  <p>
                    Suspicious events: <strong>{suspicious}</strong>
                  </p>

                  <p>
                    Normal events: <strong>{normal}</strong>
                  </p>

                  <p>
                    High/Critical risk events: <strong>{highRisk}</strong>
                  </p>

                  <p>
                    Report generated: <strong>{new Date().toLocaleString()}</strong>
                  </p>
                </div>

                <h3>Detailed Event Records</h3>

                {renderEventTable()}
              </div>
            </>
          )}
        </section>
      );
    }

    // SETTINGS
    if (page === "Settings") {
      return (
        <section>
          <PageHeading
            title="Settings"
            subtitle="Application configuration and system information."
          />

          <div className="panel">
            <h3>System Information</h3>

            <Response
              icon={<Network />}
              title="Backend"
              description="Django REST Framework"
              status={apiError ? "Disconnected" : "Connected"}
            />

            <Response
              icon={<Zap />}
              title="Machine Learning"
              description="Python and Scikit-learn"
              status="Active"
            />

            <Response
              icon={<Bot />}
              title="Generative AI"
              description="Ollama local language model"
              status="Connected"
            />

            <Response
              icon={<Activity />}
              title="Frontend"
              description="React.js and Vite"
              status="Active"
            />
          </div>
        </section>
      );
    }

    // PROFILE
    if (page === "Profile") {
      return <Profile />;
    }

    // MAIN DASHBOARD
    return (
      <>
        <div className="welcome-section">
          <div>
            <span className="eyebrow">
              SECURITY OPERATIONS CENTER
            </span>

            <h2>Security Overview</h2>

            <p>Monitor recorded synthetic security events.</p>
          </div>

          <span className="system-status">
            ● Prototype Interface Active
          </span>
        </div>

        {apiError && (
          <div className="panel">
            <p className="disclaimer">{apiError}</p>

            <button className="link-btn" onClick={loadEvents}>
              <RefreshCw size={15} /> Try Again
            </button>
          </div>
        )}

        <div className="stats-grid">
          <Stat
            icon={<Activity />}
            label="Total Events Analyzed"
            value={loading ? "..." : events.length}
            detail="Records from Django database"
            color="blue"
          />

          <Stat
            icon={<ShieldAlert />}
            label="Suspicious Events"
            value={loading ? "..." : suspiciousEvents.length}
            detail="Based on stored risk and status"
            color="red"
          />

          <Stat
            icon={<CheckCircle />}
            label="Normal Events"
            value={loading ? "..." : normalEvents}
            detail="Remaining recorded events"
            color="green"
          />

          <Stat
            icon={<Bot />}
            label="AI Analysis"
            value="Active"
            detail="ML and Ollama integration"
            color="purple"
          />
        </div>

        {/* CYBERSECURITY RISK SCORE DASHBOARD */}
        <RiskScorePanel
          score={riskScore}
          status={riskStatus}
          counts={riskCounts}
          categories={categoryCounts}
        />

        <div className="dashboard-grid">
          <div className="panel">
            <div className="panel-title">
              <div>
                <h3>Database Connection</h3>
                <p>Live backend connection status</p>
              </div>

              <Activity />
            </div>

            <h2>
              {apiError
                ? "Disconnected"
                : loading
                  ? "Connecting..."
                  : "Connected"}
            </h2>

            <p>
              {loading
                ? "Retrieving records..."
                : apiError
                  ? "Check your Django server."
                  : `${events.length} event(s) retrieved from Django.`}
            </p>

            <button className="link-btn" onClick={loadEvents}>
              <RefreshCw size={15} /> Refresh Data
            </button>
          </div>

          <div className="panel">
            <div className="panel-title">
              <div>
                <h3>Event Distribution</h3>
                <p>Based on stored event records</p>
              </div>

              <Eye />
            </div>

            <div className="legend">
              <p>
                <span className="green-dot" />
                Normal <strong>{normalEvents}</strong>
              </p>

              <p>
                <span className="red-dot" />
                Suspicious <strong>{suspiciousEvents.length}</strong>
              </p>
            </div>
          </div>
        </div>

        <div className="panel recent-panel">
          <div className="panel-title">
            <div>
              <h3>Recent Security Activity</h3>
              <p>Actual records from your Django database</p>
            </div>

            <button
              className="link-btn"
              onClick={() => setPage("Attack History")}
            >
              View History <ChevronRight size={15} />
            </button>
          </div>

          {renderEventTable()}
        </div>
      </>
    );
  }


  // MAIN DASHBOARD LAYOUT
  return (
    <div className="app-layout">

      <aside className={`sidebar ${menuOpen ? "mobile-open" : ""}`}>

        <div className="brand">
          <div className="brand-icon">
            <Shield size={25} />
          </div>

          <div>
            <strong>CyberGuard</strong>
            <small>INTELLIGENT SECURITY</small>
          </div>
        </div>

        <p className="nav-label">MAIN MENU</p>

        <nav>
          {navigation.map(item => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`nav-item ${page === item.name ? "active" : ""}`}
                onClick={() => {
                  setPage(item.name);
                  setMenuOpen(false);
                }}
              >
                <Icon size={19} />

                <span>{item.name}</span>

                {page === item.name && (
                  <ChevronRight size={15} />
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">

          <div className="protection-card">
            <Shield size={23} />

            <h4>Security First</h4>

            <p>
              Intelligent monitoring and analysis for your prototype.
            </p>
          </div>

          <div className="profile">
            <div className="avatar">U</div>

            <div>
              <strong>Logged In User</strong>
              <small>System User</small>
            </div>

            <button
              className="link-btn"
              onClick={() => {
                logoutUser();
                navigate("/login", { replace: true });
              }}
            >
              Logout
            </button>
          </div>

        </div>
      </aside>


      <main className="main-content">

        <header className="topbar">

          <button
            className="mobile-menu"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <Menu />
          </button>

          <div className="breadcrumb">
            Workspace <ChevronRight size={14} />
            <strong>{page}</strong>
          </div>

          <div className="topbar-right">

            <div className="search-box">
              <Search size={17} />
              <input placeholder="Search..." />
            </div>

            <button
              className="bell-btn"
              aria-label="Notifications"
            >
              <Bell />
            </button>

            <div className="avatar">U</div>

          </div>
        </header>


        <div className="page-content">

          {renderPage()}

          <footer>
            Intelligent Cybersecurity Framework · Prototype Version 1.0
          </footer>

        </div>

      </main>

    </div>
  );
}


// REUSABLE COMPONENTS

function PageHeading({ title, subtitle }) {
  return (
    <div className="page-heading">
      <div>
        <h2>{title}</h2>
        <p>{subtitle}</p>
      </div>
    </div>
  );
}


function Stat({ icon, label, value, detail, color }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${color}`}>
        {icon}
      </div>

      <p>{label}</p>
      <h2>{value}</h2>
      <small>{detail}</small>
    </div>
  );
}


// CYBERSECURITY RISK SCORE COMPONENT

function RiskScorePanel({ score, status, counts, categories }) {
  const riskLevels = [
    { name: "Low", key: "LOW" },
    { name: "Medium", key: "MEDIUM" },
    { name: "High", key: "HIGH" },
    { name: "Critical", key: "CRITICAL" }
  ];

  const total = Object.values(counts).reduce(
    (sum, value) => sum + value,
    0
  );

  return (
    <div className="risk-dashboard-grid">

      <div className="panel risk-score-panel">
        <div className="panel-title">
          <div>
            <h3>Cybersecurity Risk Score</h3>
            <p>Average severity of recorded events</p>
          </div>

          <ShieldAlert />
        </div>

        <div className="risk-score-value">
          <h1>{score}<span>/100</span></h1>

          <span className="risk-score-status">
            {status}
          </span>
        </div>

        <div className="risk-score-track">
          <div
            className="risk-score-fill"
            style={{ width: `${score}%` }}
          />
        </div>

        <p className="risk-score-note">
          {total === 0
            ? "No security events available for analysis."
            : `${total} recorded event(s) included in this calculation.`}
        </p>
      </div>


      <div className="panel risk-breakdown-panel">
        <div className="panel-title">
          <div>
            <h3>Risk Level Distribution</h3>
            <p>Breakdown of recorded security events</p>
          </div>

          <Activity />
        </div>

        {riskLevels.map(level => {
          const count = counts[level.key];

          const percentage = total
            ? (count / total) * 100
            : 0;

          return (
            <div className="risk-breakdown-item" key={level.key}>
              <div className="risk-breakdown-label">
                <span>{level.name} Risk</span>
                <strong>{count}</strong>
              </div>

              <div className="risk-breakdown-track">
                <div
                  className={`risk-breakdown-fill ${level.key.toLowerCase()}`}
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>


      <div className="panel category-panel">
        <div className="panel-title">
          <div>
            <h3>Event Category Analysis</h3>
            <p>Security events grouped by category</p>
          </div>

          <Network />
        </div>

        {categories.map(category => (
          <div className="category-row" key={category.name}>
            <span>{category.name}</span>
            <strong>{category.count}</strong>
          </div>
        ))}
      </div>

    </div>
  );
}


function Response({ icon, title, description, status }) {
  return (
    <div className="response-item">
      {icon}

      <div>
        <strong>{title}</strong>
        <p>{description}</p>
      </div>

      <span className="response-status">{status}</span>
    </div>
  );
}


// PROTECTED ROUTE

function ProtectedRoute({ children }) {
  const token = localStorage.getItem("access_token");

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return children;
}


// APPLICATION ROUTING

function App() {
  return (
    <BrowserRouter>

      <Routes>

        <Route
          path="/login"
          element={
            localStorage.getItem("access_token")
              ? <Navigate to="/" replace />
              : <Login />
          }
        />

        <Route
          path="/register"
          element={<Register />}
        />

        <Route
          path="/"
          element={
            <ProtectedRoute>
              <DashboardApp />
            </ProtectedRoute>
          }
        />

        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>

    </BrowserRouter>
  );
}

export default App;
