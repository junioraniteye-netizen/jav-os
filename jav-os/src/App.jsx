import { useState, useEffect, useMemo, useCallback } from "react";

// ─── FONTS ───────────────────────────────────────────────────────────────────
const FONT_URL = "https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700&family=DM+Mono:wght@300;400;500&display=swap";

// ─── DESIGN TOKENS ───────────────────────────────────────────────────────────
const T = {
  bg: "#08090C", s1: "#0D0F15", s2: "#121419", s3: "#181B22",
  border: "#1E2230", borderHi: "#2A2E40",
  text: "#E4DFD4", muted: "#6A6778", faint: "#2A2D3A",
  gold: "#C8A96A", goldDim: "#7A6540", goldBright: "#E8C97A",
  blue: "#4A8FD4", green: "#00C47A", orange: "#F5A623",
  red: "#E84545", purple: "#9B7BFF",
};

const QUOTES = [
  { text: "Die Lücke zwischen deiner Expertise und deiner Außenwirkung ist das Produkt.", attr: "JAVisuals" },
  { text: "Jede Nachricht die du heute nicht schreibst, ist ein Gespräch das nie stattfindet.", attr: "" },
  { text: "Social Proof baut man nicht durch Warten. Man baut ihn durch Handeln.", attr: "" },
  { text: "Du brauchst keine Case Studies um anzufangen. Du brauchst einen ersten Kunden.", attr: "" },
  { text: "Professionelle Außenwirkung ist kein Luxus. Es ist der Unterschied zwischen Anfrage und Ignoranz.", attr: "JAVisuals" },
  { text: "Konsistenz schlägt Talent. Jeden Tag 10 Nachrichten schlägt einmal 100.", attr: "" },
  { text: "Dein Angebot ist nur so stark wie der erste Eindruck der es trägt.", attr: "JAVisuals" },
];

const CHANNELS = [
  { name: "LinkedIn manuell",       response: "25–40%", noProof: 2.0,  expert: 8,   effort: "Hoch",      cost: "Gratis", note: "⭐ Kanal #1 jetzt", rN: 32 },
  { name: "Cold Calls",             response: "10–20%", noProof: 1.0,  expert: 6,   effort: "Sehr hoch", cost: "Gratis", note: "Stark mit Erfahrung", rN: 15 },
  { name: "Empfehlungen",           response: "–",      noProof: 40,   expert: 70,  effort: "Niedrig",   cost: "Gratis", note: "Ab Kunde #1 einfordern", rN: 90 },
  { name: "LinkedIn Content",       response: "passiv", noProof: 0.3,  expert: 4,   effort: "Mittel",    cost: "Gratis", note: "Parallel aufbauen", rN: 5 },
  { name: "Instagram DMs",          response: "8–15%",  noProof: 0.4,  expert: 3,   effort: "Mittel",    cost: "Gratis", note: "Ab Reichweite", rN: 11 },
  { name: "Cold Email",             response: "3–8%",   noProof: 0.3,  expert: 1.5, effort: "Mittel",    cost: "Gering", note: "Ergänzend", rN: 5 },
  { name: "Partnerships",           response: "–",      noProof: 1.5,  expert: 18,  effort: "Niedrig",   cost: "Gratis", note: "Langfristig stark", rN: 50 },
  { name: "LinkedIn automatisiert", response: "2–5%",   noProof: 0.1,  expert: 0.6, effort: "Niedrig",   cost: "60€/Mo", note: "⚠ Account-Risiko", rN: 3 },
  { name: "Events / Webinare",      response: "–",      noProof: 1.0,  expert: 12,  effort: "Sehr hoch", cost: "Mittel", note: "Ab stabilem Angebot", rN: 30 },
];

const QUALIFY = [
  { signal: "Follower 2k–20k", what: "LinkedIn-Profil → Follower unter dem Namen", why: "Groß genug um Sichtbarkeit zu kennen, klein genug ohne Content-Team" },
  { signal: "Postet regelmäßig", what: "Mind. 2–3 Posts/Monat letzte 90 Tage", why: "Zeigt aktiven Aufbau – Investitionsbereitschaft wahrscheinlich" },
  { signal: "Videoqualität schwach", what: "Handy-Video, kein Schnitt, schlechtes Licht", why: "Konkrete Lücke zwischen Inhalt und Außenwirkung – dein Einstieg" },
  { signal: "Profil generisch", what: "Standard-Banner, kein Positioning, Handy-Headshot", why: "Visuelle Positionierung noch nicht als strategisch erkannt" },
  { signal: "Angebot 2k–10k€", what: "Preise auf Website oder \"High-Ticket\" in Content", why: "Versteht ROI-Denken, investitionsbereit" },
  { signal: "Aktives Wachstum", what: "Posts über Launches, neue Programme, Audience-Aufbau", why: "Wachstumsphasen lösen Investitionen aus" },
  { signal: "Kein Agentur-Branding", what: "Kein professionelles Studio-Branding sichtbar", why: "Du bist Erstanbieter, kein Replacement" },
];

const TEMPLATES = [
  {
    name: "Website-Trust Opener",
    trigger: "Standardfall – erster Kontakt nach Vernetzung",
    tag: "Variante A",
    color: T.blue,
    msg: `Hi [Vorname], freut mich dass wir verbunden sind.

Ich arbeite täglich damit wie der digitale Ersteindruck von Coaches auf Fremde wirkt – also nicht auf Follower die sie kennen, sondern auf jemanden der sie zum ersten Mal sieht.

Darf ich fragen: wie viele deiner Website-Besucher melden sich tatsächlich bei dir?

Junior – JAVisuals`
  },
  {
    name: "LinkedIn-Profil als Aufhänger",
    trigger: "Wenn Bio oder Headline generisch wirkt",
    tag: "Variante B",
    color: T.green,
    msg: `Hi [Vorname], ich verfolge deinen Content seit einer Weile – du baust gerade sichtbar etwas auf.

Eine Frage die mich dabei beschäftigt: wenn jemand auf deinem Profil landet der dich noch nicht kennt – was erklärt ihm dort in 5 Sekunden warum er sich melden sollte?

Ich frage weil das oft der stille Engpass ist, auch wenn der Content selbst stark ist.

Junior – JAVisuals`
  },
  {
    name: "Fehlender Social Proof",
    trigger: "Wenn auf Website oder Profil keine Testimonials sichtbar",
    tag: "Variante C",
    color: T.purple,
    msg: `Hi [Vorname], kurze Frage aus meiner täglichen Arbeit:

Wenn ein potenzieller Klient deine Website besucht bevor er sich bei dir meldet – was findet er dort das ihm zeigt, dass andere Menschen dir bereits vertraut haben?

Ich arbeite mit Coaches daran, genau diese Vertrauenslücke zu schließen – nicht durch mehr Inhalte, sondern durch visuellen Beweis.

Junior – JAVisuals`
  },
];

const LEVELS_FUNNEL = {
  "kein-proof": { responseRate: 0.27, callBookRate: 0.38, noShowRate: 0.28, proposalRate: 0.55, closeRate: 0.10, salesCycleDays: 25, avgDeal: 3200 },
  "mid":        { responseRate: 0.32, callBookRate: 0.42, noShowRate: 0.22, proposalRate: 0.65, closeRate: 0.20, salesCycleDays: 18, avgDeal: 5500 },
  "expert":     { responseRate: 0.38, callBookRate: 0.48, noShowRate: 0.15, proposalRate: 0.75, closeRate: 0.35, salesCycleDays: 14, avgDeal: 9000 },
};

const TODAY_TASKS = {
  morgen: [
    { id: "m1", text: "Antworten auf LinkedIn checken & beantworten", tag: "Pflicht", color: T.blue },
    { id: "m2", text: "5 Coaches im Sales Navigator qualifizieren", tag: "Akquise", color: T.purple },
    { id: "m3", text: "5 personalisierte Nachrichten schreiben & senden", tag: "Akquise", color: T.purple },
    { id: "m4", text: "CRM updaten – Follow-up Datum setzen", tag: "System", color: T.green },
  ],
  mittag: [
    { id: "mi1", text: "Antworten von heute Morgen bearbeiten", tag: "Pflicht", color: T.blue },
    { id: "mi2", text: "3 Follow-ups senden (Tag 3 oder Tag 7)", tag: "Akquise", color: T.purple },
    { id: "mi3", text: "CRM kurz aufräumen", tag: "System", color: T.green },
  ],
  abend: [
    { id: "a1", text: "Antworten bearbeiten, Calls für morgen buchen", tag: "Pflicht", color: T.blue },
    { id: "a2", text: "LinkedIn Post vorbereiten oder aufnehmen", tag: "Content", color: T.orange },
    { id: "a3", text: "5 neue Coaches für morgen früh vorqualifizieren", tag: "Vorbereitung", color: T.purple },
    { id: "a4", text: "Tagesreflexion: Was lief gut? Was nicht?", tag: "System", color: T.green },
  ],
};

const PHASES = [
  { phase: "Jetzt (Woche 1–2)", range: "€0 – €0", desc: "Pipeline aufbauen. Noch kein Geld. Normal.", color: T.muted, bar: 5 },
  { phase: "Monat 1", range: "€0 – €3.500", desc: "Founding Client Deal anstreben. Erster Proof.", color: T.orange, bar: 20 },
  { phase: "Monat 2–3", range: "€3k – €7k", desc: "1–2 Deals. Testimonial sichern. Preise steigen.", color: T.gold, bar: 45 },
  { phase: "Monat 4–6", range: "€6k – €14k", desc: "Pipeline läuft. Vollpreis möglich.", color: T.green, bar: 80 },
];

// ─── STORAGE HELPERS ─────────────────────────────────────────────────────────
const todayKey = () => new Date().toISOString().slice(0, 10);

async function loadStorage(key) {
  try {
    const r = await window.storage.get(key);
    return r ? JSON.parse(r.value) : null;
  } catch { return null; }
}
async function saveStorage(key, val) {
  try { await window.storage.set(key, JSON.stringify(val)); } catch {}
}

// ─── COMPONENTS ──────────────────────────────────────────────────────────────

function Badge({ text, color }) {
  return (
    <span style={{
      fontSize: 10, padding: "2px 8px", borderRadius: 20,
      background: color + "20", color, border: `0.5px solid ${color}40`,
      letterSpacing: ".04em", whiteSpace: "nowrap"
    }}>{text}</span>
  );
}

function Card({ children, style = {}, highlight = false }) {
  return (
    <div style={{
      background: highlight ? T.s2 : T.s1,
      border: `1px solid ${highlight ? T.borderHi : T.border}`,
      borderRadius: 10, padding: "16px 18px", ...style
    }}>{children}</div>
  );
}

function Label({ children }) {
  return <div style={{ fontSize: 9, color: T.muted, letterSpacing: ".12em", textTransform: "uppercase", marginBottom: 8 }}>{children}</div>;
}

function Stat({ label, value, color = T.text, sub }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
      <span style={{ fontSize: 9, color: T.muted, letterSpacing: ".1em", textTransform: "uppercase" }}>{label}</span>
      <span style={{ fontSize: 22, fontWeight: 500, color, fontFamily: "'Playfair Display', serif", lineHeight: 1 }}>{value}</span>
      {sub && <span style={{ fontSize: 10, color: T.muted }}>{sub}</span>}
    </div>
  );
}

// ─── VIEWS ───────────────────────────────────────────────────────────────────

function Dashboard({ data, onUpdate }) {
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Guten Morgen" : hour < 18 ? "Guten Nachmittag" : "Guten Abend";
  const quote = useMemo(() => QUOTES[new Date().getDate() % QUOTES.length], []);
  const timeSlot = hour < 12 ? "morgen" : hour < 15 ? "mittag" : "abend";
  const tasks = TODAY_TASKS[timeSlot];
  const doneCount = tasks.filter(t => (data.tasks || []).includes(t.id)).length;

  const todayMsgs = data.todayMsgs || 0;
  const streak = data.streak || 0;
  const totalMsgs = data.totalMsgs || 0;
  const totalDeals = data.totalDeals || 0;

  function toggleTask(id) {
    const cur = data.tasks || [];
    const next = cur.includes(id) ? cur.filter(x => x !== id) : [...cur, id];
    onUpdate({ tasks: next });
  }

  const whatNow = () => {
    const incomplete = tasks.filter(t => !(data.tasks || []).includes(t.id));
    return incomplete[0] || null;
  };
  const next = whatNow();

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, color: T.text, marginBottom: 4 }}>
            {greeting}, Junior.
          </div>
          <div style={{ fontSize: 12, color: T.muted }}>
            {new Date().toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long" })}
          </div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: 11, color: T.muted, marginBottom: 2 }}>Streak</div>
          <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 28, color: streak >= 5 ? T.gold : T.text, lineHeight: 1 }}>
            {streak}
          </div>
          <div style={{ fontSize: 10, color: T.muted }}>Tage aktiv</div>
        </div>
      </div>

      {/* Quote */}
      <div style={{ borderLeft: `2px solid ${T.goldDim}`, paddingLeft: 14, margin: "4px 0" }}>
        <div style={{ fontSize: 13, color: T.muted, fontStyle: "italic", lineHeight: 1.6 }}>„{quote.text}"</div>
        {quote.attr && <div style={{ fontSize: 10, color: T.goldDim, marginTop: 4 }}>{quote.attr}</div>}
      </div>

      {/* Stats row */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 10 }}>
        {[
          { label: "Heute gesendet", value: todayMsgs, color: todayMsgs >= 10 ? T.green : todayMsgs >= 5 ? T.orange : T.text },
          { label: "Streak", value: streak + "d", color: streak >= 7 ? T.gold : T.text },
          { label: "Gesamt gesendet", value: totalMsgs, color: T.text },
          { label: "Deals closed", value: totalDeals, color: totalDeals > 0 ? T.green : T.muted },
        ].map(s => (
          <Card key={s.label} style={{ padding: "12px 14px" }}>
            <div style={{ fontSize: 9, color: T.muted, letterSpacing: ".1em", textTransform: "uppercase", marginBottom: 6 }}>{s.label}</div>
            <div style={{ fontSize: 24, fontWeight: 500, color: s.color, fontFamily: "'Playfair Display', serif" }}>{s.value}</div>
          </Card>
        ))}
      </div>

      {/* Nachrichten counter */}
      <Card highlight style={{ padding: "14px 18px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <Label>Nachrichten heute</Label>
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={() => {
              if (todayMsgs <= 0) return;
              onUpdate({ todayMsgs: todayMsgs - 1, totalMsgs: Math.max(0, (data.totalMsgs || 0) - 1) });
            }} style={btnSm}>−</button>
            <button onClick={() => {
              const next = todayMsgs + 1;
              onUpdate({ todayMsgs: next, totalMsgs: (data.totalMsgs || 0) + 1 });
            }} style={{ ...btnSm, background: T.gold + "20", color: T.gold, borderColor: T.gold + "40" }}>+ Nachricht</button>
          </div>
        </div>
        <div style={{ display: "flex", gap: 3, flexWrap: "wrap" }}>
          {Array.from({ length: 20 }).map((_, i) => (
            <div key={i} style={{
              width: 18, height: 18, borderRadius: 3,
              background: i < todayMsgs ? T.gold : T.faint,
              border: `1px solid ${i < todayMsgs ? T.goldDim : T.border}`,
              transition: "all .2s"
            }} />
          ))}
        </div>
        <div style={{ marginTop: 8, fontSize: 11, color: todayMsgs >= 10 ? T.green : T.muted }}>
          {todayMsgs >= 10 ? "✓ Tagesziel erreicht" : `${10 - todayMsgs} bis zum Tagesziel`}
        </div>
      </Card>

      {/* Was jetzt tun */}
      <Card style={{ padding: "14px 18px" }}>
        <Label>Was jetzt tun?</Label>
        {next ? (
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, color: T.text, marginBottom: 6 }}>{next.text}</div>
              <Badge text={next.tag} color={next.color} />
            </div>
            <button onClick={() => toggleTask(next.id)} style={{ ...btnSm, background: T.green + "20", color: T.green, borderColor: T.green + "40", whiteSpace: "nowrap" }}>Erledigt ✓</button>
          </div>
        ) : (
          <div style={{ fontSize: 13, color: T.green }}>✓ Alle Aufgaben für diesen Zeitblock erledigt.</div>
        )}
        <div style={{ marginTop: 12, display: "flex", gap: 4, alignItems: "center" }}>
          <div style={{ flex: 1, height: 4, background: T.faint, borderRadius: 2, overflow: "hidden" }}>
            <div style={{ height: "100%", width: `${(doneCount / tasks.length) * 100}%`, background: T.gold, borderRadius: 2, transition: "width .3s" }} />
          </div>
          <span style={{ fontSize: 11, color: T.muted }}>{doneCount}/{tasks.length}</span>
        </div>
      </Card>

      {/* Tagesaufgaben */}
      <Card>
        <Label>{hour < 12 ? "Morgen-Block" : hour < 15 ? "Mittags-Block" : "Abend-Block"}</Label>
        {tasks.map((t, i) => {
          const done = (data.tasks || []).includes(t.id);
          return (
            <div key={t.id} onClick={() => toggleTask(t.id)} style={{
              display: "flex", alignItems: "center", gap: 10, padding: "9px 0",
              borderBottom: i < tasks.length - 1 ? `1px solid ${T.border}` : "none",
              cursor: "pointer", opacity: done ? 0.5 : 1, transition: "opacity .2s"
            }}>
              <div style={{
                width: 16, height: 16, borderRadius: 4, flexShrink: 0,
                border: `1px solid ${done ? T.green : T.borderHi}`,
                background: done ? T.green + "30" : "transparent",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 10, color: T.green
              }}>{done ? "✓" : ""}</div>
              <span style={{ flex: 1, fontSize: 13, color: T.text, textDecoration: done ? "line-through" : "none" }}>{t.text}</span>
              <Badge text={t.tag} color={t.color} />
            </div>
          );
        })}
      </Card>

      {/* Deals counter */}
      <Card style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 18px" }}>
        <div>
          <Label>Deal abgeschlossen?</Label>
          <div style={{ fontSize: 12, color: T.muted }}>Jeder Deal zählt – auch Founding Client</div>
        </div>
        <button onClick={() => onUpdate({ totalDeals: (data.totalDeals || 0) + 1 })} style={{ ...btnSm, background: T.gold + "20", color: T.gold, borderColor: T.gold + "40", padding: "8px 16px", fontSize: 12 }}>+ Deal eintragen</button>
      </Card>
    </div>
  );
}

function Funnel() {
  const [daily, setDaily] = useState(10);
  const [lvKey, setLvKey] = useState("kein-proof");
  const lv = LEVELS_FUNNEL[lvKey];

  const responded    = daily * lv.responseRate;
  const callsBooked  = responded * lv.callBookRate;
  const callsHeld    = callsBooked * (1 - lv.noShowRate);
  const proposals    = callsHeld * lv.proposalRate;
  const closed       = proposals * lv.closeRate;
  const cPerDeal     = closed > 0 ? Math.ceil(1 / closed) : 999;
  const daysToFirst  = cPerDeal + lv.salesCycleDays;
  const dealsMonth   = parseFloat((closed * 22).toFixed(2));
  const revenue      = Math.round(dealsMonth * lv.avgDeal);

  const steps = [
    { label: "Angeschrieben",       val: daily,       color: T.blue,   note: "Täglich, manuell personalisiert" },
    { label: "Antworten",           val: responded,   color: T.purple, note: `${Math.round(lv.responseRate*100)}% Antwortquote` },
    { label: "Calls gebucht",       val: callsBooked, color: T.orange, note: `${Math.round(lv.callBookRate*100)}% buchen einen Call` },
    { label: "Calls stattgefunden", val: callsHeld,   color: "#E07B20",note: `${Math.round(lv.noShowRate*100)}% No-Show abgezogen` },
    { label: "Angebote gesendet",   val: proposals,   color: T.red,    note: "Nicht jeder Call führt zu Angebot" },
    { label: "Abschlüsse",          val: closed,      color: T.green,  note: `${Math.round(lv.closeRate*100)}% schließen nach Angebot` },
  ];

  const bottlenecks = {
    "kein-proof": "Haupteinwand: 'Zeig mir ein Beispiel.' Lösung ist nicht mehr Nachrichten – sondern einen Founding-Client-Deal so schnell wie möglich. Sonderkonditionen gegen Testimonial. Danach ändert sich alles.",
    "mid": "Social Proof vorhanden. Engpass verschiebt sich auf Call-Qualität. Wie gut behandelst du Einwände? Wie überzeugend ist dein Angebot? Das ist jetzt die Stellschraube.",
    "expert": "Mit starkem Portfolio ist Kapazität dein Engpass, nicht Akquise. Mindestens 1h täglich Pipeline pflegen, auch bei Vollauslastung.",
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 18, color: T.text }}>Realistischer Funnel</div>
      <div style={{ padding: "8px 12px", background: T.red + "12", border: `1px solid ${T.red}30`, borderRadius: 6 }}>
        <span style={{ fontSize: 11, color: T.red }}>Dieser Rechner baut echte Friction ein: No-Shows, Ghosting nach Angebot, Sales Cycle. Keine Luftschlösser.</span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <Card>
          <Label>Nachrichten pro Tag</Label>
          <input type="range" min={3} max={20} value={daily} onChange={e => setDaily(+e.target.value)}
            style={{ width: "100%", accentColor: T.gold }} />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginTop: 4 }}>
            <span style={{ fontSize: 11, color: T.muted }}>3</span>
            <span style={{ fontFamily: "'Playfair Display', serif", fontSize: 28, color: T.gold }}>{daily}</span>
            <span style={{ fontSize: 11, color: T.muted }}>20</span>
          </div>
        </Card>
        <Card>
          <Label>Dein Level</Label>
          {[["kein-proof", "Kompetent, keine Case Studies"], ["mid", "1–3 Case Studies"], ["expert", "Erfahren + Portfolio"]].map(([k, label]) => (
            <label key={k} style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", marginBottom: 8, fontSize: 12, color: lvKey === k ? T.text : T.muted }}>
              <div style={{ width: 14, height: 14, borderRadius: "50%", border: `1.5px solid ${lvKey === k ? T.gold : T.borderHi}`, background: lvKey === k ? T.gold : "transparent", flexShrink: 0 }} onClick={() => setLvKey(k)} />
              <span onClick={() => setLvKey(k)}>{label}</span>
            </label>
          ))}
        </Card>
      </div>

      <Card>
        <Label>Funnel pro Tag – mit echter Friction</Label>
        {steps.map((s, i) => {
          const pct = Math.max((s.val / daily) * 100, 1);
          const disp = s.val >= 1 ? (Math.round(s.val * 10) / 10) : s.val.toFixed(3);
          return (
            <div key={i} style={{ display: "grid", gridTemplateColumns: "150px 1fr 50px", gap: 10, alignItems: "center", marginBottom: 10 }}>
              <div>
                <div style={{ fontSize: 11, color: T.muted }}>{s.label}</div>
                <div style={{ fontSize: 10, color: T.faint + "80" }}>{s.note}</div>
              </div>
              <div style={{ background: T.faint, borderRadius: 3, height: 6, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${pct}%`, background: s.color, borderRadius: 3, transition: "width .3s" }} />
              </div>
              <span style={{ fontSize: 13, fontWeight: 500, color: T.text, textAlign: "right" }}>{disp}</span>
            </div>
          );
        })}
        <div style={{ marginTop: 12, paddingTop: 12, borderTop: `1px solid ${T.border}` }}>
          {[
            [`${Math.round(lv.noShowRate*100)}% No-Show Rate`, "Coaches sind beschäftigt. Kalender-Reminder hilft."],
            [`${Math.round((1-lv.proposalRate)*100)}% Ghosting nach Angebot`, lvKey === "kein-proof" ? "Häufigste Ursache: kein Social Proof sichtbar." : "Angebot zu komplex oder zu teuer für Budget."],
            [`${lv.salesCycleDays} Tage Sales Cycle`, "Kontakt → Gespräch → Angebot → Bedenkzeit → Zahlung."],
          ].map(([val, note], i) => (
            <div key={i} style={{ display: "flex", gap: 10, marginBottom: 6 }}>
              <span style={{ fontSize: 11, color: T.red, width: 180, flexShrink: 0, fontWeight: 500 }}>{val}</span>
              <span style={{ fontSize: 11, color: T.muted }}>{note}</span>
            </div>
          ))}
        </div>
      </Card>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
        {[
          { label: "Sales Cycle", value: lv.salesCycleDays + " Tage", color: T.orange },
          { label: "Realistisch Deal #1", value: daysToFirst + " Tage", color: daysToFirst <= 30 ? T.orange : T.red },
          { label: "Deals / Monat", value: dealsMonth < 0.5 ? "< 0.5" : dealsMonth, color: dealsMonth >= 1.5 ? T.green : dealsMonth >= 0.8 ? T.orange : T.red },
        ].map(s => (
          <Card key={s.label} style={{ textAlign: "center" }}>
            <div style={{ fontSize: 10, color: T.muted, marginBottom: 6, letterSpacing: ".06em" }}>{s.label}</div>
            <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 24, color: s.color }}>{s.value}</div>
          </Card>
        ))}
      </div>

      <Card>
        <Label>Umsatz-Realität nach Phase</Label>
        {PHASES.map((p, i) => (
          <div key={i} style={{ display: "grid", gridTemplateColumns: "130px 1fr", gap: 12, padding: "10px 0", borderBottom: i < PHASES.length - 1 ? `1px solid ${T.border}` : "none", alignItems: "center" }}>
            <div>
              <div style={{ fontSize: 12, color: p.color, fontWeight: 500 }}>{p.phase}</div>
              <div style={{ fontSize: 11, color: T.gold, marginTop: 2 }}>{p.range}</div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: T.muted, marginBottom: 5 }}>{p.desc}</div>
              <div style={{ height: 4, background: T.faint, borderRadius: 2, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${p.bar}%`, background: p.color + "80", borderRadius: 2, transition: "width .5s" }} />
              </div>
            </div>
          </div>
        ))}
      </Card>

      <Card style={{ borderColor: T.orange + "40" }}>
        <Label>Der Engpass in deiner Situation</Label>
        <div style={{ fontSize: 13, color: T.text, lineHeight: 1.7 }}>{bottlenecks[lvKey]}</div>
      </Card>
    </div>
  );
}

function Akquise() {
  const [tab, setTab] = useState("tabelle");
  const [checks, setChecks] = useState(Array(QUALIFY.length).fill(false));
  const score = checks.filter(Boolean).length;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ display: "flex", gap: 6 }}>
        {[["tabelle", "Kanal-Tabelle"], ["qualify", "Vorqualifizierung"]].map(([k, l]) => (
          <button key={k} onClick={() => setTab(k)} style={{ ...tabBtn, ...(tab === k ? tabBtnActive : {}) }}>{l}</button>
        ))}
      </div>

      {tab === "tabelle" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 0, background: T.s1, border: `1px solid ${T.border}`, borderRadius: 10, overflow: "hidden" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1.8fr 1fr 1fr 1fr 0.8fr 0.8fr 1.5fr", padding: "10px 14px", borderBottom: `1px solid ${T.border}`, gap: 8 }}>
            {["Kanal", "Antwortquote", "Abschluss kein Proof", "Abschluss erfahren", "Aufwand", "Kosten", "Jetzt"].map(h => (
              <span key={h} style={{ fontSize: 9, color: T.muted, letterSpacing: ".1em", textTransform: "uppercase" }}>{h}</span>
            ))}
          </div>
          {CHANNELS.map((c, i) => {
            const npC = c.noProof >= 10 ? T.green : c.noProof >= 1 ? T.orange : T.red;
            const exC = c.expert >= 10 ? T.green : c.expert >= 2 ? T.orange : T.muted;
            const efC = c.effort === "Hoch" || c.effort === "Sehr hoch" ? T.orange : c.effort === "Niedrig" ? T.green : T.muted;
            return (
              <div key={i} style={{
                display: "grid", gridTemplateColumns: "1.8fr 1fr 1fr 1fr 0.8fr 0.8fr 1.5fr",
                padding: "10px 14px", gap: 8, alignItems: "center",
                borderBottom: i < CHANNELS.length - 1 ? `1px solid ${T.border}` : "none",
                background: i === 0 ? T.blue + "08" : i === 1 ? T.orange + "08" : "transparent"
              }}>
                <span style={{ fontSize: 12, color: T.text, fontWeight: i < 2 ? 500 : 400 }}>{c.name}</span>
                <span style={{ fontSize: 11, color: T.muted }}>{c.response}</span>
                <span style={{ fontSize: 13, color: npC, fontWeight: 500 }}>{c.noProof}%</span>
                <span style={{ fontSize: 13, color: exC, fontWeight: 500 }}>{c.expert}%</span>
                <span style={{ fontSize: 11, color: efC }}>{c.effort}</span>
                <span style={{ fontSize: 11, color: c.cost === "Gratis" ? T.green : T.muted }}>{c.cost}</span>
                <span style={{ fontSize: 11, color: T.muted }}>{c.note}</span>
              </div>
            );
          })}
        </div>
      )}

      {tab === "qualify" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ fontSize: 12, color: T.muted, lineHeight: 1.6 }}>Hak jeden Punkt für einen Lead ab. Unter 4 von 7 → überspringen.</div>
          <Card>
            {QUALIFY.map((q, i) => (
              <div key={i} onClick={() => {
                const n = [...checks]; n[i] = !n[i]; setChecks(n);
              }} style={{
                display: "grid", gridTemplateColumns: "24px 1fr 1.4fr", gap: 12,
                padding: "10px 0", borderBottom: i < QUALIFY.length - 1 ? `1px solid ${T.border}` : "none",
                cursor: "pointer", alignItems: "start",
                background: checks[i] ? T.green + "08" : "transparent", transition: "background .2s"
              }}>
                <div style={{
                  width: 18, height: 18, borderRadius: 4, marginTop: 1,
                  border: `1.5px solid ${checks[i] ? T.green : T.borderHi}`,
                  background: checks[i] ? T.green + "30" : "transparent",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 10, color: T.green, flexShrink: 0
                }}>{checks[i] ? "✓" : ""}</div>
                <div>
                  <div style={{ fontSize: 12, color: T.text, fontWeight: 500 }}>{q.signal}</div>
                  <div style={{ fontSize: 11, color: T.muted, marginTop: 2, lineHeight: 1.5 }}>{q.what}</div>
                </div>
                <div style={{ fontSize: 11, color: T.muted, lineHeight: 1.5 }}>{q.why}</div>
              </div>
            ))}
          </Card>
          <Card style={{
            display: "flex", justifyContent: "space-between", alignItems: "center",
            borderColor: score >= 5 ? T.green + "50" : score >= 3 ? T.orange + "50" : T.border
          }}>
            <span style={{ fontSize: 13, color: T.text }}>Score: <strong style={{ color: T.gold }}>{score} / 7</strong></span>
            <Badge
              text={score >= 5 ? "Qualifiziert – anschreiben" : score >= 3 ? "Grenzfall" : "Nicht qualifiziert"}
              color={score >= 5 ? T.green : score >= 3 ? T.orange : T.red}
            />
          </Card>
        </div>
      )}
    </div>
  );
}

function Templates() {
  const [copied, setCopied] = useState(null);
  function copy(i) {
    navigator.clipboard?.writeText(TEMPLATES[i].msg);
    setCopied(i);
    setTimeout(() => setCopied(null), 2000);
  }
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 18, color: T.text }}>Nachrichtenvorlagen</div>
      <div style={{ fontSize: 12, color: T.muted, lineHeight: 1.6 }}>
        Immer einen <strong style={{ color: T.text, fontWeight: 500 }}>konkreten Aufhänger</strong> aus dem Profil einsetzen. [Vorname] und [Thema] ersetzen. Das ist der Unterschied zwischen 5% und 30% Antwortquote.
      </div>
      {TEMPLATES.map((t, i) => (
        <Card key={i} style={{ borderColor: copied === i ? T.green + "50" : T.border }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <Badge text={t.tag} color={t.color} />
              <span style={{ fontSize: 13, fontWeight: 500, color: T.text }}>{t.name}</span>
            </div>
            <button onClick={() => copy(i)} style={{ ...btnSm, ...(copied === i ? { color: T.green, borderColor: T.green + "50", background: T.green + "15" } : {}) }}>
              {copied === i ? "Kopiert ✓" : "Kopieren"}
            </button>
          </div>
          <div style={{ fontSize: 11, color: T.muted, marginBottom: 10 }}>Trigger: {t.trigger}</div>
          <pre style={{
            fontSize: 12, color: T.muted, lineHeight: 1.8, margin: 0,
            whiteSpace: "pre-wrap", fontFamily: "'DM Mono', monospace",
            background: T.bg, padding: 14, borderRadius: 6, border: `1px solid ${T.border}`
          }}>{t.msg}</pre>
        </Card>
      ))}
    </div>
  );
}

function Fahrplan() {
  const hour = new Date().getHours();
  const [slot, setSlot] = useState(hour < 12 ? "morgen" : hour < 15 ? "mittag" : "abend");

  const plans = {
    morgen: [
      { time: "0–10 min", action: "LinkedIn öffnen – Antworten checken & beantworten", tag: "Pflicht", color: T.blue },
      { time: "10–30 min", action: "Sales Navigator: 5 neue Coaches mit Checkliste qualifizieren", tag: "Akquise", color: T.purple },
      { time: "30–50 min", action: "5 personalisierte Nachrichten schreiben & senden", tag: "Akquise", color: T.purple },
      { time: "50–60 min", action: "CRM updaten – neue Leads eintragen, Follow-up Datum setzen", tag: "System", color: T.green },
    ],
    mittag: [
      { time: "0–10 min", action: "Antworten von heute Morgen bearbeiten", tag: "Pflicht", color: T.blue },
      { time: "10–25 min", action: "3 Follow-ups senden (Tag 3 oder Tag 7)", tag: "Akquise", color: T.purple },
      { time: "25–30 min", action: "CRM kurz aufräumen", tag: "System", color: T.green },
    ],
    abend: [
      { time: "0–10 min", action: "Antworten bearbeiten, Calls für morgen buchen", tag: "Pflicht", color: T.blue },
      { time: "10–30 min", action: "LinkedIn Post vorbereiten oder aufnehmen (1x/Woche)", tag: "Content", color: T.orange },
      { time: "30–40 min", action: "5 neue Coaches vorqualifizieren für morgen früh", tag: "Vorbereitung", color: T.purple },
      { time: "40–45 min", action: "Tagesreflexion: Was lief gut? Was nicht? 3 Sätze.", tag: "System", color: T.green },
    ],
    weissnicht: [
      { time: "Sofort", action: "Sales Navigator öffnen → 3 Coaches mit Checkliste prüfen", tag: "Start hier", color: T.orange },
      { time: "Dann", action: "Für jeden qualifizierten Coach: eine personalisierte Nachricht schreiben", tag: "Akquise", color: T.purple },
      { time: "Dann", action: "CRM: gibt es überfällige Follow-ups? Die jetzt erledigen", tag: "Follow-up", color: T.blue },
      { time: "Dann", action: "Unbeantwortete LinkedIn-Nachrichten? Antworten schreiben", tag: "Pflicht", color: T.blue },
      { time: "Sonst", action: "1 LinkedIn Post schreiben – über ein Problem deiner Zielgruppe", tag: "Content", color: T.orange },
    ],
  };

  const week = [
    { day: "Mo", action: "10 neue Coaches qualifizieren + anschreiben", sub: "Hauptakquise-Tag #1" },
    { day: "Di", action: "Antworten bearbeiten + 5 Follow-ups + neue Kontakte", sub: "Calls aus Mo buchen" },
    { day: "Mi", action: "Calls führen + 1 LinkedIn Post veröffentlichen", sub: "Kein Cold Outreach heute" },
    { day: "Do", action: "10 neue Coaches qualifizieren + anschreiben", sub: "Hauptakquise-Tag #2" },
    { day: "Fr", action: "Follow-ups + Pipeline aufräumen + Woche reflektieren", sub: "5 Sätze ins Notizbuch" },
    { day: "Sa", action: "1 Post planen oder Content aufnehmen", sub: "Optional – kein Druck" },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
        {[["morgen", "Morgen (60 min)"], ["mittag", "Mittag (30 min)"], ["abend", "Abend (45 min)"], ["weissnicht", "Ich weiß nicht was tun"]].map(([k, l]) => (
          <button key={k} onClick={() => setSlot(k)} style={{
            ...tabBtn,
            ...(slot === k ? (k === "weissnicht" ? { ...tabBtnActive, background: T.orange + "20", color: T.orange, borderColor: T.orange + "50" } : tabBtnActive) : {})
          }}>{l}</button>
        ))}
      </div>

      <Card>
        <Label>Jetzt tun</Label>
        {plans[slot].map((s, i) => (
          <div key={i} style={{
            display: "grid", gridTemplateColumns: "80px auto 1fr", gap: 12, padding: "10px 0", alignItems: "start",
            borderBottom: i < plans[slot].length - 1 ? `1px solid ${T.border}` : "none"
          }}>
            <span style={{ fontSize: 10, color: T.muted, paddingTop: 3 }}>{s.time}</span>
            <Badge text={s.tag} color={s.color} />
            <span style={{ fontSize: 13, color: T.text, lineHeight: 1.5 }}>{s.action}</span>
          </div>
        ))}
      </Card>

      <Card>
        <Label>Wochenstruktur</Label>
        {week.map((w, i) => (
          <div key={i} style={{
            display: "grid", gridTemplateColumns: "32px 1fr 1fr", gap: 10, padding: "9px 0", alignItems: "start",
            borderBottom: i < week.length - 1 ? `1px solid ${T.border}` : "none"
          }}>
            <span style={{ fontSize: 11, fontWeight: 500, color: T.muted, paddingTop: 2 }}>{w.day}</span>
            <span style={{ fontSize: 12, color: T.text }}>{w.action}</span>
            <span style={{ fontSize: 11, color: T.muted }}>{w.sub}</span>
          </div>
        ))}
      </Card>
    </div>
  );
}

function Journey() {
  const [scenario, setScenario] = useState("standard");
  const [copied, setCopied] = useState(null);

  function copy(key, text) {
    navigator.clipboard?.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
  }

  const SCENARIOS = {
    standard: {
      label: "Standard (antwortet normal)",
      color: T.green,
      steps: [
        {
          id: "s1", phase: "Vernetzung", day: "Tag 1", tag: "Connection Request", color: T.blue,
          note: "Max. 300 Zeichen. Kein Pitch. Kein Lob. Neutral und neugierig.",
          msg: `Hi [Vorname], ich arbeite mit Coaches und Beratern an ihrer visuellen Positionierung – vernetze mich gern mit Menschen die in dem Bereich aktiv aufbauen.

Junior – JAVisuals`
        },
        {
          id: "s2", phase: "Opener", day: "Tag 2–3 (nach Vernetzung)", tag: "Erste DM", color: T.blue,
          note: "Kein Urteil, keine Kritik. Eine echte Frage die einen Gedanken pflanzt – er geht danach auf seine eigene Website und sieht das Problem selbst.",
          msg: `Hi [Vorname], freut mich dass wir verbunden sind.

Ich arbeite täglich damit wie der digitale Ersteindruck von Coaches auf Fremde wirkt – also nicht auf Follower die sie kennen, sondern auf jemanden der sie zum ersten Mal sieht.

Darf ich fragen: wie viele deiner Website-Besucher melden sich tatsächlich bei dir?

Junior – JAVisuals`
        },
        {
          id: "s3", phase: "Pain vertiefen", day: "Nach ihrer Antwort", tag: "Frage stellen", color: T.purple,
          note: "Sie haben geantwortet. Jetzt tiefer – aber immer als Frage, nie als Aussage. Lass sie das Problem selbst benennen.",
          msg: `Das kenne ich – bei den meisten Coaches ist da eine stille Lücke.

Darf ich eine Folgefrage stellen: wenn jemand auf deine Website kommt und dich noch nicht kennt – was findet er dort das ihm zeigt, dass andere Menschen dir bereits vertraut haben?

Ich frage weil das oft der Moment ist wo Interessenten abspringen, ohne dass man es merkt.`
        },
        {
          id: "s4", phase: "Brücke bauen", day: "Wenn sie das Problem bestätigen", tag: "Experten-Frame", color: T.orange,
          note: "Jetzt erst sagst du kurz was du machst – aber als Lösung für ihr Problem, nicht als Selbstdarstellung.",
          msg: `Genau das ist der Bereich in dem ich arbeite.

Ich helfe Coaches dabei, diesen ersten Eindruck zu gestalten – mit Brandfilm, Kurzvideos und visuellem System das Vertrauen aufbaut bevor jemand auch nur eine Zeile liest.

Der Unterschied ist nicht mehr Content. Es ist ein Auftritt der zeigt: dieser Mensch ist real, er liefert, andere vertrauen ihm.

Hältst du es für eine schlechte Idee, das in 20 Minuten mal konkret für dich durchzugehen?`
        },
        {
          id: "s5", phase: "Call-Link", day: "Nach ihrem Ja", tag: "Calendly senden", color: T.gold,
          note: "Kurz. Kein weiteres Verkaufen. Sag was dich vorbereitet – zeigt Professionalität.",
          msg: `Sehr gut – hier ist mein Kalender:

[Calendly-Link]

Ich schaue mir vorher deine Website und deinen LinkedIn-Auftritt an und komme mit konkreten Beobachtungen. Dauert 20 Minuten.`
        },
        {
          id: "s6", phase: "Call-Vorbereitung", day: "Abend vor dem Call", tag: "Reminder", color: T.muted,
          note: "Kurzer Reminder. Zeigt dass du dich vorbereitest – das allein unterscheidet dich von 90% der Anbieter.",
          msg: `Hi [Vorname], kurze Erinnerung – wir sprechen morgen um [Uhrzeit].

Ich habe mir gerade deine Website und dein Profil angesehen. Habe ein paar konkrete Beobachtungen die ich mitbringe.

Bis morgen, Junior`
        },
        {
          id: "s7", phase: "Discovery Call", day: "Tag X", tag: "Gesprächsstruktur", color: T.purple,
          note: "Ziel: verstehen, nicht verkaufen. Du stellst Fragen, er redet 70% der Zeit.",
          msg: `GESPRÄCHSSTRUKTUR (20 min):

[0–3 min] Rahmen setzen:
→ "Ich möchte heute verstehen wo du stehst – kein Pitch von meiner Seite."

[3–12 min] Fragen:
→ "Wie kommen neue Klienten aktuell zu dir?"
→ "Was passiert wenn jemand auf deine Website kommt der dich noch nicht kennt?"
→ "Hast du das Gefühl dein Auftritt spiegelt wider was du wirklich leistest?"
→ "Was würde sich ändern wenn das gelöst wäre?"

[12–18 min] Kurze Erklärung – anhand SEINER Situation:
→ "Was ich bei dir konkret sehe ist [Beobachtung]."
→ "Was ich mache ist [Lösung] – nicht als Konzept, sondern als konkretes System."

[18–20 min] Nächster Schritt:
→ "Ich schicke dir bis [Tag] ein konkretes Konzept für dich."
→ NICHT: "Melde dich wenn du Interesse hast."`
        },
        {
          id: "s8", phase: "Angebot senden", day: "1–2 Tage nach Call", tag: "Angebot per Mail", color: T.gold,
          note: "Sofort nach Call senden – Momentum nutzen. Betreff konkret mit ihrem Namen.",
          msg: `Betreff: Dein Konzept – JAVisuals x [Vorname]

Hi [Vorname],

danke für das Gespräch – ich hatte das Gefühl wir haben die eigentliche Frage klar benannt: wie sieht dich jemand der dich noch nicht kennt?

Hier ist das Konzept das ich für dich ausgearbeitet habe:

───────────────────────────────
PILOT-PROJEKT JAVisuals
───────────────────────────────
• 1 Brandfilm (90–120 Sek.) – wer du bist, wofür du stehst
• 6 Kurzvideos (30–60 Sek.) für LinkedIn & Instagram
• 3 Headshots + neuer LinkedIn-Banner
• Website-Hero & Profil-Optimierung

ZIEL: Wer dich zum ersten Mal sieht – auf der Website, auf LinkedIn, per Empfehlung –
versteht sofort wer du bist und warum er dir vertrauen kann.

INVESTMENT: €4.200 (einmalig)
Produktionstag: 1 Tag vor Ort oder in Hamburg
Lieferzeit: 2 Wochen nach Drehtag
───────────────────────────────

Nächster Schritt: 15 Minuten um letzte Fragen zu klären.

[Calendly-Link]

Junior – JAVisuals`
        },
        {
          id: "s9", phase: "Closing Call", day: "2–4 Tage nach Angebot", tag: "Closing", color: T.green,
          note: "Einwand zuerst heraushören. ROI rechnen lassen. Nie am Preis – immer an der Zahlungsstruktur.",
          msg: `GESPRÄCHSSTRUKTUR (20 min):

[0–5 min] Öffnen:
→ "Was hat dir am Konzept gefallen? Was hat dich zögern lassen?"
→ Einwand komplett aussprechen lassen, nicht unterbrechen

[5–13 min] ROI verdeutlichen:
→ "Was kostet dich ein Interessent der auf deine Website kommt und abspringt?"
→ "Wenn dieses System dir in 6 Monaten 2 Klienten bringt die sonst nicht geblieben wären – was wäre das wert?"
→ Rechnen lassen: 2 × ihr Paketpreis vs. €4.200

[13–18 min] Bei Budget-Einwand:
→ "Ist es der Gesamtbetrag oder die Belastung auf einmal?"
→ Bei Letzterem: "Ich kann 2 Raten anbieten – €2.100 jetzt, €2.100 nach Lieferung."
→ Paket bleibt identisch, nur Zahlungsstruktur ändert sich

[18–20 min] Abschluss:
→ "Ich schicke dir heute Rechnung und Vertrag – dann setzen wir den Drehtag fest."
→ NICHT: "Überleg es dir und melde dich."`
        },
      ]
    },
    no_reply: {
      label: "Antwortet nicht",
      color: T.orange,
      steps: [
        {
          id: "nr1", phase: "Follow-up #1", day: "Tag 3–4 (kein Reply)", tag: "Neue Frage", color: T.orange,
          note: "Nie dieselbe Nachricht nochmal. Neuer Winkel – diesmal von der Website-Seite, nicht LinkedIn.",
          msg: `Hi [Vorname],

kurzes Follow-up – ich wollte nicht einfach verschwinden.

Eine andere Frage: wenn ein potenzieller Klient deine Website besucht bevor er sich bei dir meldet – was überzeugt ihn dort zu bleiben?

Ich frage weil das oft der unsichtbarste Engpass bei Coaches mit starken Inhalten ist.

Junior`
        },
        {
          id: "nr2", phase: "Follow-up #2", day: "Tag 7–8 (noch kein Reply)", tag: "Letzter Versuch", color: T.orange,
          note: "Kurz, ruhig, Tür offen. Danach aufhören – kein 4. Kontakt.",
          msg: `Hi [Vorname],

letzter Versuch von mir – ich möchte nicht aufdringlich sein.

Falls das Thema Trust und digitale Positionierung irgendwann relevant wird: ich bin erreichbar.

Junior – JAVisuals`
        },
        {
          id: "nr3", phase: "Stopp", day: "Nach Tag 8", tag: "Aufhören", color: T.red,
          note: "Nach 3 Kontaktpunkten ohne Reaktion: aufhören. Kein 4. Follow-up. Das wirkt verzweifelt und beschädigt dein Standing dauerhaft.",
          msg: null
        },
      ]
    },
    ghosting: {
      label: "Ghostet nach Angebot",
      color: T.red,
      steps: [
        {
          id: "g1", phase: "Warten", day: "Tag 1–7 nach Angebot", tag: "Nichts tun", color: T.muted,
          note: "7 Tage Geduld. Zu früh nachfassen wirkt unsicher. Coaches brauchen Zeit.",
          msg: null
        },
        {
          id: "g2", phase: "Follow-up", day: "Tag 7–10 nach Angebot", tag: "Ruhig nachfassen", color: T.orange,
          note: "Kurz, keine Entschuldigung, keine Druckmittel. Offene Frage reicht.",
          msg: `Hi [Vorname],

ich wollte kurz nachfragen – hattest du die Chance das Konzept anzusehen?

Kein Druck – ich möchte nur wissen ob noch Fragen offen sind oder sich etwas verändert hat.

Junior`
        },
        {
          id: "g3", phase: "Budget-Einwand", day: "Wenn sie mit Preis antworten", tag: "Nie sofort rabattieren", color: T.gold,
          note: "Erst verstehen was dahinter steckt – Gesamtbetrag oder Timing? Das sind zwei verschiedene Antworten.",
          msg: `Danke für die Ehrlichkeit – das hilft mir.

Darf ich fragen: ist es der Gesamtbetrag oder eher die Belastung auf einmal?

Ich frage weil wir bei der Zahlungsstruktur flexibel sein können, ohne am Paket selbst etwas zu ändern.`
        },
        {
          id: "g4", phase: "Raten anbieten", day: "Nach Budget-Einwand", tag: "Zahlungsstruktur", color: T.green,
          note: "Das Paket hat seinen Wert. Nie Rabatt – immer Raten. Der Unterschied ist entscheidend für deine Positionierung.",
          msg: `Ich kann dir 2 Raten anbieten: €2.100 zum Start, €2.100 nach Lieferung.

Das Paket bleibt vollständig identisch – du bekommst alles was wir besprochen haben, nur die Zahlung wird aufgeteilt.

Wäre das ein gangbarer Weg?`
        },
        {
          id: "g5", phase: "Timing-Einwand", day: "Wenn sie 'jetzt nicht' sagen", tag: "Konkreten Zeitpunkt holen", color: T.orange,
          note: "Nicht pushen. Aber auch nicht einfach 'meld dich' sagen – konkreten Monat vereinbaren.",
          msg: `Das verstehe ich – schlechtes Timing macht keinen guten Start.

Wann wäre realistisch ein besserer Zeitpunkt? Ich mache mir eine Notiz und melde mich dann kurz.

Kein Druck von meiner Seite.`
        },
        {
          id: "g6", phase: "Kein Deal", day: "Definitiv kein Abschluss", tag: "Tür offen lassen", color: T.muted,
          note: "Kein Shame-Closing, kein Druck. Professionelle Verabschiedung. Empfehlungen kommen oft von Leuten die selbst nicht kaufen.",
          msg: `Kein Problem – ich schätze die Offenheit.

Falls das Thema irgendwann wieder aktuell wird oder du jemanden kennst für den das relevant wäre: ich bin erreichbar.

Dir weiterhin viel Erfolg, Junior`
        },
      ]
    },
    noshowed: {
      label: "No-Show beim Call",
      color: T.purple,
      steps: [
        {
          id: "ns1", phase: "Sofort nach No-Show", day: "Gleicher Tag", tag: "Kurze DM", color: T.purple,
          note: "Kein Vorwurf, kein Druck. Kurz, faktisch, Tür offen. Du weißt nicht was passiert ist.",
          msg: `Hi [Vorname], wir waren für heute verabredet – ist alles okay bei dir?

Kein Problem falls was dazwischengekommen ist, wir können gerne einen neuen Termin finden.

Junior`
        },
        {
          id: "ns2", phase: "Kein Reply nach No-Show", day: "Tag 2–3", tag: "Letzter Versuch", color: T.orange,
          note: "Ein letzter Versuch. Danach Energie für qualifiziertere Leads sparen.",
          msg: `Hi [Vorname],

ich versuche es ein letztes Mal – falls das Gespräch noch Sinn ergibt, hier ist mein Kalender:

[Calendly-Link]

Falls nicht, absolut kein Problem. Ich wünsche dir weiterhin viel Erfolg.

Junior`
        },
      ]
    },
  };

  const current = SCENARIOS[scenario];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 18, color: T.text }}>Lead Journey</div>
      <div style={{ fontSize: 12, color: T.muted, lineHeight: 1.6 }}>
        Alle Szenarien von Vernetzung bis Abschluss – inkl. Follow-ups, Einwände, No-Shows. Nachrichten sind Vorlagen – <strong style={{ color: T.text, fontWeight: 500 }}>immer mit konkretem Aufhänger personalisieren.</strong>
      </div>

      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
        {Object.entries(SCENARIOS).map(([k, v]) => (
          <button key={k} onClick={() => setScenario(k)} style={{
            ...tabBtn,
            ...(scenario === k ? { background: v.color + "20", color: v.color, borderColor: v.color + "50" } : {})
          }}>{v.label}</button>
        ))}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
        {current.steps.map((step, i) => (
          <div key={step.id} style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
            {/* Left timeline */}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", flexShrink: 0, width: 44 }}>
              <div style={{ fontSize: 9, color: T.muted, marginBottom: 4, textAlign: "center", lineHeight: 1.3 }}>{step.day.split(" ")[0]}<br />{step.day.split(" ").slice(1).join(" ")}</div>
              <div style={{
                width: 28, height: 28, borderRadius: "50%", flexShrink: 0,
                background: step.msg ? step.color + "20" : T.faint,
                border: `1.5px solid ${step.msg ? step.color + "60" : T.border}`,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 11, color: step.color
              }}>{i + 1}</div>
              {i < current.steps.length - 1 && (
                <div style={{ width: 1, background: T.border, flex: 1, minHeight: 20, marginTop: 4 }} />
              )}
            </div>

            {/* Right content */}
            <div style={{ flex: 1, paddingBottom: 20, minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6, flexWrap: "wrap" }}>
                <span style={{ fontSize: 13, fontWeight: 500, color: T.text }}>{step.phase}</span>
                <span style={{
                  fontSize: 10, padding: "2px 8px", borderRadius: 20,
                  background: step.color + "20", color: step.color, border: `0.5px solid ${step.color}40`
                }}>{step.tag}</span>
              </div>

              <div style={{
                fontSize: 11, color: T.muted, padding: "6px 10px",
                borderLeft: `2px solid ${step.color}40`,
                background: step.color + "08",
                borderRadius: "0 6px 6px 0",
                marginBottom: step.msg ? 8 : 0, lineHeight: 1.5
              }}>{step.note}</div>

              {step.msg && (
                <div style={{ position: "relative" }}>
                  <pre style={{
                    fontSize: 11, color: T.muted, lineHeight: 1.8, margin: 0,
                    whiteSpace: "pre-wrap", fontFamily: "'DM Mono', monospace",
                    background: T.bg, padding: "12px 14px", paddingRight: 80,
                    borderRadius: 6, border: `1px solid ${T.border}`
                  }}>{step.msg}</pre>
                  <button onClick={() => copy(step.id, step.msg)} style={{
                    position: "absolute", top: 8, right: 8,
                    ...btnSm,
                    ...(copied === step.id ? { color: T.green, borderColor: T.green + "50", background: T.green + "15" } : {})
                  }}>{copied === step.id ? "✓" : "Kopieren"}</button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── STYLES ──────────────────────────────────────────────────────────────────
const btnSm = {
  background: T.s3, border: `1px solid ${T.borderHi}`, color: T.muted,
  padding: "5px 12px", borderRadius: 5, cursor: "pointer",
  fontFamily: "'DM Mono', monospace", fontSize: 11, transition: "all .15s"
};
const tabBtn = {
  background: "transparent", border: `1px solid ${T.border}`, color: T.muted,
  padding: "5px 14px", borderRadius: 20, cursor: "pointer",
  fontFamily: "'DM Mono', monospace", fontSize: 11, letterSpacing: ".04em", transition: "all .15s"
};
const tabBtnActive = {
  background: T.blue + "20", color: T.blue, borderColor: T.blue + "50"
};

// ─── NAV ─────────────────────────────────────────────────────────────────────
const TABS = [
  { id: "dashboard", label: "Dashboard" },
  { id: "fahrplan",  label: "Fahrplan" },
  { id: "journey",   label: "Journey" },
  { id: "funnel",    label: "Funnel" },
  { id: "akquise",   label: "Akquise" },
  { id: "templates", label: "Templates" },
];

// ─── APP ─────────────────────────────────────────────────────────────────────
export default function App() {
  const [tab, setTab] = useState("dashboard");
  const [data, setData] = useState({ tasks: [], todayMsgs: 0, streak: 0, totalMsgs: 0, totalDeals: 0, lastDate: "" });
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      const stored = await loadStorage("jav-os-data");
      if (stored) {
        const today = todayKey();
        // Reset daily tasks and messages if new day
        if (stored.lastDate !== today) {
          const prevStreak = stored.streak || 0;
          const wasActiveYesterday = stored.lastDate === new Date(Date.now() - 86400000).toISOString().slice(0, 10);
          stored.tasks = [];
          stored.todayMsgs = 0;
          stored.streak = wasActiveYesterday || stored.todayMsgs >= 5 ? prevStreak + 1 : 0;
          stored.lastDate = today;
        }
        setData(stored);
      } else {
        setData(d => ({ ...d, lastDate: todayKey() }));
      }
      setLoaded(true);
    })();
  }, []);

  const onUpdate = useCallback(async (changes) => {
    setData(prev => {
      const next = { ...prev, ...changes, lastDate: todayKey() };
      saveStorage("jav-os-data", next);
      return next;
    });
  }, []);

  if (!loaded) return (
    <div style={{ background: T.bg, minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <span style={{ fontFamily: "'Playfair Display', serif", fontSize: 16, color: T.gold }}>JAVisuals OS</span>
    </div>
  );

  return (
    <div style={{ background: T.bg, minHeight: "100vh", fontFamily: "'DM Mono', monospace", color: T.text }}>
      <link rel="stylesheet" href={FONT_URL} />
      <style>{`* { box-sizing: border-box; } ::-webkit-scrollbar{width:4px} ::-webkit-scrollbar-track{background:${T.bg}} ::-webkit-scrollbar-thumb{background:${T.border};border-radius:2px} button:active{transform:scale(.97)} input[type=range]{-webkit-appearance:none;height:4px;background:${T.faint};border-radius:2px;outline:none} input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:16px;height:16px;border-radius:50%;background:${T.gold};cursor:pointer;border:2px solid ${T.bg}}`}</style>

      {/* Header */}
      <div style={{ background: T.s1, borderBottom: `1px solid ${T.border}`, padding: "0 20px", height: 50, display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontFamily: "'Playfair Display', serif", fontSize: 18, color: T.gold, letterSpacing: ".02em" }}>JAV</span>
          <span style={{ color: T.border }}>|</span>
          <span style={{ fontSize: 10, color: T.muted, letterSpacing: ".14em", textTransform: "uppercase" }}>Daily OS</span>
        </div>
        <div style={{ display: "flex", gap: 2 }}>
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{
              background: tab === t.id ? T.s3 : "transparent",
              border: "none", color: tab === t.id ? T.text : T.muted,
              padding: "6px 14px", borderRadius: 5, cursor: "pointer",
              fontFamily: "'DM Mono', monospace", fontSize: 11,
              letterSpacing: ".06em", textTransform: "uppercase", transition: "all .15s"
            }}>{t.label}</button>
          ))}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 6, height: 6, borderRadius: "50%", background: data.todayMsgs >= 10 ? T.green : data.todayMsgs >= 5 ? T.orange : T.muted }} />
          <span style={{ fontSize: 10, color: T.muted }}>{data.todayMsgs}/10 heute</span>
        </div>
      </div>

      {/* Content */}
      <div style={{ maxWidth: 760, margin: "0 auto", padding: "20px 16px 40px" }}>
        {tab === "dashboard" && <Dashboard data={data} onUpdate={onUpdate} />}
        {tab === "fahrplan"  && <Fahrplan />}
        {tab === "journey"   && <Journey />}
        {tab === "funnel"    && <Funnel />}
        {tab === "akquise"   && <Akquise />}
        {tab === "templates" && <Templates />}
      </div>
    </div>
  );
}
