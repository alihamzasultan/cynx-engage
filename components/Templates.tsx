"use client";
import { buildFallbackEmail } from "@/lib/utils";

const TEMPLATES = [
  { id: "holiday", name: "Holiday Spectacular", category: "Holiday", color: "#e63f55", emoji: "🎄", desc: "Perfect for Christmas, New Year, and seasonal campaigns" },
  { id: "wedding", name: "Wedding Elegance", category: "Events", color: "#7b5cff", emoji: "💍", desc: "Elegant ice sculptures for wedding receptions and rehearsal dinners" },
  { id: "corporate", name: "Corporate Prestige", category: "Corporate", color: "#1a6ac9", emoji: "🏢", desc: "Professional campaigns for corporate galas and events" },
  { id: "promo", name: "Flash Promotion", category: "Sales", color: "#f59e0b", emoji: "⚡", desc: "Limited-time offers and seasonal discounts to drive bookings" },
  { id: "showcase", name: "Portfolio Showcase", category: "Brand", color: "#00c97a", emoji: "✨", desc: "Show off your latest ice sculpture designs and custom work" },
  { id: "anniversary", name: "Anniversary Special", category: "Events", color: "#00d4ff", emoji: "🥂", desc: "Celebrate milestones with stunning custom ice centerpieces" },
];

interface TemplatesProps {
  onUseTemplate: (templateId: string) => void;
  toast: (msg: string, type?: string) => void;
}

export default function Templates({ onUseTemplate, toast }: TemplatesProps) {
  const previewTemplate = (id: string) => {
    const t = TEMPLATES.find((t) => t.id === id);
    if (!t) return;
    const html = buildFallbackEmail({
      headline: t.name,
      subheadline: t.desc,
      body: "Arctic Artistry creates breathtaking custom ice sculptures for every occasion. Our master sculptors transform blocks of crystal-clear ice into unforgettable centerpieces that leave a lasting impression on your guests.\n\nWhether you're planning an intimate wedding, a grand corporate gala, or a themed celebration, we bring your vision to life in stunning detail. Each sculpture is crafted fresh for your event.\n\nContact us today to discuss your custom design — bookings for the season are filling quickly.",
      cta: "Book Your Sculpture",
    });
    const win = window.open("", "_blank");
    if (win) { win.document.write(html); win.document.close(); }
  };

  return (
    <div className="p-8 max-w-screen-xl mx-auto">
      <div className="mb-6 fade-up">
        <div className="flex items-center gap-2 mb-1">
          <h1 className="text-3xl font-bold text-[#030d1a] tracking-tight" style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}>
            Email <span className="text-[#1a6ac9]">Templates</span>
          </h1>
          <div className="ai-badge ml-2">AI Ready</div>
        </div>
        <p className="text-[#6a89aa] text-xs mt-1">Pre-built email frameworks — click any to generate AI content instantly</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {TEMPLATES.map((t, i) => (
          <div
            key={t.id}
            className={`group bg-white rounded-2xl border border-[rgba(19,82,160,0.1)] overflow-hidden hover:border-[#3a8fe8] hover:shadow-[0_6px_24px_rgba(19,82,160,0.12)] transition-all cursor-pointer fade-up fade-up-${(i % 4) + 1}`}
          >
            {/* Color bar */}
            <div className="h-1.5 w-full" style={{ background: t.color }} />

            {/* Card body */}
            <div className="p-5">
              <div className="flex items-start justify-between mb-3">
                <div className="text-3xl">{t.emoji}</div>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border text-[#6a89aa] border-[rgba(19,82,160,0.15)] bg-[rgba(19,82,160,0.04)]">
                  {t.category}
                </span>
              </div>
              <h3 className="font-bold text-[#030d1a] text-sm mb-1.5" style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}>{t.name}</h3>
              <p className="text-xs text-[#6a89aa] leading-relaxed mb-4">{t.desc}</p>

              {/* Mini email preview bar */}
              <div className="bg-[#f0f5fb] rounded-xl p-3 mb-4 border border-[rgba(19,82,160,0.08)]">
                <div className="flex gap-2 items-center mb-2">
                  <div className="h-1.5 bg-[#030d1a] rounded-full w-20 opacity-60" />
                  <div className="h-1.5 bg-[rgba(19,82,160,0.2)] rounded-full flex-1" />
                </div>
                <div className="h-8 rounded-lg mb-2" style={{ background: `linear-gradient(135deg, #030d1a, #0b1e3a)` }} />
                <div className="space-y-1">
                  <div className="h-1.5 bg-[rgba(19,82,160,0.12)] rounded-full w-full" />
                  <div className="h-1.5 bg-[rgba(19,82,160,0.08)] rounded-full w-4/5" />
                  <div className="h-1.5 bg-[rgba(19,82,160,0.08)] rounded-full w-3/4" />
                </div>
                <div className="mt-2 h-5 rounded-md w-24 mx-auto" style={{ background: t.color, opacity: 0.8 }} />
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => previewTemplate(t.id)}
                  className="flex-1 h-8 rounded-lg border border-[rgba(19,82,160,0.2)] text-[#1a6ac9] text-xs font-semibold hover:bg-[rgba(19,82,160,0.04)] transition-all"
                >
                  Preview
                </button>
                <button
                  onClick={() => { onUseTemplate(t.id); toast(`Template "${t.name}" selected — head to Calendar to generate!`, "ai"); }}
                  className="flex-1 h-8 rounded-lg text-xs font-bold text-white transition-all"
                  style={{ background: `linear-gradient(135deg, #00d4ff, #1a6ac9)` }}
                >
                  ✦ Use Template
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Bottom tip */}
      <div className="mt-8 bg-gradient-to-r from-[#030d1a] to-[#071428] rounded-2xl p-6 fade-up">
        <div className="flex items-center gap-4">
          <div className="text-4xl">✦</div>
          <div>
            <h3 className="font-bold text-white text-sm mb-1" style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}>
              All templates are AI-enhanced
            </h3>
            <p className="text-white/50 text-xs leading-relaxed">
              When you select a template, AI will use it as a foundation and generate fully customized copy, images, and HTML specific to your business, the holiday, and your campaign goal.
            </p>
          </div>
          <div className="ai-badge ml-auto flex-shrink-0">AI Powered</div>
        </div>
      </div>
    </div>
  );
}
