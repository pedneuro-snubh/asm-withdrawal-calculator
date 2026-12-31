import { useState } from 'react'
import './App.css'
import { predict } from './model/predict'

type EpilepsyType = 'U' | 'F' | 'G' | 'FG';

interface FormData {
  Gender: boolean;
  'Age of seizure onset': number;
  'IED presence at diagnosis': boolean;
  'Abnormal MRI findings': boolean;
  'Classified as self-limited epilepsy'?: boolean;
  'Significant Epilepsy Etiology': boolean;
  'Developmental delay': boolean;
  'Family history of epilepsy': boolean;
  'History of febrile seizure': boolean;
  'Epilepsy type': EpilepsyType;
  'History of status epilepticus at diagnosis': boolean;
  '# of sz. before withdrawal': number;
  'Epilepsy duration before withdrawal': number;
  'Sz. free interval before withdrawal': number;
  '# of ASM before withdrawal': number;
  'IED presence before withdrawal': boolean;
}

interface PredictionResult {
  probability: number;
  prediction: number;
  success_relapse: string;
}

type ModelMode = 'combined' | 'self_removed';

// The paper's names for the two cohorts; used everywhere on the page.
const COHORT_LABEL: Record<ModelMode, string> = {
  combined: 'All types of epilepsies',
  self_removed: 'Self-limited epilepsy syndrome excluded',
};

const DEFAULT_FORM_DATA: FormData = {
  Gender: true,
  'Age of seizure onset': 0,
  'IED presence at diagnosis': false,
  'Abnormal MRI findings': false,
  'Classified as self-limited epilepsy': false,
  'Significant Epilepsy Etiology': false,
  'Developmental delay': false,
  'Family history of epilepsy': false,
  'History of febrile seizure': false,
  'Epilepsy type': 'U',
  'History of status epilepticus at diagnosis': false,
  '# of sz. before withdrawal': 0,
  'Epilepsy duration before withdrawal': 0,
  'Sz. free interval before withdrawal': 0,
  '# of ASM before withdrawal': 1,
  'IED presence before withdrawal': false,
};

function App() {
  const [modelMode, setModelMode] = useState<ModelMode>('combined');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState<FormData>(DEFAULT_FORM_DATA);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      if (name === '# of sz. before withdrawal') {
        setFormData(prev => ({ ...prev, [name]: checked ? 1 : 0 }));
      } else {
        setFormData(prev => ({ ...prev, [name]: checked }));
      }
    } else if (type === 'number') {
      setFormData(prev => ({ ...prev, [name]: parseInt(value) || 0 }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      // Computed in the browser; no data leaves this page.
      setResult(predict(modelMode, {
        ...formData,
        // Unset after an example of the other cohort was loaded.
        'Classified as self-limited epilepsy': formData['Classified as self-limited epilepsy'] ?? false,
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  // Invented examples; they do not describe real patients.
  const PRESETS_COMBINED: Record<string, FormData> = {
    'Example 1': {
      Gender: true,
      'Age of seizure onset': 90,
      'IED presence at diagnosis': true,
      'Abnormal MRI findings': false,
      'Classified as self-limited epilepsy': true,
      'Significant Epilepsy Etiology': false,
      'Developmental delay': false,
      'Family history of epilepsy': false,
      'History of febrile seizure': false,
      'Epilepsy type': 'F',
      'History of status epilepticus at diagnosis': false,
      '# of sz. before withdrawal': 0,
      'Epilepsy duration before withdrawal': 10,
      'Sz. free interval before withdrawal': 30,
      '# of ASM before withdrawal': 1,
      'IED presence before withdrawal': false,
    },
    'Example 2': {
      Gender: false,
      'Age of seizure onset': 60,
      'IED presence at diagnosis': true,
      'Abnormal MRI findings': false,
      'Classified as self-limited epilepsy': false,
      'Significant Epilepsy Etiology': false,
      'Developmental delay': false,
      'Family history of epilepsy': true,
      'History of febrile seizure': true,
      'Epilepsy type': 'G',
      'History of status epilepticus at diagnosis': false,
      '# of sz. before withdrawal': 1,
      'Epilepsy duration before withdrawal': 20,
      'Sz. free interval before withdrawal': 30,
      '# of ASM before withdrawal': 1,
      'IED presence before withdrawal': false,
    },
    'Example 3': {
      Gender: true,
      'Age of seizure onset': 110,
      'IED presence at diagnosis': true,
      'Abnormal MRI findings': true,
      'Classified as self-limited epilepsy': false,
      'Significant Epilepsy Etiology': true,
      'Developmental delay': false,
      'Family history of epilepsy': false,
      'History of febrile seizure': false,
      'Epilepsy type': 'F',
      'History of status epilepticus at diagnosis': false,
      '# of sz. before withdrawal': 1,
      'Epilepsy duration before withdrawal': 40,
      'Sz. free interval before withdrawal': 30,
      '# of ASM before withdrawal': 2,
      'IED presence before withdrawal': true,
    },
  };

  const PRESETS_SELF_REMOVED: Record<string, FormData> = {
    'Example 1': {
      Gender: false,
      'Age of seizure onset': 50,
      'IED presence at diagnosis': true,
      'Abnormal MRI findings': false,
      'Significant Epilepsy Etiology': false,
      'Developmental delay': false,
      'Family history of epilepsy': true,
      'History of febrile seizure': false,
      'Epilepsy type': 'G',
      'History of status epilepticus at diagnosis': false,
      '# of sz. before withdrawal': 0,
      'Epilepsy duration before withdrawal': 10,
      'Sz. free interval before withdrawal': 40,
      '# of ASM before withdrawal': 1,
      'IED presence before withdrawal': false,
    },
    'Example 2': {
      Gender: true,
      'Age of seizure onset': 100,
      'IED presence at diagnosis': true,
      'Abnormal MRI findings': false,
      'Significant Epilepsy Etiology': false,
      'Developmental delay': false,
      'Family history of epilepsy': false,
      'History of febrile seizure': true,
      'Epilepsy type': 'F',
      'History of status epilepticus at diagnosis': true,
      '# of sz. before withdrawal': 1,
      'Epilepsy duration before withdrawal': 20,
      'Sz. free interval before withdrawal': 30,
      '# of ASM before withdrawal': 1,
      'IED presence before withdrawal': false,
    },
    'Example 3': {
      Gender: false,
      'Age of seizure onset': 80,
      'IED presence at diagnosis': true,
      'Abnormal MRI findings': true,
      'Significant Epilepsy Etiology': true,
      'Developmental delay': false,
      'Family history of epilepsy': true,
      'History of febrile seizure': false,
      'Epilepsy type': 'F',
      'History of status epilepticus at diagnosis': false,
      '# of sz. before withdrawal': 1,
      'Epilepsy duration before withdrawal': 40,
      'Sz. free interval before withdrawal': 30,
      '# of ASM before withdrawal': 2,
      'IED presence before withdrawal': true,
    },
  };

  const currentPresets = modelMode === 'combined' ? PRESETS_COMBINED : PRESETS_SELF_REMOVED;

  const loadPreset = (presetName: string) => {
    const preset = currentPresets[presetName];
    setFormData({
      ...preset,
      // Handle the optional feature correctly when switching presets
      'Classified as self-limited epilepsy': modelMode === 'combined' ? (preset['Classified as self-limited epilepsy'] ?? false) : undefined
    });
    setResult(null);
  };

  const handleReset = () => {
    setFormData({
      ...DEFAULT_FORM_DATA,
      'Classified as self-limited epilepsy': modelMode === 'combined' ? false : undefined
    });
    setResult(null);
    setError(null);
  };

  return (
    <div className="container">
      <header>
        <h1>ASM Withdrawal Outcome Predictor</h1>
        <p className="subtitle">Clinical Decision Support Tool</p>
      </header>

      <div className="mode-toggle">
        <button 
          className={modelMode === 'combined' ? 'active' : ''} 
          onClick={() => { setModelMode('combined'); setResult(null); }}
        >
          {COHORT_LABEL.combined}
        </button>
        <button 
          className={modelMode === 'self_removed' ? 'active' : ''} 
          onClick={() => { setModelMode('self_removed'); setResult(null); }}
        >
          {COHORT_LABEL.self_removed}
        </button>
      </div>

      <main className="content-3-col">
        <aside className="presets-column">
          <div className="presets-container">
            <h3>Examples: {COHORT_LABEL[modelMode]}</h3>
            <div className="presets-list">
              {Object.keys(currentPresets).map(name => (
                <button key={name} type="button" onClick={() => loadPreset(name)} className="preset-btn">
                  {name}
                </button>
              ))}
            </div>
            <button type="button" onClick={handleReset} className="reset-btn">
              Reset to Default
            </button>
          </div>
        </aside>

        <section className="form-column">
          <form onSubmit={handleSubmit} className="prediction-form">
            <div className="form-grid">
              {/* Categorical/Boolean features */}
              <div className="form-group">
                <label>Sex</label>
                <select name="Gender" value={formData.Gender ? 'true' : 'false'} onChange={(e) => setFormData(p => ({...p, Gender: e.target.value === 'true'}))}>
                  <option value="true">Male</option>
                  <option value="false">Female</option>
                </select>
              </div>

              <div className="form-group">
                <label>Epilepsy Type</label>
                <select name="Epilepsy type" value={formData['Epilepsy type']} onChange={handleInputChange}>
                  <option value="U">Unknown</option>
                  <option value="F">Focal</option>
                  <option value="G">Generalized</option>
                  <option value="FG">Combined focal and generalized</option>
                </select>
              </div>

              <div className="form-group checkbox-group">
                <label>
                  <input type="checkbox" name="IED presence at diagnosis" checked={formData['IED presence at diagnosis']} onChange={handleInputChange} />
                  Presence of IEDs at diagnosis
                </label>
              </div>

              <div className="form-group checkbox-group">
                <label>
                  <input type="checkbox" name="Abnormal MRI findings" checked={formData['Abnormal MRI findings']} onChange={handleInputChange} />
                  Abnormal MRI findings
                </label>
              </div>

              {modelMode === 'combined' && (
                <div className="form-group checkbox-group">
                  <label>
                    <input type="checkbox" name="Classified as self-limited epilepsy" checked={formData['Classified as self-limited epilepsy'] ?? false} onChange={handleInputChange} />
                    Self-limited epilepsy syndrome
                  </label>
                </div>
              )}

              <div className="form-group checkbox-group">
                <label>
                  <input type="checkbox" name="Significant Epilepsy Etiology" checked={formData['Significant Epilepsy Etiology']} onChange={handleInputChange} />
                  Significant epilepsy etiology
                </label>
              </div>

              <div className="form-group checkbox-group">
                <label>
                  <input type="checkbox" name="Developmental delay" checked={formData['Developmental delay']} onChange={handleInputChange} />
                  Presence of developmental delay at diagnosis
                </label>
              </div>

              <div className="form-group checkbox-group">
                <label>
                  <input type="checkbox" name="Family history of epilepsy" checked={formData['Family history of epilepsy']} onChange={handleInputChange} />
                  Family history of epilepsy (1st degree)
                </label>
              </div>

              <div className="form-group checkbox-group">
                <label>
                  <input type="checkbox" name="History of febrile seizure" checked={formData['History of febrile seizure']} onChange={handleInputChange} />
                  History of febrile seizures
                </label>
              </div>

              <div className="form-group checkbox-group">
                <label>
                  <input type="checkbox" name="History of status epilepticus at diagnosis" checked={formData['History of status epilepticus at diagnosis']} onChange={handleInputChange} />
                  History of status epilepticus at diagnosis
                </label>
              </div>

              <div className="form-group checkbox-group">
                <label>
                  <input type="checkbox" name="IED presence before withdrawal" checked={formData['IED presence before withdrawal']} onChange={handleInputChange} />
                  Presence of IEDs before withdrawal
                </label>
              </div>

              <div className="form-group">
                <label>Number of seizures before withdrawal</label>
                <select name="# of sz. before withdrawal" value={formData['# of sz. before withdrawal']} onChange={handleInputChange}>
                  <option value="0">0–9</option>
                  <option value="1">10 or more</option>
                </select>
              </div>

              {/* Numerical features */}
              <div className="form-group">
                <label>Age at seizure onset (months)</label>
                <input type="number" name="Age of seizure onset" value={formData['Age of seizure onset']} onChange={handleInputChange} min="0" />
              </div>

              <div className="form-group">
                <label>Epilepsy duration, onset to last seizure (months)</label>
                <input type="number" name="Epilepsy duration before withdrawal" value={formData['Epilepsy duration before withdrawal']} onChange={handleInputChange} min="0" />
              </div>

              <div className="form-group">
                <label>Seizure-free interval, last seizure to withdrawal (months)</label>
                <input type="number" name="Sz. free interval before withdrawal" value={formData['Sz. free interval before withdrawal']} onChange={handleInputChange} min="0" />
              </div>

              <div className="form-group">
                <label>Number of ASMs before withdrawal</label>
                <input type="number" name="# of ASM before withdrawal" value={formData['# of ASM before withdrawal']} onChange={handleInputChange} min="1" />
              </div>
            </div>

            <button type="submit" className="submit-btn" disabled={loading}>
              {loading ? 'Processing...' : 'Predict Outcome'}
            </button>
          </form>

          <div className="definition-box">
            <h2>Information & Definitions</h2>
            
            <div className="def-section">
              <h3>Result Interpretation</h3>
              <p><strong>Success Probability:</strong> The predicted probability of successful withdrawal: at least 12 months of seizure freedom after tapering antiseizure medication (ASM). It should support, not replace, clinical judgment.</p>
            </div>

            <div className="def-section">
              <h3>Clinical Grouping</h3>
              <div className="def-grid">
                <div className="def-item">
                  <dt>{COHORT_LABEL.combined}</dt>
                  <dd>Developed in the full cohort of patients with pediatric-onset epilepsy who attempted ASM withdrawal, including those with a self-limited epilepsy syndrome.</dd>
                </div>
                <div className="def-item">
                  <dt>{COHORT_LABEL.self_removed}</dt>
                  <dd>Developed without patients who had a self-limited epilepsy syndrome, that is, a syndrome expected to remit with age (e.g., self-limited epilepsy with centrotemporal spikes). Use it for patients without such a diagnosis.</dd>
                </div>
              </div>
            </div>

            <div className="def-section">
              <h3>Glossary of Terms</h3>
              <div className="def-grid">
                <div className="def-item">
                  <dt>IED</dt>
                  <dd>Interictal Epileptiform Discharge – Abnormal brain waves (spikes/sharp waves) detected on EEG between clinical seizures.</dd>
                </div>
                <div className="def-item">
                  <dt>Status Epilepticus</dt>
                  <dd>In this study, a seizure lasting more than 15 minutes.</dd>
                </div>
                <div className="def-item">
                  <dt>Etiology</dt>
                  <dd>The underlying cause of epilepsy. Mark it as significant if any etiology has been identified according to the International League Against Epilepsy classification.</dd>
                </div>
                <div className="def-item">
                  <dt>Number of Seizures</dt>
                  <dd>All seizures before the start of withdrawal, counted as 0–9 or 10 or more.</dd>
                </div>
                <div className="def-item">
                  <dt>Febrile Seizure</dt>
                  <dd>A convulsion in a child caused by a spike in body temperature, often from an infection.</dd>
                </div>
                <div className="def-item">
                  <dt>Developmental Delay</dt>
                  <dd>When a child does not reach developmental milestones (such as walking or talking) at the expected age.</dd>
                </div>
                <div className="def-item">
                  <dt>Epilepsy Duration</dt>
                  <dd>The time from seizure onset to the last seizure.</dd>
                </div>
                <div className="def-item">
                  <dt>Seizure-Free Interval</dt>
                  <dd>The time from the last seizure to the start of ASM withdrawal.</dd>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="results-column">
          {error && <div className="error-msg">{error}</div>}
          
          {result ? (
            <div className="result-card">
              <div className="probability-bar">
                <div
                  className="probability-fill"
                  style={{ width: `${result.probability * 100}%` }}
                ></div>
              </div>
              <p className="probability-text">Success Probability: {(result.probability * 100).toFixed(1)}%</p>
              <p className="disclaimer">For research only.</p>
            </div>
          ) : (
            <div className="result-placeholder">
              <p>Enter data and click Predict to see outcome</p>
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

export default App
