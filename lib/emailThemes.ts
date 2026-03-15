export interface EmailTheme {
  id: string;
  name: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    text: string;
    textOnPrimary: string;
  };
  fonts: {
    heading: string;
    body: string;
  };
  dividers: string[];
}

export const EMAIL_THEMES: Record<string, EmailTheme> = {
  valentine: {
    id: "valentine",
    name: "Valentine's Day",
    colors: {
      primary: "#8b0000",
      secondary: "#ffffff",
      accent: "#ffd700",
      background: "#fff5f5",
      text: "#1a2a40",
      textOnPrimary: "#ffffff"
    },
    fonts: {
      heading: "'Playfair Display', serif",
      body: "'Inter', sans-serif"
    },
    dividers: ["❤", "❦", "❤"]
  },
  christmas: {
    id: "christmas",
    name: "Holiday Spectacular",
    colors: {
      primary: "#054a29",
      secondary: "#ffffff",
      accent: "#c41e3a",
      background: "#f0fdf4",
      text: "#1a2a40",
      textOnPrimary: "#ffffff"
    },
    fonts: {
      heading: "'Mountains of Christmas', cursive",
      body: "'Inter', sans-serif"
    },
    dividers: ["❄", "★", "❄"]
  },
  wedding: {
    id: "wedding",
    name: "Wedding Elegance",
    colors: {
      primary: "#7e3af2",
      secondary: "#ffffff",
      accent: "#a855f7",
      background: "#f9f5ff",
      text: "#1a2a40",
      textOnPrimary: "#ffffff"
    },
    fonts: {
      heading: "'Playfair Display', serif",
      body: "'Inter', sans-serif"
    },
    dividers: ["⚭", "✧", "⚭"]
  },
  corporate: {
    id: "corporate",
    name: "Corporate Prestige",
    colors: {
      primary: "#030d1a",
      secondary: "#f0f5fb",
      accent: "#1a6ac9",
      background: "#ffffff",
      text: "#1a2a40",
      textOnPrimary: "#ffffff"
    },
    fonts: {
      heading: "'Bricolage Grotesque', sans-serif",
      body: "'Inter', sans-serif"
    },
    dividers: ["🧊", "💎", "🏙️"]
  },
  promotion: {
    id: "promotion",
    name: "Flash Promotion",
    colors: {
      primary: "#d97706",
      secondary: "#ffffff",
      accent: "#fbbf24",
      background: "#fffbeb",
      text: "#1a2a40",
      textOnPrimary: "#ffffff"
    },
    fonts: {
      heading: "'Inter', sans-serif",
      body: "'Inter', sans-serif"
    },
    dividers: ["⚡", "◈", "⚡"]
  },
  portfolio: {
    id: "portfolio",
    name: "Portfolio Showcase",
    colors: {
      primary: "#059669",
      secondary: "#ffffff",
      accent: "#34d399",
      background: "#ecfdf5",
      text: "#1a2a40",
      textOnPrimary: "#ffffff"
    },
    fonts: {
      heading: "'Bricolage Grotesque', sans-serif",
      body: "'Inter', sans-serif"
    },
    dividers: ["✦", "✧", "✦"]
  },
  anniversary: {
    id: "anniversary",
    name: "Anniversary Special",
    colors: {
      primary: "#0891b2",
      secondary: "#ffffff",
      accent: "#22d3ee",
      background: "#ecfeff",
      text: "#1a2a40",
      textOnPrimary: "#ffffff"
    },
    fonts: {
      heading: "'Playfair Display', serif",
      body: "'Inter', sans-serif"
    },
    dividers: ["🥂", "✧", "🥂"]
  }
};

export const DEFAULT_THEME = EMAIL_THEMES.corporate;
