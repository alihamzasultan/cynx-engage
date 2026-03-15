export interface Client {
  id: string;
  name: string;
  email: string;
  phone?: string;
  tag: "vip" | "active" | "cold";
  company?: string;
  addedAt: string;
}

export interface EmailSectionContent {
  headline?: string;
  subheadline?: string;
  subtitle?: string;
  introText?: string;
  imageUrl?: string | null;
  logoText?: string;
  buttonText?: string;
  text?: string;
  title?: string;
  items?: Array<{ label: string; imageUrl: string | null }>;
  isLight?: boolean;
  icon?: string;
  bullets?: string[];
  closingLine?: string;
  closingHeadline?: string;
  closingSubheadline?: string;
  closingBody?: string;
  closingCta?: string;
  closingNote?: string;
  footerTagline?: string;
  footerPhone?: string;
  footerWebsite?: string;
  footerLocation?: string;
}

export interface EmailSection {
  id: string;
  type: "hero" | "text" | "grid" | "cta" | "footer" | "header" | "features";
  content: EmailSectionContent;
}

export interface EmailCampaign {
  id: string;
  subject: string;
  preheader: string;
  headline: string;
  subheadline: string;
  body: string;
  cta: string;
  htmlEmail: string;
  imagePrompt: string;
  imageSvg?: string;
  status: "draft" | "scheduled" | "sent";
  scheduledAt?: string;
  sentAt?: string;
  sentTo?: number;
  date: string;
  holiday?: string;
  openRate?: number;
  clickRate?: number;
  theme?: string;
  sections?: EmailSection[];
}

export interface DayData {
  day: number;
  month: number;
  year: number;
  holiday?: string;
  campaign?: EmailCampaign;
}

export interface AnalyticsStat {
  label: string;
  value: string | number;
  change: number;
  icon: string;
}

export interface Template {
  id: string;
  name: string;
  category: string;
  thumbnail: string;
  html: string;
}

export interface BriefForm {
  businessName: string;
  tone: string;
  goal: string;
  offer: string;
  notes: string;
}
