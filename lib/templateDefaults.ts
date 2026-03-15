export interface HeroDefaults {
  logoText?: string;
  subtitle: string;
  introText: string;
  headline: string;
  subheadline: string;
}

export interface FooterDefaults {
  closingHeadline: string;
  closingSubheadline: string;
  closingBody: string;
  closingCta: string;
  closingNote: string;
  footerTagline: string;
  footerPhone: string;
  footerWebsite: string;
  footerLocation: string;
}

export const TEMPLATE_DEFAULTS: Record<string, { hero: HeroDefaults; footer: FooterDefaults }> = {
  valentine: {
    hero: {
      subtitle: "VALENTINE'S DAY · 2026",
      introText: "Alright Cupid, put the arrow down and step away from the teddy bears.",
      headline: "This is Valentine's Day, Ice Butcher–style.",
      subheadline: "Cold. Sharp. Unapologetically extra.",
    },
    footer: {
      closingHeadline: "Final Thought (Before It Melts)",
      closingSubheadline: "Love is warm. Ice is cold. Together? They're unforgettable.",
      closingBody: "This Valentine's Day, skip the predictable. Skip the clichés. Skip the last-minute scramble.\n\nDo something bold. Do something cool. Do something that melts... slowly... while everyone watches.",
      closingCta: "CALL 1-800-ICE-9958",
      closingNote: "👉 Order early. Order cold. Valentine's Day waits for no one.",
      footerTagline: "Carving love. Freezing moments. Breaking hearts (in a good way).",
      footerPhone: "(800) 423-8958",
      footerWebsite: "theicebutcher.com",
      footerLocation: "Deerfield Beach, FL",
    }
  },
  christmas: {
    hero: {
      subtitle: "A VERY FROSTY CHRISTMAS · 2025",
      introText: "Forget the milk and cookies. Santa wants something a bit more... solid.",
      headline: "Winter is Coming, and it’s Crystal Clear.",
      subheadline: "Pure. Frozen. Perfection.",
    },
    footer: {
      closingHeadline: "Spread the Chill (The Good Kind)",
      closingSubheadline: "The ultimate centerpiece for the ultimate feast.",
      closingBody: "Make this holiday season legendary. Our sculptures don't just sit there—they command the room.\n\nBook your slot before the winter rush turns into a deep freeze.",
      closingCta: "RESERVE FOR THE HOLIDAYS",
      closingNote: "🎄 Limited slots available for Dec 24-25. Book now.",
      footerTagline: "Sculpting the magic of winter, one block at a time.",
      footerPhone: "(800) 423-8958",
      footerWebsite: "theicebutcher.com",
      footerLocation: "Deerfield Beach, FL",
    }
  },
  wedding: {
    hero: {
      subtitle: "WEDDING ELEGANCE · 2026",
      introText: "Celebrate your forever with art that is as temporary as the moment, but as lasting as the memory.",
      headline: "Sculpted for Your Special Day.",
      subheadline: "Timeless. Elegant. Ethereal.",
    },
    footer: {
      closingHeadline: "A Toast to the Unforgettable",
      closingSubheadline: "Every masterpiece is a story in ice.",
      closingBody: "Your wedding is a once-in-a-lifetime event. Insist on decor that reflects the uniqueness of your bond.\n\nFrom luge designs to intricate portraits, we carve your vision into reality.",
      closingCta: "CONSULT WITH AN ARTIST",
      closingNote: "⚭ Custom wedding packages available for 2026.",
      footerTagline: "Elegance frozen. Memories carved forever.",
      footerPhone: "(800) 423-8958",
      footerWebsite: "theicebutcher.com",
      footerLocation: "Deerfield Beach, FL",
    }
  },
  corporate: {
    hero: {
      subtitle: "CORPORATE PRESTIGE · 2026",
      introText: "Elevate your brand with art that melts away but leaves a lasting impression.",
      headline: "The Gold Standard of Perfect Ice.",
      subheadline: "Sleek. Professional. Unforgettable.",
    },
    footer: {
      closingHeadline: "Branding. Crystallized.",
      closingSubheadline: "Impact that lasts long after the ice melts.",
      closingBody: "Standard events are forgotten. Luxury experiences are discussed for years. We specialize in the latter.\n\nIce sculptures with embedded logos, custom-carved bars, and interactive installations.",
      closingCta: "DOWNLOAD CASE STUDIES",
      closingNote: "🏢 Preferred partner for Fortune 500 events.",
      footerTagline: "Precision carving for professional impressions.",
      footerPhone: "(800) 423-8958",
      footerWebsite: "theicebutcher.com",
      footerLocation: "Deerfield Beach, FL",
    }
  },
  promotion: {
    hero: {
      subtitle: "FLASH PROMOTION · LIMITED TIME",
      introText: "The only thing cooler than our ice? These limited-time offers.",
      headline: "A Deal So Sharp, it Cuts Through the Heat.",
      subheadline: "Exclusive. Fast. Frozen.",
    },
    footer: {
      closingHeadline: "The Clock is Ticking (Drip... Drip...)",
      closingSubheadline: "Discounts this deep don't stay frozen for long.",
      closingBody: "Don't let this offer melt away. Grab your exclusive discount now and make your next event the talk of the town at a fraction of the cost.",
      closingCta: "GRAB THE DISCOUNT",
      closingNote: "⚡ Offer expires in 48 hours or until slots are full.",
      footerTagline: "The Ice Butcher: Sharp deals. Cool results.",
      footerPhone: "(800) 423-8958",
      footerWebsite: "theicebutcher.com",
      footerLocation: "Deerfield Beach, FL",
    }
  },
  portfolio: {
    hero: {
      subtitle: "PORTFOLIO SHOWCASE",
      introText: "Step into our world of crystal clarity and witness the evolution of ice artistry.",
      headline: "The Masterpiece Collection.",
      subheadline: "Art. Craft. Precision.",
    },
    footer: {
      closingHeadline: "Inspired by the Impossible",
      closingSubheadline: "What can we carve for you?",
      closingBody: "Our portfolio is just the beginning. The real magic happens when we collaborate on a new, never-before-seen concept.\n\nIf you can dream it, we can freeze it.",
      closingCta: "START YOUR CONCEPT",
      closingNote: "✦ New designs added weekly to our private gallery.",
      footerTagline: "Pushing the boundaries of what ice can be.",
      footerPhone: "(800) 423-8958",
      footerWebsite: "theicebutcher.com",
      footerLocation: "Deerfield Beach, FL",
    }
  },
  anniversary: {
    hero: {
      subtitle: "ANNIVERSARY SPECIAL · 2026",
      introText: "Milestones deserve more than just a toast. They deserve a monument of ice.",
      headline: "Celebrate the Years, Frozen in Time.",
      subheadline: "Stunning. Memorable. Iconic.",
    },
    footer: {
      closingHeadline: "The Milestone Collection",
      closingSubheadline: "Because some moments deserve more than just a memory.",
      closingBody: "Whether it's a 10th anniversary or a golden jubilee, we create centerpieces that celebrate the endurance of your journey.\n\nCold to the touch, warm to the heart.",
      closingCta: "BOOK A MILESTONE",
      closingNote: "🥂 Ask about our recurring anniversary membership.",
      footerTagline: "Celebrating history. Carving the future.",
      footerPhone: "(800) 423-8958",
      footerWebsite: "theicebutcher.com",
      footerLocation: "Deerfield Beach, FL",
    }
  },
};
