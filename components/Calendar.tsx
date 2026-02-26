"use client";
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { EmailCampaign } from "@/types";
import { MONTHS, WEEKDAYS, getDaysInMonth, getFirstDayOfMonth, getHoliday, campaignKey } from "@/lib/utils";

interface CalendarProps {
  campaigns: Record<string, EmailCampaign>;
  onOpenDay: (day: number, month: number, year: number) => void;
}

export default function Calendar({ campaigns, onOpenDay }: CalendarProps) {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth());
  const [year, setYear] = useState(now.getFullYear());

  const firstDay = getFirstDayOfMonth(year, month);
  const daysInMonth = getDaysInMonth(year, month);
  const prevDays = getDaysInMonth(year, month - 1 < 0 ? 11 : month - 1);
  const totalCells = Math.ceil((firstDay + daysInMonth) / 7) * 7;

  const changeMonth = (delta: number) => {
    let m = month + delta;
    let y = year;
    if (m > 11) { m = 0; y++; }
    if (m < 0) { m = 11; y--; }
    setMonth(m); setYear(y);
  };

  const holidaysThisMonth = Array.from({ length: daysInMonth }, (_, i) => i + 1)
    .filter((d) => getHoliday(month, d))
    .length;

  return (
    <div className="p-8 max-w-screen-xl mx-auto">
      {/* Header */}
      <div className="flex items-end justify-between mb-6 fade-up">
        <div>
          <h1 className="text-3xl font-bold text-[#030d1a] tracking-tight" style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}>
            {MONTHS[month]} <span className="text-[#1a6ac9]">{year}</span>
          </h1>
          <p className="text-[#6a89aa] text-xs mt-1">
            {holidaysThisMonth} holiday{holidaysThisMonth !== 1 ? "s" : ""} this month · Click any day to generate an AI campaign
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => { setMonth(now.getMonth()); setYear(now.getFullYear()); }}
            className="px-4 h-9 rounded-lg text-xs font-bold uppercase tracking-widest bg-[#030d1a] text-white hover:bg-[#0b1e3a] transition-all"
          >
            Today
          </button>
          <button onClick={() => changeMonth(-1)} className="w-9 h-9 rounded-lg bg-white border border-[rgba(19,82,160,0.15)] text-[#1a6ac9] hover:bg-[#1a6ac9] hover:text-white transition-all flex items-center justify-center">
            <ChevronLeft size={16} />
          </button>
          <button onClick={() => changeMonth(1)} className="w-9 h-9 rounded-lg bg-white border border-[rgba(19,82,160,0.15)] text-[#1a6ac9] hover:bg-[#1a6ac9] hover:text-white transition-all flex items-center justify-center">
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Weekday headers */}
      <div className="grid grid-cols-7 gap-2 mb-2">
        {WEEKDAYS.map((d) => (
          <div key={d} className="text-center text-[10px] font-bold uppercase tracking-[2px] text-[#6a89aa] py-2">
            {d}
          </div>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-7 gap-2">
        {/* Prev month fillers */}
        {Array.from({ length: firstDay }, (_, i) => (
          <div key={`prev-${i}`} className="bg-white/40 rounded-xl p-3 min-h-[100px] opacity-25 border border-[rgba(19,82,160,0.06)]">
            <div className="text-sm font-bold text-[#6a89aa]">{prevDays - firstDay + i + 1}</div>
          </div>
        ))}

        {/* Current month days */}
        {Array.from({ length: daysInMonth }, (_, i) => {
          const day = i + 1;
          const isToday = now.getDate() === day && now.getMonth() === month && now.getFullYear() === year;
          const holiday = getHoliday(month, day);
          const key = campaignKey(year, month, day);
          const campaign = campaigns[key];

          return (
            <div
              key={day}
              onClick={() => onOpenDay(day, month, year)}
              className={`day-card group relative bg-white rounded-xl p-3 min-h-[100px] cursor-pointer border transition-all
                ${isToday ? "border-[#1a6ac9] shadow-[0_0_0_2px_rgba(26,106,201,0.15)]"
                : campaign ? "border-[rgba(0,201,122,0.35)]"
                : "border-[rgba(19,82,160,0.1)] hover:border-[#3a8fe8] hover:shadow-[0_4px_20px_rgba(19,82,160,0.12)]"}`}
            >
              {/* Today indicator */}
              {isToday && <div className="absolute top-0 left-0 right-0 h-0.5 bg-[#1a6ac9] rounded-t-xl" />}
              {/* Campaign sent indicator */}
              {campaign && <div className="absolute top-0 left-0 right-0 h-0.5 bg-[#00c97a] rounded-t-xl" />}

              <div className={`text-sm font-bold mb-1.5 ${isToday ? "text-[#1a6ac9]" : "text-[#2a4060]"}`}>
                {day}
              </div>

              {holiday && (
                <div className="text-[9.5px] font-medium text-[#1352a0] bg-[rgba(19,82,160,0.07)] border border-[rgba(19,82,160,0.12)] rounded px-1.5 py-0.5 mb-1.5 truncate leading-tight">
                  {holiday}
                </div>
              )}

              {campaign && (
                <div className="flex items-center gap-1 text-[9px] font-bold text-[#00c97a] uppercase tracking-wider">
                  <div className="w-1 h-1 rounded-full bg-[#00c97a]" />
                  {campaign.status === "sent" ? "Sent" : campaign.status === "scheduled" ? "Scheduled" : "Draft"}
                </div>
              )}

              {/* AI generate button */}
              <button className="absolute bottom-2 right-2 bg-gradient-to-r from-[#00d4ff] to-[#1a6ac9] text-[#030d1a] rounded-md px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wide opacity-0 group-hover:opacity-100 transition-opacity">
                ✦ AI
              </button>
            </div>
          );
        })}

        {/* Next month fillers */}
        {Array.from({ length: totalCells - firstDay - daysInMonth }, (_, i) => (
          <div key={`next-${i}`} className="bg-white/40 rounded-xl p-3 min-h-[100px] opacity-25 border border-[rgba(19,82,160,0.06)]">
            <div className="text-sm font-bold text-[#6a89aa]">{i + 1}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
