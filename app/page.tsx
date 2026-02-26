"use client";
import { useState, useCallback } from "react";
import TopNav from "@/components/TopNav";
import Dashboard from "@/components/Dashboard";
import Calendar from "@/components/Calendar";
import Campaigns from "@/components/Campaigns";
import Clients from "@/components/Clients";
import Analytics from "@/components/Analytics";
import Templates from "@/components/Templates";
import CampaignModal from "@/components/CampaignModal";
import Toast from "@/components/Toast";
import { EmailCampaign, Client } from "@/types";
import { campaignKey, SAMPLE_CLIENTS } from "@/lib/utils";

interface ToastState { message: string; type: string; id: number; }
interface ModalState { day: number; month: number; year: number; }

export default function Home() {
  const [tab, setTab] = useState("dashboard");
  const [campaigns, setCampaigns] = useState<Record<string, EmailCampaign>>({});
  const [clients, setClients] = useState<Client[]>(SAMPLE_CLIENTS);
  const [modal, setModal] = useState<ModalState | null>(null);
  const [toasts, setToasts] = useState<ToastState[]>([]);

  const toast = useCallback((message: string, type = "ok") => {
    setToasts((prev) => [...prev, { message, type, id: Date.now() }]);
  }, []);

  const removeToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const openDay = (day: number, month: number, year: number) => {
    setModal({ day, month, year });
  };

  const saveCampaign = (campaign: EmailCampaign) => {
    const key = campaignKey(
      modal?.year ?? new Date().getFullYear(),
      modal?.month ?? new Date().getMonth(),
      modal?.day ?? new Date().getDate()
    );
    setCampaigns((prev) => ({ ...prev, [key]: campaign }));
  };

  const deleteCampaign = (id: string) => {
    setCampaigns((prev) => {
      const next = { ...prev };
      const key = Object.keys(next).find((k) => next[k].id === id);
      if (key) delete next[key];
      return next;
    });
    toast("Campaign deleted", "ok");
  };

  const getExistingCampaign = () => {
    if (!modal) return undefined;
    return campaigns[campaignKey(modal.year, modal.month, modal.day)];
  };

  return (
    <div className="min-h-screen grid-bg">
      <TopNav
        activeTab={tab}
        onTabChange={setTab}
      />

      <main>
        {tab === "dashboard" && (
          <Dashboard campaigns={campaigns} clients={clients} onTabChange={setTab} />
        )}
        {tab === "calendar" && (
          <Calendar campaigns={campaigns} onOpenDay={openDay} />
        )}
        {tab === "campaigns" && (
          <Campaigns campaigns={campaigns} onCampaignDelete={deleteCampaign} toast={toast} />
        )}
        {tab === "clients" && (
          <Clients clients={clients} onClientsChange={setClients} toast={toast} />
        )}
        {tab === "analytics" && (
          <Analytics campaigns={campaigns} clients={clients} />
        )}
        {tab === "templates" && (
          <Templates onUseTemplate={(id) => { setTab("calendar"); toast(`Template selected! Now click a day to generate.`, "ai"); }} toast={toast} />
        )}
      </main>

      {modal && (
        <CampaignModal
          day={modal.day}
          month={modal.month}
          year={modal.year}
          clients={clients}
          existing={getExistingCampaign()}
          onSave={saveCampaign}
          onClose={() => setModal(null)}
          toast={toast}
        />
      )}

      {/* Toasts */}
      <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-2 pointer-events-none">
        {toasts.map((t) => (
          <div key={t.id} className="pointer-events-auto">
            <Toast message={t.message} type={t.type} onClose={() => removeToast(t.id)} />
          </div>
        ))}
      </div>
    </div>
  );
}
