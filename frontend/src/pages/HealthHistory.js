import React, { useEffect, useState } from 'react';
import api from '../api';
import { Bar, Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend } from 'chart.js';
ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

export default function HealthHistory() {
  const [pets, setPets] = useState([]);
  const [selectedPet, setSelectedPet] = useState('');
  const [history, setHistory] = useState([]);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get('/api/pets').then(r => { setPets(r.data); if (r.data.length) setSelectedPet(r.data[0]._id); });
  }, []);

  useEffect(() => {
    if (!selectedPet) return;
    api.get(`/api/health-history/${selectedPet}`).then(r => setHistory(r.data));
    api.get(`/api/health-history/stats/${selectedPet}`).then(r => setStats(r.data));
  }, [selectedPet]);

  const chartColors = ['#a8d5a2','#62c462','#3a9a3a','#c8f0c8','#8dd98d'];

  return (
    <div className="page-container">
      <div className="page-header"><h1> Health History</h1><p>Track your pet's health trends over time</p></div>

      <div className="form-group" style={{maxWidth:280}}>
        <label>Select Pet</label>
        <select value={selectedPet} onChange={e => setSelectedPet(e.target.value)}>
          {pets.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
        </select>
      </div>

      {stats && (
        <div className="grid-3" style={{marginBottom:24}}>
          <div className="card" style={{textAlign:'center'}}>
            <div style={{fontSize:'2rem',marginBottom:8}}></div>
            <div style={{fontSize:'2rem',fontFamily:'var(--font-display)',color:'var(--green-700)',fontWeight:600}}>{stats.totalDiagnoses}</div>
            <div style={{color:'var(--text-muted)',fontSize:'0.85rem'}}>Symptom checks saved</div>
          </div>
          <div className="card">
            <h4 style={{marginBottom:16}}>Commonly recorded symptoms</h4>
            <Doughnut data={{
              labels:Object.keys(stats.commonSymptoms),
              datasets:[{data:Object.values(stats.commonSymptoms),backgroundColor:chartColors,borderWidth:0}]
            }} options={{plugins:{legend:{position:'right'}},cutout:'65%'}} />
          </div>
          <div className="card">
            <h4 style={{marginBottom:16}}>Monthly symptom checks</h4>
            <Bar data={{
              labels:Object.keys(stats.monthlyData).slice(-6),
              datasets:[{label:'Symptom checks',data:Object.values(stats.monthlyData).slice(-6),backgroundColor:'#a8d5a2',borderRadius:8}]
            }} options={{plugins:{legend:{display:false}},scales:{y:{beginAtZero:true,ticks:{stepSize:1}}}}} />
          </div>
        </div>
      )}

      {history.length === 0 ? (
        <div className="empty-state card"><div className="emoji"></div><h3>No health history yet</h3><p>Use the Symptom Checker to start tracking your pet's health</p></div>
      ) : (
        <div style={{display:'flex',flexDirection:'column',gap:16}}>
          {history.map(h => (
            <div className="card" key={h._id}>
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:12}}>
                <div>
                  <div style={{fontWeight:600,fontSize:'1rem',marginBottom:4}}>Symptoms recorded: {h.symptoms.join(', ')}</div>
                  <div style={{fontSize:'0.8rem',color:'var(--text-muted)'}}>{new Date(h.date).toLocaleString()}</div>
                </div>
              </div>
              <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
                {h.predictedDiseases.map((d,i) => (
                  <div key={i} style={{background:'var(--green-50)',border:'1px solid var(--border)',borderRadius:'var(--radius-sm)',padding:'8px 14px',fontSize:'0.85rem'}}>
                    <strong>Reference to discuss: {d.disease}</strong>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
