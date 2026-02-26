"use client";
import { useState, useRef } from "react";
import { Upload, Plus, Search, Trash2, Star, UserCheck, UserX, Users } from "lucide-react";
import { Client } from "@/types";
import { generateId } from "@/lib/utils";

interface ClientsProps {
  clients: Client[];
  onClientsChange: (clients: Client[]) => void;
  toast: (msg: string, type?: string) => void;
}

const TAG_STYLES: Record<string, string> = {
  vip: "bg-[rgba(123,92,255,0.1)] text-[#7b5cff] border border-[rgba(123,92,255,0.25)]",
  active: "bg-[rgba(0,201,122,0.1)] text-[#00c97a] border border-[rgba(0,201,122,0.25)]",
  cold: "bg-[rgba(106,137,170,0.1)] text-[#6a89aa] border border-[rgba(106,137,170,0.2)]",
};

export default function Clients({ clients, onClientsChange, toast }: ClientsProps) {
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "", company: "", tag: "active" as Client["tag"] });
  const fileRef = useRef<HTMLInputElement>(null);

  const filtered = clients.filter(
    (c) => c.name.toLowerCase().includes(search.toLowerCase()) || c.email.toLowerCase().includes(search.toLowerCase()) || (c.company || "").toLowerCase().includes(search.toLowerCase())
  );

  const parseCSV = (text: string) => {
    const lines = text.split("\n").filter((l) => l.trim());
    const first = lines[0].toLowerCase();
    const start = first.includes("name") || first.includes("email") ? 1 : 0;
    let n = 0;
    const newClients = [...clients];
    for (let i = start; i < lines.length; i++) {
      const parts = lines[i].split(",").map((s) => s.trim().replace(/^"|"$/g, ""));
      if (parts.length >= 2 && parts[1].includes("@")) {
        newClients.push({ id: generateId(), name: parts[0] || "Unknown", email: parts[1], phone: parts[2] || "", company: parts[3] || "", tag: ((parts[4] || "active").toLowerCase().trim()) as Client["tag"], addedAt: new Date().toISOString() });
        n++;
      }
    }
    onClientsChange(newClients);
    toast(`Imported ${n} client${n !== 1 ? "s" : ""}!`, "ok");
  };

  const handleFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => parseCSV(e.target?.result as string);
    reader.readAsText(file);
  };

  const addClient = () => {
    if (!form.name || !form.email) { toast("Name and email required", "err"); return; }
    onClientsChange([...clients, { id: generateId(), ...form, addedAt: new Date().toISOString() }]);
    setForm({ name: "", email: "", phone: "", company: "", tag: "active" });
    setShowAdd(false);
    toast(`${form.name} added!`, "ok");
  };

  const deleteClient = (id: string) => {
    onClientsChange(clients.filter((c) => c.id !== id));
    toast("Client removed", "ok");
  };

  const vipCount = clients.filter((c) => c.tag === "vip").length;
  const activeCount = clients.filter((c) => c.tag === "active").length;

  return (
    <div className="p-8 max-w-screen-xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 fade-up">
        <div>
          <h1 className="text-3xl font-bold text-[#030d1a] tracking-tight" style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}>
            Client <span className="text-[#1a6ac9]">Manager</span>
          </h1>
          <p className="text-[#6a89aa] text-xs mt-1">{clients.length} contacts · {vipCount} VIP · {activeCount} Active</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowAdd(!showAdd)} className="flex items-center gap-2 px-4 h-9 rounded-lg border border-[rgba(19,82,160,0.2)] text-[#1a6ac9] text-xs font-bold hover:bg-[#1a6ac9] hover:text-white transition-all">
            <Plus size={14} /> Add Client
          </button>
          <button onClick={() => fileRef.current?.click()} className="flex items-center gap-2 px-4 h-9 rounded-lg bg-[#030d1a] text-white text-xs font-bold hover:bg-[#0b1e3a] transition-all">
            <Upload size={14} /> Import CSV
          </button>
          <input ref={fileRef} type="file" accept=".csv" className="hidden" onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} />
        </div>
      </div>

      {/* Add form */}
      {showAdd && (
        <div className="bg-white rounded-2xl border border-[rgba(19,82,160,0.15)] p-6 mb-5 fade-up">
          <h3 className="font-bold text-[#030d1a] text-sm mb-4" style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}>New Client</h3>
          <div className="grid grid-cols-2 gap-3 mb-3">
            <Field label="Full Name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} placeholder="Jane Smith" />
            <Field label="Email Address" value={form.email} onChange={(v) => setForm({ ...form, email: v })} placeholder="jane@example.com" type="email" />
          </div>
          <div className="grid grid-cols-3 gap-3 mb-4">
            <Field label="Phone" value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} placeholder="+1 555 000 0000" />
            <Field label="Company" value={form.company} onChange={(v) => setForm({ ...form, company: v })} placeholder="Company name" />
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-[1.5px] text-[#6a89aa] mb-1.5">Status Tag</label>
              <select value={form.tag} onChange={(e) => setForm({ ...form, tag: e.target.value as Client["tag"] })} className="w-full bg-[#f0f5fb] border border-[rgba(19,82,160,0.15)] rounded-lg px-3 py-2.5 text-sm text-[#030d1a] outline-none focus:border-[#1a6ac9]">
                <option value="active">Active</option>
                <option value="vip">VIP</option>
                <option value="cold">Cold Lead</option>
              </select>
            </div>
          </div>
          <div className="flex gap-2 justify-end">
            <button onClick={() => setShowAdd(false)} className="px-4 h-8 rounded-lg border border-[rgba(19,82,160,0.15)] text-[#6a89aa] text-xs font-bold hover:text-[#030d1a] transition-all">Cancel</button>
            <button onClick={addClient} className="px-4 h-8 rounded-lg bg-[#030d1a] text-white text-xs font-bold hover:bg-[#0b1e3a] transition-all">Save Client</button>
          </div>
        </div>
      )}

      {/* CSV Drop zone */}
      <div
        className={`rounded-2xl border-2 border-dashed p-8 text-center mb-5 cursor-pointer transition-all fade-up fade-up-1
          ${dragging ? "border-[#1a6ac9] bg-[rgba(26,106,201,0.03)]" : "border-[rgba(19,82,160,0.2)] hover:border-[#1a6ac9] hover:bg-[rgba(26,106,201,0.02)]"}`}
        onClick={() => fileRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); const f = e.dataTransfer.files[0]; if (f) handleFile(f); }}
      >
        <Upload className="mx-auto mb-2 text-[#6a89aa]" size={24} />
        <div className="font-bold text-[#030d1a] text-sm mb-1">Drag & drop your CSV file</div>
        <div className="text-xs text-[#6a89aa]">or <span className="text-[#1a6ac9] font-semibold">click to browse</span></div>
        <div className="mt-2 text-[10px] text-[#6a89aa] bg-[#f0f5fb] inline-block px-3 py-1 rounded-lg" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
          Name, Email, Phone, Company, Tag (vip/active/cold)
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-[rgba(19,82,160,0.1)] overflow-hidden fade-up fade-up-2">
        <div className="p-4 border-b border-[rgba(19,82,160,0.08)] flex items-center gap-3">
          <div className="flex items-center gap-2 text-xs text-[#6a89aa]">
            <Users size={14} />
            <strong className="text-[#1a6ac9]">{clients.length}</strong> clients
          </div>
          <div className="relative ml-auto">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6a89aa]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, company..."
              className="bg-[#f0f5fb] border border-[rgba(19,82,160,0.12)] rounded-lg pl-8 pr-3 py-2 text-xs text-[#030d1a] outline-none focus:border-[#1a6ac9] w-64 placeholder-[#6a89aa]"
            />
          </div>
          <button onClick={() => { onClientsChange([]); toast("All clients cleared", "ok"); }} className="text-xs font-semibold text-[#e63f55] hover:bg-[rgba(230,63,85,0.08)] px-3 py-1.5 rounded-lg transition-all">
            Clear All
          </button>
        </div>

        <table className="w-full">
          <thead>
            <tr className="bg-[#f7fafd]">
              {["Name", "Email", "Phone", "Company", "Status", "Added", ""].map((h) => (
                <th key={h} className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-[1.5px] text-[#6a89aa] border-b border-[rgba(19,82,160,0.06)]">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-12 text-sm text-[#6a89aa]">
                  {clients.length === 0 ? "No clients yet — import a CSV or add manually above." : "No results found."}
                </td>
              </tr>
            ) : filtered.map((c) => (
              <tr key={c.id} className="hover:bg-[rgba(19,82,160,0.015)] transition-colors group">
                <td className="px-4 py-3 text-sm font-bold text-[#030d1a]">{c.name}</td>
                <td className="px-4 py-3 text-sm text-[#1a6ac9]">{c.email}</td>
                <td className="px-4 py-3 text-sm text-[#6a89aa]">{c.phone || "—"}</td>
                <td className="px-4 py-3 text-sm text-[#2a4060]">{c.company || "—"}</td>
                <td className="px-4 py-3">
                  <span className={`text-[10px] font-bold uppercase tracking-wide px-2.5 py-1 rounded-full ${TAG_STYLES[c.tag]}`}>
                    {c.tag === "vip" && <Star size={9} className="inline mr-1" />}
                    {c.tag === "active" && <UserCheck size={9} className="inline mr-1" />}
                    {c.tag === "cold" && <UserX size={9} className="inline mr-1" />}
                    {c.tag}
                  </span>
                </td>
                <td className="px-4 py-3 text-xs text-[#6a89aa]">{new Date(c.addedAt).toLocaleDateString()}</td>
                <td className="px-4 py-3">
                  <button onClick={() => deleteClient(c.id)} className="opacity-0 group-hover:opacity-100 text-[#6a89aa] hover:text-[#e63f55] transition-all p-1 rounded-md hover:bg-[rgba(230,63,85,0.08)]">
                    <Trash2 size={13} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Field({ label, value, onChange, placeholder, type = "text" }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; type?: string }) {
  return (
    <div>
      <label className="block text-[10px] font-bold uppercase tracking-[1.5px] text-[#6a89aa] mb-1.5">{label}</label>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="w-full bg-[#f0f5fb] border border-[rgba(19,82,160,0.15)] rounded-lg px-3 py-2.5 text-sm text-[#030d1a] outline-none focus:border-[#1a6ac9] focus:bg-white placeholder-[#6a89aa] transition-all" />
    </div>
  );
}
