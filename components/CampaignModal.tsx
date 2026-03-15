"use client";
import { useState } from "react";
import { X, RefreshCw, Save, ChevronRight, Download, Copy, Send, Loader2 } from "lucide-react";
import { EmailCampaign, Client, BriefForm, EmailSection } from "@/types";
import { MONTHS, getHoliday, buildFallbackEmail, generateId, generateHtmlEmail } from "@/lib/utils";
import EmailRenderer from "./EmailRenderer";
import { EMAIL_THEMES } from "@/lib/emailThemes";
import { TEMPLATE_DEFAULTS } from "@/lib/templateDefaults";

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
  const [uploadingSectionId, setUploadingSectionId] = useState<string | null>(null);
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

    const prompt = `Generate an aggressive, high-end "Ice Butcher" marketing email campaign. 

TONE: Sharp, bold, slightly arrogant, and luxurious. 
CONTENT STYLE: 
- Use punchy, short sentences. 
- "Roses Wilt. Chocolate Melts. Ice Dominates." - This is the energy.
- No fluff. No Hallmark clichés. Romance with edges.
- Contrast "Cold" with "Love".

CRITICAL RULES:
1. QUANTITY: Generate EXACTLY 10-12 sections in total (excluding header/footer).
2. VARIETY: Stagger "features", "grid", and "text" sections. 
3. ALTERNATE THEMES: For "features" sections, alternate "isLight: true" and "isLight: false" to create a long, scrolling high-contrast effect.
4. GRID VARIETY: Use "grid" sections to showcase specific categories (e.g., "Showpieces", "Custom Cubes", "Seafood Displays").

SECTION TYPES:
- "features": Icon (emoji), headline, concise text, max 3 bullets, and a bold uppercase closingLine.
- "grid": Title and 2 items (label, imageUrl: null).
- "text": Short, impactful narrative blocks.
- "hero": Main impact area.

FOOTER: No buttons in footer. Always provide a "footerPhone".

Return ONLY a JSON object:
{
  "theme": "portfolio" | "corporate" | "valentine" | "wedding",
  "subject": "Bold subject line",
  "preheader": "Sharp preheader",
  "sections": [
    { "id": "hero1", "type": "hero", "content": { "headline": "...", "subheadline": "..." } },
    ... exactly 10-12 more diverse sections ...
  ]
} (Exclude header/footer from this count, they will be added automatically)`;

    try {
      const res = await fetch("/api/anthropic", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-6",
          max_tokens: 4096,
          system: "You are the head of marketing for 'The Ice Butcher'. You write with a sharp, premium, and unapologetic voice. You return ONLY valid JSON.",
          messages: [{ role: "user", content: prompt }]
        }),
      });

      clearInterval(iv);
      const data = await res.json();
      if (data.type === "error" || data.error) throw new Error(data.error?.message || data.error?.type || "Anthropic API Error");

      let raw = (data.content?.[0]?.text || "").trim();
      // Enhanced JSON extraction: Find the first { and the last }
      const start = raw.indexOf("{");
      const end = raw.lastIndexOf("}");
      if (start === -1 || end === -1) throw new Error("AI response did not contain a valid JSON object");
      const jsonStr = raw.substring(start, end + 1);
      const parsed = JSON.parse(jsonStr);

      // Ensure basic structure exists
      if (!parsed.sections) parsed.sections = [];
      const hasHeader = parsed.sections.some((s: any) => s.type === "header");
      const hasFooter = parsed.sections.some((s: any) => s.type === "footer");

      if (!hasHeader) {
        parsed.sections.unshift({ id: generateId(), type: "header", content: {} });
      }
      if (!hasFooter) {
        parsed.sections.push({ id: generateId(), type: "footer", content: {} });
      }

      // Merge premiums defaults for Ice Butcher branding
      const themeKey = (parsed.theme || "corporate").toLowerCase().replace(/\s+/g, "");
      const defaults = TEMPLATE_DEFAULTS[themeKey] || TEMPLATE_DEFAULTS.corporate;
      
      parsed.sections = parsed.sections.map((s: any) => {
        if (s.type === "header") {
          return {
            ...s,
            content: {
              ...s.content,
              logoText: "The Ice Butcher",
              subtitle: s.content.subtitle || defaults.hero.subtitle
            }
          };
        }
        if (s.type === "hero") {
          return {
            ...s,
            content: {
              ...s.content,
              ...defaults.hero,
              imageUrl: s.content.imageUrl || null
            }
          };
        }
        if (s.type === "footer") {
          return {
            ...s,
            content: {
              ...defaults.footer,
              ...s.content
            }
          };
        }
        return s;
      });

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
  const viewGeneratedEmail = () => {
    if (!campaign) return;
    const html = generateHtmlEmail(campaign);
    const blob = new Blob([html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    window.open(url, "_blank");
  };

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
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "";
      const res = await fetch(`${apiUrl}/api/images/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });
      const data = await res.json();
      if (data.detail) throw new Error(data.detail);
      
      if (data.url) {
        const updated = { ...campaign, imageSvg: data.url }; // Reusing imageSvg field for Cloudinary URL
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
  const execPublish = async () => {
    if (!campaign || !selectedPub) { toast("Select a publish method", "err"); return; }
    const html = campaign.sections ? generateHtmlEmail(campaign) : (campaign.htmlEmail || buildFallbackEmail(campaign));

    if (selectedPub === "download") {
      const blob = new Blob([html], { type: "text/html" });
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
      a.download = `cynx-${campaign.id}.html`; a.click();
    } else if (selectedPub === "copy") {
      navigator.clipboard.writeText(html);
    } else if (selectedPub === "clients") {
      const sel = clients.filter((_, i) => (document.getElementById(`ck-${i}`) as HTMLInputElement)?.checked);
      if (!sel.length) { toast("Select at least one client", "err"); return; }
      
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "";
        const res = await fetch(`${apiUrl}/api/email/send`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            to: sel.map(c => c.email),
            subject: campaign.subject || "Cynx Campaign",
            html: campaign.sections ? generateHtmlEmail(campaign) : (campaign.htmlEmail || buildFallbackEmail(campaign))
          }),
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.detail || "Email sending failed");

        const updated = { ...campaign, status: "sent" as const, sentTo: sel.length, sentAt: new Date().toISOString() };
        setCampaign(updated); 
        onSave(updated);
        toast("Campaign sent via server!", "ok");
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Error";
        toast("Send failed: " + msg, "err");
        return;
      }
    }
    const updated = { ...campaign, status: selectedPub === "clients" ? "sent" as const : campaign.status };
    setCampaign(updated); onSave(updated);
    setStep("success");
    toast(selectedPub === "copy" ? "Copied!" : "Published!", "ok");
  };
  
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && campaign && uploadingSectionId) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result as string;
        const newSections = campaign.sections?.map(s => {
          if (s.type === "grid") {
            return {
              ...s,
              content: {
                ...s.content,
                items: s.content.items?.map((item: any, idx: number) => 
                  // How to identify which grid item? For now, we'll just support first image or need a better ID system.
                  // Let's assume we pass a more specific ID if needed, but for hero/simple sections:
                  idx === 0 ? { ...item, imageUrl: base64 } : item
                )
              }
            };
          }
          return s.id === uploadingSectionId ? { ...s, content: { ...s.content, imageUrl: base64 } } : s;
        });
        const updated = { ...campaign, sections: newSections };
        setCampaign(updated);
        onSave(updated);
        toast("Image uploaded!", "ok");
        setUploadingSectionId(null);
      };
      reader.readAsDataURL(file);
    }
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
                
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-[1.5px] text-[#6a89aa]">Email Theme</label>
                    <button 
                      onClick={viewGeneratedEmail}
                      className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-[#1a6ac9] hover:text-[#00d4ff] transition-colors"
                    >
                      View Email <ChevronRight size={12} />
                    </button>
                  </div>
                  <select 
                    value={campaign.theme || "corporate"} 
                    onChange={(e) => {
                      const newTheme = e.target.value;
                      let newSections = [...(campaign.sections || [])];
                      
                      const hasHeader = newSections.some(s => s.type === "header");
                      const hasFooter = newSections.some(s => s.type === "footer");
                      if (!hasHeader) newSections.unshift({ id: generateId(), type: "header", content: {} });
                      if (!hasFooter) newSections.push({ id: generateId(), type: "footer", content: {} });

                      if (TEMPLATE_DEFAULTS[newTheme]) {
                        const defaults = TEMPLATE_DEFAULTS[newTheme];
                        newSections = newSections.map(s => {
                          if (s.type === "header") return { ...s, content: { ...s.content, logoText: "The Ice Butcher", subtitle: "Luxury Ice Artistry" } };
                          if (s.type === "hero") return { ...s, content: { ...s.content, ...defaults.hero } };
                          if (s.type === "footer") return { ...s, content: { ...s.content, ...defaults.footer } };
                          return s;
                        });
                      }
                      const updated = { ...campaign, theme: newTheme, sections: newSections };
                      setCampaign(updated);
                      onSave(updated);
                    }} 
                    className="w-full bg-[#f0f5fb] border border-[rgba(19,82,160,0.15)] rounded-lg px-3 py-2.5 text-sm text-[#030d1a] outline-none focus:border-[#1a6ac9] focus:bg-white transition-all"
                  >
                    {Object.values(EMAIL_THEMES).map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                  </select>
                </div>

                <div className="p-4 rounded-xl border border-[rgba(0,212,255,0.2)] bg-[rgba(0,212,255,0.03)]">
                  <p className="text-[10px] font-bold text-[#1a6ac9] uppercase tracking-wider mb-2">Editor Info</p>
                  <p className="text-xs text-[#6a89aa] leading-relaxed">
                    Click on images in the preview to upload your own photos. Text can be edited directly in the preview.
                  </p>
                </div>

                {/* AI Image section */}
                <div className="rounded-xl border border-[rgba(0,212,255,0.2)] bg-[rgba(0,212,255,0.03)] p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-[10px] font-bold uppercase tracking-[1.5px] text-[#6a89aa]">Hero Illustration</span>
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
                      <p className="text-xs text-[#6a89aa] leading-relaxed mb-2 truncate">
                        {campaign.imageSvg ? "SVG generated ✓ " : "Click + for AI sculpture SVG"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Preview */}
              <div className="flex flex-col bg-white rounded-xl overflow-hidden border border-[rgba(19,82,160,0.12)]">
                <div className="bg-[#030d1a] px-4 py-2.5 flex items-center gap-2 flex-shrink-0">
                  <div className="flex gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-[#ff5f57]" />
                    <div className="w-2.5 h-2.5 rounded-full bg-[#febc2e]" />
                    <div className="w-2.5 h-2.5 rounded-full bg-[#28c840]" />
                  </div>
                  <span className="text-[10px] text-white/30 tracking-widest uppercase ml-1">Interactive Editor</span>
                </div>
                <div className="flex-1 overflow-y-auto" style={{ maxHeight: "600px" }}>
                  <EmailRenderer 
                    campaign={campaign} 
                    isEditing={true}
                    onUpdateSection={(id, content) => {
                      const newSections = campaign.sections?.map(s => s.id === id ? { ...s, content } : s);
                      setCampaign({ ...campaign, sections: newSections });
                    }}
                    onUploadImage={async (id) => {
                      setUploadingSectionId(id);
                      document.getElementById("img-upload-input")?.click();
                    }}
                  />
                  <input 
                    id="img-upload-input"
                    type="file" 
                    accept="image/*" 
                    className="hidden" 
                    onChange={handleImageUpload} 
                  />
                </div>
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
