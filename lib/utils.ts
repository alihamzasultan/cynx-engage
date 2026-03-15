import { EmailCampaign, EmailSection } from "@/types";
import { EMAIL_THEMES, DEFAULT_THEME, EmailTheme } from "./emailThemes";
import { LOGO_URL } from "./branding";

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
<div style="max-width:800px;margin:24px auto;background:#fff;border-radius:0;overflow:hidden;box-shadow:0 4px 32px rgba(0,0,0,0.1)">
  <div style="background-color:#071428;padding:52px 40px;text-align:center">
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

export function generateHtmlEmail(campaign: EmailCampaign): string {
  const theme = EMAIL_THEMES[campaign.theme || "corporate"] || DEFAULT_THEME;
  
  const getLightBg = (idx: number) => {
    const list = ["#ffffff", "#f9f9f9", "#f4f4f4"];
    return list[idx % list.length];
  };

  const sectionsHtml = (campaign.sections || []).map((section, idx) => {
    const lightBg = getLightBg(idx);
    switch (section.type) {
      case "header":
        return `
          <div style="padding: 40px 20px; text-align: center; border-bottom: 1px solid #eaedf2; background-color: ${lightBg};">
            <h1 style="margin: 0; font-family: ${theme.fonts.heading}; color: ${theme.colors.primary}; font-size: 24px; text-transform: uppercase; letter-spacing: 4px;">
              ${section.content.logoText || "Arctic Artistry"}
            </h1>
            <p style="margin: 8px 0 0; font-size: 11px; color: #9aafbf; text-transform: uppercase; letter-spacing: 2px;">
              ${section.content.subtitle || "Ice Sculpture Masters"}
            </p>
          </div>`;
      
      case "hero":
        return `
          <div style="background-color: ${theme.colors.primary}; padding: 64px 40px; text-align: center; position: relative;">
            <div style="position: relative; display: inline-block;">
              <img src="${LOGO_URL}" alt="Ice Butcher" style="height: 120px; width: auto; position: relative; z-index: 10;">
            </div>
            <div style="margin: 24px auto 20px; width: 180px; opacity: 0.4; display: flex; align-items: center; justify-content: center; gap: 16px;">
               <div style="flex: 1; height: 1px; background-color: #ffffff;"></div>
               <div style="width: 8px; height: 8px; border: 1px solid #ffffff; transform: rotate(45deg);"></div>
               <div style="flex: 1; height: 1px; background-color: #ffffff;"></div>
            </div>
            <p style="margin: 8px 0 0; font-size: 13px; color: #ffffff; text-transform: uppercase; letter-spacing: 6px; font-weight: bold;">
              ${section.content.subtitle || "The Art of Frozen Perfection"}
            </p>
          </div>
          ${section.content.imageUrl ? `
            <div style="position: relative; z-index: 20; width: 100%;">
              <img src="${section.content.imageUrl}" style="width: 100%; display: block;" alt="Hero">
              <!-- Gold glow line -->
              <div style="position: absolute; bottom: 0; left: 0; right: 0; height: 2px; background: linear-gradient(90deg, transparent, #c49b6d, transparent); opacity: 0.6;"></div>
            </div>
          ` : ""}
          <div style="padding: 96px 48px; text-align: center; background-color: ${theme.colors.primary}; color: ${theme.colors.textOnPrimary}; position: relative;">
            <!-- Waves removed from Hero -->
            <p style="margin: 0 auto 32px; font-size: 16px; opacity: 0.9; letter-spacing: 1px; line-height: 1.6; max-width: 480px;">
              ${section.content.introText || ""}
            </p>
            <h2 style="margin: 0 0 32px; font-family: 'Playfair Display', serif; font-size: 36px; font-weight: 400; line-height: 1.2; font-style: italic;">
              ${section.content.headline}
            </h2>
            <p style="margin: 0; font-weight: bold; font-size: 14px; text-transform: uppercase; letter-spacing: 4px; color: #c49b6d;">
              ${section.content.subheadline || ""}
            </p>
            <!-- Waves removed from Hero -->
          </div>`;
      
      case "text":
        return `
          <div style="padding: 64px 48px; font-size: 18px; line-height: 1.8; color: ${theme.colors.text}; text-align: center; background-color: ${lightBg};">
            <div style="max-width: 448px; margin: 0 auto;">
              ${(section.content.text || "").replace(/\n/g, "<br/>")}
            </div>
          </div>`;
      
      case "grid":
        const gridItems = (section.content.items || []).map((item: any) => `
          <div style="display: inline-block; width: 48%; vertical-align: top; margin-bottom: 20px;">
            <div style="position: relative; aspect-ratio: 1/1; overflow: hidden; background-color: #f7f9fc; border: 1px solid #edf2f7;">
              ${item.imageUrl ? `<img src="${item.imageUrl}" alt="${item.label}" style="width: 100%; height: 100%; object-fit: cover;">` : ""}
              
              <!-- Overlay -->
              <div style="position: absolute; bottom: 0; left: 0; right: 0; padding: 24px 12px 12px; background: linear-gradient(to top, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0) 100%);">
                <p style="margin: 0; color: #ffffff; font-family: Helvetica, Arial, sans-serif; font-size: 13px; font-weight: bold; text-align: center; letter-spacing: 1px;">
                  ${item.label}
                </p>
              </div>
            </div>
          </div>
        `).join("");
        
        return `
          <div style="padding: 40px; text-align: center; background-color: ${lightBg};">
             <h3 style="margin: 0 0 32px; font-size: 10px; font-weight: bold; text-transform: uppercase; letter-spacing: 3px; color: #9aafbf;">
              ${section.content.title || "Featured Collections"}
            </h3>
            <div style="font-size: 0;">
              ${gridItems}
            </div>
          </div>`;
      
      case "features":
        const isBeforeFooter = idx === (campaign.sections?.length || 0) - 2;
        const isFeatLight = isBeforeFooter ? true : (section.content.isLight !== false);
        const featColors = isFeatLight ? 
          { bg: lightBg, text: theme.colors.text, accent: theme.colors.primary } : 
          { bg: theme.colors.primary, text: theme.colors.textOnPrimary, accent: "#c49b6d" };
        
        const bulletItems = (section.content.bullets || []).map(b => `
          <div style="margin-bottom: 12px; display: flex; align-items: flex-start;">
            <span style="color: #c49b6d; margin-right: 12px;">✦</span>
            <span style="font-size: 14px; opacity: 0.9;">${b}</span>
          </div>
        `).join("");

        return `
          <div style="padding: 96px 40px; text-align: center; background-color: ${featColors.bg}; color: ${featColors.text}; position: relative;">
            ${section.content.icon ? `<div style="font-size: 40px; margin-bottom: 24px;">${section.content.icon}</div>` : ""}
            <h2 style="font-family: 'Playfair Display', serif; font-size: 28px; font-weight: 400; font-style: italic; margin-bottom: 32px; line-height: 1.2;">
              ${section.content.headline}
            </h2>
            ${section.content.text ? `
              <p style="font-size: 14px; line-height: 1.6; opacity: 0.8; max-width: 400px; margin: 0 auto 40px; white-space: pre-wrap;">
                ${section.content.text}
              </p>
            ` : ""}
            ${bulletItems ? `
              <div style="max-width: 320px; margin: 0 auto 40px; text-align: left;">
                ${bulletItems}
              </div>
            ` : ""}
            ${section.content.closingLine ? `
              <p style="font-weight: bold; font-size: 12px; text-transform: uppercase; letter-spacing: 3px; color: ${featColors.accent};">
                ${section.content.closingLine}
              </p>
            ` : ""}
          </div>`;

      
      case "footer":
        const footerHtml = `
          <div style="background-color: #1a1a1a; color: #ffffff; position: relative;">
            <!-- Wave removed from footer -->
            <!-- Premium Closing Block -->
            ${section.content.closingHeadline ? `
              <div style="padding: 96px 48px; text-align: center; background-color: ${theme.colors.primary}; position: relative;">
                <img src="${LOGO_URL}" alt="Ice Butcher" style="height: 80px; width: auto; margin-bottom: 40px;">
                <p style="margin: 0 0 32px; font-size: 12px; font-weight: bold; text-transform: uppercase; letter-spacing: 4px; opacity: 0.7;">
                  ${section.content.closingHeadline}
                </p>
                <h2 style="margin: 0 0 40px; font-family: 'Playfair Display', serif; font-size: 32px; font-weight: 400; line-height: 1.2; font-style: italic;">
                  ${section.content.closingSubheadline}
                </h2>
                <p style="margin: 0 auto 48px; max-width: 400px; font-size: 14px; line-height: 1.6; opacity: 0.8; white-space: pre-wrap;">
                  ${section.content.closingBody}
                </p>
                <div style="margin: 0 auto 40px; width: 128px; opacity: 0.3; border-top: 1px solid #ffffff; padding-top: 10px;">
                   <div style="width: 6px; height: 6px; border: 1px solid #ffffff; margin: -4px auto 0; transform: rotate(45deg);"></div>
                </div>
                <!-- Styled Phone Box -->
                <div style="background-color: #c49b6d; display: inline-block; padding: 20px 48px; border: 4px solid #c49b6d; margin: 0 auto 32px; position: relative;">
                  <div style="border: 1px solid rgba(255,255,255,0.2); padding: 5px;">
                    <p style="margin: 0; font-size: 13px; font-weight: 900; letter-spacing: 4px; text-transform: uppercase; color: ${theme.colors.primary};">
                      CALL ${section.content.footerPhone || "1-800-ICE-9958"}
                    </p>
                  </div>
                </div>
                <p style="margin: 0; font-size: 10px; font-style: italic; opacity: 0.6; letter-spacing: 1px; color: #ffffff;">
                  ${section.content.closingNote || ""}
                </p>
              </div>
            ` : ""}

            <!-- Branded Info Footer -->
            <div style="padding: 64px 40px; background-color: #121212; text-align: center;">
              <img src="${LOGO_URL}" alt="Ice Butcher" style="height: 56px; width: auto; margin-bottom: 24px; opacity: 0.8;">
              <h4 style="margin: 0 0 8px; font-family: 'Playfair Display', serif; font-size: 14px; font-style: italic; color: #ffffff;">The Ice Butcher</h4>
              <p style="margin: 0 0 40px; font-size: 9px; opacity: 0.4; letter-spacing: 3px; font-style: italic;">
                ${section.content.footerTagline}
              </p>
                <div style="font-size: 9px; font-weight: bold; text-transform: uppercase; letter-spacing: 2px; color: rgba(255,255,255,0.5);">
                  <span>${section.content.footerWebsite}</span>
                  <span style="margin: 0 12px; color: rgba(255,255,255,0.2);">|</span>
                  <span>${section.content.footerLocation}</span>
                </div>
            </div>
          </div>`;
        return footerHtml;
      
      default:
        return "";
    }
  }).join("");

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;0,900;1,400;1,700;1,900&family=Inter:wght@400;700;900&family=Bricolage+Grotesque:wght@400;700;800&family=Mountains+of+Christmas:wght@400;700&display=swap');
    body { margin: 0; padding: 0; background-color: #f0f4f8; font-family: ${theme.fonts.body}; }
  </style>
</head>
<body>
  <div style="max-width: 800px; margin: 32px auto; background-color: #ffffff; border-radius: 0; overflow: hidden; box-shadow: 0 10px 40px rgba(0,0,0,0.1);">
    ${sectionsHtml}
  </div>
</body>
</html>`;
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
