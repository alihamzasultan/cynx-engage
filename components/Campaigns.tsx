"use client";
import { EmailCampaign } from "@/types";
import { Mail, Clock, CheckCircle, FileText, Download, Copy, Trash2 } from "lucide-react";
import { buildFallbackEmail } from "@/lib/utils";

interface CampaignsProps {
  campaigns: Record<string, EmailCampaign>;
  onCampaignDelete: (id: string) => void;
  toast: (msg: string, type?: string) => void;
}

const STATUS_STYLES: Record<string, string> = {
  sent: "bg-[rgba(0,201,122,0.1)] text-[#00c97a] border-[rgba(0,201,122,0.25)]",
  draft: "bg-[rgba(106,137,170,0.1)] text-[#6a89aa] border-[rgba(106,137,170,0.2)]",
  scheduled: "bg-[rgba(245,158,11,0.1)] text-[#f59e0b] border-[rgba(245,158,11,0.25)]",
};

const STATUS_ICONS: Record<string, React.ReactNode> = {
  sent: <CheckCircle size={11} />,
  draft: <FileText size={11} />,
  scheduled: <Clock size={11} />,
};

export default function Campaigns({ campaigns, onCampaignDelete, toast }: CampaignsProps) {
  const list = Object.values(campaigns).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const downloadHtml = (c: EmailCampaign) => {
    const html = c.htmlEmail || buildFallbackEmail(c);
    const blob = new Blob([html], { type: "text/html" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `cynx-campaign-${c.id}.html`;
    a.click();
    toast("Downloaded!", "ok");
  };

  const copyHtml = (c: EmailCampaign) => {
    navigator.clipboard.writeText(c.htmlEmail || buildFallbackEmail(c));
    toast("Copied to clipboard!", "ok");
  };

  return (
    <div className="p-8 max-w-screen-xl mx-auto">
      <div className="flex items-center justify-between mb-6 fade-up">
        <div>
          <h1 className="text-3xl font-bold text-[#030d1a] tracking-tight" style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}>
            All <span className="text-[#1a6ac9]">Campaigns</span>
          </h1>
          <p className="text-[#6a89aa] text-xs mt-1">{list.length} campaigns total</p>
        </div>
      </div>

      {list.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[rgba(19,82,160,0.1)] p-16 text-center fade-up">
          <div className="text-5xl mb-4">📭</div>
          <h3 className="font-bold text-[#030d1a] text-lg mb-2" style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}>No campaigns yet</h3>
          <p className="text-[#6a89aa] text-sm">Head to the Calendar to generate your first AI email campaign.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-[rgba(19,82,160,0.1)] overflow-hidden fade-up">
          <table className="w-full">
            <thead>
              <tr className="bg-[#f7fafd] border-b border-[rgba(19,82,160,0.06)]">
                {["Subject", "Date", "Holiday", "Status", "Recipients", "Open Rate", "Actions"].map((h) => (
                  <th key={h} className="px-5 py-3 text-left text-[10px] font-bold uppercase tracking-[1.5px] text-[#6a89aa]">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {list.map((c) => (
                <tr key={c.id} className="hover:bg-[rgba(19,82,160,0.015)] transition-colors group border-b border-[rgba(19,82,160,0.04)] last:border-0">
                  <td className="px-5 py-4">
                    <div className="font-semibold text-sm text-[#030d1a] truncate max-w-[240px]">{c.subject || "Untitled"}</div>
                    <div className="text-[11px] text-[#6a89aa] truncate mt-0.5 max-w-[240px]">{c.headline}</div>
                  </td>
                  <td className="px-5 py-4 text-xs text-[#6a89aa] whitespace-nowrap">{c.date}</td>
                  <td className="px-5 py-4">
                    {c.holiday ? (
                      <span className="text-[10px] bg-[rgba(19,82,160,0.07)] text-[#1352a0] border border-[rgba(19,82,160,0.15)] px-2 py-0.5 rounded-full">{c.holiday}</span>
                    ) : <span className="text-[#6a89aa] text-xs">—</span>}
                  </td>
                  <td className="px-5 py-4">
                    <span className={`flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide px-2.5 py-1 rounded-full border w-fit ${STATUS_STYLES[c.status]}`}>
                      {STATUS_ICONS[c.status]}{c.status}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-sm font-medium text-[#2a4060]">{c.sentTo ? c.sentTo.toLocaleString() : "—"}</td>
                  <td className="px-5 py-4">
                    {c.openRate ? (
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-14 bg-[#f0f5fb] rounded-full overflow-hidden">
                          <div className="h-full bg-[#00c97a] rounded-full" style={{ width: `${c.openRate}%` }} />
                        </div>
                        <span className="text-xs font-bold text-[#00c97a]">{c.openRate}%</span>
                      </div>
                    ) : <span className="text-xs text-[#6a89aa]">—</span>}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => downloadHtml(c)} title="Download HTML" className="w-7 h-7 rounded-lg hover:bg-[rgba(19,82,160,0.08)] text-[#6a89aa] hover:text-[#1a6ac9] flex items-center justify-center transition-all">
                        <Download size={13} />
                      </button>
                      <button onClick={() => copyHtml(c)} title="Copy HTML" className="w-7 h-7 rounded-lg hover:bg-[rgba(19,82,160,0.08)] text-[#6a89aa] hover:text-[#1a6ac9] flex items-center justify-center transition-all">
                        <Copy size={13} />
                      </button>
                      <button onClick={() => onCampaignDelete(c.id)} title="Delete" className="w-7 h-7 rounded-lg hover:bg-[rgba(230,63,85,0.08)] text-[#6a89aa] hover:text-[#e63f55] flex items-center justify-center transition-all">
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
