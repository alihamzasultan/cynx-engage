"use client";
import { EmailCampaign, Client } from "@/types";
import { MONTHS, getHoliday } from "@/lib/utils";
import { TrendingUp, TrendingDown, Send, Users, Mail, Calendar } from "lucide-react";

interface DashboardProps {
  campaigns: Record<string, EmailCampaign>;
  clients: Client[];
  onTabChange: (tab: string) => void;
}

export default function Dashboard({ campaigns, clients, onTabChange }: DashboardProps) {
  const now = new Date();
  const campaignList = Object.values(campaigns);
  const sentCampaigns = campaignList.filter((c) => c.status === "sent");
  const draftCampaigns = campaignList.filter((c) => c.status === "draft");
  const totalSent = sentCampaigns.reduce((a, c) => a + (c.sentTo || 0), 0);
  const avgOpen = sentCampaigns.length > 0
    ? Math.round(sentCampaigns.reduce((a, c) => a + (c.openRate || 0), 0) / sentCampaigns.length)
    : 0;

  // Upcoming holidays next 30 days
  const upcomingHolidays: { day: number; month: number; holiday: string; daysAway: number }[] = [];
  for (let i = 1; i <= 30; i++) {
    const d = new Date(now);
    d.setDate(d.getDate() + i);
    const h = getHoliday(d.getMonth(), d.getDate());
    if (h) upcomingHolidays.push({ day: d.getDate(), month: d.getMonth(), holiday: h, daysAway: i });
  }

  const stats = [
    { label: "Total Clients", value: clients.length, change: 12, icon: <Users size={18} />, color: "blue" },
    { label: "Campaigns Sent", value: sentCampaigns.length, change: 8, icon: <Send size={18} />, color: "neon" },
    { label: "Emails Delivered", value: totalSent.toLocaleString(), change: 23, icon: <Mail size={18} />, color: "green" },
    { label: "Avg. Open Rate", value: `${avgOpen}%`, change: avgOpen > 20 ? 5 : -3, icon: <TrendingUp size={18} />, color: "amber" },
  ];

  return (
    <div className="p-8 max-w-screen-xl mx-auto">
      {/* Header */}
      <div className="mb-8 fade-up">
        <h1 className="text-3xl font-bold text-[#030d1a] tracking-tight mb-1" style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}>
          Good {now.getHours() < 12 ? "Morning" : now.getHours() < 17 ? "Afternoon" : "Evening"} 👋
        </h1>
        <p className="text-[#6a89aa] text-sm">
          {now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
          {getHoliday(now.getMonth(), now.getDate()) && (
            <span className="ml-2 text-[#1a6ac9] font-medium">
              · Today is {getHoliday(now.getMonth(), now.getDate())}
            </span>
          )}
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        {stats.map((s, i) => (
          <div
            key={s.label}
            className={`stat-card bg-white rounded-2xl p-5 border border-[rgba(19,82,160,0.1)] fade-up fade-up-${i + 1}`}
          >
            <div className="flex items-start justify-between mb-3">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center
                  ${s.color === "neon" ? "bg-[rgba(0,212,255,0.1)] text-[#00d4ff]"
                  : s.color === "green" ? "bg-[rgba(0,201,122,0.1)] text-[#00c97a]"
                  : s.color === "amber" ? "bg-[rgba(245,158,11,0.1)] text-[#f59e0b]"
                  : "bg-[rgba(19,82,160,0.08)] text-[#1a6ac9]"}`}
              >
                {s.icon}
              </div>
              <div className={`flex items-center gap-1 text-xs font-semibold ${s.change > 0 ? "text-[#00c97a]" : "text-[#e63f55]"}`}>
                {s.change > 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                {Math.abs(s.change)}%
              </div>
            </div>
            <div className="text-2xl font-bold text-[#030d1a] mb-0.5" style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}>{s.value}</div>
            <div className="text-xs text-[#6a89aa] font-medium">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Upcoming Holidays */}
        <div className="bg-white rounded-2xl border border-[rgba(19,82,160,0.1)] p-6 fade-up fade-up-2">
          <div className="flex items-center gap-2 mb-4">
            <Calendar size={16} className="text-[#1a6ac9]" />
            <h3 className="font-bold text-[#030d1a] text-sm" style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}>
              Upcoming Holidays
            </h3>
          </div>
          {upcomingHolidays.length === 0 ? (
            <p className="text-[#6a89aa] text-xs">No holidays in the next 30 days.</p>
          ) : (
            <div className="space-y-2">
              {upcomingHolidays.slice(0, 5).map((h) => (
                <div key={`${h.month}-${h.day}`} className="flex items-center justify-between p-2.5 rounded-xl bg-[#f0f5fb] hover:bg-[#e4edf7] transition-colors cursor-pointer" onClick={() => onTabChange("calendar")}>
                  <div>
                    <div className="text-xs font-semibold text-[#030d1a]">{h.holiday}</div>
                    <div className="text-[10px] text-[#6a89aa] mt-0.5">{MONTHS[h.month]} {h.day}</div>
                  </div>
                  <div className={`text-[10px] font-bold px-2 py-0.5 rounded-full
                    ${h.daysAway <= 7 ? "bg-[rgba(230,63,85,0.1)] text-[#e63f55]"
                    : h.daysAway <= 14 ? "bg-[rgba(245,158,11,0.1)] text-[#f59e0b]"
                    : "bg-[rgba(19,82,160,0.08)] text-[#1a6ac9]"}`}>
                    {h.daysAway}d
                  </div>
                </div>
              ))}
            </div>
          )}
          <button
            onClick={() => onTabChange("calendar")}
            className="mt-4 w-full text-xs font-semibold text-[#1a6ac9] hover:text-[#3a8fe8] transition-colors text-center py-2 rounded-xl hover:bg-[rgba(19,82,160,0.05)]"
          >
            View Calendar →
          </button>
        </div>

        {/* Recent Campaigns */}
        <div className="bg-white rounded-2xl border border-[rgba(19,82,160,0.1)] p-6 fade-up fade-up-3">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Mail size={16} className="text-[#1a6ac9]" />
              <h3 className="font-bold text-[#030d1a] text-sm" style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}>
                Recent Campaigns
              </h3>
            </div>
            <span className="text-[10px] text-[#6a89aa]">{campaignList.length} total</span>
          </div>
          {campaignList.length === 0 ? (
            <div className="text-center py-6">
              <div className="text-3xl mb-2">📭</div>
              <p className="text-[#6a89aa] text-xs">No campaigns yet.</p>
              <button onClick={() => onTabChange("calendar")} className="mt-2 text-xs font-semibold text-[#1a6ac9]">Generate your first →</button>
            </div>
          ) : (
            <div className="space-y-2">
              {campaignList.slice(-5).reverse().map((c) => (
                <div key={c.id} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-[#f0f5fb] transition-colors">
                  <div className={`w-2 h-2 rounded-full flex-shrink-0
                    ${c.status === "sent" ? "bg-[#00c97a]" : c.status === "scheduled" ? "bg-[#f59e0b]" : "bg-[#6a89aa]"}`} />
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-semibold text-[#030d1a] truncate">{c.subject || "Untitled"}</div>
                    <div className="text-[10px] text-[#6a89aa]">{c.date} · {c.status}</div>
                  </div>
                  {c.openRate && <div className="text-[10px] font-bold text-[#1a6ac9]">{c.openRate}%</div>}
                </div>
              ))}
            </div>
          )}
          <button onClick={() => onTabChange("campaigns")} className="mt-4 w-full text-xs font-semibold text-[#1a6ac9] hover:text-[#3a8fe8] transition-colors text-center py-2 rounded-xl hover:bg-[rgba(19,82,160,0.05)]">
            View All →
          </button>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-2xl border border-[rgba(19,82,160,0.1)] p-6 fade-up fade-up-4">
          <h3 className="font-bold text-[#030d1a] text-sm mb-4" style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}>
            Quick Actions
          </h3>
          <div className="space-y-2.5">
            {[
              { label: "Generate AI Campaign", sub: "Create email for today", icon: "✦", color: "neon", tab: "calendar" },
              { label: "Import Clients", sub: "Upload CSV list", icon: "↑", color: "blue", tab: "clients" },
              { label: "Browse Templates", sub: "Pre-built email designs", icon: "⊟", color: "purple", tab: "templates" },
              { label: "View Analytics", sub: "Track performance", icon: "▲", color: "green", tab: "analytics" },
            ].map((a) => (
              <button
                key={a.tab}
                onClick={() => onTabChange(a.tab)}
                className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-[#f0f5fb] transition-all group text-left"
              >
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold flex-shrink-0
                  ${a.color === "neon" ? "bg-[rgba(0,212,255,0.1)] text-[#00d4ff]"
                  : a.color === "blue" ? "bg-[rgba(19,82,160,0.08)] text-[#1a6ac9]"
                  : a.color === "purple" ? "bg-[rgba(123,92,255,0.1)] text-[#7b5cff]"
                  : "bg-[rgba(0,201,122,0.1)] text-[#00c97a]"}`}>
                  {a.icon}
                </div>
                <div>
                  <div className="text-xs font-bold text-[#030d1a] group-hover:text-[#1a6ac9] transition-colors">{a.label}</div>
                  <div className="text-[10px] text-[#6a89aa]">{a.sub}</div>
                </div>
              </button>
            ))}
          </div>

          {/* Drafts reminder */}
          {draftCampaigns.length > 0 && (
            <div className="mt-4 p-3 rounded-xl bg-[rgba(245,158,11,0.07)] border border-[rgba(245,158,11,0.2)]">
              <div className="text-xs font-bold text-[#f59e0b] mb-0.5">⚠ {draftCampaigns.length} unpublished draft{draftCampaigns.length > 1 ? "s" : ""}</div>
              <div className="text-[10px] text-[#6a89aa]">Ready to publish — head to Campaigns</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
