import { assetUrl } from '../api';
import React, { useEffect, useState } from 'react';
import api from '../api';
import { toast } from 'react-toastify';
import './Diagnosis.css';

const SYMPTOMS = [
  'Vomiting', 'Diarrhea', 'Lethargy', 'Loss of Appetite', 'Excessive Thirst',
  'Coughing', 'Itching', 'Limping', 'Fever', 'Seizures',
  'Sneezing', 'Runny Nose', 'Eye Discharge', 'Hair Loss', 'Weight Loss',
  'Excessive Urination', 'Bloating', 'Difficulty Breathing', 'Pale Gums', 'Head Shaking'
];

export default function Diagnosis() {
  const [pets, setPets] = useState([]);
  const [selectedPet, setSelectedPet] = useState('');
  const [selectedSymptoms, setSelectedSymptoms] = useState([]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/api/pets').then(r => { setPets(r.data); if (r.data.length > 0) setSelectedPet(r.data[0]._id); });
  }, []);

  const toggleSymptom = (s) => {
    setSelectedSymptoms(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]);
  };

  const handleDiagnose = async () => {
    if (!selectedPet) return toast.error('Please select a pet');
    if (selectedSymptoms.length === 0) return toast.error('Please select at least one symptom');
    setLoading(true);
    try {
      const res = await api.post('/api/diagnosis/predict', { petId: selectedPet, symptoms: selectedSymptoms });
      setResult(res.data);
      toast.success('Symptom check saved');
    } catch (err) {
      toast.error('Symptom Check failed. Please try again.');
    } finally { setLoading(false); }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1> Symptom Checker</h1>
        <p>Record symptoms and review limited reference associations for dogs. This is not a diagnosis.</p>
      </div>

      <div className="diagnosis-layout">
        {/* Input Panel */}
        <div className="diag-input-panel">
          <div className="card">
            <h3>1. Select Your Pet</h3>
            {pets.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No pets found. <a href="/pets" style={{ color: 'var(--green-600)' }}>Add a pet first</a>.</p>
            ) : (
              <div className="pet-selector">
                {pets.map(pet => (
                  <button type="button" key={pet._id} className={`pet-select-item ${selectedPet === pet._id ? 'selected' : ''}`} onClick={() => setSelectedPet(pet._id)}>
                    <span className="ps-icon">{pet.photo ? <img src={assetUrl(pet.photo)} alt="" /> : ''}</span>
                    <span>{pet.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {pets.find(p => p._id === selectedPet)?.species && pets.find(p => p._id === selectedPet).species !== 'Dog' && <div className="card" style={{marginTop:16}}><strong>Reference library limitation</strong><p>The current condition-reference library is dog-focused. Your selected symptoms can still be saved, but this tool will not suggest conditions for this pet.</p></div>}

          <div className="card" style={{ marginTop: 20 }}>
            <h3>2. Select Symptoms <span className="symptom-count">({selectedSymptoms.length} selected)</span></h3>
            <div className="symptoms-grid">
              {SYMPTOMS.map(s => (
                <button type="button" key={s} aria-pressed={selectedSymptoms.includes(s)} className={`symptom-chip ${selectedSymptoms.includes(s) ? 'selected' : ''}`} onClick={() => toggleSymptom(s)}>
                  <span className="chip-check">{selectedSymptoms.includes(s) ? '✓' : '+'}</span>
                  {s}
                </button>
              ))}
            </div>
          </div>

          <button className="btn-primary diag-btn" onClick={handleDiagnose} disabled={loading || selectedSymptoms.length === 0}>
            {loading ? ' Analyzing...' : ' Review Symptoms'}
          </button>
        </div>

        {/* Result Panel */}
        <div className="diag-result-panel">
          {!result ? (
            <div className="diag-placeholder card">
              <div style={{ fontSize: '4rem', marginBottom: 20 }}></div>
              <h3>Ready for a symptom check</h3>
              <p>Select a pet and symptoms, then review reference information</p>
              <div className="diag-tips">
                <div className="diag-tip"> Select all visible symptoms</div>
                <div className="diag-tip"> Share all relevant symptoms with your veterinarian</div>
                <div className="diag-tip"> Always consult a vet for serious conditions</div>
              </div>
            </div>
          ) : (
            <div className="diagnosis-result">
              <div className="result-header card">
                <h3>Symptom Reference Results</h3>
                <p>{result.symptoms.join(', ')}</p>
                <p style={{marginTop:8}}>These are simple rule-based reference associations, not probabilities or medical conclusions.</p>
              </div>

              <div className="card" style={{ marginTop: 16 }}>
                <h4> Conditions to discuss with your veterinarian</h4>
                {result.predictedDiseases.length === 0 ? <p>No direct reference matches are available for these symptoms. Please discuss the symptoms with your veterinarian.</p> : result.predictedDiseases.map((d, i) => (
                  <div className="disease-item" key={i}>
                    <div className="disease-info">
                      <div className="disease-name">{i + 1}. {d.disease}</div>
                      <div className="disease-desc">{d.description}</div>
                    </div>
                    <div className="confidence-bar-wrap">
                      <div className="conf-val">{d.symptomCount || 0} of {result.symptoms.length} selected symptoms associated</div>
                      <div className="confidence-bar">
                        <div className="conf-fill" style={{ width: `${Math.min(100, ((d.symptomCount || 0) / result.symptoms.length) * 100)}%` }} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="card" style={{ marginTop: 16 }}>
                <h4> Recommended next step</h4>
                <ul className="suggestion-list">
                  {['Arrange a veterinary assessment to confirm the cause.', 'Do not start or change medication based on this screening tool.'].map((t, i) => <li key={i}>{t}</li>)}
                </ul>
              </div>

              <div className="card" style={{ marginTop: 16 }}>
                <h4>When to seek urgent help</h4>
                <p>Breathing difficulty, seizures, collapse, severe bleeding, suspected poisoning or rapidly worsening symptoms need urgent veterinary attention. Contact an emergency clinic rather than relying on this reference tool.</p>
              </div>

              <div className="vet-notice">
                 <strong>This is not a veterinary diagnosis. Consult a licensed veterinarian</strong> for an accurate diagnosis and treatment plan. This tool is for informational purposes only.
              </div>

              <button className="btn-secondary" style={{ marginTop: 16 }} onClick={() => { setResult(null); setSelectedSymptoms([]); }}>
                 New Symptom Check
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
