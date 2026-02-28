import { useState, useEffect } from "react";

const GF = "https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap";
const PERSONALITIES = ["Professional","Playful","Luxurious","Minimal","Bold","Friendly","Technical","Creative","Elegant","Edgy","Warm","Innovative"];
const INDUSTRIES = ["Technology","Fashion","Food & Beverage","Health & Wellness","Finance","Education","Real Estate","Beauty","Retail","Travel","Legal","Creative Agency","SaaS","Non-profit","Entertainment","Sports"];

const css = `
  @keyframes spin { to { transform: rotate(360deg); } }
  @keyframes fadeUp { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }
  @keyframes pulse { 0%,100% { opacity:1; } 50% { opacity:0.4; } }
  @keyframes float { 0%,100% { transform:translateY(0); } 50% { transform:translateY(-8px); } }
  * { box-sizing:border-box; }
  textarea:focus, input:focus { outline:none; border-color:#6c63ff !important; box-shadow:0 0 0 3px rgba(108,99,255,0.12) !important; }
  ::-webkit-scrollbar{width:6px} ::-webkit-scrollbar-track{background:#f1f1f1} ::-webkit-scrollbar-thumb{background:#ccc;border-radius:3px}
  .chip:hover{transform:scale(1.04)}
`;

// ── helpers ──────────────────────────────────────────────────────────────────
const renderLogo = (els = [], vb = "0 0 100 100", w = 40, h = 40) => {
  try {
    const nodes = els.filter(e => e?.type && e?.attrs).map((el, i) => {
      const a = { ...el.attrs };
      const T = el.type;
      if (T === "path")    return <path    key={i} {...a} />;
      if (T === "circle")  return <circle  key={i} {...a} />;
      if (T === "rect")    return <rect    key={i} {...a} />;
      if (T === "polygon") return <polygon key={i} {...a} />;
      if (T === "ellipse") return <ellipse key={i} {...a} />;
      if (T === "line")    return <line    key={i} {...a} />;
      return null;
    });
    return <svg width={w} height={h} viewBox={vb}>{nodes}</svg>;
  } catch { return <svg width={w} height={h} viewBox={vb}><circle cx="50" cy="50" r="40" fill="white" opacity="0.7"/></svg>; }
};

const safe = fn => { try { return fn(); } catch(e) { return <div style={{padding:20,color:"#e53e3e",background:"#fff5f5",borderRadius:12,fontSize:13}}>⚠ {e.message}</div>; }};

const fallbackElements = (p="#6c63ff", a="#f093fb") => [
  {type:"circle",attrs:{cx:"50",cy:"50",r:"45",fill:p}},
  {type:"path",  attrs:{d:"M25 50 Q50 18 75 50 Q50 82 25 50 Z",fill:"white",opacity:"0.92"}},
  {type:"circle",attrs:{cx:"50",cy:"50",r:"13",fill:p}},
  {type:"circle",attrs:{cx:"50",cy:"50",r:"6", fill:a}}
];

const parseJSON = txt => {
  try { return JSON.parse(txt.trim()); } catch {}
  try { return JSON.parse(txt.replace(/```json\s*|```\s*/g,"").trim()); } catch {}
  const s = txt.indexOf("{"), e = txt.lastIndexOf("}");
  if (s!==-1 && e>s) return JSON.parse(txt.slice(s,e+1));
  throw new Error("Could not parse response");
};

const sanitize = (kit, form) => {
  if (!kit) kit = {};
  if (!kit.colors?.length) kit.colors = [{name:"Primary",hex:"#6c63ff",usage:"Main"},{name:"Secondary",hex:"#9b59b6",usage:"Secondary"},{name:"Accent",hex:"#f093fb",usage:"Accent"},{name:"Light",hex:"#f5f3ff",usage:"BG"},{name:"Dark",hex:"#111111",usage:"Text"}];
  if (!kit.fonts?.heading) kit.fonts = {heading:{name:"Playfair Display",weight:"700",rationale:"Elegant"},body:{name:"Inter",weight:"400",rationale:"Readable"},accent:{name:"Lato",weight:"400",rationale:"Versatile"}};
  if (!kit.brandVoice?.tone) kit.brandVoice = {tone:["Confident","Clear","Trustworthy"],description:"A brand built on quality.",sampleCopy:"We help you succeed.",doList:["Be direct","Be helpful","Be consistent"],dontList:["Be vague","Be slow","Over-promise"]};
  const p0 = kit.colors[0]?.hex||"#6c63ff", a0 = kit.colors[2]?.hex||"#f093fb";
  if (!kit.logo?.elements?.length) kit.logo = {viewBox:"0 0 100 100",concept:"Geometric brand mark",elements:fallbackElements(p0,a0)};
  kit.logo.elements = (kit.logo.elements||[]).filter(e=>e?.type&&e?.attrs);
  if (!kit.logo.elements.length) kit.logo.elements = fallbackElements(p0,a0);
  if (!kit.tagline) kit.tagline = "Built for what's next.";
  if (!kit.missionStatement) kit.missionStatement = `${form?.name||"We"} exist to deliver exceptional value.`;
  if (!kit.personality) kit.personality = {keywords:["Innovative","Reliable","Modern","Bold"],archetype:"Creator",competitorDiff:"Uniquely positioned for impact."};
  return kit;
};

// ── main app ──────────────────────────────────────────────────────────────────
export default function App() {
  const [step,setStep]   = useState(0);
  const [form,setForm]   = useState({name:"",description:"",industry:"",audience:"",personality:[]});
  const [loading,setLoading] = useState(false);
  const [loadMsg,setLoadMsg] = useState(0);
  const [kit,setKit]     = useState(null);
  const [error,setError] = useState("");
  const [feedback,setFeedback] = useState("");
  const [fbLoading,setFbLoading] = useState(false);
  const [fbStatus,setFbStatus]   = useState("");
  const [tab,setTab]     = useState("kit");

  const MSGS = ["Crafting your color palette…","Designing your logo…","Defining brand voice…","Pairing perfect fonts…","Building mockups…","Polishing everything…"];
  useEffect(()=>{ if(!loading) return; const iv=setInterval(()=>setLoadMsg(m=>(m+1)%MSGS.length),1800); return()=>clearInterval(iv); },[loading]);

  const up = (k,v) => setForm(f=>({...f,[k]:v}));
  const toggleP = p => setForm(f=>({...f,personality:f.personality.includes(p)?f.personality.filter(x=>x!==p):f.personality.length<4?[...f.personality,p]:f.personality}));
  const canNext = ()=>{ if(step===0)return form.name.trim()&&form.description.trim(); if(step===1)return form.industry; if(step===2)return form.audience.trim(); if(step===3)return form.personality.length>0; return true; };

  const buildPrompt = extra => `You are the world's greatest graphic designer — better than Paul Rand, Saul Bass, and Aaron Draplin. Create a legendary brand kit.
${extra?`\nFeedback to apply precisely: ${extra}\n`:""}
Business: ${form.name}
Description: ${form.description}
Industry: ${form.industry}
Audience: ${form.audience}
Personality: ${form.personality.join(", ")}

CRITICAL: Return ONLY a raw JSON object. Start with { end with }. No prose, no markdown.

LOGO: Use 3-6 SVG elements (path/circle/rect/polygon/ellipse). Use real hex colors. Create depth with overlapping shapes and negative space.

{"tagline":"string","missionStatement":"string","brandVoice":{"tone":["w","w","w"],"description":"string","sampleCopy":"string","doList":["s","s","s"],"dontList":["s","s","s"]},"colors":[{"name":"Primary","hex":"#HEX","usage":"s"},{"name":"Secondary","hex":"#HEX","usage":"s"},{"name":"Accent","hex":"#HEX","usage":"s"},{"name":"Light","hex":"#HEX","usage":"s"},{"name":"Dark","hex":"#HEX","usage":"s"}],"fonts":{"heading":{"name":"Google Font","weight":"700","rationale":"s"},"body":{"name":"Google Font","weight":"400","rationale":"s"},"accent":{"name":"Google Font","weight":"400","rationale":"s"}},"logo":{"viewBox":"0 0 100 100","concept":"s","elements":[{"type":"circle","attrs":{"cx":"50","cy":"50","r":"45","fill":"#HEX"}},{"type":"path","attrs":{"d":"M…","fill":"white","opacity":"0.9"}},{"type":"circle","attrs":{"cx":"50","cy":"50","r":"12","fill":"#HEX"}}]},"personality":{"keywords":["s","s","s","s"],"archetype":"s","competitorDiff":"s"}}`;

  const callAPI = async (prompt) => {
    const res = await fetch("https://api.anthropic.com/v1/messages",{
      method:"POST", headers:{"Content-Type":"application/json"},
      body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:4000,messages:[{role:"user",content:prompt}]})
    });
    if(!res.ok){ const e=await res.json().catch(()=>{}); throw new Error(e?.error?.message||`HTTP ${res.status}`); }
    const data=await res.json();
    if(data.error) throw new Error(data.error.message);
    const text=data.content?.[0]?.text||"";
    if(!text) throw new Error("Empty response");
    return sanitize(parseJSON(text),form);
  };

  const withRetry = async (fn, onSuccess, onFail) => {
    for(let i=1;i<=3;i++){
      try{ const r=await fn(); onSuccess(r); return; }
      catch(e){ console.error(`Attempt ${i}:`,e.message); if(i===3) onFail(e.message); else await new Promise(r=>setTimeout(r,1500*i)); }
    }
  };

  const generate = () => {
    setLoading(true); setError(""); setLoadMsg(0);
    withRetry(()=>callAPI(buildPrompt("")),
      kit=>{ setKit(kit); setTab("kit"); setLoading(false); },
      msg=>{ setError(`Failed: ${msg}. Please try again.`); setLoading(false); }
    );
  };

  const applyFeedback = () => {
    if(!feedback.trim()) return;
    setFbLoading(true); setFbStatus("");
    withRetry(()=>callAPI(buildPrompt(feedback)+`\n\nExisting kit:\n${JSON.stringify(kit)}\n\nApply all feedback. Return only raw JSON starting with {`),
      kit=>{ setKit(kit); setFeedback(""); setFbStatus("✓ Updated!"); setTab("kit"); setTimeout(()=>setFbStatus(""),3000); setFbLoading(false); },
      msg=>{ setFbStatus(`✗ Failed: ${msg}`); setFbLoading(false); }
    );
  };

  if(loading) return <Loader msg={MSGS[loadMsg]} name={form.name}/>;
  if(kit)     return <Result kit={kit} form={form} tab={tab} setTab={setTab} onReset={()=>{setKit(null);setStep(0);setForm({name:"",description:"",industry:"",audience:"",personality:[]});}} feedback={feedback} setFeedback={setFeedback} applyFeedback={applyFeedback} fbLoading={fbLoading} fbStatus={fbStatus}/>;

  return (
    <div style={{minHeight:"100vh",background:"linear-gradient(135deg,#f5f3ff,#fdf2f8,#f0f9ff)",fontFamily:"Inter,sans-serif",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:"24px 16px"}}>
      <style>{css}</style><link href={GF} rel="stylesheet"/>
      <div style={{maxWidth:580,width:"100%"}}>
        {/* Hero */}
        <div style={{textAlign:"center",marginBottom:44}}>
          <div style={{display:"inline-flex",alignItems:"center",gap:10,background:"white",border:"1.5px solid #e8e0ff",borderRadius:100,padding:"8px 18px",marginBottom:24,boxShadow:"0 2px 12px rgba(108,99,255,0.1)"}}>
            <span style={{fontSize:18}}>✦</span><span style={{fontSize:13,fontWeight:600,color:"#6c63ff",letterSpacing:0.5}}>AI-Powered Brand Generator</span>
          </div>
          <h1 style={{fontSize:42,fontWeight:900,color:"#111",margin:"0 0 14px",lineHeight:1.1,letterSpacing:-1}}>
            Your brand,<br/><span style={{background:"linear-gradient(135deg,#6c63ff,#f093fb)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>beautifully crafted.</span>
          </h1>
          <p style={{color:"#888",fontSize:16,margin:0,lineHeight:1.6}}>Answer 4 quick questions. Get a complete brand identity in seconds.</p>
        </div>
        {/* Steps */}
        <div style={{display:"flex",alignItems:"center",marginBottom:28}}>
          {["Business","Industry","Audience","Personality"].map((s,i)=>(
            <div key={s} style={{display:"flex",alignItems:"center",flex:1}}>
              <div style={{display:"flex",flexDirection:"column",alignItems:"center",flex:1}}>
                <div style={{width:32,height:32,borderRadius:"50%",background:i<step?"#6c63ff":i===step?"white":"white",border:`2px solid ${i<=step?"#6c63ff":"#e0e0e0"}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,fontWeight:700,color:i<step?"white":i===step?"#6c63ff":"#ccc",boxShadow:i===step?"0 0 0 4px rgba(108,99,255,0.15)":"none",transition:"all 0.3s"}}>
                  {i<step?"✓":i+1}
                </div>
                <div style={{fontSize:11,fontWeight:i===step?700:400,color:i<=step?"#6c63ff":"#bbb",marginTop:5}}>{s}</div>
              </div>
              {i<3&&<div style={{height:2,flex:1,background:i<step?"#6c63ff":"#e8e0ff",marginBottom:18,transition:"background 0.3s"}}/>}
            </div>
          ))}
        </div>
        {/* Card */}
        <div style={{background:"white",borderRadius:24,padding:"36px",boxShadow:"0 4px 40px rgba(108,99,255,0.08)",border:"1px solid rgba(108,99,255,0.08)",animation:"fadeUp 0.4s ease"}}>
          {step===0&&<Step0 form={form} up={up}/>}
          {step===1&&<Step1 form={form} up={up}/>}
          {step===2&&<Step2 form={form} up={up}/>}
          {step===3&&<Step3 form={form} toggleP={toggleP}/>}
          {error&&<div style={{background:"#fff5f5",border:"1px solid #fecaca",borderRadius:10,padding:"12px 16px",color:"#dc2626",fontSize:14,marginTop:16}}>{error}</div>}
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginTop:32}}>
            <button onClick={()=>setStep(s=>s-1)} disabled={step===0}
              style={{padding:"12px 22px",border:"1.5px solid #e5e5e5",borderRadius:12,background:"white",color:step===0?"#ddd":"#555",fontSize:15,fontWeight:500,cursor:step===0?"default":"pointer"}}>
              ← Back
            </button>
            {step<3
              ? <button onClick={()=>setStep(s=>s+1)} disabled={!canNext()}
                  style={{padding:"13px 30px",border:"none",borderRadius:12,background:canNext()?"linear-gradient(135deg,#6c63ff,#9b59b6)":"#e5e5e5",color:"white",fontSize:15,fontWeight:700,cursor:canNext()?"pointer":"default",boxShadow:canNext()?"0 4px 16px rgba(108,99,255,0.3)":"none"}}>
                  Continue →
                </button>
              : <button onClick={generate} disabled={!canNext()}
                  style={{padding:"13px 30px",border:"none",borderRadius:12,background:canNext()?"linear-gradient(135deg,#6c63ff,#f093fb)":"#e5e5e5",color:"white",fontSize:15,fontWeight:700,cursor:canNext()?"pointer":"default",boxShadow:canNext()?"0 4px 20px rgba(108,99,255,0.35)":"none",display:"flex",alignItems:"center",gap:8}}>
                  <span>✦</span> Generate My Brand Kit
                </button>
            }
          </div>
        </div>
      </div>
    </div>
  );
}

// ── form steps ────────────────────────────────────────────────────────────────
const TA = ({value,onChange,placeholder,rows=4}) => (
  <textarea value={value} onChange={onChange} placeholder={placeholder} rows={rows}
    style={{width:"100%",border:"1.5px solid #e8e8e8",borderRadius:12,padding:"14px 16px",fontSize:15,fontFamily:"Inter,sans-serif",color:"#111",background:"#fafafa",resize:"vertical",transition:"all 0.2s"}}/>
);
const TI = ({value,onChange,placeholder}) => (
  <input value={value} onChange={onChange} placeholder={placeholder}
    style={{width:"100%",border:"1.5px solid #e8e8e8",borderRadius:12,padding:"14px 16px",fontSize:15,fontFamily:"Inter,sans-serif",color:"#111",background:"#fafafa",transition:"all 0.2s"}}/>
);
const Lbl = ({children}) => <div style={{fontSize:13,fontWeight:700,color:"#555",marginBottom:8,letterSpacing:0.3,textTransform:"uppercase"}}>{children}</div>;

function Step0({form,up}){
  return <div style={{animation:"fadeUp 0.3s ease"}}>
    <h2 style={{fontSize:22,fontWeight:800,color:"#111",margin:"0 0 6px"}}>Tell us about your business</h2>
    <p style={{color:"#999",fontSize:14,margin:"0 0 28px"}}>Let's start with the basics.</p>
    <Lbl>Business Name</Lbl><TI value={form.name} onChange={e=>up("name",e.target.value)} placeholder="e.g. Lumina Studio"/>
    <div style={{marginTop:20}}><Lbl>What does your business do?</Lbl><TA value={form.description} onChange={e=>up("description",e.target.value)} placeholder="Describe your products, services, and what makes you special…"/></div>
  </div>;
}
function Step1({form,up}){
  return <div style={{animation:"fadeUp 0.3s ease"}}>
    <h2 style={{fontSize:22,fontWeight:800,color:"#111",margin:"0 0 6px"}}>What's your industry?</h2>
    <p style={{color:"#999",fontSize:14,margin:"0 0 24px"}}>This helps us nail the right aesthetic.</p>
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
      {INDUSTRIES.map(ind=>(
        <button key={ind} onClick={()=>up("industry",ind)} className="chip"
          style={{padding:"12px 16px",border:`1.5px solid ${form.industry===ind?"#6c63ff":"#eee"}`,borderRadius:12,background:form.industry===ind?"linear-gradient(135deg,#6c63ff,#9b59b6)":"white",color:form.industry===ind?"white":"#444",fontSize:13,fontWeight:600,cursor:"pointer",transition:"all 0.2s",textAlign:"left",boxShadow:form.industry===ind?"0 4px 12px rgba(108,99,255,0.25)":"none"}}>
          {ind}
        </button>
      ))}
    </div>
  </div>;
}
function Step2({form,up}){
  return <div style={{animation:"fadeUp 0.3s ease"}}>
    <h2 style={{fontSize:22,fontWeight:800,color:"#111",margin:"0 0 6px"}}>Who's your audience?</h2>
    <p style={{color:"#999",fontSize:14,margin:"0 0 28px"}}>The more specific, the better your brand kit.</p>
    <Lbl>Describe your ideal customer</Lbl>
    <TA value={form.audience} onChange={e=>up("audience",e.target.value)} rows={5} placeholder="e.g. Millennial professionals aged 28–40 who value sustainable, premium products…"/>
    <div style={{background:"linear-gradient(135deg,#f5f3ff,#fdf2f8)",borderRadius:12,padding:"14px 16px",marginTop:16,border:"1px solid #e8e0ff"}}>
      <p style={{margin:0,fontSize:13,color:"#7c6fcd"}}>💡 <strong>Tip:</strong> Include age range, lifestyle, values, and what problems they're trying to solve.</p>
    </div>
  </div>;
}
function Step3({form,toggleP}){
  return <div style={{animation:"fadeUp 0.3s ease"}}>
    <h2 style={{fontSize:22,fontWeight:800,color:"#111",margin:"0 0 6px"}}>Brand personality</h2>
    <p style={{color:"#999",fontSize:14,margin:"0 0 24px"}}>Pick up to 4 traits that describe your brand.</p>
    <div style={{display:"flex",flexWrap:"wrap",gap:10}}>
      {PERSONALITIES.map(p=>(
        <button key={p} onClick={()=>toggleP(p)} className="chip"
          style={{padding:"10px 20px",border:`1.5px solid ${form.personality.includes(p)?"#6c63ff":"#eee"}`,borderRadius:100,background:form.personality.includes(p)?"linear-gradient(135deg,#6c63ff,#9b59b6)":"white",color:form.personality.includes(p)?"white":"#555",fontSize:14,fontWeight:600,cursor:"pointer",transition:"all 0.2s",boxShadow:form.personality.includes(p)?"0 4px 12px rgba(108,99,255,0.25)":"none"}}>
          {p}
        </button>
      ))}
    </div>
    {form.personality.length>0&&<div style={{marginTop:20,padding:"12px 16px",background:"#f5f3ff",borderRadius:12,fontSize:13,color:"#6c63ff",fontWeight:600}}>Selected: {form.personality.join(" · ")}</div>}
  </div>;
}

// ── loader ────────────────────────────────────────────────────────────────────
function Loader({msg,name}){
  return <div style={{minHeight:"100vh",background:"linear-gradient(135deg,#f5f3ff,#fdf2f8,#f0f9ff)",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",fontFamily:"Inter,sans-serif"}}>
    <style>{css}</style><link href={GF} rel="stylesheet"/>
    <div style={{textAlign:"center",maxWidth:340}}>
      <div style={{width:72,height:72,background:"linear-gradient(135deg,#6c63ff,#f093fb)",borderRadius:20,display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 28px",animation:"float 2s ease-in-out infinite",boxShadow:"0 8px 32px rgba(108,99,255,0.3)"}}>
        <span style={{fontSize:32,color:"white"}}>✦</span>
      </div>
      <h2 style={{fontSize:26,fontWeight:800,color:"#111",marginBottom:10}}>Building your brand…</h2>
      <p style={{color:"#6c63ff",fontSize:15,fontWeight:600,marginBottom:6,minHeight:22}}>{msg}</p>
      <p style={{color:"#999",fontSize:14,marginBottom:32}}>Crafting a unique identity for <strong>{name}</strong></p>
      <div style={{display:"flex",gap:8,justifyContent:"center"}}>
        {[0,1,2].map(i=><div key={i} style={{width:8,height:8,borderRadius:"50%",background:"#6c63ff",animation:`pulse 1.2s ease-in-out ${i*0.2}s infinite`}}/>)}
      </div>
    </div>
  </div>;
}

// ── result shell ──────────────────────────────────────────────────────────────
function Result({kit,form,tab,setTab,onReset,feedback,setFeedback,applyFeedback,fbLoading,fbStatus}){
  const p   = kit.colors?.[0]?.hex||"#6c63ff";
  const s   = kit.colors?.[1]?.hex||"#9b59b6";
  const acc = kit.colors?.[2]?.hex||"#f093fb";
  const lt  = kit.colors?.[3]?.hex||"#f5f3ff";
  const dk  = kit.colors?.[4]?.hex||"#111111";
  const hf  = kit.fonts?.heading?.name||"Playfair Display";
  const bf  = kit.fonts?.body?.name||"Inter";
  const af  = kit.fonts?.accent?.name||"Lato";
  const vb  = kit.logo?.viewBox||"0 0 100 100";
  const els = (kit.logo?.elements||fallbackElements(p,acc)).filter(e=>e?.type&&e?.attrs);
  const gfUrl = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(hf)}:wght@700;800&family=${encodeURIComponent(bf)}:wght@400;500;600&family=${encodeURIComponent(af)}&display=swap`;
  const shared = {kit,form,p,s,acc,lt,dk,hf,bf,af,vb,els};

  const tabs = [{id:"kit",label:"🎨 Brand Kit"},{id:"mockups",label:"🖼 Mockups"},{id:"voice",label:"✍️ Brand Voice"},{id:"feedback",label:"💬 Feedback"}];

  return <div style={{minHeight:"100vh",background:"#f7f7f9",fontFamily:"Inter,sans-serif"}}>
    <style>{css}</style>
    <link href={GF} rel="stylesheet"/>
    <link href={gfUrl} rel="stylesheet"/>
    {/* Nav */}
    <div style={{background:"white",borderBottom:"1px solid #eee",padding:"0 24px",position:"sticky",top:0,zIndex:100,boxShadow:"0 2px 12px rgba(0,0,0,0.04)"}}>
      <div style={{maxWidth:1100,margin:"0 auto",display:"flex",alignItems:"center",justifyContent:"space-between",height:64}}>
        <div style={{display:"flex",alignItems:"center",gap:12}}>
          <div style={{width:36,height:36,background:`linear-gradient(135deg,${p},${acc})`,borderRadius:10,overflow:"hidden",display:"flex",alignItems:"center",justifyContent:"center"}}>
            {renderLogo(els,vb,26,26)}
          </div>
          <div><div style={{fontWeight:800,fontSize:15,color:"#111"}}>{form.name}</div><div style={{fontSize:11,color:"#aaa"}}>Brand Kit</div></div>
        </div>
        <div style={{display:"flex",gap:4}}>
          {tabs.map(t=>(
            <button key={t.id} onClick={()=>setTab(t.id)}
              style={{padding:"8px 14px",border:"none",borderRadius:10,background:tab===t.id?"#f0eeff":"transparent",color:tab===t.id?"#6c63ff":"#777",fontSize:13,fontWeight:tab===t.id?700:500,cursor:"pointer"}}>
              {t.label}
            </button>
          ))}
        </div>
        <button onClick={onReset} style={{padding:"8px 18px",border:"1.5px solid #eee",borderRadius:10,background:"white",color:"#555",fontSize:13,fontWeight:600,cursor:"pointer"}}>← New Brand</button>
      </div>
    </div>
    {/* Content */}
    <div style={{maxWidth:1100,margin:"0 auto",padding:"32px 24px"}}>
      {tab==="kit"      && safe(()=><KitTab      {...shared}/>)}
      {tab==="mockups"  && safe(()=><MockupsTab  {...shared}/>)}
      {tab==="voice"    && safe(()=><VoiceTab    {...shared}/>)}
      {tab==="feedback" && safe(()=><FeedbackTab feedback={feedback} setFeedback={setFeedback} applyFeedback={applyFeedback} fbLoading={fbLoading} fbStatus={fbStatus} p={p} acc={acc}/>)}
    </div>
  </div>;
}

// ── KitTab ────────────────────────────────────────────────────────────────────
function KitTab({kit,form,p,s,acc,lt,dk,hf,bf,af,vb,els}){
  return <div style={{animation:"fadeUp 0.4s ease"}}>
    {/* Hero banner */}
    <div style={{background:`linear-gradient(135deg,${p},${s},${acc})`,borderRadius:24,padding:"48px 40px",marginBottom:24,color:"white",position:"relative",overflow:"hidden",boxShadow:`0 8px 40px ${p}55`}}>
      <div style={{position:"absolute",top:-40,right:-40,width:200,height:200,background:"rgba(255,255,255,0.08)",borderRadius:"50%"}}/>
      <div style={{position:"relative",display:"flex",alignItems:"center",gap:20,marginBottom:20}}>
        <div style={{width:68,height:68,background:"rgba(255,255,255,0.2)",borderRadius:18,display:"flex",alignItems:"center",justifyContent:"center",backdropFilter:"blur(10px)",overflow:"hidden",flexShrink:0}}>
          {renderLogo(els,vb,50,50)}
        </div>
        <div>
          <div style={{fontFamily:`'${hf}',serif`,fontSize:32,fontWeight:800}}>{form.name}</div>
          <div style={{fontFamily:`'${af}',sans-serif`,opacity:0.85,fontSize:15,marginTop:4,fontStyle:"italic"}}>"{kit.tagline}"</div>
        </div>
      </div>
      <div style={{display:"flex",gap:10,flexWrap:"wrap"}}>
        {(kit.personality?.keywords||[]).map((kw,i)=><span key={i} style={{background:"rgba(255,255,255,0.2)",borderRadius:100,padding:"5px 14px",fontSize:12,fontWeight:600}}>{kw}</span>)}
        {kit.personality?.archetype&&<span style={{background:"rgba(255,255,255,0.15)",border:"1px solid rgba(255,255,255,0.3)",borderRadius:100,padding:"5px 14px",fontSize:12,fontWeight:600}}>✦ {kit.personality.archetype}</span>}
      </div>
    </div>
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:20,marginBottom:20}}>
      {/* Colors */}
      <Card title="Color Palette">
        <div style={{display:"flex",borderRadius:14,overflow:"hidden",height:72,marginBottom:18}}>
          {kit.colors.map((c,i)=><div key={i} style={{flex:1,background:c.hex}} title={`${c.name}: ${c.hex}`}/>)}
        </div>
        {kit.colors.map((c,i)=>(
          <div key={i} style={{display:"flex",alignItems:"center",gap:12,marginBottom:10}}>
            <div style={{width:36,height:36,borderRadius:10,background:c.hex,flexShrink:0,boxShadow:"0 2px 8px rgba(0,0,0,0.12)"}}/>
            <div style={{flex:1}}>
              <div style={{display:"flex",justifyContent:"space-between"}}>
                <span style={{fontSize:14,fontWeight:600,color:"#111"}}>{c.name}</span>
                <span style={{fontSize:12,color:"#aaa",fontFamily:"monospace",background:"#f5f5f5",padding:"2px 8px",borderRadius:6}}>{c.hex}</span>
              </div>
              <div style={{fontSize:12,color:"#999"}}>{c.usage}</div>
            </div>
          </div>
        ))}
      </Card>
      {/* Fonts */}
      <Card title="Typography">
        {[{label:"Heading",fam:hf,size:24,weight:800,rat:kit.fonts?.heading?.rationale},{label:"Body",fam:bf,size:15,weight:400,rat:kit.fonts?.body?.rationale},{label:"Accent",fam:af,size:14,weight:400,rat:kit.fonts?.accent?.rationale}].map((f,i,arr)=>(
          <div key={f.label} style={{marginBottom:i<arr.length-1?20:0,paddingBottom:i<arr.length-1?20:0,borderBottom:i<arr.length-1?"1px solid #f0f0f0":"none"}}>
            <div style={{fontSize:11,fontWeight:600,color:"#bbb",letterSpacing:1,marginBottom:4}}>{f.label.toUpperCase()}</div>
            <div style={{fontFamily:`'${f.fam}',sans-serif`,fontSize:f.size,fontWeight:f.weight,color:"#111",marginBottom:3}}>{f.fam}</div>
            <div style={{fontFamily:`'${f.fam}',sans-serif`,fontSize:13,color:"#888",marginBottom:4}}>The quick brown fox jumps over the lazy dog</div>
            <div style={{fontSize:11,color:"#ccc"}}>{f.rat}</div>
          </div>
        ))}
      </Card>
    </div>
    {/* Logo system */}
    <Card title="Logo System">
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:16}}>
        {[
          {bg:`linear-gradient(135deg,${p},${acc})`,label:"Full Color",textColor:"white"},
          {bg:"#111",label:"Dark BG",textColor:"white"},
          {bg:lt,border:`1px solid ${p}22`,label:"Light BG",textColor:dk},
          {bg:"white",border:"1.5px solid #eee",label:"Icon Only",textColor:"#bbb",iconOnly:true}
        ].map((v,i)=>(
          <div key={i} style={{background:v.bg,border:v.border||"none",borderRadius:16,padding:24,display:"flex",flexDirection:"column",alignItems:"center",gap:10}}>
            {v.iconOnly
              ? <div style={{width:56,height:56,background:`linear-gradient(135deg,${p},${acc})`,borderRadius:16,display:"flex",alignItems:"center",justifyContent:"center",overflow:"hidden",boxShadow:`0 6px 20px ${p}55`}}>{renderLogo(els,vb,40,40)}</div>
              : <div style={{overflow:"hidden",display:"flex",alignItems:"center",justifyContent:"center"}}>{renderLogo(els,vb,48,48)}</div>
            }
            {!v.iconOnly&&<div style={{fontFamily:`'${hf}',serif`,color:v.textColor,fontWeight:800,fontSize:13,textAlign:"center"}}>{form.name}</div>}
            <div style={{fontSize:10,color:v.iconOnly?"#bbb":"rgba(255,255,255,0.6)"}}>{v.label}</div>
          </div>
        ))}
      </div>
      <div style={{marginTop:16,padding:"12px 16px",background:"#f9f9f9",borderRadius:12,fontSize:13,color:"#777"}}>{kit.logo?.concept}</div>
    </Card>
  </div>;
}

// ── MockupsTab ────────────────────────────────────────────────────────────────
function MockupsTab({kit,form,p,s,acc,lt,dk,hf,bf,af,vb,els}){
  const slug = form.name.toLowerCase().replace(/\s+/g,"");
  return <div style={{animation:"fadeUp 0.4s ease"}}>
    <h2 style={{fontSize:22,fontWeight:800,color:"#111",margin:"0 0 4px"}}>Brand Mockups</h2>
    <p style={{color:"#999",fontSize:14,margin:"0 0 24px"}}>See your brand across real-world touchpoints.</p>
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:24,marginBottom:24}}>
      {/* Business Card */}
      <Card title="Business Card">
        <div style={{background:"#e8e8e8",borderRadius:16,padding:28,display:"flex",alignItems:"center",justifyContent:"center"}}>
          <div style={{width:"100%",maxWidth:300,aspectRatio:"1.75",background:`linear-gradient(135deg,${p},${s})`,borderRadius:14,padding:"18px 20px",display:"flex",flexDirection:"column",justifyContent:"space-between",boxShadow:`0 16px 48px ${p}55,0 6px 20px rgba(0,0,0,0.18)`,position:"relative",overflow:"hidden"}}>
            <div style={{position:"absolute",top:-24,right:-24,width:100,height:100,background:"rgba(255,255,255,0.08)",borderRadius:"50%"}}/>
            <div style={{display:"flex",alignItems:"center",gap:8,position:"relative"}}>
              <div style={{width:28,height:28,background:"rgba(255,255,255,0.2)",borderRadius:8,display:"flex",alignItems:"center",justifyContent:"center",overflow:"hidden",flexShrink:0}}>
                {renderLogo(els,vb,20,20)}
              </div>
              <span style={{fontFamily:`'${hf}',serif`,color:"white",fontWeight:800,fontSize:12}}>{form.name}</span>
            </div>
            <div style={{position:"relative"}}>
              <div style={{fontFamily:`'${bf}',sans-serif`,color:"rgba(255,255,255,0.9)",fontSize:9.5,fontWeight:600}}>hello@{slug}.com</div>
              <div style={{fontFamily:`'${bf}',sans-serif`,color:"rgba(255,255,255,0.6)",fontSize:8.5,marginTop:2}}>www.{slug}.com · +1 (555) 000-0000</div>
            </div>
          </div>
        </div>
      </Card>
      {/* Website */}
      <Card title="Website Hero">
        <div style={{background:"#ddd",borderRadius:12,overflow:"hidden",boxShadow:"0 8px 32px rgba(0,0,0,0.15)"}}>
          <div style={{background:"#cacaca",padding:"7px 12px",display:"flex",alignItems:"center",gap:8}}>
            <div style={{display:"flex",gap:5}}>{["#ff5f57","#febc2e","#28c840"].map((c,i)=><div key={i} style={{width:10,height:10,borderRadius:"50%",background:c}}/>)}</div>
            <div style={{flex:1,background:"white",borderRadius:6,padding:"3px 10px",fontSize:9,color:"#888",textAlign:"center"}}>www.{slug}.com</div>
          </div>
          <div style={{background:"white",padding:"8px 14px",display:"flex",alignItems:"center",justifyContent:"space-between",borderBottom:"1px solid #f0f0f0"}}>
            <div style={{display:"flex",alignItems:"center",gap:6,overflow:"hidden"}}>
              {renderLogo(els,vb,12,12)}
              <span style={{fontFamily:`'${hf}',serif`,fontSize:10,fontWeight:800,color:dk,marginLeft:2}}>{form.name}</span>
            </div>
            <div style={{display:"flex",gap:10}}>{["Home","About","Services","Contact"].map(n=><span key={n} style={{fontFamily:`'${bf}',sans-serif`,fontSize:8,color:"#888"}}>{n}</span>)}</div>
            <div style={{background:`linear-gradient(135deg,${p},${acc})`,borderRadius:6,padding:"4px 10px",fontSize:8,color:"white",fontWeight:700,flexShrink:0}}>Get Started</div>
          </div>
          <div style={{background:`linear-gradient(160deg,${lt},white,${acc}18)`,padding:"24px 20px",textAlign:"center",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",minHeight:120}}>
            <div style={{fontFamily:`'${hf}',serif`,fontSize:15,fontWeight:800,color:dk,lineHeight:1.2,marginBottom:6,maxWidth:200}}>{kit.tagline}</div>
            <div style={{fontFamily:`'${bf}',sans-serif`,fontSize:8,color:"#888",lineHeight:1.6,marginBottom:12,maxWidth:200}}>{form.description.slice(0,90)}{form.description.length>90?"…":""}</div>
            <div style={{display:"flex",gap:8}}>
              <div style={{background:`linear-gradient(135deg,${p},${acc})`,borderRadius:6,padding:"5px 14px",fontSize:8,color:"white",fontWeight:700,boxShadow:`0 3px 10px ${p}55`}}>Get Started</div>
              <div style={{border:`1px solid ${p}`,borderRadius:6,padding:"5px 14px",fontSize:8,color:p,fontWeight:700}}>Learn More</div>
            </div>
          </div>
        </div>
      </Card>
    </div>
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:24}}>
      {/* Billboard */}
      <Card title="Billboard / Signage">
        <div style={{background:"#d0d0d0",borderRadius:12,padding:20}}>
          <div style={{width:"100%",aspectRatio:"2.5",background:`linear-gradient(135deg,${dk},#1a1a2e)`,borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center",padding:20,boxShadow:"0 12px 40px rgba(0,0,0,0.35)",position:"relative",overflow:"hidden"}}>
            <div style={{position:"absolute",top:0,left:0,right:0,bottom:0,background:`radial-gradient(circle at 80% 50%,${p}44 0%,transparent 65%)`}}/>
            <div style={{position:"relative",display:"flex",alignItems:"center",gap:16}}>
              <div style={{width:52,height:52,background:`linear-gradient(135deg,${p},${acc})`,borderRadius:14,display:"flex",alignItems:"center",justifyContent:"center",overflow:"hidden",flexShrink:0,boxShadow:`0 8px 24px ${p}88`}}>
                {renderLogo(els,vb,36,36)}
              </div>
              <div>
                <div style={{fontFamily:`'${hf}',serif`,color:"white",fontSize:18,fontWeight:800}}>{form.name}</div>
                <div style={{fontFamily:`'${af}',sans-serif`,color:acc,fontSize:8.5,letterSpacing:2,textTransform:"uppercase",marginTop:3}}>{kit.tagline}</div>
              </div>
            </div>
          </div>
          <div style={{display:"flex",justifyContent:"center",gap:64,marginTop:0}}>
            {[0,1].map(i=><div key={i} style={{width:10,height:22,background:"#aaa",borderRadius:"0 0 4px 4px"}}/>)}
          </div>
        </div>
      </Card>
      {/* App + Social */}
      <Card title="App Icon & Social">
        <div style={{display:"flex",gap:20,alignItems:"flex-start"}}>
          {/* Phone */}
          <div style={{background:"#1a1a1a",borderRadius:22,padding:8,boxShadow:"0 12px 40px rgba(0,0,0,0.35)",flexShrink:0}}>
            <div style={{background:"#0d0d0d",borderRadius:16,width:84,height:148,overflow:"hidden"}}>
              <div style={{background:"#111",height:16,display:"flex",alignItems:"center",justifyContent:"center"}}>
                <div style={{width:28,height:3,background:"#222",borderRadius:2}}/>
              </div>
              <div style={{padding:8}}>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:5}}>
                  {[p,s,acc,"#555","#444",`${p}66`].map((c,i)=>(
                    <div key={i} style={{aspectRatio:"1",background:i===0?`linear-gradient(135deg,${p},${acc})`:"rgba(255,255,255,0.06)",borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center",border:i!==0?"1px solid rgba(255,255,255,0.06)":"none",overflow:"hidden"}}>
                      {i===0&&renderLogo(els,vb,18,18)}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
          {/* Social */}
          <div style={{flex:1,display:"flex",flexDirection:"column",gap:10}}>
            <div style={{fontSize:11,color:"#bbb",fontWeight:600}}>Social Avatars</div>
            {["1/1","16/9"].map((ratio,ri)=>(
              <div key={ratio} style={{background:`linear-gradient(135deg,${p},${acc})`,borderRadius:ri===0?14:8,aspectRatio:ratio,display:"flex",alignItems:"center",justifyContent:"center",gap:6,padding:10,boxShadow:`0 4px 16px ${p}44`,overflow:"hidden"}}>
                {renderLogo(els,vb,ri===0?28:18,ri===0?28:18)}
                {ri===1&&<span style={{fontFamily:`'${hf}',serif`,color:"white",fontSize:9,fontWeight:800}}>{form.name}</span>}
              </div>
            ))}
            <div style={{fontSize:10,color:"#ccc"}}>Square (1:1) & Banner (16:9)</div>
          </div>
        </div>
      </Card>
    </div>
  </div>;
}

// ── VoiceTab ──────────────────────────────────────────────────────────────────
function VoiceTab({kit,bf,hf,p,acc,dark}){
  return <div style={{animation:"fadeUp 0.4s ease",maxWidth:720}}>
    <h2 style={{fontSize:22,fontWeight:800,color:"#111",margin:"0 0 4px"}}>Brand Voice & Strategy</h2>
    <p style={{color:"#999",fontSize:14,margin:"0 0 24px"}}>Your brand's personality in words.</p>
    <Card title="Tone of Voice">
      <div style={{display:"flex",gap:10,marginBottom:20,flexWrap:"wrap"}}>
        {(kit.brandVoice?.tone||[]).map((t,i)=><span key={i} style={{padding:"8px 20px",background:`${p}15`,border:`1.5px solid ${p}33`,borderRadius:100,fontSize:14,fontWeight:700,color:p}}>{t}</span>)}
      </div>
      <p style={{color:"#555",fontSize:15,lineHeight:1.8,fontFamily:`'${bf}',sans-serif`,margin:0}}>{kit.brandVoice?.description}</p>
    </Card>
    <div style={{background:`linear-gradient(135deg,${dark||"#111"},#1a1a2e)`,borderRadius:20,padding:28,margin:"20px 0",position:"relative",overflow:"hidden"}}>
      <div style={{position:"absolute",top:-30,right:-30,width:150,height:150,background:`${p}22`,borderRadius:"50%"}}/>
      <div style={{fontSize:13,fontWeight:700,color:"rgba(255,255,255,0.4)",letterSpacing:1,marginBottom:12,textTransform:"uppercase"}}>Sample Homepage Copy</div>
      <p style={{fontFamily:`'${hf}',serif`,color:"white",fontSize:18,lineHeight:1.7,fontStyle:"italic",margin:0,position:"relative"}}>"{kit.brandVoice?.sampleCopy}"</p>
    </div>
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:20,marginBottom:20}}>
      <Card title={<span style={{color:"#22c55e"}}>✓ Do</span>}>
        {(kit.brandVoice?.doList||[]).map((d,i)=>(
          <div key={i} style={{display:"flex",gap:10,marginBottom:10,alignItems:"flex-start"}}>
            <div style={{width:20,height:20,background:"#dcfce7",borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,color:"#22c55e",flexShrink:0,marginTop:1}}>✓</div>
            <span style={{fontSize:14,color:"#555",lineHeight:1.5}}>{d}</span>
          </div>
        ))}
      </Card>
      <Card title={<span style={{color:"#ef4444"}}>✕ Don't</span>}>
        {(kit.brandVoice?.dontList||[]).map((d,i)=>(
          <div key={i} style={{display:"flex",gap:10,marginBottom:10,alignItems:"flex-start"}}>
            <div style={{width:20,height:20,background:"#fee2e2",borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,color:"#ef4444",flexShrink:0,marginTop:1}}>✕</div>
            <span style={{fontSize:14,color:"#555",lineHeight:1.5}}>{d}</span>
          </div>
        ))}
      </Card>
    </div>
    <Card title="Brand Strategy">
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
        <div style={{background:`${p}0d`,borderRadius:14,padding:18}}>
          <div style={{fontSize:11,fontWeight:700,color:p,letterSpacing:0.5,marginBottom:6}}>ARCHETYPE</div>
          <div style={{fontSize:18,fontWeight:800,color:"#111"}}>{kit.personality?.archetype||"—"}</div>
        </div>
        <div style={{background:`${acc}0d`,borderRadius:14,padding:18}}>
          <div style={{fontSize:11,fontWeight:700,color:acc,letterSpacing:0.5,marginBottom:6}}>MISSION</div>
          <div style={{fontSize:13,color:"#555",lineHeight:1.5}}>{kit.missionStatement}</div>
        </div>
      </div>
      {kit.personality?.competitorDiff&&<div style={{marginTop:16,padding:"14px 16px",background:"#f9f9f9",borderRadius:14,fontSize:13,color:"#666",lineHeight:1.6}}>
        <strong style={{color:"#111"}}>Differentiator: </strong>{kit.personality.competitorDiff}
      </div>}
    </Card>
  </div>;
}

// ── FeedbackTab ───────────────────────────────────────────────────────────────
function FeedbackTab({feedback,setFeedback,applyFeedback,fbLoading,fbStatus,p,acc}){
  const chips = ["Make colors bolder","More minimal typography","More playful tagline","Different logo concept","Warmer palette","More professional tone"];
  return <div style={{animation:"fadeUp 0.4s ease",maxWidth:680}}>
    <h2 style={{fontSize:22,fontWeight:800,color:"#111",margin:"0 0 4px"}}>Refine Your Brand Kit</h2>
    <p style={{color:"#999",fontSize:14,margin:"0 0 24px"}}>Tell the AI exactly what to change — it rewrites everything based on your feedback.</p>
    <Card title="Your Feedback">
      <textarea value={feedback} onChange={e=>setFeedback(e.target.value)} rows={6}
        placeholder={"Examples:\n• Make the colors warmer and more earthy\n• The tagline should be more playful\n• Use a serif heading font\n• The logo should reflect growth and movement"}
        style={{width:"100%",border:"1.5px solid #e8e8e8",borderRadius:14,padding:"16px 18px",fontSize:15,fontFamily:"Inter,sans-serif",color:"#111",resize:"vertical",lineHeight:1.7,background:"#fafafa"}}/>
      <div style={{display:"flex",gap:10,marginTop:14,flexWrap:"wrap"}}>
        {chips.map(c=><button key={c} onClick={()=>setFeedback(f=>f?f+"\n• "+c:"• "+c)}
          style={{padding:"7px 14px",border:"1.5px solid #e8e0ff",borderRadius:100,background:"#f5f3ff",color:"#6c63ff",fontSize:12,fontWeight:600,cursor:"pointer"}}>+ {c}</button>)}
      </div>
    </Card>
    <button onClick={applyFeedback} disabled={fbLoading||!feedback.trim()}
      style={{width:"100%",padding:"16px",border:"none",borderRadius:16,marginTop:16,background:feedback.trim()&&!fbLoading?`linear-gradient(135deg,${p},${acc})`:"#e5e5e5",color:"white",fontSize:16,fontWeight:800,cursor:feedback.trim()&&!fbLoading?"pointer":"default",boxShadow:feedback.trim()&&!fbLoading?`0 6px 24px ${p}55`:"none",display:"flex",alignItems:"center",justifyContent:"center",gap:10,transition:"all 0.3s"}}>
      {fbLoading?<><div style={{width:20,height:20,border:"2px solid rgba(255,255,255,0.4)",borderTop:"2px solid white",borderRadius:"50%",animation:"spin 0.8s linear infinite"}}/>Rewriting your brand kit…</>:<><span>✦</span>Apply Feedback & Regenerate</>}
    </button>
    {fbStatus&&<div style={{marginTop:14,padding:"14px 18px",borderRadius:14,background:fbStatus.startsWith("✓")?"#dcfce7":"#fee2e2",color:fbStatus.startsWith("✓")?"#16a34a":"#dc2626",fontSize:14,fontWeight:600,textAlign:"center"}}>{fbStatus}</div>}
  </div>;
}

// ── Card ──────────────────────────────────────────────────────────────────────
function Card({title,children}){
  return <div style={{background:"white",borderRadius:20,padding:28,boxShadow:"0 2px 16px rgba(0,0,0,0.05)",marginBottom:0}}>
    {title&&<div style={{fontSize:13,fontWeight:700,color:"#aaa",letterSpacing:1,marginBottom:20,textTransform:"uppercase"}}>{title}</div>}
    {children}
  </div>;
}
