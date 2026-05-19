"use client";
"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BadgeCheck,
  Bot,
  CheckCircle2,
  Clapperboard,
  Copy,
  Cpu,
  FileVideo,
  Globe2,
  History,
  Image as ImageIcon,
  KeyRound,
  Link as LinkIcon,
  Loader2,
  Menu,
  Mic2,
  Play,
  PlayCircle,
  RefreshCw,
  Save,
  Settings,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  Video,
  Volume2,
  Wand2,
  X,
} from "lucide-react";

const STORAGE_KEY = "mumu_core_app_state_v1";

const defaultState = {
  apiKey: "",
  language: "id",
  generated: 0,
  successRate: 98.6,
  history: [],
};

const toolConfig = {
  home: {
    label: "Dashboard",
    title: "MUMU CORE",
    subtitle: "Create AI videos, images, voices, lipsync, and motion control with your own creative API key.",
    icon: Sparkles,
  },
  motion: {
    label: "Motion Control",
    title: "MOTION CONTROL",
    subtitle: "Kontrol gerakan karakter AI menggunakan referensi video atau deskripsi motion.",
    icon: Clapperboard,
  },
  video: {
    label: "Video Generator",
    title: "VIDEO GENERATOR",
    subtitle: "Buat video AI cinematic dari prompt, durasi, rasio, dan gaya kamera.",
    icon: Video,
  },
  image: {
    label: "Image Generator",
    title: "IMAGE GENERATOR",
    subtitle: "Buat gambar AI realistis, produk, karakter, poster, atau campaign visual.",
    icon: ImageIcon,
  },
  voice: {
    label: "Voice Generator",
    title: "VOICE GENERATOR",
    subtitle: "Buat voice over natural untuk konten pendek, promosi, dan narasi video.",
    icon: Mic2,
  },
  lipsync: {
    label: "Lipsync",
    title: "LIPSYNC",
    subtitle: "Sinkronkan suara dan gerakan bibir karakter untuk video AI.",
    icon: PlayCircle,
  },
  checker: {
    label: "API Key Checker",
    title: "API KEY CHECKER",
    subtitle: "Validasi format API key dan status koneksi lokal aplikasi.",
    icon: KeyRound,
  },
  history: {
    label: "History",
    title: "RIWAYAT GENERASI",
    subtitle: "Semua output demo yang dibuat di dashboard Mumu Core akan tampil di sini.",
    icon: History,
  },
};

const menu = ["image", "motion", "video", "voice", "lipsync", "checker", "history"];

const samples = {
  image: "Model Indonesia memakai hoodie hitam merah Mumu Core, cinematic studio lighting, ultra realistic, vertical 9:16",
  video: "Seorang kreator berjalan di studio futuristik hitam merah, camera tracking halus, cinematic, realistic, no text overlay",
  motion: "Karakter melakukan gerakan tangan natural, sedikit berputar, tetap stabil, ekspresi percaya diri, no distortion",
  voice: "Halo, selamat datang di Mumu Core. Buat konten AI lebih cepat, lebih rapi, dan lebih kreatif dalam satu dashboard.",
  lipsync: "Karakter berbicara natural mengikuti audio promosi Mumu Core dengan ekspresi ramah dan realistis.",
};

function safeLoad() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...defaultState, ...JSON.parse(raw) } : defaultState;
  } catch {
    return defaultState;
  }
}

function safeSave(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Local storage can be disabled in some preview environments.
  }
}

function makeId() {
  return `MC-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}

function nowTime() {
  return new Date().toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function Logo({ size = "normal" }) {
  const large = size === "large";
  return (
    <div
      className={`${
        large ? "h-16 w-16 rounded-3xl" : "h-11 w-11 rounded-2xl"
      } relative grid place-items-center bg-gradient-to-br from-red-500 via-red-700 to-black shadow-[0_0_35px_rgba(239,68,68,.42)] ring-1 ring-red-300/35`}
    >
      <div className="absolute inset-[2px] rounded-[inherit] bg-black/20" />
      <span className={`${large ? "text-4xl" : "text-2xl"} relative font-black text-white`}>M</span>
    </div>
  );
}

function Pill({ children, tone = "red" }) {
  const cls = tone === "green" ? "border-emerald-400/25 bg-emerald-500/10 text-emerald-100/80" : "border-red-400/25 bg-red-500/10 text-red-100/80";
  return <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-black uppercase tracking-[.18em] ${cls}`}>{children}</span>;
}

function AppButton({ children, onClick, variant = "primary", type = "button", disabled = false }) {
  const styles =
    variant === "primary"
      ? "bg-gradient-to-r from-red-800 via-red-600 to-red-500 text-white shadow-[0_18px_45px_rgba(220,38,38,.25)] hover:brightness-110"
      : variant === "soft"
      ? "border border-white/10 bg-white/[.055] text-white/75 hover:bg-white/10 hover:text-white"
      : "border border-red-400/20 bg-red-500/10 text-red-100/80 hover:bg-red-500/15";
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-black uppercase tracking-[.12em] transition disabled:cursor-not-allowed disabled:opacity-50 ${styles}`}
    >
      {children}
    </button>
  );
}

function Field({ label, children, hint }) {
  return (
    <label className="block">
      <span className="text-xs font-black uppercase tracking-[.22em] text-red-100/55">{label}</span>
      <div className="mt-2">{children}</div>
      {hint && <p className="mt-2 text-xs leading-relaxed text-white/35">{hint}</p>}
    </label>
  );
}

function TextInput(props) {
  return (
    <input
      {...props}
      className={`w-full rounded-2xl border border-white/10 bg-white/[.045] px-4 py-3.5 text-sm text-white outline-none placeholder:text-white/24 focus:border-red-400/60 focus:ring-4 focus:ring-red-500/10 ${props.className || ""}`}
    />
  );
}

function TextArea(props) {
  return (
    <textarea
      {...props}
      className={`min-h-[128px] w-full resize-none rounded-2xl border border-white/10 bg-white/[.045] px-4 py-3.5 text-sm leading-relaxed text-white outline-none placeholder:text-white/24 focus:border-red-400/60 focus:ring-4 focus:ring-red-500/10 ${props.className || ""}`}
    />
  );
}

function Select(props) {
  return (
    <select
      {...props}
      className="w-full rounded-2xl border border-white/10 bg-[#111] px-4 py-3.5 text-sm text-white outline-none focus:border-red-400/60 focus:ring-4 focus:ring-red-500/10"
    />
  );
}

function Sidebar({ active, setActive, open, close, state, setState }) {
  const [draftKey, setDraftKey] = useState(state.apiKey || "");

  useEffect(() => {
    setDraftKey(state.apiKey || "");
  }, [state.apiKey]);

  function saveKey() {
    const next = { ...state, apiKey: draftKey.trim() };
    setState(next);
    safeSave(next);
  }

  function clearKey() {
    const next = { ...state, apiKey: "" };
    setDraftKey("");
    setState(next);
    safeSave(next);
  }

  function switchLang(language) {
    const next = { ...state, language };
    setState(next);
    safeSave(next);
  }

  return (
    <aside
      className={`${
        open ? "translate-x-0" : "-translate-x-full"
      } fixed inset-y-0 left-0 z-40 w-[305px] overflow-y-auto border-r border-red-500/10 bg-[#070707]/95 p-5 shadow-2xl shadow-black/70 backdrop-blur-2xl transition-transform duration-300 lg:static lg:translate-x-0`}
    >
      <div className="mb-6 flex items-center justify-between">
        <button onClick={() => setActive("home")} className="flex items-center gap-3 text-left">
          <Logo />
          <div>
            <div className="text-lg font-black tracking-[.12em]">MUMU CORE</div>
            <div className="text-xs uppercase tracking-[.28em] text-red-300/70">AI Studio</div>
          </div>
        </button>
        <button className="rounded-xl p-2 text-white/70 lg:hidden" onClick={close}>
          <X size={20} />
        </button>
      </div>

      <div className="rounded-[28px] border border-white/10 bg-white/[.035] p-4 shadow-inner shadow-white/5">
        <div className="flex items-center gap-3">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-red-500 to-red-950 ring-1 ring-red-400/30">
            <Bot />
          </div>
          <div>
            <div className="text-xs font-black uppercase tracking-[.24em] text-red-200/70">Profil</div>
            <div className="font-bold">Mumu Core User</div>
            <div className="text-xs text-white/45">mumu.api</div>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-white/10 bg-black/35 p-3">
            <div className="text-[10px] font-bold uppercase tracking-widest text-white/40">Generated</div>
            <div className="mt-2 text-2xl font-black">{state.generated}</div>
          </div>
          <div className="rounded-2xl border border-red-400/20 bg-red-500/10 p-3">
            <div className="text-[10px] font-bold uppercase tracking-widest text-red-100/60">Sukses</div>
            <div className="mt-2 text-2xl font-black text-red-300">{state.successRate}%</div>
          </div>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-white/38">Berdasarkan semua generasi demo di workspace lokal.</p>
      </div>

      <div className="mt-4 rounded-[28px] border border-red-500/15 bg-gradient-to-br from-red-500/10 to-white/[.025] p-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs font-black uppercase tracking-[.24em] text-red-200/70">API Key</div>
            <div className="mt-1 text-sm font-semibold">{state.apiKey ? "API key tersimpan" : "Belum ada API key"}</div>
          </div>
          <KeyRound className="text-red-300" />
        </div>
        <TextInput
          value={draftKey}
          onChange={(e) => setDraftKey(e.target.value)}
          placeholder="Tempel API key di sini"
          type="password"
          className="mt-4"
        />
        <div className="mt-3 grid grid-cols-2 gap-2">
          <AppButton onClick={saveKey} variant="primary">
            <Save size={15} /> Simpan
          </AppButton>
          <AppButton onClick={clearKey} variant="soft">
            <Trash2 size={15} /> Hapus
          </AppButton>
        </div>
        <button onClick={() => setActive("checker")} className="mt-3 w-full rounded-2xl border border-white/10 bg-black/35 px-4 py-2.5 text-xs font-black uppercase tracking-[.16em] text-white/55 hover:bg-white/10 hover:text-white">
          Cek API Key
        </button>
      </div>

      <div className="mt-5 space-y-2">
        <div className="px-2 text-xs font-black uppercase tracking-[.28em] text-white/35">Menu</div>
        {menu.map((id) => {
          const item = toolConfig[id];
          const Icon = item.icon;
          const isActive = active === id;
          return (
            <button
              key={id}
              onClick={() => {
                setActive(id);
                close();
              }}
              className={`flex w-full items-center justify-between rounded-2xl px-4 py-3 text-left text-sm font-bold transition ${
                isActive ? "bg-red-600 text-white shadow-[0_14px_30px_rgba(220,38,38,.22)]" : "text-white/60 hover:bg-white/[.055] hover:text-white"
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon size={18} /> {item.label}
              </span>
              <ArrowRight size={15} />
            </button>
          );
        })}
      </div>

      <div className="mt-5 rounded-[24px] border border-white/10 bg-white/[.035] p-4">
        <div className="mb-3 flex items-center gap-2 text-sm font-bold text-white/65">
          <Globe2 size={17} /> Bahasa
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button onClick={() => switchLang("id")} className={`rounded-xl px-3 py-2 text-xs font-black ${state.language === "id" ? "bg-red-600 text-white" : "bg-black/40 text-white/45"}`}>Indonesia</button>
          <button onClick={() => switchLang("en")} className={`rounded-xl px-3 py-2 text-xs font-black ${state.language === "en" ? "bg-red-600 text-white" : "bg-black/40 text-white/45"}`}>English</button>
        </div>
      </div>

      <div className="mt-5 space-y-3 rounded-[24px] border border-white/10 bg-black/35 p-4 text-xs text-white/45">
        <a className="flex items-center gap-2 font-bold text-red-200/80" href="#">
          <LinkIcon size={16} /> FOLLOW facebook.com/mumucore
        </a>
        <div className="flex items-center gap-2">
          <ShieldCheck size={16} /> Support pengembang
        </div>
        <div className="pt-2 text-white/30">v1.0.0 • MUMU CORE</div>
      </div>
    </aside>
  );
}

function Header({ active, setOpen }) {
  const Icon = toolConfig[active].icon;
  return (
    <header className="mb-5 flex items-center justify-between rounded-[28px] border border-white/10 bg-white/[.035] px-4 py-3 backdrop-blur-xl">
      <div className="flex items-center gap-3">
        <button className="rounded-2xl bg-white/10 p-3 lg:hidden" onClick={() => setOpen(true)}>
          <Menu />
        </button>
        <div className="hidden items-center gap-3 lg:flex">
          <Icon className="text-red-300" />
          <span className="text-sm font-black uppercase tracking-[.25em] text-white/45">{toolConfig[active].label}</span>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Pill tone="green"><CheckCircle2 size={14} /> No Login</Pill>
      </div>
    </header>
  );
}

function Hero({ setActive, state }) {
  return (
    <section className="overflow-hidden rounded-[38px] border border-red-400/20 bg-gradient-to-br from-red-950/55 via-[#111] to-black p-6 shadow-[0_40px_120px_rgba(0,0,0,.72)] sm:p-8">
      <div className="grid gap-8 lg:grid-cols-[1.08fr_.92fr] lg:items-center">
        <div>
          <Pill>
            <Sparkles size={16} /> Buat Tanpa Batas
          </Pill>
          <h1 className="mt-5 max-w-3xl text-5xl font-black leading-[.94] tracking-tight sm:text-7xl">
            MUMU <span className="text-red-400">CORE</span>
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/58 sm:text-lg">
            Dashboard premium hitam merah untuk membuat image, motion, video, voice, lipsync, dan cek API key. Login sudah dihapus, jadi langsung masuk ke workspace.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <AppButton onClick={() => setActive("image")}>Mulai Sekarang <ArrowRight size={17} /></AppButton>
            <AppButton onClick={() => setActive("checker")} variant="soft">Cek API Key</AppButton>
          </div>
        </div>
        <div className="relative min-h-[290px] overflow-hidden rounded-[34px] border border-white/10 bg-black/35 p-5">
          <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-red-500/25 blur-3xl" />
          <div className="absolute -bottom-20 left-8 h-52 w-52 rounded-full bg-red-900/25 blur-3xl" />
          <div className="relative grid h-full place-items-center rounded-[28px] border border-red-400/15 bg-[radial-gradient(circle_at_50%_0%,rgba(239,68,68,0.22),transparent_38%)] p-8 text-center">
            <Logo size="large" />
            <div className="mt-5 text-2xl font-black tracking-[0.12em]">{state.generated} generated</div>
            <p className="mt-2 max-w-xs text-sm text-white/45">Workspace siap digunakan. Output di sini berupa demo lokal, belum terhubung ke API eksternal.</p>
            <div className="mt-5 flex items-center gap-2 rounded-full border border-red-300/20 bg-red-500/10 px-4 py-2 text-xs font-bold text-red-100/70">
              <BadgeCheck size={15} /> AI Studio Ready
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function FeatureGrid({ setActive }) {
  const featured = ["motion", "video", "image", "voice", "lipsync", "checker"];
  return (
    <section className="mt-6">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <div className="text-xs font-black uppercase tracking-[0.28em] text-red-200/55">Unggulan</div>
          <h2 className="mt-2 text-2xl font-black">Creative Tools</h2>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {featured.map((id, index) => {
          const item = toolConfig[id];
          const Icon = item.icon;
          return (
            <motion.article
              key={id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="group rounded-[30px] border border-white/10 bg-white/[.035] p-5 transition hover:-translate-y-1 hover:border-red-400/30 hover:bg-red-500/[.06]"
            >
              <div className="mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-red-500/12 text-red-300 ring-1 ring-red-400/20">
                <Icon size={26} />
              </div>
              <h3 className="text-xl font-black">{item.title}</h3>
              <p className="mt-2 min-h-[48px] text-sm leading-relaxed text-white/48">{item.subtitle}</p>
              <button onClick={() => setActive(id)} className="mt-5 flex items-center gap-2 text-sm font-black text-red-200/85">
                Mulai Sekarang <ArrowRight size={16} />
              </button>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}

function OutputCard({ result, onCopy }) {
  if (!result) return null;
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="rounded-[30px] border border-red-400/20 bg-gradient-to-br from-red-500/10 via-white/[.035] to-black p-5">
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <Pill tone="green"><CheckCircle2 size={14} /> Completed</Pill>
          <h3 className="mt-3 text-xl font-black">{result.title}</h3>
          <p className="mt-1 text-xs text-white/38">ID: {result.id} • {result.time}</p>
        </div>
        <button onClick={() => onCopy(result)} className="rounded-2xl border border-white/10 bg-white/[.045] p-3 text-white/60 hover:bg-white/10 hover:text-white">
          <Copy size={18} />
        </button>
      </div>
      {result.type === "image" && (
        <div className="mb-4 grid aspect-video place-items-center overflow-hidden rounded-[24px] border border-white/10 bg-[radial-gradient(circle_at_30%_20%,rgba(239,68,68,.48),transparent_26%),linear-gradient(135deg,#111,#450a0a,#050505)] p-6 text-center">
          <div>
            <Logo size="large" />
            <div className="mt-4 text-sm font-black uppercase tracking-[.18em] text-white/80">Image Preview Demo</div>
          </div>
        </div>
      )}
      {result.type !== "image" && (
        <div className="mb-4 overflow-hidden rounded-[24px] border border-white/10 bg-black/35 p-4">
          {result.type === "motion" && (result.referenceVideoPreview || result.subjectImagePreview) ? (
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-black/40 p-3">
                <div className="mb-2 text-xs font-black uppercase tracking-[.18em] text-red-100/55">Video Gerakan</div>
                {result.referenceVideoPreview ? (
                  <video src={result.referenceVideoPreview} controls className="max-h-[220px] w-full rounded-xl bg-black object-cover" />
                ) : (
                  <div className="grid min-h-[160px] place-items-center rounded-xl bg-white/[.04] text-xs text-white/35">Belum ada video</div>
                )}
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/40 p-3">
                <div className="mb-2 text-xs font-black uppercase tracking-[.18em] text-red-100/55">Foto Input</div>
                {result.subjectImagePreview ? (
                  <img src={result.subjectImagePreview} alt="Foto input motion" className="max-h-[220px] w-full rounded-xl bg-black object-cover" />
                ) : (
                  <div className="grid min-h-[160px] place-items-center rounded-xl bg-white/[.04] text-xs text-white/35">Belum ada foto</div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex min-h-[150px] items-center justify-center p-6 text-center">
              <div>
                <result.icon className="mx-auto text-red-300" size={42} />
                <div className="mt-4 text-sm font-black uppercase tracking-[.18em] text-white/75">{result.previewLabel}</div>
              </div>
            </div>
          )}
        </div>
      )}
      <div className="rounded-2xl border border-white/10 bg-black/35 p-4">
        <div className="text-xs font-black uppercase tracking-[.22em] text-red-100/50">Prompt / Detail</div>
        <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-white/62">{result.prompt}</p>
      </div>
    </motion.div>
  );
}

function ToolShell({ active, children }) {
  const item = toolConfig[active];
  const Icon = item.icon;
  return (
    <section>
      <div className="mb-5 rounded-[34px] border border-white/10 bg-white/[.035] p-5 sm:p-6">
        <Pill><Icon size={16} /> {item.label}</Pill>
        <h1 className="mt-4 text-4xl font-black leading-none sm:text-5xl">{item.title}</h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/50 sm:text-base">{item.subtitle}</p>
      </div>
      {children}
    </section>
  );
}

function GeneratorForm({ active, state, setState }) {
  const [prompt, setPrompt] = useState(samples[active] || "");
  const [ratio, setRatio] = useState("9:16");
  const [style, setStyle] = useState("Realistic Cinematic");
  const [duration, setDuration] = useState("10 detik");
  const [motionStrength, setMotionStrength] = useState(0.65);
  const [voice, setVoice] = useState("Natural Indonesia");
  const [referenceUrl, setReferenceUrl] = useState("");
  const [referenceVideoFile, setReferenceVideoFile] = useState(null);
  const [referenceVideoPreview, setReferenceVideoPreview] = useState("");
  const [subjectImageFile, setSubjectImageFile] = useState(null);
  const [subjectImagePreview, setSubjectImagePreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const formRef = useRef(null);

  useEffect(() => {
    setPrompt(samples[active] || "");
    setResult(null);
    setReferenceUrl("");
    setMotionStrength(0.65);
    setReferenceVideoFile(null);
    setReferenceVideoPreview("");
    setSubjectImageFile(null);
    setSubjectImagePreview("");
  }, [active]);

  function handleReferenceVideo(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("video/")) return;
    if (referenceVideoPreview) URL.revokeObjectURL(referenceVideoPreview);
    setReferenceVideoFile(file);
    setReferenceVideoPreview(URL.createObjectURL(file));
  }

  function handleSubjectImage(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) return;
    if (subjectImagePreview) URL.revokeObjectURL(subjectImagePreview);
    setSubjectImageFile(file);
    setSubjectImagePreview(URL.createObjectURL(file));
  }

  function removeMotionFiles() {
    if (referenceVideoPreview) URL.revokeObjectURL(referenceVideoPreview);
    if (subjectImagePreview) URL.revokeObjectURL(subjectImagePreview);
    setReferenceVideoFile(null);
    setReferenceVideoPreview("");
    setSubjectImageFile(null);
    setSubjectImagePreview("");
  }

  function createResult(e) {
    e.preventDefault();
    setLoading(true);
    window.setTimeout(() => {
      const config = toolConfig[active];
      const Icon = config.icon;
      const fullPrompt = [
        `Tool: ${config.title}`,
        `Prompt: ${prompt || "-"}`,
        active === "image" || active === "video" ? `Rasio: ${ratio}` : null,
        active === "image" || active === "video" ? `Style: ${style}` : null,
        active === "video" || active === "lipsync" ? `Durasi: ${duration}` : null,
        active === "motion" ? `Motion Strength: ${motionStrength}` : null,
        active === "motion" ? `Mode AI: ${Number(motionStrength) >= 0.8 ? "Tiru keseluruhan gerakan referensi" : "Biasa / adaptasi natural"}` : null,
        active === "voice" ? `Voice: ${voice}` : null,
        active === "motion" && referenceVideoFile ? `Video Referensi Gerakan: ${referenceVideoFile.name}` : null,
        active === "motion" && subjectImageFile ? `Foto Input yang Ingin Digenerate/Digerakkan: ${subjectImageFile.name}` : null,
        referenceUrl ? `Referensi: ${referenceUrl}` : null,
        state.apiKey ? "API Key: tersimpan secara lokal" : "API Key: belum diisi, output demo lokal",
      ]
        .filter(Boolean)
        .join("\n");

      const nextResult = {
        id: makeId(),
        type: active === "image" ? "image" : active,
        title: `${config.title} Result`,
        prompt: fullPrompt,
        time: nowTime(),
        icon: Icon,
        previewLabel: `${config.title} Preview Demo`,
        referenceVideoPreview: active === "motion" ? referenceVideoPreview : "",
        referenceVideoName: active === "motion" ? referenceVideoFile?.name || "" : "",
        subjectImagePreview: active === "motion" ? subjectImagePreview : "",
        subjectImageName: active === "motion" ? subjectImageFile?.name || "" : "",
      };
      const nextHistory = [nextResult, ...state.history].slice(0, 24);
      const nextState = {
        ...state,
        generated: state.generated + 1,
        successRate: Math.min(99.9, Number((state.successRate + 0.02).toFixed(2))),
        history: nextHistory,
      };
      setResult(nextResult);
      setState(nextState);
      safeSave(nextState);
      setLoading(false);
    }, 700);
  }

  function fillSample() {
    setPrompt(samples[active] || "");
  }

  function clearForm() {
    setPrompt("");
    setReferenceUrl("");
    removeMotionFiles();
    setResult(null);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function copyResult(item) {
    const text = `${item.title}\n${item.prompt}`;
    navigator.clipboard?.writeText(text);
  }

  function speak() {
    if (active !== "voice" || !prompt.trim() || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(prompt);
    utterance.lang = "id-ID";
    utterance.rate = voice.includes("Cepat") ? 1.12 : voice.includes("Pelan") ? 0.86 : 1;
    window.speechSynthesis.speak(utterance);
  }

  const isMediaTool = ["image", "video", "motion", "lipsync"].includes(active);

  return (
    <ToolShell active={active}>
      <div className="grid gap-5 xl:grid-cols-[.95fr_1.05fr]">
        <form ref={formRef} onSubmit={createResult} className="rounded-[30px] border border-white/10 bg-white/[.035] p-5">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-black">Input Generator</h2>
              <p className="mt-1 text-xs text-white/38">Form aktif untuk demo lokal Mumu Core.</p>
            </div>
            <Cpu className="text-red-300" />
          </div>

          {active === "motion" && (
            <div className="space-y-4 rounded-[26px] border border-red-400/15 bg-red-500/[.045] p-4">
              <div>
                <h3 className="text-sm font-black uppercase tracking-[.2em] text-red-100/70">Motion Input</h3>
                <p className="mt-1 text-xs leading-relaxed text-white/38">Upload video sebagai referensi gerakan, lalu upload foto/gambar yang ingin digenerate atau digerakkan.</p>
              </div>

              <div className="grid gap-4 lg:grid-cols-2">
                <Field label="Upload Video Gerakan" hint="Format: MP4, MOV, WEBM. Ini menjadi acuan motion/gerakan.">
                  <label className="flex min-h-[150px] cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-red-300/25 bg-black/30 p-4 text-center transition hover:border-red-300/50 hover:bg-red-500/10">
                    <Video className="mb-3 text-red-300" size={34} />
                    <span className="text-sm font-black text-white">Pilih Video Referensi</span>
                    <span className="mt-1 text-xs text-white/35">{referenceVideoFile ? referenceVideoFile.name : "Belum ada video"}</span>
                    <input type="file" accept="video/*" onChange={handleReferenceVideo} className="hidden" />
                  </label>
                  {referenceVideoPreview && (
                    <video src={referenceVideoPreview} controls className="mt-3 max-h-[210px] w-full rounded-2xl border border-white/10 bg-black object-cover" />
                  )}
                </Field>

                <Field label="Upload Foto Input" hint="Foto karakter, model, produk, atau gambar utama yang akan digerakkan.">
                  <label className="flex min-h-[150px] cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-red-300/25 bg-black/30 p-4 text-center transition hover:border-red-300/50 hover:bg-red-500/10">
                    <ImageIcon className="mb-3 text-red-300" size={34} />
                    <span className="text-sm font-black text-white">Pilih Foto/Gambar</span>
                    <span className="mt-1 text-xs text-white/35">{subjectImageFile ? subjectImageFile.name : "Belum ada foto"}</span>
                    <input type="file" accept="image/*" onChange={handleSubjectImage} className="hidden" />
                  </label>
                  {subjectImagePreview && (
                    <img src={subjectImagePreview} alt="Preview foto input" className="mt-3 max-h-[210px] w-full rounded-2xl border border-white/10 bg-black object-cover" />
                  )}
                </Field>
              </div>

              <div className="rounded-2xl border border-white/10 bg-black/30 p-4">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-black uppercase tracking-[.22em] text-red-100/55">AI Motion Strength</div>
                    <p className="mt-1 text-xs leading-relaxed text-white/35">Atur 0–1: nilai kecil = gerakan biasa/adaptasi natural, nilai besar = AI meniru gerakan referensi lebih penuh.</p>
                  </div>
                  <div className="rounded-xl border border-red-300/20 bg-red-500/10 px-3 py-2 text-sm font-black text-red-100">{Number(motionStrength).toFixed(2)}</div>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={motionStrength}
                  onChange={(e) => setMotionStrength(Number(e.target.value))}
                  className="w-full accent-red-500"
                />
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  <button type="button" onClick={() => setMotionStrength(0.35)} className={`rounded-2xl border px-4 py-3 text-xs font-black uppercase tracking-[.14em] transition ${Number(motionStrength) < 0.8 ? "border-red-300/30 bg-red-500/15 text-white" : "border-white/10 bg-white/[.035] text-white/45"}`}>
                    Biasa / Natural
                  </button>
                  <button type="button" onClick={() => setMotionStrength(1)} className={`rounded-2xl border px-4 py-3 text-xs font-black uppercase tracking-[.14em] transition ${Number(motionStrength) >= 0.8 ? "border-red-300/30 bg-red-500/15 text-white" : "border-white/10 bg-white/[.035] text-white/45"}`}>
                    Tiru Keseluruhan
                  </button>
                </div>
              </div>

              <div className="flex justify-end">
                <AppButton onClick={removeMotionFiles} variant="soft"><Trash2 size={16} /> Hapus File</AppButton>
              </div>
            </div>
          )}

          {active === "lipsync" && (
            <Field label="Face / Video Reference URL" hint="Opsional. Bisa isi link wajah/video karakter referensi.">
              <TextInput value={referenceUrl} onChange={(e) => setReferenceUrl(e.target.value)} placeholder="https://..." />
            </Field>
          )}

          <div className="mt-4">
            <Field label={active === "voice" ? "Script Voice Over" : active === "lipsync" ? "Script Lipsync" : "Prompt"}>
              <TextArea value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="Tulis prompt di sini..." />
            </Field>
          </div>

          {isMediaTool && (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {(active === "image" || active === "video") && (
                <Field label="Aspect Ratio">
                  <Select value={ratio} onChange={(e) => setRatio(e.target.value)}>
                    <option>9:16</option>
                    <option>16:9</option>
                    <option>1:1</option>
                    <option>4:5</option>
                    <option>3:4</option>
                  </Select>
                </Field>
              )}
              {(active === "image" || active === "video") && (
                <Field label="Style">
                  <Select value={style} onChange={(e) => setStyle(e.target.value)}>
                    <option>Realistic Cinematic</option>
                    <option>Ultra Realistic 8K</option>
                    <option>Editorial Premium</option>
                    <option>Product Commercial</option>
                    <option>UGC Natural</option>
                  </Select>
                </Field>
              )}
              {(active === "video" || active === "lipsync") && (
                <Field label="Duration">
                  <Select value={duration} onChange={(e) => setDuration(e.target.value)}>
                    <option>5 detik</option>
                    <option>10 detik</option>
                    <option>15 detik</option>
                    <option>21 detik</option>
                    <option>30 detik</option>
                  </Select>
                </Field>
              )}
            </div>
          )}

          {active === "voice" && (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="Voice Style">
                <Select value={voice} onChange={(e) => setVoice(e.target.value)}>
                  <option>Natural Indonesia</option>
                  <option>Female Soft</option>
                  <option>Male Deep</option>
                  <option>Cepat Enerjik</option>
                  <option>Pelan Cinematic</option>
                </Select>
              </Field>
              <Field label="Browser Preview">
                <AppButton onClick={speak} variant="soft">
                  <Volume2 size={16} /> Play Voice
                </AppButton>
              </Field>
            </div>
          )}

          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <AppButton type="submit" disabled={loading || (active === "motion" ? !referenceVideoFile : !prompt.trim())}>
              {loading ? <Loader2 className="animate-spin" size={17} /> : <Wand2 size={17} />} Generate
            </AppButton>
            <AppButton onClick={fillSample} variant="soft">
              <RefreshCw size={16} /> Sample
            </AppButton>
            <AppButton onClick={clearForm} variant="ghost">
              <Trash2 size={16} /> Reset
            </AppButton>
          </div>
        </form>

        <div className="space-y-5">
          <OutputCard result={result} onCopy={copyResult} />
          {!result && (
            <div className="grid min-h-[360px] place-items-center rounded-[30px] border border-white/10 bg-white/[.03] p-6 text-center">
              <div>
                <Upload className="mx-auto text-red-300" size={48} />
                <h3 className="mt-4 text-2xl font-black">Output Preview</h3>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-white/45">Isi prompt lalu klik Generate. Hasil demo akan muncul di sini dan otomatis masuk ke History.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </ToolShell>
  );
}

function ApiChecker({ state, setState }) {
  const [testKey, setTestKey] = useState(state.apiKey || "");
  const [checking, setChecking] = useState(false);
  const [status, setStatus] = useState(null);

  useEffect(() => setTestKey(state.apiKey || ""), [state.apiKey]);

  function check() {
    setChecking(true);
    window.setTimeout(() => {
      const trimmed = testKey.trim();
      const valid = trimmed.length >= 12 && !trimmed.includes(" ");
      setStatus({
        valid,
        message: valid
          ? "Format API key terlihat valid untuk demo lokal. Koneksi eksternal belum dijalankan dari canvas."
          : "API key terlalu pendek atau mengandung spasi. Masukkan key yang lebih lengkap.",
      });
      setChecking(false);
    }, 550);
  }

  function save() {
    const next = { ...state, apiKey: testKey.trim() };
    setState(next);
    safeSave(next);
    setStatus({ valid: Boolean(testKey.trim()), message: testKey.trim() ? "API key disimpan ke browser lokal." : "API key dikosongkan." });
  }

  return (
    <ToolShell active="checker">
      <div className="grid gap-5 lg:grid-cols-[.95fr_1.05fr]">
        <div className="rounded-[30px] border border-white/10 bg-white/[.035] p-5">
          <Field label="API Key">
            <TextInput value={testKey} onChange={(e) => setTestKey(e.target.value)} type="password" placeholder="Tempel API key..." />
          </Field>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <AppButton onClick={check} disabled={checking}>
              {checking ? <Loader2 className="animate-spin" size={17} /> : <ShieldCheck size={17} />} Check
            </AppButton>
            <AppButton onClick={save} variant="soft"><Save size={16} /> Save</AppButton>
          </div>
        </div>

        <div className={`rounded-[30px] border p-5 ${status?.valid ? "border-emerald-400/25 bg-emerald-500/10" : "border-red-400/20 bg-red-500/10"}`}>
          <div className="flex items-start gap-4">
            <div className="grid h-14 w-14 place-items-center rounded-2xl bg-black/35 ring-1 ring-white/10">
              {status?.valid ? <CheckCircle2 className="text-emerald-300" /> : <KeyRound className="text-red-300" />}
            </div>
            <div>
              <h3 className="text-2xl font-black">{status ? (status.valid ? "API Key OK" : "Perlu Dicek") : "Belum Dicek"}</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/58">{status ? status.message : "Klik Check untuk memvalidasi format key. Di canvas ini validasi bersifat lokal/demo."}</p>
            </div>
          </div>
        </div>
      </div>
    </ToolShell>
  );
}

function HistoryPage({ state, setState }) {
  function clearHistory() {
    const next = { ...state, history: [], generated: 0 };
    setState(next);
    safeSave(next);
  }

  function copyItem(item) {
    navigator.clipboard?.writeText(`${item.title}\n${item.prompt}`);
  }

  return (
    <ToolShell active="history">
      <div className="mb-5 flex justify-end">
        <AppButton onClick={clearHistory} variant="soft"><Trash2 size={16} /> Hapus History</AppButton>
      </div>
      {state.history.length === 0 ? (
        <div className="grid min-h-[360px] place-items-center rounded-[30px] border border-white/10 bg-white/[.03] p-6 text-center">
          <div>
            <History className="mx-auto text-red-300" size={52} />
            <h3 className="mt-4 text-2xl font-black">History masih kosong</h3>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-white/45">Gunakan salah satu generator untuk membuat output demo, lalu riwayatnya akan muncul di sini.</p>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {state.history.map((item) => {
            const Icon = item.icon || FileVideo;
            return (
              <div key={item.id} className="rounded-[28px] border border-white/10 bg-white/[.035] p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex gap-3">
                    <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-red-500/12 text-red-300 ring-1 ring-red-400/20"><Icon size={22} /></div>
                    <div>
                      <h3 className="font-black">{item.title}</h3>
                      <p className="mt-1 text-xs text-white/35">{item.id} • {item.time}</p>
                    </div>
                  </div>
                  <button onClick={() => copyItem(item)} className="rounded-xl border border-white/10 bg-black/30 p-2 text-white/50 hover:text-white"><Copy size={16} /></button>
                </div>
                <p className="mt-4 line-clamp-5 whitespace-pre-wrap text-sm leading-relaxed text-white/55">{item.prompt}</p>
              </div>
            );
          })}
        </div>
      )}
    </ToolShell>
  );
}

function MainContent({ active, setActive, state, setState }) {
  if (active === "home") {
    return (
      <>
        <Hero setActive={setActive} state={state} />
        <div className="my-5 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.035] py-3">
          <motion.div animate={{ x: [0, -640] }} transition={{ duration: 22, repeat: Infinity, ease: "linear" }} className="whitespace-nowrap text-xs font-bold uppercase tracking-[0.18em] text-white/35">
            {"Dibuat untuk creative workflow Mumu Core • Hasil demo berjalan lokal di canvas • Simpan API key sebelum integrasi API eksternal   •   ".repeat(8)}
          </motion.div>
        </div>
        <FeatureGrid setActive={setActive} />
        <footer className="mt-7 flex flex-col gap-3 rounded-[26px] border border-white/10 bg-black/35 p-4 text-sm text-white/45 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2"><Settings size={17} className="text-red-300" /> Semua menu aktif sebagai demo lokal. Untuk API asli, endpoint perlu ditambahkan.</div>
          <a className="font-black uppercase tracking-[0.18em] text-red-200/70" href="#">Follow Facebook</a>
        </footer>
      </>
    );
  }
  if (active === "checker") return <ApiChecker state={state} setState={setState} />;
  if (active === "history") return <HistoryPage state={state} setState={setState} />;
  return <GeneratorForm active={active} state={state} setState={setState} />;
}

export default function MumuCorePreview() {
  const [state, setState] = useState(defaultState);
  const [active, setActive] = useState("home");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setState(safeLoad());
  }, []);

  const bg = useMemo(
    () => "bg-[radial-gradient(circle_at_70%_0%,rgba(239,68,68,.18),transparent_35%),radial-gradient(circle_at_20%_90%,rgba(127,29,29,.22),transparent_32%)]",
    []
  );

  return (
    <div className="min-h-screen bg-[#050505] text-white">
      <div className={`fixed inset-0 ${bg}`} />
      <div className="fixed inset-0 pointer-events-none opacity-[.045] [background-image:linear-gradient(to_right,#fff_1px,transparent_1px),linear-gradient(to_bottom,#fff_1px,transparent_1px)] [background-size:42px_42px]" />
      <div className="relative flex min-h-screen">
        <Sidebar active={active} setActive={setActive} open={open} close={() => setOpen(false)} state={state} setState={setState} />
        {open && <button className="fixed inset-0 z-30 bg-black/60 lg:hidden" onClick={() => setOpen(false)} />}
        <main className="relative flex-1 p-4 sm:p-6 lg:p-8">
          <Header active={active} setOpen={setOpen} />
          <MainContent active={active} setActive={setActive} state={state} setState={setState} />
        </main>
      </div>
    </div>
  );
}
