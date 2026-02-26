"use client";
import { useState } from "react";
import { X, RefreshCw, Save, ChevronRight, Download, Copy, Send, Loader2 } from "lucide-react";
import { EmailCampaign, Client, BriefForm } from "@/types";
import { MONTHS, getHoliday, buildFallbackEmail, generateId } from "@/lib/utils";

interface CampaignModalProps {
  day: number;
  month: number;
  year: number;
  clients: Client[];
  existing?: EmailCampaign;
  onSave: (campaign: EmailCampaign) => void;
  onClose: () => void;
  toast: (msg: string, type?: string) => void;
}

type Step = "brief" | "generating" | "review" | "publish" | "success";

const GOALS = [
  "Showcase seasonal ice sculpture creations",
  "Promote event bookings",
  "Holiday special offer / discount",
  "New design collection reveal",
  "Customer appreciation",
  "Announce upcoming availability",
];

const TONES = ["Luxury & Elegant", "Exciting & Energetic", "Professional", "Friendly & Warm", "Bold & Dramatic"];

export default function CampaignModal({ day, month, year, clients, existing, onSave, onClose, toast }: CampaignModalProps) {
  const holiday = getHoliday(month, day);
  const dateStr = `${MONTHS[month]} ${day}, ${year}`;

  const [step, setStep] = useState<Step>(existing ? "review" : "brief");
  const [campaign, setCampaign] = useState<EmailCampaign | null>(existing || null);
  const [loadStep, setLoadStep] = useState("");
  const [selectedPub, setSelectedPub] = useState<string | null>(null);
  const [generatingImage, setGeneratingImage] = useState(false);
  const [brief, setBrief] = useState<BriefForm>({
    businessName: "Arctic Artistry Ice Sculptures",
    tone: "Luxury & Elegant",
    goal: GOALS[0],
    offer: "",
    notes: "",
  });

  const updateBrief = (k: keyof BriefForm, v: string) => setBrief((b) => ({ ...b, [k]: v }));
  const updateCampaign = (k: keyof EmailCampaign, v: string) => setCampaign((c) => c ? { ...c, [k]: v } : c);

  // ── AI Generate ──
  const runGenerate = async () => {
    setStep("generating");

    const steps = [
      "Analyzing holiday theme...",
      "Writing subject line & headline...",
      "Crafting body copy...",
      "Designing HTML email template...",
      "Building image prompt...",
      "Finalizing campaign...",
    ];
    let si = 0;
    setLoadStep(steps[0]);
    const iv = setInterval(() => { si = (si + 1) % steps.length; setLoadStep(steps[si]); }, 1600);

    const prompt = `You are a world-class email marketing expert for a luxury ice sculpture business. Create a complete, compelling marketing email campaign.

Business: ${brief.businessName}
Industry: Custom Ice Sculptures (weddings, corporate galas, events, parties)
Date: ${dateStr}
${holiday ? `Holiday/Occasion: ${holiday}` : ""}
Campaign Goal: ${brief.goal}
Tone: ${brief.tone}
${brief.offer ? `Special Offer: ${brief.offer}` : ""}
${brief.notes ? `Additional Notes: ${brief.notes}` : ""}

Return ONLY valid JSON (absolutely no markdown fences, no extra text):
{
  "subject": "compelling subject line under 65 characters",
  "preheader": "email preview text under 90 characters",
  "headline": "powerful 4-7 word email headline",
  "subheadline": "supporting subtitle connecting ice sculptures to the occasion",
  "body": "3 well-crafted paragraphs:\\nParagraph 1: Engaging hook connecting the holiday/occasion to ice sculptures.\\nParagraph 2: What makes this business extraordinary — craftsmanship, custom designs, experience.\\nParagraph 3: Urgency, CTA setup, limited availability or special offer.",
  "cta": "action-oriented button text (2-4 words)",
  "imagePrompt": "Professional photography prompt for DALL-E 3: [describe a stunning photorealistic ice sculpture at an elegant event with dramatic lighting, crystal clarity, luxury venue setting, cinematic quality]",
  "htmlEmail": "Complete, beautiful, self-contained HTML email with ALL CSS inline. Requirements: max-width 620px, centered, elegant design matching the campaign tone. Include: deep navy header (#030d1a) with business name, large hero section with placeholder image area (use a CSS gradient as placeholder), bold headline, body paragraphs with good line-height, prominent CTA button in #1a6ac9, minimal dark footer with unsubscribe link. No external fonts. Professional and visually stunning."
}`;

    try {
      const res = await fetch("/api/openai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: "gpt-4o", max_tokens: 5000, messages: [{ role: "user", content: prompt }] }),
      });

      clearInterval(iv);
      const data = await res.json();
      if (data.error) throw new Error(data.error.message);

      let raw = data.choices[0].message.content.replace(/```json|```/g, "").trim();
      const match = raw.match(/\{[\s\S]*\}/);
      if (!match) throw new Error("Could not parse AI response");
      const parsed = JSON.parse(match[0]);

      const newCampaign: EmailCampaign = {
        id: generateId(),
        status: "draft",
        date: dateStr,
        holiday: holiday || undefined,
        openRate: Math.round(22 + Math.random() * 18),
        clickRate: Math.round(5 + Math.random() * 8),
        ...parsed,
      };
      setCampaign(newCampaign);
      onSave(newCampaign);
      setStep("review");
      toast("Campaign generated!", "ai");
    } catch (err: unknown) {
      clearInterval(iv);
      const msg = err instanceof Error ? err.message : "Unknown error";
      toast(`Generation failed: ${msg}`, "err");
      setStep("brief");
    }
  };

  // ── AI Image ──
  const genImage = async () => {
    if (!campaign) return;
    setGeneratingImage(true);
    const prompt = `Create a compact SVG illustration (viewBox="0 0 600 280") of a breathtaking ice sculpture at a luxury gala event.
Style: Deep navy/royal blue palette (#030d1a, #071428, #1a6ac9, #3a8fe8), crystal whites (#e8f4ff, #ffffff), electric blue highlights.
The sculpture should be an abstract or figurative masterpiece with geometric crystal facets, light refraction effects, dramatic ambient glow.
Background: elegant ballroom with soft bokeh lights.
Include: gradient definitions, radial glows for refractions, polygon facets for the ice, subtle sparkles.
No text in SVG. Pure artistic SVG using defs, gradients, paths, polygons, circles. Return ONLY the SVG starting with <svg`;

    try {
      const res = await fetch("/api/gemini", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error.message);
      let svg = data.candidates[0].content.parts[0].text.trim();
      if (!svg.startsWith("<svg")) { const m = svg.match(/<svg[\s\S]*<\/svg>/); svg = m ? m[0] : ""; }
      if (svg) {
        const blob = new Blob([svg], { type: "image/svg+xml" });
        const url = URL.createObjectURL(blob);
        const updated = { ...campaign, imageSvg: url };
        setCampaign(updated);
        onSave(updated);
        toast("AI image generated!", "ai");
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error";
      toast("Image failed: " + msg, "err");
    }
    setGeneratingImage(false);
  };

  // ── Publish ──
  const execPublish = () => {
    if (!campaign || !selectedPub) { toast("Select a publish method", "err"); return; }
    const html = campaign.htmlEmail || buildFallbackEmail(campaign);

    if (selectedPub === "download") {
      const blob = new Blob([html], { type: "text/html" });
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
      a.download = `cynx-${campaign.id}.html`; a.click();
    } else if (selectedPub === "copy") {
      navigator.clipboard.writeText(html);
    } else if (selectedPub === "clients") {
      const sel = clients.filter((_, i) => (document.getElementById(`ck-${i}`) as HTMLInputElement)?.checked);
      if (!sel.length) { toast("Select at least one client", "err"); return; }
      const subj = encodeURIComponent(campaign.subject || "");
      const body = encodeURIComponent(`${campaign.headline}\n\n${campaign.body}\n\n${campaign.cta}`);
      const bcc = encodeURIComponent(sel.map((c) => c.email).join(","));
      window.location.href = `mailto:?bcc=${bcc}&subject=${subj}&body=${body}`;
      const updated = { ...campaign, status: "sent" as const, sentTo: sel.length, sentAt: new Date().toISOString() };
      setCampaign(updated); onSave(updated);
    }
    const updated = { ...campaign, status: selectedPub === "clients" ? "sent" as const : campaign.status };
    setCampaign(updated); onSave(updated);
    setStep("success");
    toast(selectedPub === "copy" ? "Copied!" : "Published!", "ok");
  };

  const STEP_LABELS = ["brief", "review", "publish"];
  const stepIndex = STEP_LABELS.indexOf(step === "generating" ? "brief" : step === "success" ? "publish" : step);

  return (
    <div className="modal-overlay fixed inset-0 bg-[rgba(3,13,26,0.75)] backdrop-blur-xl z-50 flex items-center justify-center p-5">
      <div className="modal-panel bg-white rounded-2xl shadow-[0_32px_80px_rgba(3,13,26,0.4)] w-full max-w-[1020px] max-h-[92vh] flex flex-col border border-[rgba(19,82,160,0.15)]">
        {/* Header */}
        <div className="flex items-start justify-between px-7 py-5 border-b border-[rgba(19,82,160,0.08)] flex-shrink-0">
          <div>
            <h2 className="font-bold text-[#030d1a] text-xl tracking-tight" style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}>
              {dateStr}
            </h2>
            <p className="text-xs text-[#6a89aa] mt-0.5">
              {holiday ? <span className="text-[#1a6ac9] font-medium">{holiday}</span> : "Ice Sculpture Marketing Campaign"}
            </p>
          </div>
          {/* Step progress */}
          {step !== "success" && (
            <div className="flex items-center gap-1 mr-8">
              {["Brief", "Review & Edit", "Publish"].map((s, i) => (
                <div key={s} className="flex items-center gap-1">
                  <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wide transition-all
                    ${i < stepIndex ? "text-[#00c97a]"
                    : i === stepIndex ? "bg-[#030d1a] text-white"
                    : "text-[#6a89aa]"}`}>
                    <div className={`w-4 h-4 rounded-full border flex items-center justify-center text-[9px] font-bold
                      ${i < stepIndex ? "border-[#00c97a] bg-[#00c97a] text-white"
                      : i === stepIndex ? "border-white"
                      : "border-current"}`}>
                      {i < stepIndex ? "✓" : i + 1}
                    </div>
                    {s}
                  </div>
                  {i < 2 && <ChevronRight size={12} className="text-[#6a89aa]" />}
                </div>
              ))}
            </div>
          )}
          <button onClick={onClose} className="w-8 h-8 rounded-lg bg-[#f0f5fb] hover:bg-[#e4edf7] flex items-center justify-center text-[#6a89aa] hover:text-[#030d1a] transition-all">
            <X size={15} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-7 py-6">

          {/* ── BRIEF ── */}
          {step === "brief" && (
            <div className="space-y-4">
              {holiday && (
                <div className="flex items-center gap-3 p-4 rounded-xl bg-[rgba(0,212,255,0.04)] border border-[rgba(0,212,255,0.2)]">
                  <div className="text-xl">{holiday.split(" ")[0]}</div>
                  <div>
                    <div className="text-sm font-bold text-[#030d1a]">{holiday} detected</div>
                    <div className="text-xs text-[#6a89aa] mt-0.5">AI will craft an ice sculpture campaign themed around this occasion</div>
                  </div>
                  <div className="ml-auto ai-badge">AI Ready</div>
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <FieldInput label="Business Name" value={brief.businessName} onChange={(v) => updateBrief("businessName", v)} />
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-[1.5px] text-[#6a89aa] mb-1.5">Email Tone</label>
                  <select value={brief.tone} onChange={(e) => updateBrief("tone", e.target.value)} className="w-full bg-[#f0f5fb] border border-[rgba(19,82,160,0.15)] rounded-lg px-3 py-2.5 text-sm text-[#030d1a] outline-none focus:border-[#1a6ac9] focus:bg-white transition-all">
                    {TONES.map((t) => <option key={t}>{t}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-[1.5px] text-[#6a89aa] mb-1.5">Campaign Goal</label>
                <div className="grid grid-cols-3 gap-2">
                  {GOALS.map((g) => (
                    <button key={g} onClick={() => updateBrief("goal", g)} className={`text-xs font-medium p-3 rounded-xl border text-left transition-all
                      ${brief.goal === g ? "border-[#1a6ac9] bg-[rgba(26,106,201,0.05)] text-[#1a6ac9]" : "border-[rgba(19,82,160,0.12)] text-[#2a4060] hover:border-[#3a8fe8]"}`}>
                      {g}
                    </button>
                  ))}
                </div>
              </div>
              <FieldInput label="Special Offer (optional)" value={brief.offer} onChange={(v) => updateBrief("offer", v)} placeholder="e.g. 15% off wedding bookings, free delivery this month..." />
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-[1.5px] text-[#6a89aa] mb-1.5">Additional Notes</label>
                <textarea value={brief.notes} onChange={(e) => updateBrief("notes", e.target.value)} placeholder="Target audience, upcoming events, specific designs to feature..." rows={3} className="w-full bg-[#f0f5fb] border border-[rgba(19,82,160,0.15)] rounded-lg px-3 py-2.5 text-sm text-[#030d1a] outline-none focus:border-[#1a6ac9] focus:bg-white transition-all resize-none placeholder-[#6a89aa]" />
              </div>
            </div>
          )}

          {/* ── GENERATING ── */}
          {step === "generating" && (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="w-16 h-16 rounded-full border-2 border-[rgba(0,212,255,0.15)] border-t-[#00d4ff] animate-spin mb-6" style={{ boxShadow: "0 0 24px rgba(0,212,255,0.4)" }} />
              <h3 className="text-2xl font-bold text-[#030d1a] mb-2" style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}>Generating your campaign...</h3>
              <p className="text-sm text-[#6a89aa] mb-4">AI is writing copy, designing the HTML template, and creating your image</p>
              <div className="text-xs text-[#00d4ff] bg-[rgba(0,212,255,0.06)] border border-[rgba(0,212,255,0.15)] px-4 py-2 rounded-lg" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
                {loadStep}
              </div>
            </div>
          )}

          {/* ── REVIEW ── */}
          {step === "review" && campaign && (
            <div className="grid grid-cols-2 gap-5">
              {/* Editor */}
              <div className="space-y-3">
                <FieldInput label="Subject Line" value={campaign.subject} onChange={(v) => updateCampaign("subject", v)} />
                <FieldInput label="Preheader Text" value={campaign.preheader} onChange={(v) => updateCampaign("preheader", v)} />
                <div className="grid grid-cols-2 gap-3">
                  <FieldInput label="Headline" value={campaign.headline} onChange={(v) => updateCampaign("headline", v)} />
                  <FieldInput label="Sub-headline" value={campaign.subheadline} onChange={(v) => updateCampaign("subheadline", v)} />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-[1.5px] text-[#6a89aa] mb-1.5">Body Copy</label>
                  <textarea value={campaign.body} onChange={(e) => updateCampaign("body", e.target.value)} rows={6} className="w-full bg-[#f0f5fb] border border-[rgba(19,82,160,0.15)] rounded-lg px-3 py-2.5 text-sm text-[#030d1a] outline-none focus:border-[#1a6ac9] focus:bg-white transition-all resize-none" />
                </div>
                <FieldInput label="CTA Button" value={campaign.cta} onChange={(v) => updateCampaign("cta", v)} />

                {/* AI Image section */}
                <div className="rounded-xl border border-[rgba(0,212,255,0.2)] bg-[rgba(0,212,255,0.03)] p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-[10px] font-bold uppercase tracking-[1.5px] text-[#6a89aa]">Hero Image</span>
                    <div className="ai-badge">AI</div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div
                      onClick={genImage}
                      className="w-24 h-18 rounded-lg border-2 border-dashed border-[rgba(0,212,255,0.35)] flex items-center justify-center cursor-pointer hover:border-[#00d4ff] transition-all overflow-hidden flex-shrink-0"
                      style={{ height: "72px", background: "rgba(0,212,255,0.04)" }}
                    >
                      {campaign.imageSvg ? (
                        <img src={campaign.imageSvg} alt="AI generated" className="w-full h-full object-cover" />
                      ) : generatingImage ? (
                        <Loader2 size={20} className="text-[#00d4ff] animate-spin" />
                      ) : (
                        <span className="text-[#00d4ff] text-xl font-bold">+</span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-[#6a89aa] leading-relaxed mb-2">
                        {campaign.imageSvg ? "SVG generated ✓ " : "Click + to generate an AI illustration. "}
                        For photorealistic output, copy the DALL-E prompt:
                      </p>
                      <div className="text-[10px] text-[#2a4060] bg-[#f0f5fb] px-2.5 py-2 rounded-lg border border-[rgba(19,82,160,0.1)] truncate" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
                        {(campaign.imagePrompt || "").substring(0, 100)}...
                      </div>
                      <button onClick={() => navigator.clipboard.writeText(campaign.imagePrompt || "").then(() => toast("Prompt copied!", "ok"))} className="mt-1.5 text-[10px] font-semibold text-[#1a6ac9] hover:text-[#3a8fe8] transition-colors">
                        Copy DALL-E prompt →
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Preview */}
              <div className="flex flex-col rounded-xl overflow-hidden border border-[rgba(19,82,160,0.12)]">
                <div className="bg-[#030d1a] px-4 py-2.5 flex items-center gap-2 flex-shrink-0">
                  <div className="flex gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-[#ff5f57]" />
                    <div className="w-2.5 h-2.5 rounded-full bg-[#febc2e]" />
                    <div className="w-2.5 h-2.5 rounded-full bg-[#28c840]" />
                  </div>
                  <span className="text-[10px] text-white/30 tracking-widest uppercase ml-1">Email Preview</span>
                </div>
                <iframe
                  srcDoc={campaign.htmlEmail || buildFallbackEmail(campaign)}
                  className="flex-1 bg-white"
                  style={{ minHeight: "400px" }}
                  sandbox="allow-same-origin"
                />
              </div>
            </div>
          )}

          {/* ── PUBLISH ── */}
          {step === "publish" && campaign && (
            <div>
              <p className="text-sm text-[#6a89aa] mb-5">Choose how to deliver your campaign:</p>
              <div className="grid grid-cols-3 gap-4 mb-6">
                {[
                  { id: "clients", icon: <Send size={22} />, title: "Send to Clients", desc: "Deliver to your imported client list via email", color: "#00c97a" },
                  { id: "download", icon: <Download size={22} />, title: "Download HTML", desc: "Save as .html to import into any email platform", color: "#1a6ac9" },
                  { id: "copy", icon: <Copy size={22} />, title: "Copy HTML", desc: "Copy to clipboard for Mailchimp, Klaviyo, etc.", color: "#7b5cff" },
                ].map((opt) => (
                  <button key={opt.id} onClick={() => setSelectedPub(opt.id)} className={`p-5 rounded-xl border-2 text-left transition-all
                    ${selectedPub === opt.id ? "border-[#1a6ac9] bg-[rgba(26,106,201,0.04)] shadow-[0_0_0_3px_rgba(26,106,201,0.1)]" : "border-[rgba(19,82,160,0.12)] hover:border-[#3a8fe8]"}`}>
                    <div className="mb-3" style={{ color: opt.color }}>{opt.icon}</div>
                    <h4 className="font-bold text-sm text-[#030d1a] mb-1" style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}>{opt.title}</h4>
                    <p className="text-xs text-[#6a89aa] leading-relaxed">{opt.desc}</p>
                  </button>
                ))}
              </div>

              {/* Client checklist */}
              {selectedPub === "clients" && (
                <div className="rounded-xl border border-[rgba(19,82,160,0.12)] overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-3 bg-[#f7fafd] border-b border-[rgba(19,82,160,0.08)]">
                    <span className="text-xs font-bold uppercase tracking-widest text-[#6a89aa]">Select Recipients</span>
                    <div className="flex gap-2">
                      <button onClick={() => clients.forEach((_, i) => { const el = document.getElementById(`ck-${i}`) as HTMLInputElement; if (el) el.checked = true; })} className="text-[11px] font-semibold text-[#1a6ac9] hover:text-[#3a8fe8]">All</button>
                      <span className="text-[#6a89aa]">·</span>
                      <button onClick={() => clients.forEach((_, i) => { const el = document.getElementById(`ck-${i}`) as HTMLInputElement; if (el) el.checked = false; })} className="text-[11px] font-semibold text-[#1a6ac9] hover:text-[#3a8fe8]">None</button>
                    </div>
                  </div>
                  {clients.length === 0 ? (
                    <div className="p-6 text-center text-xs text-[#6a89aa]">No clients yet — go to the Clients tab to add some.</div>
                  ) : (
                    <div className="max-h-52 overflow-y-auto divide-y divide-[rgba(19,82,160,0.05)]">
                      {clients.map((c, i) => (
                        <label key={c.id} className="flex items-center gap-3 px-4 py-3 hover:bg-[rgba(19,82,160,0.02)] cursor-pointer transition-colors">
                          <input type="checkbox" id={`ck-${i}`} defaultChecked className="accent-[#1a6ac9] w-3.5 h-3.5" />
                          <div className="flex-1 min-w-0">
                            <div className="text-xs font-semibold text-[#030d1a] truncate">{c.name}</div>
                            <div className="text-[10px] text-[#6a89aa] truncate">{c.email}</div>
                          </div>
                          <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full border flex-shrink-0
                            ${c.tag === "vip" ? "bg-[rgba(123,92,255,0.1)] text-[#7b5cff] border-[rgba(123,92,255,0.25)]"
                            : c.tag === "active" ? "bg-[rgba(0,201,122,0.1)] text-[#00c97a] border-[rgba(0,201,122,0.25)]"
                            : "bg-[rgba(106,137,170,0.1)] text-[#6a89aa] border-[rgba(106,137,170,0.2)]"}`}>
                            {c.tag}
                          </span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ── SUCCESS ── */}
          {step === "success" && (
            <div className="flex flex-col items-center justify-center py-14 text-center">
              <div className="text-6xl mb-4">✅</div>
              <h3 className="text-3xl font-bold text-[#00c97a] mb-2" style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}>
                {selectedPub === "copy" ? "Copied!" : selectedPub === "clients" ? "Campaign Sent!" : "Downloaded!"}
              </h3>
              <p className="text-sm text-[#6a89aa] max-w-sm leading-relaxed">
                {selectedPub === "copy" ? "HTML copied to clipboard. Paste into your email platform's HTML editor." : selectedPub === "clients" ? "Your email app opened with all selected clients in BCC. Review and hit send!" : "HTML file saved. Import it into Mailchimp, Klaviyo, or any email service."}
              </p>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="flex items-center gap-2 px-7 py-4 border-t border-[rgba(19,82,160,0.08)] bg-[#f7fafd] rounded-b-2xl flex-shrink-0">
          <div className="flex-1 text-[10px] text-[#6a89aa]">
            {campaign && <span style={{ fontFamily: "'JetBrains Mono', monospace" }}>Campaign ID: {campaign.id}</span>}
          </div>
          {step === "brief" && (
            <>
              <button onClick={onClose} className="px-4 h-9 rounded-lg border border-[rgba(19,82,160,0.15)] text-[#6a89aa] text-xs font-bold hover:text-[#030d1a] transition-all">Cancel</button>
              <button onClick={runGenerate} className="flex items-center gap-2 px-5 h-9 rounded-lg text-[#030d1a] text-xs font-bold transition-all neon-pulse" style={{ background: "linear-gradient(135deg, #00d4ff, #1a6ac9)", color: "#fff" }}>
                <span className="animate-pulse">✦</span> Generate with AI
              </button>
            </>
          )}
          {step === "review" && (
            <>
              <button onClick={() => setStep("brief")} className="flex items-center gap-1.5 px-4 h-9 rounded-lg border border-[rgba(19,82,160,0.15)] text-[#6a89aa] text-xs font-bold hover:text-[#030d1a] transition-all">
                <RefreshCw size={12} /> Regenerate
              </button>
              <button onClick={() => { if (campaign) onSave(campaign); toast("Draft saved!", "ok"); }} className="flex items-center gap-1.5 px-4 h-9 rounded-lg border border-[rgba(19,82,160,0.2)] text-[#1a6ac9] text-xs font-bold hover:bg-[rgba(19,82,160,0.04)] transition-all">
                <Save size={12} /> Save Draft
              </button>
              <button onClick={() => { if (campaign) onSave(campaign); setStep("publish"); }} className="flex items-center gap-1.5 px-5 h-9 rounded-lg bg-[#030d1a] text-white text-xs font-bold hover:bg-[#0b1e3a] transition-all">
                Publish <ChevronRight size={12} />
              </button>
            </>
          )}
          {step === "publish" && (
            <>
              <button onClick={() => setStep("review")} className="px-4 h-9 rounded-lg border border-[rgba(19,82,160,0.15)] text-[#6a89aa] text-xs font-bold hover:text-[#030d1a] transition-all">← Back</button>
              <button onClick={execPublish} className="flex items-center gap-2 px-5 h-9 rounded-lg text-white text-xs font-bold transition-all" style={{ background: "linear-gradient(135deg, #00d4ff, #1a6ac9)" }}>
                <span className="animate-pulse">✦</span> Publish Now
              </button>
            </>
          )}
          {step === "success" && (
            <button onClick={onClose} className="px-5 h-9 rounded-lg bg-[#030d1a] text-white text-xs font-bold hover:bg-[#0b1e3a] transition-all">Done</button>
          )}
        </div>
      </div>
    </div>
  );
}

function FieldInput({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <div>
      <label className="block text-[10px] font-bold uppercase tracking-[1.5px] text-[#6a89aa] mb-1.5">{label}</label>
      <input type="text" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="w-full bg-[#f0f5fb] border border-[rgba(19,82,160,0.15)] rounded-lg px-3 py-2.5 text-sm text-[#030d1a] outline-none focus:border-[#1a6ac9] focus:bg-white transition-all placeholder-[#6a89aa]" />
    </div>
  );
}
