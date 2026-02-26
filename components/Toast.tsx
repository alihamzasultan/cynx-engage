"use client";
import { useEffect } from "react";
import { CheckCircle, AlertCircle, Zap, X } from "lucide-react";

interface ToastProps {
  message: string;
  type: string;
  onClose: () => void;
}

export default function Toast({ message, type, onClose }: ToastProps) {
  useEffect(() => {
    const t = setTimeout(onClose, 3500);
    return () => clearTimeout(t);
  }, [message, onClose]);

  const styles: Record<string, { border: string; icon: React.ReactNode }> = {
    ok: { border: "border-l-[#00c97a]", icon: <CheckCircle size={14} className="text-[#00c97a] flex-shrink-0" /> },
    err: { border: "border-l-[#e63f55]", icon: <AlertCircle size={14} className="text-[#e63f55] flex-shrink-0" /> },
    ai: { border: "border-l-[#00d4ff]", icon: <Zap size={14} className="text-[#00d4ff] flex-shrink-0" /> },
  };

  const s = styles[type] || styles.ok;

  return (
    <div className={`toast-enter fixed bottom-6 right-6 z-[9999] flex items-center gap-3 bg-[#030d1a] text-white rounded-xl px-4 py-3 border-l-4 shadow-[0_8px_32px_rgba(3,13,26,0.5)] max-w-[320px] ${s.border}`}>
      {s.icon}
      <span className="text-sm flex-1">{message}</span>
      <button onClick={onClose} className="text-white/30 hover:text-white/70 transition-colors ml-1">
        <X size={13} />
      </button>
    </div>
  );
}
