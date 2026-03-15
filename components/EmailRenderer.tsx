"use client";
import React, { useState } from "react";
import { Image as ImageIcon, Plus, Loader2, Type, Grid, MessageSquare, ExternalLink } from "lucide-react";
import { EmailSection, EmailCampaign } from "@/types";
import { EMAIL_THEMES, DEFAULT_THEME } from "@/lib/emailThemes";
import { LOGO_URL } from "@/lib/branding";

interface EmailRendererProps {
  campaign: EmailCampaign;
  onUpdateSection?: (id: string, newContent: any) => void;
  onUploadImage?: (id: string) => void;
  isEditing?: boolean;
}

export default function EmailRenderer({ campaign, onUpdateSection, onUploadImage, isEditing = false }: EmailRendererProps) {
  const theme = EMAIL_THEMES[campaign.theme || "corporate"] || DEFAULT_THEME;

  return (
    <div
      className="email-container w-full max-w-[800px] mx-auto bg-white shadow-sm overflow-hidden"
      style={{ fontFamily: theme.fonts.body, color: theme.colors.text }}
    >
      {/* Dynamic Sections */}
      {campaign.sections?.map((section, idx) => (
        <React.Fragment key={section.id}>
          <SectionWrapper
            index={idx}
            section={section}
            theme={theme}
            isEditing={isEditing}
            isBeforeFooter={idx === (campaign.sections?.length || 0) - 2}
            onUpdate={(content) => onUpdateSection?.(section.id, content)}
            onUpload={() => onUploadImage?.(section.id)}
          />
          {idx < (campaign.sections?.length || 0) - 1 && (
            <div className="text-center py-2 text-xl opacity-50 select-none">
              {theme.dividers[idx % theme.dividers.length]}
            </div>
          )}
        </React.Fragment>
      ))}
    </div>
  );
}

function SectionWrapper({ section, theme, isEditing, index, isBeforeFooter, onUpdate, onUpload }: {
  section: EmailSection;
  theme: any;
  isEditing: boolean;
  index: number;
  isBeforeFooter?: boolean;
  onUpdate: (content: any) => void;
  onUpload: () => void;
}) {
  const getLightBg = (idx: number) => {
    const list = ["#ffffff", "#f9f9f9", "#f4f4f4"];
    return list[idx % list.length];
  };
  const lightBg = getLightBg(index);

  switch (section.type) {
    case "header":
      return (
        <div 
          className="py-8 px-6 text-center border-b border-gray-100"
          style={{ backgroundColor: lightBg }}
        >
          <h1
            className="text-2xl font-bold uppercase tracking-widest"
            style={{ fontFamily: theme.fonts.heading, color: theme.colors.primary }}
          >
            {section.content.logoText || "Arctic Artistry"}
          </h1>
          <p className="text-xs text-gray-400 mt-2 uppercase tracking-[0.2em]">
            {section.content.subtitle || "Ice Sculpture Masters"}
          </p>
        </div>
      );

    case "hero":
      const isIceButcher = true; // For now, assume Ice Butcher branding
      return (
        <div className="relative group">
          {/* Top Brand Area */}
          <div
            className="py-14 flex flex-col items-center gap-6 text-center px-10"
            style={{ backgroundColor: theme.colors.primary }}
          >
            <div className="relative">
              <img
                src={LOGO_URL}
                alt="Ice Butcher"
                className="h-32 w-auto mb-2 relative z-10"
              />
            </div>

            <div className="flex items-center gap-4 w-48 opacity-40">
              <div className="h-[0.5px] flex-1 bg-white" />
              <div className="w-2 h-2 rotate-45 border-[0.5px] border-white" />
              <div className="h-[0.5px] flex-1 bg-white" />
            </div>

            <p className="text-xs tracking-[0.6em] text-white/90 uppercase font-bold mt-2">
              {section.content.subtitle || "The Art of Frozen Perfection"}
            </p>
          </div>

          {/* Main Hero Image */}
          <div
            className={`aspect-video w-full flex items-center justify-center overflow-hidden bg-gray-50 transition-all relative z-20 ${isEditing ? "cursor-pointer hover:bg-gray-100" : ""}`}
            onClick={() => isEditing && onUpload()}
          >
            {section.content.imageUrl ? (
              <img src={section.content.imageUrl} alt="Hero" className="w-full h-full object-cover" />
            ) : (
              <div className="flex flex-col items-center gap-2 text-gray-300">
                <ImageIcon size={48} strokeWidth={1} />
                <span className="text-xs font-bold uppercase tracking-wider">Click to add Hero Image</span>
              </div>
            )}
            {/* Gold glow line at bottom of image */}
            <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#c49b6d]/50 to-transparent" />
          </div>

          {/* Below Hero Content Block */}
          <div
            className="py-24 px-12 text-center relative"
            style={{ backgroundColor: theme.colors.primary, color: theme.colors.textOnPrimary }}
          >
            {/* Waves removed from Hero */}
            <p className="text-base opacity-90 mb-8 tracking-wide max-w-lg mx-auto leading-relaxed">
              {section.content.introText}
            </p>
            <h2
              className="text-4xl font-serif italic mb-8 leading-tight tracking-tight"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              {section.content.headline}
            </h2>
            <p className="font-bold text-[#c49b6d] tracking-[0.2em] uppercase text-sm">
              {section.content.subheadline}
            </p>
            {/* Waves removed from Hero */}
          </div>
        </div>
      );

    case "text":
      return (
        <div 
          className="py-16 px-12 leading-relaxed text-lg text-center" 
          style={{ color: theme.colors.text, backgroundColor: lightBg }}
        >
          <div className="max-w-md mx-auto">
            {isEditing ? (
              <textarea
                className="w-full bg-transparent border-none focus:ring-0 p-0 resize-none min-h-[120px] text-center"
                value={section.content.text || ""}
                onChange={(e) => onUpdate({ ...section.content, text: e.target.value })}
              />
            ) : (
              <div
                className="text-balance"
                dangerouslySetInnerHTML={{ __html: (section.content.text || "").replace(/\n/g, "<br/>") }}
              />
            )}
          </div>
        </div>
      );

    case "grid":
      return (
        <div 
          className="p-10"
          style={{ backgroundColor: lightBg }}
        >
          <h3 className="text-xs font-bold uppercase tracking-[0.3em] mb-8 text-center opacity-40">
            {section.content.title || "Featured Collections"}
          </h3>
          <div className="grid grid-cols-2 gap-6">
            {section.content.items?.map((item: any, i: number) => (
              <div key={i} className="space-y-3">
                <div 
                  className="aspect-square relative cursor-pointer border border-gray-100 overflow-hidden group"
                  onClick={onUpload}
                >
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.label}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                  ) : (
                    <div className="w-full h-full bg-gray-50 flex items-center justify-center text-gray-400">
                      Click to add image
                    </div>
                  )}
                  {/* Overlay Title */}
                  <div className="absolute inset-x-0 bottom-0 p-4 pt-10 bg-gradient-to-t from-black/80 via-black/40 to-transparent">
                    <p 
                      className="text-white text-sm font-bold text-center tracking-wider leading-tight"
                      style={{ textShadow: "0 2px 4px rgba(0,0,0,0.5)" }}
                    >
                      {item.label}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      );

    case "features":
      const isFeatureLight = isBeforeFooter ? true : (section.content.isLight !== false);
      const themeColors = isFeatureLight ?
        { bg: "#ffffff", text: theme.colors.text, accent: theme.colors.primary } :
        { bg: theme.colors.primary, text: theme.colors.textOnPrimary, accent: "#c49b6d" };

      return (
        <div
          className="py-24 px-10 text-center relative"
          style={{ backgroundColor: isFeatureLight ? lightBg : themeColors.bg, color: themeColors.text }}
        >
          {section.content.icon && (
            <div className="text-4xl mb-6">{section.content.icon}</div>
          )}

          <h2
            className="text-3xl font-serif italic mb-8 leading-tight"
            style={{ fontFamily: "serif" }}
          >
            {section.content.headline}
          </h2>

          {section.content.text && (
            <p className="text-sm opacity-80 leading-relaxed max-w-sm mx-auto mb-10 whitespace-pre-wrap">
              {section.content.text}
            </p>
          )}

          {section.content.bullets && section.content.bullets.length > 0 && (
            <div className="space-y-4 mb-10 text-left max-w-xs mx-auto">
              {section.content.bullets.map((bullet, i) => (
                <div key={i} className="flex items-start gap-3">
                  <span className="text-sm text-[#c49b6d] mt-0.5">✦</span>
                  <span className="text-sm opacity-90">{bullet}</span>
                </div>
              ))}
            </div>
          )}

          {section.content.closingLine && (
            <p className="font-bold tracking-widest uppercase text-xs" style={{ color: themeColors.accent }}>
              {section.content.closingLine}
            </p>
          )}
        </div>
      );


    case "footer":
      return (
        <div className="bg-[#1a1a1a] text-[#ffffff] overflow-hidden relative">
{/* Wave removed from footer */}
          {/* Detailed Closing / Final Thought Block */}
          {section.content.closingHeadline && (
            <div className="py-24 px-12 text-center relative" style={{ backgroundColor: theme.colors.primary }}>
              <div className="flex justify-center mb-10">
                <img src={LOGO_URL} alt="Ice Butcher" className="h-20 w-auto" />
              </div>
              <p className="text-sm font-bold tracking-[0.4em] uppercase mb-8 opacity-70">
                {section.content.closingHeadline}
              </p>
              <h2 className="text-4xl font-serif italic mb-10 leading-tight">
                {section.content.closingSubheadline}
              </h2>
              <p className="text-sm opacity-80 leading-relaxed max-w-sm mx-auto mb-12 whitespace-pre-wrap text-center">
                {section.content.closingBody}
              </p>
              <div className="flex items-center gap-4 w-32 mx-auto mb-14 opacity-30">
                <div className="h-px flex-1 bg-white" />
                <div className="w-1.5 h-1.5 rotate-45 border border-white" />
                <div className="h-px flex-1 bg-white" />
              </div>
              
              {/* Styled Phone Box */}
              <div className="max-w-max mx-auto px-10 py-5 bg-[#c49b6d] relative group mb-10">
                <div className="absolute inset-1 border border-white/20 pointer-events-none" />
                <p 
                  className="text-sm font-black tracking-[0.4em] uppercase"
                  style={{ color: theme.colors.primary }}
                >
                  CALL {section.content.footerPhone || "1-800-ICE-9958"}
                </p>
              </div>
              <p className="text-[10px] italic opacity-60 tracking-wide">
                {section.content.closingNote}
              </p>
            </div>
          )}

          {/* Actual Info Footer */}
          <div className="py-16 px-10 bg-[#121212] text-center">
            <img
              src={LOGO_URL}
              alt="Ice Butcher"
              className="h-14 w-auto mx-auto mb-6 opacity-80"
            />
            <h4 className="text-sm font-serif italic mb-2 tracking-wide text-white">The Ice Butcher</h4>
            <p className="text-[10px] opacity-40 mb-10 tracking-widest italic">
              {section.content.footerTagline}
            </p>

            <div className="flex flex-wrap justify-center items-center gap-x-6 gap-y-3 text-[9px] font-bold uppercase tracking-[0.2em] text-white/50">
              <span>{section.content.footerWebsite}</span>
              <div className="w-1 h-1 rounded-full bg-white/20" />
              <span>{section.content.footerLocation}</span>
            </div>
          </div>
        </div>
      );

    default:
      return null;
  }
}
