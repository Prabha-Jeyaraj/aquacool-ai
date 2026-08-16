export default function About() {
  return (
    <div className="page-content">
      {/* Hero */}
      <div className="about-hero">
        <div className="about-hero-title">AQUACOOL AI</div>
        <p className="about-hero-sub">
          An AI-powered cooling decision-support platform designed to predict thermal demand
          and recommend resource-aware cooling strategies for data centres.
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 'var(--space-3)', marginTop: 'var(--space-6)', flexWrap: 'wrap' }}>
          <span className="badge badge-cyan">HackFusion Prototype</span>
          <span className="badge badge-purple">Software-First</span>
          <span className="badge badge-green">Synthetic Telemetry</span>
        </div>
      </div>

      {/* Product Value Statement */}
      <div className="value-statement">
        <div className="value-tagline">From reactive cooling to predictive resource optimisation.</div>
        <p className="value-desc">
          AquaCool AI predicts thermal demand before it becomes a critical event and selects a cooling
          strategy based on thermal safety, energy efficiency and water availability.
        </p>
      </div>

      {/* Problem / Solution */}
      <div className="about-grid">
        <div className="card">
          <div className="about-section-title">⚠ The Problem</div>
          <p className="about-text">
            AI and HPC workloads are driving unprecedented thermal loads in modern data centres.
            Cooling systems represent a significant portion of total energy consumption, and
            poorly optimised cooling leads to wasted energy, excessive water usage, and
            potential hardware failure from thermal events.
          </p>
          <p className="about-text" style={{ marginTop: 'var(--space-4)' }}>
            Traditional cooling systems react to thermal events rather than predicting them,
            leading to inefficient resource allocation and missed opportunities for
            proactive optimisation.
          </p>
        </div>

        <div className="card">
          <div className="about-section-title">✦ The Solution</div>
          <p className="about-text">
            AQUACOOL AI uses predictive thermal analysis and a multi-objective cooling
            recommendation engine to anticipate thermal demand before it becomes a problem.
          </p>
          <ul style={{ marginTop: 'var(--space-4)', paddingLeft: 'var(--space-5)', color: 'var(--text-secondary)', fontSize: '0.925rem', lineHeight: 2 }}>
            <li>Simulated telemetry with realistic physics-inspired correlations</li>
            <li>ML-based thermal load prediction (RandomForest on synthetic data)</li>
            <li>Multi-objective cooling strategy scoring with dynamic weighting</li>
            <li>What-If simulator for scenario planning</li>
            <li>Transparent risk engine with clear explanations</li>
          </ul>
        </div>

        <div className="card">
          <div className="about-section-title">🔬 How the Prediction Works</div>
          <p className="about-text">
            A <strong style={{ color: 'var(--text-primary)' }}>RandomForestRegressor</strong> (scikit-learn)
            is trained at startup on 2,000 synthetic telemetry samples with physics-inspired
            correlations: GPU/CPU load drives temperature, ambient temperature adds cooling
            pressure, and humidity adds mild resistance.
          </p>
          <p className="about-text" style={{ marginTop: 'var(--space-3)' }}>
            Inputs: GPU %, CPU %, temperature, humidity, ambient temperature.
            Target: predicted thermal load (0–100%).
          </p>
          <p className="about-text" style={{ marginTop: 'var(--space-3)', fontStyle: 'italic', fontSize: '0.8rem' }}>
            Note: This is a prototype model trained on simulated data. Accuracy on real
            data-centre telemetry has not been validated.
          </p>
        </div>

        <div className="card">
          <div className="about-section-title">⚖ How the Recommendation Engine Works</div>
          <p className="about-text">
            Five conceptual cooling strategies are scored using a weighted multi-objective function:
          </p>
          <div style={{ marginTop: 'var(--space-3)', fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--cyan-300)', background: 'var(--surface-2)', padding: 'var(--space-4)', borderRadius: 'var(--radius-md)', lineHeight: 1.8 }}>
            Score = w₁ × Thermal Safety<br />
                  + w₂ × Energy Efficiency<br />
                  + w₃ × Water Awareness
          </div>
          <p className="about-text" style={{ marginTop: 'var(--space-3)' }}>
            Weights shift dynamically: HIGH thermal risk increases w₁, LOW water availability
            increases w₃, HIGH energy priority increases w₂. The strategy with the highest
            composite score is recommended.
          </p>
        </div>
      </div>

      {/* AI / ML Pipeline */}
      <div className="card mb-6">
        <div className="about-section-title">🤖 AI / ML Pipeline</div>
        <p className="about-text" style={{ marginBottom: 'var(--space-4)' }}>
          Current prototype uses synthetic telemetry for demonstration.
          The pipeline is designed to connect to real data-centre telemetry in a production deployment.
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-8)', alignItems: 'start' }}>
          <div className="ml-pipeline">
            <div className="ml-step">
              <div>Input Telemetry</div>
              <div className="ml-inputs" style={{ marginTop: 'var(--space-2)' }}>
                {['GPU utilisation', 'CPU utilisation', 'Ambient temperature', 'Humidity'].map(s => (
                  <span key={s} className="ml-input-chip">{s}</span>
                ))}
              </div>
            </div>
            <div className="ml-arrow">↓</div>
            <div className="ml-step highlight">
              <div>Machine Learning Model</div>
              <div className="ml-step-desc">Random Forest (scikit-learn) — trained on 2,000 synthetic samples</div>
            </div>
            <div className="ml-arrow">↓</div>
            <div className="ml-step">
              <div>Predicted Thermal Load</div>
              <div className="ml-step-desc">10-minute ahead forecast (0–100%)</div>
            </div>
            <div className="ml-arrow">↓</div>
            <div className="ml-step">
              <div>Thermal Risk Assessment</div>
              <div className="ml-step-desc">LOW / MEDIUM / HIGH / CRITICAL classification</div>
            </div>
            <div className="ml-arrow">↓</div>
            <div className="ml-step highlight">
              <div>Multi-Objective Cooling Optimisation</div>
              <div className="ml-step-desc">Dynamic weight scoring across 5 strategies</div>
            </div>
            <div className="ml-arrow">↓</div>
            <div className="ml-step">
              <div>Cooling Strategy Recommendation</div>
              <div className="ml-step-desc">+ Energy &amp; Water savings estimate</div>
            </div>
          </div>
          <div>
            <div style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: 'var(--space-5)', fontSize: '0.825rem', color: 'var(--text-secondary)', lineHeight: 1.8 }}>
              <div style={{ fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--cyan-400)', marginBottom: 'var(--space-3)' }}>
                Scoring Formula
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--cyan-300)', lineHeight: 2 }}>
                Score = w₁ × Thermal Efficiency<br />
                      + w₂ × Energy Efficiency<br />
                      + w₃ × Water Efficiency
              </div>
              <div style={{ marginTop: 'var(--space-4)', fontSize: '0.8rem' }}>
                <div><strong style={{ color: 'var(--text-primary)' }}>w₁</strong> increases with HIGH/CRITICAL thermal risk</div>
                <div><strong style={{ color: 'var(--text-primary)' }}>w₂</strong> increases when energy priority is HIGH</div>
                <div><strong style={{ color: 'var(--text-primary)' }}>w₃</strong> increases when water availability is LOW</div>
              </div>
              <div style={{ marginTop: 'var(--space-4)', padding: 'var(--space-3)', background: 'rgba(0,0,0,0.2)', borderRadius: 'var(--radius-sm)', fontSize: '0.75rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                Savings are estimated by comparing optimised resource use against a simulated conventional cooling baseline.
                All values are prototype estimates from synthetic data.
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Technology Stack */}
      <div className="card mb-6">
        <div className="about-section-title">🏗 Architecture &amp; Technology</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--space-5)', marginTop: 'var(--space-4)' }}>
          {[
            { layer: 'Frontend', stack: ['React 18', 'Vite', 'TypeScript', 'Recharts', 'Zustand'] },
            { layer: 'Backend',  stack: ['Python 3.11', 'FastAPI', 'Uvicorn', 'Pydantic'] },
            { layer: 'ML / AI', stack: ['scikit-learn', 'RandomForestRegressor', 'NumPy'] },
            { layer: 'Data',    stack: ['Synthetic IoT telemetry', 'Correlated random walk', 'Rolling buffer'] },
          ].map(t => (
            <div key={t.layer}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.08em', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 'var(--space-3)' }}>
                {t.layer}
              </div>
              <div className="tech-chips">
                {t.stack.map(s => <span key={s} className="tech-chip">{s}</span>)}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Future */}
      <div className="card mb-6">
        <div className="about-section-title">🚀 Future Scope</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 'var(--space-4)', marginTop: 'var(--space-4)' }}>
          {[
            { icon: '📡', title: 'Real Sensor Integration', desc: 'Connect to SNMP, IPMI, or DCIM APIs for live rack telemetry' },
            { icon: '🤖', title: 'Online Learning', desc: 'Continuously retrain the model as new telemetry accumulates' },
            { icon: '🏭', title: 'DCIM Integration', desc: 'Integrate with data-centre infrastructure management platforms' },
            { icon: '📊', title: 'Carbon Awareness', desc: 'Factor grid carbon intensity into the cooling recommendation' },
          ].map(f => (
            <div key={f.title} style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: 'var(--space-4)' }}>
              <div style={{ fontSize: '1.5rem', marginBottom: 'var(--space-2)' }}>{f.icon}</div>
              <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4, fontSize: '0.9rem' }}>{f.title}</div>
              <div style={{ fontSize: '0.825rem', color: 'var(--text-secondary)' }}>{f.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Prototype Status */}
      <div className="prototype-status">
        <span className="prototype-status-title">Prototype Status</span>
        Current demonstration uses synthetic telemetry and simulated cooling models.
        The architecture is designed to integrate with real data-centre telemetry and cooling infrastructure
        in a production deployment.
      </div>

      {/* Disclaimer */}
      <div style={{ background: 'rgba(0,210,255,0.04)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: 'var(--space-5)', fontSize: '0.825rem', color: 'var(--text-muted)', lineHeight: 1.8, marginTop: 'var(--space-4)' }}>
        <strong style={{ color: 'var(--text-secondary)' }}>Important Note:</strong> The current prototype uses synthetic/simulated telemetry.
        All telemetry values, predictions, and recommendations are generated by a software simulation engine and a model
        trained on synthetic data. AQUACOOL AI is designed as a decision-support proof of concept and does
        not directly control physical cooling equipment. No real hardware, sensors, or data-centre
        infrastructure is required.
      </div>
    </div>
  )
}
