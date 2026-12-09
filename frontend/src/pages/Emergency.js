import React, { useState } from 'react';
import './Emergency.css';

const firstAidTips = [
  { title: 'Choking', icon: '', steps: ['Stay calm and restrain your pet gently','Open mouth carefully and look for visible obstruction','Do not push fingers blindly into the throat or attempt a procedure you are not trained to perform','Rush to vet immediately even if object removed'] },
  { title: 'Poisoning', icon: '', steps: ['Do NOT induce vomiting unless directed by vet','Note what was ingested and how much','Call poison control or vet immediately','Keep pet calm and warm','Do not give food or water until vet advises'] },
  { title: 'Seizure', icon: '', steps: ['Do NOT restrain the pet during seizure','Move away sharp objects to prevent injury','Time the seizure duration','Keep room dark and quiet','Call vet if seizure lasts more than 5 minutes'] },
  { title: 'Bleeding', icon: '', steps: ['Apply firm pressure with clean cloth','Elevate the injured area if possible','Do NOT remove cloth if soaked — add more on top','Do not apply a tourniquet unless specifically instructed by a veterinarian','Rush to emergency vet immediately'] },
  { title: 'Heatstroke', icon: '', steps: ['Move pet to cool shaded area immediately','Apply cool (not cold) water to body','Fan the pet to aid cooling','Do not force water or food','Head to vet — heatstroke can be fatal quickly'] },
  { title: 'Burns', icon: '', steps: ['Cool the burn with running cool water for 10 min','Do NOT apply butter, oil or toothpaste','Cover loosely with clean damp cloth','Do not burst any blisters','Take to vet for assessment and pain relief'] },
];

export default function Emergency() {
  const [vetPhone, setVetPhone] = useState(() => localStorage.getItem('pawprints-emergency-vet') || '');
  const [selectedTip, setSelectedTip] = useState(null);

  const saveVetPhone = (value) => { setVetPhone(value); localStorage.setItem('pawprints-emergency-vet', value); };

  return (
    <div className="page-container">
      <div className="emergency-hero">
        <div className="em-hero-content">
          <div className="em-icon"></div>
          <h1>Emergency Help</h1>
          <p>Practical first-aid reminders and quick access to a map search for veterinary care</p>
          <a className="em-alert-btn" href="https://www.google.com/maps/search/?api=1&query=emergency+veterinary+clinic+near+me" target="_blank" rel="noreferrer">Find emergency veterinary care</a>
          <div style={{fontSize:'0.82rem',color:'rgba(255,255,255,0.7)',marginTop:10}}>This opens a map search. It does not send an alert or share your location automatically.</div>
        </div>
      </div>

      <div className="card" style={{marginBottom:32}}>
        <h3 style={{marginBottom:8}}>Your veterinarian's emergency number</h3>
        <p style={{fontSize:'0.88rem',color:'var(--text-light)',marginBottom:12}}>Save a number you have verified with your clinic. It stays on this device.</p>
        <div style={{display:'flex',gap:10,flexWrap:'wrap'}}>
          <input aria-label="Veterinarian phone number" value={vetPhone} onChange={e => saveVetPhone(e.target.value)} placeholder="Enter verified clinic phone number" style={{flex:'1 1 240px',padding:'12px 14px',border:'1px solid var(--border)',borderRadius:10}} />
          {vetPhone.trim() && <a className="btn-primary" href={`tel:${vetPhone.replace(/[^+0-9]/g, '')}`} style={{display:'inline-flex',alignItems:'center'}}>Call saved clinic</a>}
        </div>
      </div>

      <h2 style={{marginBottom:8}}>First Aid Guide</h2>
      <p style={{color:'var(--text-light)',marginBottom:16}}>These are general reminders, not a substitute for professional instructions. Contact a veterinarian immediately in an emergency.</p>
      <div className="grid-3" style={{marginBottom:32}}>
        {firstAidTips.map((tip, i) => (
          <div key={i} className={`first-aid-card card ${selectedTip===i?'expanded':''}`}>
            <button type="button" className="first-aid-toggle" aria-expanded={selectedTip===i} onClick={() => setSelectedTip(selectedTip===i?null:i)}>
              <strong>{tip.title}</strong>
              <span aria-hidden="true">{selectedTip===i?'−':'+'}</span>
            </button>
            {selectedTip === i && (
              <ol style={{marginTop:14,paddingLeft:20}}>
                {tip.steps.map((s,j) => <li key={j} style={{fontSize:'0.85rem',color:'var(--text-mid)',marginBottom:6,lineHeight:1.5}}>{s}</li>)}
              </ol>
            )}
          </div>
        ))}
      </div>


    </div>
  );
}
