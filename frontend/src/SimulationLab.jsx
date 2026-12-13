
import { useState } from "react";
import { addSecurityEvent } from "./api";
import "./SimulationLab.css";

const scenarios = [
  {
    id: 1,
    name: "Suspicious Login Activity",
    event_type: "LOGIN",
    description:
      "Multiple unsuccessful login attempts detected from a sample user account.",
  },
  {
    id: 2,
    name: "Unusual Network Activity",
    event_type: "NETWORK",
    description:
      "Unusual network traffic detected in a synthetic monitoring scenario.",
  },
  {
    id: 3,
    name: "System Activity Alert",
    event_type: "SYSTEM",
    description:
      "An unexpected system activity was recorded in a synthetic test environment.",
  },
  {
    id: 4,
    name: "Application Behaviour Alert",
    event_type: "APPLICATION",
    description:
      "Unusual application behaviour detected during a simulated security test.",
  },
];

export default function SimulationLab({ onEventCreated }) {
  const [selectedScenario, setSelectedScenario] = useState("1");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const selected = scenarios.find(
    (item) => item.id === Number(selectedScenario)
  );

  async function runSimulation() {
    if (!selected) return;

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const data = await addSecurityEvent({
        event_name: selected.name,
        event_type: selected.event_type,
        description: selected.description,
      });

      setResult(data);

      if (onEventCreated) {
        await onEventCreated();
      }
    } catch (err) {
      setError(err.message || "Unable to run simulation.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="simulation-page">

      <header className="simulation-heading">
        <div className="simulation-icon">🧪</div>

        <div>
          <h2>Synthetic Threat Simulation Lab</h2>
          <p>
            Generate safe sample security events and observe how
            the Machine Learning model classifies them.
          </p>
        </div>
      </header>

      <section className="simulation-layout">

        <div className="simulation-card">

          <div className="section-heading">
            <span className="section-number">01</span>

            <div>
              <h3>Select a Simulation Scenario</h3>
              <p>Choose a sample security scenario to begin.</p>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="scenario">
              Choose a sample scenario
            </label>

            <select
              id="scenario"
              value={selectedScenario}
              onChange={(e) => {
                setSelectedScenario(e.target.value);
                setResult(null);
                setError("");
              }}
            >
              {scenarios.map((scenario) => (
                <option key={scenario.id} value={scenario.id}>
                  {scenario.name}
                </option>
              ))}
            </select>
          </div>

          <div className="simulation-description">
            <span className="description-label">
              SCENARIO DESCRIPTION
            </span>

            <p>{selected?.description}</p>

            <div className="event-type">
              Event Type: <strong>{selected?.event_type}</strong>
            </div>
          </div>

          <button
            className="simulation-button"
            onClick={runSimulation}
            disabled={loading}
          >
            {loading ? "Processing Simulation..." : "▶ Run Simulation"}
          </button>

          <p className="simulation-note">
            This simulation uses sample data and does not interact
            with real systems.
          </p>

        </div>

      </section>

      {error && (
        <div className="simulation-error">
          <strong>Simulation Error</strong>
          <p>{error}</p>
        </div>
      )}

      {result && (
        <section className="simulation-card simulation-result">

          <div className="section-heading">
            <span className="section-number">02</span>

            <div>
              <h3>Simulation Results</h3>
              <p>Machine learning classification output.</p>
            </div>
          </div>

          <div className="result-grid">

            <div className="result-item">
              <span>Event Name</span>
              <strong>{result.event_name}</strong>
            </div>

            <div className="result-item">
              <span>Event Type</span>
              <strong>{result.event_type}</strong>
            </div>

            <div className="result-item">
              <span>ML Prediction</span>
              <strong
                className={
                  result.status === "SUSPICIOUS"
                    ? "prediction-suspicious"
                    : "prediction-normal"
                }
              >
                {result.status}
              </strong>
            </div>

            <div className="result-item">
              <span>Risk Level</span>
              <strong>{result.risk_level}</strong>
            </div>

            <div className="result-item">
              <span>Model Confidence</span>
              <strong>{result.confidence}%</strong>
            </div>

            <div className="result-item">
              <span>Event ID</span>
              <strong>#{result.id}</strong>
            </div>

          </div>

          <div className="simulation-success">
            <strong>✓ Simulation Completed</strong>

            <p>
              The synthetic event was submitted to the backend
              and its classification was returned by the
              machine learning model.
            </p>
          </div>

        </section>
      )}

      <footer className="simulation-footer">
        Intelligent Cybersecurity Framework · Prototype Version 1.0
      </footer>

    </main>
  );
}
