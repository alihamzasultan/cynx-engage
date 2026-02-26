"use client";
import { EmailCampaign, Client } from "@/types";
import { TrendingUp, Mail, Users, Send, BarChart2, Eye } from "lucide-react";

interface AnalyticsProps {
  campaigns: Record<string, EmailCampaign>;
  clients: Client[];
}

export default function Analytics({ campaigns, clients }: AnalyticsProps) {
  const list = Object.values(campaigns);
  const sent = list.filter((c) => c.status === "sent");
  const totalSent = sent.reduce((a, c) => a + (c.sentTo || 0), 0);
  const avgOpen = sent.length > 0 ? Math.round(sent.reduce((a, c) => a + (c.openRate || 28), 0) / sent.length) : 0;
  const avgClick = sent.length > 0 ? Math.round(sent.reduce((a, c) => a + (c.clickRate || 8), 0) / sent.length) : 0;

  const topCampaigns = list
    .filter((c) => c.openRate)
    .sort((a, b) => (b.openRate || 0) - (a.openRate || 0))
    .slice(0, 5);

  const statusBreakdown = [
    { label: "Sent", count: sent.length, color: "#00c97a" },
    { label: "Draft", count: list.filter((c) => c.status === "draft").length, color: "#6a89aa" },
    { label: "Scheduled", count: list.filter((c) => c.status === "scheduled").length, color: "#f59e0b" },
  ];

  return (
    <div className="p-8 max-w-screen-xl mx-auto">
      <div className="mb-6 fade-up">
        <h1 className="text-3xl font-bold text-[#030d1a] tracking-tight" style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}>
          Analytics <span className="text-[#1a6ac9]">Overview</span>
        </h1>
        <p className="text-[#6a89aa] text-xs mt-1">Performance metrics across all your campaigns</p>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        {[
          { label: "Campaigns Sent", value: sent.length, icon: <Send size={18} />, color: "blue" },
          { label: "Total Delivered", value: totalSent.toLocaleString(), icon: <Mail size={18} />, color: "neon" },
          { label: "Avg. Open Rate", value: `${avgOpen}%`, icon: <Eye size={18} />, color: "green" },
          { label: "Avg. Click Rate", value: `${avgClick}%`, icon: <TrendingUp size={18} />, color: "amber" },
        ].map((s, i) => (
          <div key={s.label} className={`stat-card bg-white rounded-2xl p-5 border border-[rgba(19,82,160,0.1)] fade-up fade-up-${i + 1}`}>
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3
              ${s.color === "neon" ? "bg-[rgba(0,212,255,0.1)] text-[#00d4ff]"
              : s.color === "green" ? "bg-[rgba(0,201,122,0.1)] text-[#00c97a]"
              : s.color === "amber" ? "bg-[rgba(245,158,11,0.1)] text-[#f59e0b]"
              : "bg-[rgba(19,82,160,0.08)] text-[#1a6ac9]"}`}>
              {s.icon}
            </div>
            <div className="text-2xl font-bold text-[#030d1a]" style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}>{s.value}</div>
            <div className="text-xs text-[#6a89aa] mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Campaign Status Breakdown */}
        <div className="bg-white rounded-2xl border border-[rgba(19,82,160,0.1)] p-6 fade-up fade-up-2">
          <div className="flex items-center gap-2 mb-5">
            <BarChart2 size={16} className="text-[#1a6ac9]" />
            <h3 className="font-bold text-[#030d1a] text-sm" style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}>Campaign Status</h3>
          </div>
          {list.length === 0 ? (
            <div className="text-center py-8 text-[#6a89aa] text-xs">No campaigns yet.</div>
          ) : (
            <div className="space-y-4">
              {statusBreakdown.map((s) => (
                <div key={s.label}>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="font-medium text-[#2a4060]">{s.label}</span>
                    <span className="font-bold text-[#030d1a]">{s.count}</span>
                  </div>
                  <div className="h-2 bg-[#f0f5fb] rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{ width: list.length > 0 ? `${(s.count / list.length) * 100}%` : "0%", background: s.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Top Performing */}
        <div className="bg-white rounded-2xl border border-[rgba(19,82,160,0.1)] p-6 col-span-2 fade-up fade-up-3">
          <div className="flex items-center gap-2 mb-5">
            <TrendingUp size={16} className="text-[#1a6ac9]" />
            <h3 className="font-bold text-[#030d1a] text-sm" style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}>Top Performing Campaigns</h3>
          </div>
          {topCampaigns.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-3xl mb-2">📊</div>
              <p className="text-[#6a89aa] text-xs">Send campaigns to see performance data here.</p>
            </div>
          ) : (
            <table className="w-full">
              <thead>
                <tr>
                  {["Campaign", "Date", "Recipients", "Open Rate", "Click Rate"].map((h) => (
                    <th key={h} className="text-left text-[10px] font-bold uppercase tracking-[1.5px] text-[#6a89aa] pb-3 border-b border-[rgba(19,82,160,0.06)]">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {topCampaigns.map((c) => (
                  <tr key={c.id} className="hover:bg-[rgba(19,82,160,0.015)] transition-colors">
                    <td className="py-3 text-xs font-semibold text-[#030d1a] max-w-[200px] truncate">{c.subject}</td>
                    <td className="py-3 text-xs text-[#6a89aa]">{c.date}</td>
                    <td className="py-3 text-xs text-[#2a4060]">{c.sentTo || "—"}</td>
                    <td className="py-3">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-16 bg-[#f0f5fb] rounded-full overflow-hidden">
                          <div className="h-full bg-[#00c97a] rounded-full" style={{ width: `${c.openRate || 0}%` }} />
                        </div>
                        <span className="text-xs font-bold text-[#00c97a]">{c.openRate || 0}%</span>
                      </div>
                    </td>
                    <td className="py-3">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-16 bg-[#f0f5fb] rounded-full overflow-hidden">
                          <div className="h-full bg-[#1a6ac9] rounded-full" style={{ width: `${c.clickRate || 0}%` }} />
                        </div>
                        <span className="text-xs font-bold text-[#1a6ac9]">{c.clickRate || 0}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Client breakdown */}
        <div className="bg-white rounded-2xl border border-[rgba(19,82,160,0.1)] p-6 fade-up fade-up-4">
          <div className="flex items-center gap-2 mb-5">
            <Users size={16} className="text-[#1a6ac9]" />
            <h3 className="font-bold text-[#030d1a] text-sm" style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}>Client Breakdown</h3>
          </div>
          {clients.length === 0 ? (
            <div className="text-center py-8 text-[#6a89aa] text-xs">No clients yet.</div>
          ) : (
            <div className="space-y-3">
              {[
                { label: "VIP", count: clients.filter((c) => c.tag === "vip").length, color: "#7b5cff", bg: "rgba(123,92,255,0.1)" },
                { label: "Active", count: clients.filter((c) => c.tag === "active").length, color: "#00c97a", bg: "rgba(0,201,122,0.1)" },
                { label: "Cold Lead", count: clients.filter((c) => c.tag === "cold").length, color: "#6a89aa", bg: "rgba(106,137,170,0.1)" },
              ].map((s) => (
                <div key={s.label} className="flex items-center gap-3 p-3 rounded-xl" style={{ background: s.bg }}>
                  <div className="text-sm font-bold" style={{ color: s.color }}>{s.count}</div>
                  <div className="text-xs font-medium text-[#2a4060]">{s.label}</div>
                  <div className="ml-auto text-[10px] text-[#6a89aa]">
                    {clients.length > 0 ? Math.round((s.count / clients.length) * 100) : 0}%
                  </div>
                </div>
              ))}
              <div className="pt-2 border-t border-[rgba(19,82,160,0.08)] text-xs font-bold text-[#030d1a] flex justify-between">
                <span>Total</span><span>{clients.length}</span>
              </div>
            </div>
          )}
        </div>

        {/* Tips */}
        <div className="col-span-2 bg-gradient-to-br from-[#030d1a] to-[#071428] rounded-2xl p-6 fade-up fade-up-4">
          <div className="flex items-center gap-2 mb-4">
            <div className="ai-badge">AI Tips</div>
          </div>
          <h3 className="font-bold text-white text-base mb-3" style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}>
            How to improve your campaign performance
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {[
              { tip: "Send on Tuesdays and Thursdays for 20–30% higher open rates.", icon: "📅" },
              { tip: "Holiday-themed subject lines see 2× higher click-through rates.", icon: "🎯" },
              { tip: "Personalize with client names to boost opens by up to 26%.", icon: "👤" },
              { tip: "Keep subject lines under 50 characters for mobile optimization.", icon: "📱" },
            ].map((t, i) => (
              <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-white/5 border border-white/8">
                <span className="text-lg flex-shrink-0">{t.icon}</span>
                <p className="text-xs text-white/60 leading-relaxed">{t.tip}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
