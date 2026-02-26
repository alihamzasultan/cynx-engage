"use client";
import { Bell, Settings } from "lucide-react";

interface TopNavProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const TABS = [
  { id: "dashboard", label: "Dashboard", icon: "▦" },
  { id: "calendar", label: "Calendar", icon: "⊞" },
  { id: "campaigns", label: "Campaigns", icon: "◈" },
  { id: "clients", label: "Clients", icon: "◉" },
  { id: "analytics", label: "Analytics", icon: "▲" },
  { id: "templates", label: "Templates", icon: "⊟" },
];

export default function TopNav({ activeTab, onTabChange }: TopNavProps) {

  return (
    <nav className="sticky top-0 z-50 bg-[#030d1a] border-b border-white/5 flex items-center h-14 px-6 gap-0">
      {/* Brand */}
      <div className="flex items-center gap-2.5 mr-8 flex-shrink-0">
        <div
          className="w-7 h-7 rounded-lg flex items-center justify-center text-[11px] font-bold text-[#030d1a] flex-shrink-0 neon-pulse"
          style={{ background: "linear-gradient(135deg, #00d4ff, #1a6ac9)", fontFamily: "'Bricolage Grotesque', sans-serif" }}
        >
          CE
        </div>
        <span className="text-white font-bold text-[15px] tracking-wide" style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}>
          Cynx <span className="text-[#00d4ff]">Engage</span>
        </span>
      </div>

      {/* Tabs */}
      <div className="flex items-center h-full">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`h-full flex items-center gap-2 px-4 text-xs font-semibold uppercase tracking-[0.8px] border-b-2 transition-all duration-200
              ${activeTab === tab.id
                ? "text-white border-[#00d4ff]"
                : "text-white/35 border-transparent hover:text-white/70"
              }`}
            style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
          >
            <span className="text-[11px]">{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Right side */}
      <div className="ml-auto flex items-center gap-3">
        {/* Notification bell */}
        <button className="w-8 h-8 rounded-lg flex items-center justify-center text-white/40 hover:text-white/70 hover:bg-white/5 transition-all">
          <Bell size={15} />
        </button>

        {/* Settings */}
        <button className="w-8 h-8 rounded-lg flex items-center justify-center text-white/40 hover:text-white/70 hover:bg-white/5 transition-all">
          <Settings size={15} />
        </button>
      </div>
    </nav>
  );
}
