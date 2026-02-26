import { EmailCampaign } from "@/types";

export const HOLIDAYS: Record<string, string> = {
  "1-1": "🎆 New Year's Day",
  "1-15": "🏅 MLK Jr. Day",
  "2-2": "🦫 Groundhog Day",
  "2-14": "❤️ Valentine's Day",
  "2-17": "🇺🇸 Presidents Day",
  "3-8": "🌸 Intl. Women's Day",
  "3-17": "🍀 St. Patrick's Day",
  "3-20": "🌱 First Day of Spring",
  "4-1": "😂 April Fools",
  "4-22": "🌍 Earth Day",
  "5-5": "🌮 Cinco de Mayo",
  "5-11": "👩‍👧 Mother's Day",
  "5-26": "🪖 Memorial Day",
  "6-15": "👨‍👧 Father's Day",
  "6-19": "✊ Juneteenth",
  "6-21": "☀️ Summer Solstice",
  "7-4": "🎇 Independence Day",
  "9-1": "👷 Labor Day",
  "9-22": "🍂 First Day of Fall",
  "10-31": "🎃 Halloween",
  "11-11": "🎖️ Veterans Day",
  "11-27": "🦃 Thanksgiving",
  "11-28": "🛍️ Black Friday",
  "12-1": "💻 Cyber Monday",
  "12-21": "❄️ Winter Solstice",
  "12-24": "🎄 Christmas Eve",
  "12-25": "🎅 Christmas Day",
  "12-31": "🥂 New Year's Eve",
};

export function getHoliday(month: number, day: number): string | undefined {
  return HOLIDAYS[`${month + 1}-${day}`];
}

export const MONTHS = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December",
];

export const WEEKDAYS = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];

export function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

export function getFirstDayOfMonth(year: number, month: number) {
  return new Date(year, month, 1).getDay();
}

export function campaignKey(year: number, month: number, day: number) {
  return `${year}-${month}-${day}`;
}

export function buildFallbackEmail(campaign: Partial<EmailCampaign>): string {
  return `<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>*{margin:0;padding:0;box-sizing:border-box}body{background:#f0f4f8;font-family:'Helvetica Neue',Helvetica,sans-serif}</style>
</head><body>
<div style="max-width:620px;margin:24px auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 4px 32px rgba(0,0,0,0.1)">
  <div style="background:linear-gradient(135deg,#030d1a 0%,#071428 100%);padding:52px 40px;text-align:center">
    <div style="color:rgba(255,255,255,0.4);font-size:11px;letter-spacing:3px;text-transform:uppercase;margin-bottom:20px">Arctic Artistry</div>
    <h1 style="color:#ffffff;font-size:32px;font-weight:700;line-height:1.2;margin-bottom:14px">${campaign.headline || "Sculpted in Ice"}</h1>
    <p style="color:rgba(255,255,255,0.55);font-size:16px;line-height:1.5">${campaign.subheadline || ""}</p>
  </div>
  <div style="padding:44px 40px;color:#1a2a40;font-size:15px;line-height:1.85">${(campaign.body || "").replace(/\n/g, "<br><br>")}</div>
  <div style="text-align:center;padding:0 40px 44px">
    <a href="#" style="display:inline-block;background:#1a6ac9;color:#ffffff;padding:16px 40px;border-radius:8px;text-decoration:none;font-weight:700;font-size:13px;letter-spacing:1px;text-transform:uppercase">${campaign.cta || "Book Now"}</a>
  </div>
  <div style="background:#f7fafd;padding:20px 40px;text-align:center;font-size:11px;color:#9aafbf;border-top:1px solid #eaedf2">
    © ${new Date().getFullYear()} Arctic Artistry Ice Sculptures &nbsp;·&nbsp; <a href="#" style="color:#9aafbf;text-decoration:none">Unsubscribe</a>
  </div>
</div></body></html>`;
}

export function generateId(): string {
  return Math.random().toString(36).slice(2, 10);
}

export const SAMPLE_CLIENTS = [
  { id: "1", name: "Sarah & James Wilson", email: "wilson.wedding@example.com", phone: "+1 555 010 1234", tag: "vip" as const, company: "Private", addedAt: new Date().toISOString() },
  { id: "2", name: "Grand Meridian Events", email: "events@meridian.example.com", phone: "+1 555 020 5678", tag: "active" as const, company: "Grand Meridian Hotel", addedAt: new Date().toISOString() },
  { id: "3", name: "Crystal Lake Catering", email: "hello@crystallake.example.com", phone: "+1 555 030 9012", tag: "active" as const, company: "Crystal Lake Co.", addedAt: new Date().toISOString() },
  { id: "4", name: "The Ritz Carlton Events", email: "banquets@ritz.example.com", phone: "+1 555 040 3456", tag: "vip" as const, company: "Ritz Carlton", addedAt: new Date().toISOString() },
  { id: "5", name: "Blue Ocean Weddings", email: "info@blueocean.example.com", phone: "+1 555 050 7890", tag: "cold" as const, company: "Blue Ocean Events", addedAt: new Date().toISOString() },
];
