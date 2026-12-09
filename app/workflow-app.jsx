"use client";

import { useEffect, useMemo, useState } from "react";
import { apiRequest, downloadCsv } from "./lib/api";

const icons = {
  dashboard: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="5" rx="1.5" /><rect x="14" y="12" width="7" height="9" rx="1.5" /><rect x="3" y="13" width="7" height="8" rx="1.5" /></>,
  users: <><circle cx="9" cy="8" r="3" /><path d="M3 20v-1a6 6 0 0 1 12 0v1M16 5.5a3 3 0 0 1 0 5.8M18 14a5 5 0 0 1 3 4.6V20" /></>,
  vehicle: <><path d="m5 11 1.5-4.5A2 2 0 0 1 8.4 5h7.2a2 2 0 0 1 1.9 1.5L19 11" /><path d="M3 11h18v7H3zM6 18v2m12-2v2" /></>,
  capacity: <><rect x="3" y="3" width="18" height="18" rx="3" /><path d="M12 7v10M8.5 9.5h7a2 2 0 0 1 0 4h-7" /></>,
  activity: <><rect x="4" y="3" width="16" height="18" rx="2.5" /><path d="M8 8h8M8 12h8M8 16h4" /></>,
  reports: <><path d="M4 19V5M4 19h17" /><path d="m7 15 4-4 3 2 6-7" /></>,
  entry: <><path d="M4 12h14M12 6l6 6-6 6M20 5v14" /></>,
  exit: <><path d="M20 12H6m6-6-6 6 6 6M4 5v14" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
  eye: <><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" /></>,
  eyeOff: <><path d="m3 3 18 18M10.6 10.6a2 2 0 0 0 2.8 2.8" /><path d="M9.9 5.2A10.7 10.7 0 0 1 12 5c6.4 0 10 7 10 7a15.7 15.7 0 0 1-3.1 3.8M6.2 6.2C3.5 8 2 12 2 12s3.6 7 10 7a10.5 10.5 0 0 0 4-.8" /></>,
  chevron: <path d="m9 18 6-6-6-6" />,
  down: <path d="m7 10 5 5 5-5" />,
  plus: <path d="M12 5v14M5 12h14" />,
  download: <><path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4" /></>,
  logout: <><path d="M10 17l5-5-5-5M15 12H3" /><path d="M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7" /></>,
  menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
  close: <><path d="m18 6-12 12M6 6l12 12" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  check: <path d="m5 12 4 4L19 6" />,
  print: <><path d="M7 8V3h10v5M7 17H5a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" /><path d="M7 14h10v7H7zM17 11h.01" /></>,
  car: <><path d="m5 11 1.5-4.5A2 2 0 0 1 8.4 5h7.2a2 2 0 0 1 1.9 1.5L19 11" /><path d="M3 11h18v7H3zM6 18v2m12-2v2" /></>,
  warning: <><path d="m10.3 3.9-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3.1l-8-14a2 2 0 0 0-3.4 0Z" /><path d="M12 9v4m0 4h.01" /></>,
};

function Icon({ name, size = 18 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icons[name]}</svg>;
}

function PasswordField({ value, onChange, autoComplete, placeholder, required, minLength }) {
  const [visible, setVisible] = useState(false);

  return <span className="password-input-wrap">
    <input
      type={visible ? "text" : "password"}
      autoComplete={autoComplete}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      required={required}
      minLength={minLength}
    />
    <button
      className="password-toggle"
      type="button"
      onClick={() => setVisible((current) => !current)}
      aria-label={visible ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
      aria-pressed={visible}
    >
      <Icon name={visible ? "eyeOff" : "eye"} size={18} />
    </button>
  </span>;
}

const roles = [
  { id: "PETUGAS_MASUK", title: "Petugas masuk", description: "Input kendaraan & cetak tiket", icon: "entry" },
  { id: "PETUGAS_KELUAR", title: "Petugas keluar", description: "Cek tarif & konfirmasi bayar", icon: "exit" },
  { id: "ADMIN", title: "Admin", description: "Kelola sistem & operasional", icon: "dashboard" },
  { id: "OWNER", title: "Owner", description: "Laporan & ringkasan usaha", icon: "reports" },
];

const navigation = {
  ADMIN: [
    { id: "Dashboard", label: "Ringkasan", icon: "dashboard" },
    { id: "Users", label: "Data petugas", icon: "users" },
    { id: "Tariffs", label: "Tarif kendaraan", icon: "vehicle" },
    { id: "Capacity", label: "Kapasitas parkir", icon: "capacity" },
    { id: "Activity", label: "Aktivitas parkir", icon: "activity" },
    { id: "Reports", label: "Laporan", icon: "reports" },
  ],
  OWNER: [
    { id: "Dashboard", label: "Ringkasan", icon: "dashboard" },
    { id: "Reports", label: "Rekap laporan", icon: "reports" },
  ],
  PETUGAS_MASUK: [{ id: "Gate", label: "Gerbang masuk", icon: "entry" }],
  PETUGAS_KELUAR: [{ id: "Gate", label: "Gerbang keluar", icon: "exit" }],
};

const roleNames = {
  ADMIN: "Administrator",
  OWNER: "Owner",
  PETUGAS_MASUK: "Petugas gerbang masuk",
  PETUGAS_KELUAR: "Petugas gerbang keluar",
};

const currency = (amount = 0) => `Rp ${Number(amount || 0).toLocaleString("id-ID")}`;
const formatIntegerInput = (value) => {
  const digits = String(value ?? "").replace(/\D/g, "");
  return digits ? Number(digits).toLocaleString("id-ID") : "";
};
const dateTime = (value) => value ? new Date(value).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" }) : "—";
const formatRole = (role) => roleNames[role] || role;

function useResource(token, path, refreshKey = 0) {
  const [resource, setResource] = useState({ loading: Boolean(path), data: null, error: "" });
  useEffect(() => {
    if (!path) {
      setResource({ loading: false, data: null, error: "" });
      return undefined;
    }
    const controller = new AbortController();
    setResource((current) => ({ loading: true, data: current.data, error: "" }));
    apiRequest(path, { token, signal: controller.signal })
      .then((data) => setResource({ loading: false, data, error: "" }))
      .catch((error) => {
        if (error.name !== "AbortError") setResource({ loading: false, data: null, error: error.message });
      });
    return () => controller.abort();
  }, [path, refreshKey, token]);
  return resource;
}

function Brand({ compact = false }) {
  return <div className={`brand ${compact ? "brand-compact" : ""}`}>
    <div className="brand-mark"><span /><span /><span /></div>
    <div><strong>TEMPARK</strong><small>MANAJEMEN PARKIR</small></div>
  </div>;
}

function LoginScreen({ onLogin }) {
  const [expectedRole, setExpectedRole] = useState("PETUGAS_MASUK");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const selectedRole = roles.find((role) => role.id === expectedRole);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const result = await apiRequest("/auth/login", { method: "POST", body: { username: username.trim(), password } });
      const session = result?.data;
      if (!session?.token || !session?.user?.role) throw new Error("Respons login tidak berisi sesi pengguna yang valid.");
      if (session.user.role !== expectedRole) {
        throw new Error(`Akun ini terdaftar sebagai ${formatRole(session.user.role)}. Pilih peran tersebut lalu masuk kembali.`);
      }
      onLogin(session);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  return <main className="login-shell">
    <section className="login-main">
      <div className="login-card">
        <div className="login-card-heading"><div className="panel-kicker">SELAMAT DATANG DI TEMPARK</div><h2>Masuk untuk melanjutkan</h2><p>Pilih peran untuk membuka ruang kerja yang sesuai.</p></div>
        <div className="role-picker">{roles.map((role) => <button key={role.id} type="button" className={`role-option ${expectedRole === role.id ? "role-option-active" : ""}`} onClick={() => { setExpectedRole(role.id); setError(""); }}><span className="role-icon"><Icon name={role.icon} size={16} /></span><span className="role-copy"><strong>{role.title}</strong><small>{role.description}</small></span><i className="role-radio" /></button>)}</div>
        <form className="login-form" onSubmit={submit}>
          <label className="form-label">NAMA PENGGUNA<input autoComplete="username" value={username} onChange={(event) => setUsername(event.target.value)} placeholder="Masukkan nama pengguna" required /></label>
          <label className="form-label">KATA SANDI<PasswordField autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Masukkan kata sandi" required /></label>
          {error && <InlineError>{error}</InlineError>}
          <button className="button button-primary login-submit" disabled={loading}>{loading ? <><span className="button-spinner" />Sedang masuk…</> : <>Lanjut sebagai {selectedRole?.title}<Icon name="chevron" size={16} /></>}</button>
        </form>
        <p className="login-note">Kredensial diverifikasi oleh server TemPark.</p>
      </div>
    </section>
  </main>;
}

function Sidebar({ user, active, onNavigate, onLogout, open, onClose }) {
  const items = navigation[user.role] || [];
  return <>
    {open && <button className="sidebar-backdrop" onClick={onClose} aria-label="Tutup menu" />}
    <aside className={`sidebar workflow-sidebar ${open ? "sidebar-open" : ""}`}>
      <div className="workflow-brand-row"><Brand /><button className="icon-button sidebar-close" onClick={onClose} aria-label="Tutup menu"><Icon name="close" /></button></div>
      <div className="location-switch"><div className="location-symbol"><Icon name="capacity" size={17} /></div><div className="location-text"><span>LOKASI OPERASIONAL</span><strong>Central Garage</strong></div><Icon name="down" size={15} /></div>
      <nav className="nav-groups"><div className="nav-group"><div className="nav-label">{user.role === "OWNER" ? "Business" : user.role.startsWith("PETUGAS") ? "Shift workspace" : "Operasional"}</div>{items.map((item) => <button key={item.id} className={`nav-item ${active === item.id ? "nav-active" : ""}`} onClick={() => onNavigate(item.id)}><Icon name={item.icon} size={18} /><span>{item.label}</span></button>)}</div></nav>
      <div className="sidebar-bottom">
        <div className="sidebar-flow-note"><span className="flow-note-mark"><Icon name="check" size={14} /></span><div><strong>Alur kerja aktif</strong><span>{formatRole(user.role)}</span></div></div>
        <div className="profile-row"><div className="avatar">{(user.nama || user.username || "U").slice(0, 2).toUpperCase()}</div><div className="profile-meta"><strong>{user.nama || user.username}</strong><span>{formatRole(user.role)}</span></div></div>
        <button className="logout-button" onClick={onLogout}><Icon name="logout" size={17} />Keluar</button>
      </div>
    </aside>
  </>;
}

function Topbar({ user, title, onMenu }) {
  return <header className="topbar"><button className="icon-button mobile-menu" onClick={onMenu} aria-label="Buka navigasi"><Icon name="menu" /></button><div className="breadcrumb"><span>TemPark</span><Icon name="chevron" size={14} /><strong>{title}</strong></div><div className="topbar-right"><span className="today-label">{new Intl.DateTimeFormat("id-ID", { weekday: "short", day: "numeric", month: "short", year: "numeric" }).format(new Date())}</span><span className="topbar-separator" /><div className="topbar-user"><div className="avatar avatar-small">{(user.nama || user.username || "U").slice(0, 2).toUpperCase()}</div><div><strong>{user.nama || user.username}</strong><span>{formatRole(user.role)}</span></div></div></div></header>;
}

function PageHeading({ kicker = "CENTRAL GARAGE", title, description, actions }) {
  return <section className="page-intro workflow-page-intro"><div><div className="eyebrow"><i className="live-dot" />{kicker}</div><h1>{title}</h1><p>{description}</p></div>{actions && <div className="workflow-page-actions">{actions}</div>}</section>;
}

function Panel({ children, className = "" }) {
  return <section className={`panel workflow-panel ${className}`}>{children}</section>;
}

function Metric({ label, value, note, icon, tone = "" }) {
  return <article className="stat-card workflow-metric"><div className="stat-top"><span className={`stat-icon ${tone}`}><Icon name={icon} size={17} /></span><span className="metric-live"><i className="live-dot" />LIVE</span></div><strong className="metric-value">{value}</strong><span className="stat-label">{label}</span>{note && <span className="stat-note">{note}</span>}</article>;
}

function InlineError({ children }) {
  return <div className="inline-error"><Icon name="warning" size={16} /><span>{children}</span></div>;
}

function ErrorPanel({ error, onRetry }) {
  return <div className="resource-error"><span><Icon name="warning" size={19} /></span><strong>Data belum dapat dimuat</strong><p>{error}</p>{onRetry && <button className="button button-outline button-small" onClick={onRetry}>Coba lagi</button>}</div>;
}

function LoadingPanel({ label = "Memuat data operasional…" }) {
  return <div className="workflow-loading" aria-live="polite"><span className="button-spinner" />{label}</div>;
}

function useToast() {
  const [toast, setToast] = useState("");
  function showToast(message) {
    setToast(message);
    window.clearTimeout(window.temparkToastTimer);
    window.temparkToastTimer = window.setTimeout(() => setToast(""), 3200);
  }
  return { toast, showToast, clearToast: () => setToast("") };
}

function Toast({ message, onClose }) {
  if (!message) return null;
  return <div className="toast"><span className="toast-check"><Icon name="check" size={15} /></span>{message}<button onClick={onClose} aria-label="Tutup notifikasi"><Icon name="close" size={14} /></button></div>;
}

function ConfirmDialog({ title, message, open, loading, onCancel, onConfirm }) {
  if (!open) return null;
  return <div className="confirm-backdrop" onMouseDown={(event) => {
    if (event.target === event.currentTarget && !loading) onCancel();
  }}>
    <section className="confirm-dialog" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-message">
      <span className="confirm-icon"><Icon name="warning" size={20} /></span>
      <div className="panel-kicker">KONFIRMASI</div>
      <h2 id="confirm-title">{title}</h2>
      <p id="confirm-message">{message}</p>
      <div className="confirm-actions">
        <button type="button" className="button button-outline" onClick={onCancel} disabled={loading}>Batal</button>
        <button type="button" className="button button-danger" onClick={onConfirm} disabled={loading}>
          {loading ? <><span className="button-spinner" />Menghapus…</> : "Hapus"}
        </button>
      </div>
    </section>
  </div>;
}

function CapacitySummary({ capacity }) {
  const total = Number(capacity?.totalSlot || 0);
  const occupied = Number(capacity?.slotTerisi || 0);
  const available = Number(capacity?.slotTersedia ?? Math.max(0, total - occupied));
  const percent = total ? Math.round((occupied / total) * 100) : 0;
  return <Panel className="capacity-summary-panel"><div className="panel-heading"><div><div className="panel-kicker">STATUS KAPASITAS</div><h2>Ketersediaan parkir</h2></div><span className="capacity-live"><i className="live-dot" />Data server</span></div><div className="capacity-stats"><div><strong>{total}</strong><span>Total slot</span></div><div><strong>{available}</strong><span>Tersedia</span></div><div><strong>{occupied}</strong><span>Terisi</span></div></div><div className="occupancy-track"><span style={{ width: `${Math.min(100, percent)}%` }} /></div><div className="capacity-summary-foot"><span>{percent}% kapasitas terisi</span><span>{available === 0 ? "Kapasitas penuh" : `${available} slot dapat digunakan`}</span></div></Panel>;
}

function AdminDashboard({ data, onNavigate }) {
  const capacity = data?.kapasitas;
  return <>
    <PageHeading title="Ringkasan operasional" description="Pantau kapasitas, petugas, dan aktivitas parkir hari ini." />
    <div className="stats-grid workflow-stats">
      <Metric label="Total petugas" value={data ? data.totalPetugas : "—"} note="Akun terdaftar" icon="users" />
      <Metric label="Total slot" value={capacity ? capacity.totalSlot : "—"} note="Kapasitas terpasang" icon="capacity" />
      <Metric label="Slot tersedia" value={capacity ? capacity.slotTersedia : "—"} note={capacity ? `${capacity.okupansiPersen}% okupansi` : "Menunggu data"} icon="check" tone="sage" />
      <Metric label="Kendaraan aktif" value={data ? data.totalKendaraanAktif : "—"} note="Sedang berada di area" icon="vehicle" tone="amber" />
      <Metric label="Pendapatan hari ini" value={data ? currency(data.pendapatanHariIni) : "—"} note={`${data?.totalTransaksiHariIni ?? "—"} kendaraan masuk hari ini`} icon="reports" tone="sage" />
    </div>
    <div className="dashboard-middle workflow-middle"><CapacitySummary capacity={capacity} /><Panel className="flow-overview-panel"><div className="panel-kicker">ACTIVITY DIAGRAM</div><h2>Kontrol operasional</h2><p>Kelola setiap langkah dari data petugas hingga kendaraan keluar.</p><div className="workflow-steps"><button onClick={() => onNavigate("Users")}><span>01</span><i><Icon name="users" /></i><span>Data petugas</span><Icon name="chevron" size={14} /></button><button onClick={() => onNavigate("Tariffs")}><span>02</span><i><Icon name="vehicle" /></i><span>Tarif kendaraan</span><Icon name="chevron" size={14} /></button><button onClick={() => onNavigate("Capacity")}><span>03</span><i><Icon name="capacity" /></i><span>Kapasitas parkir</span><Icon name="chevron" size={14} /></button><button onClick={() => onNavigate("Activity")}><span>04</span><i><Icon name="activity" /></i><span>Aktivitas masuk / keluar</span><Icon name="chevron" size={14} /></button></div></Panel></div>
    <Panel className="diagram-note-panel"><span className="flow-note-mark"><Icon name="check" size={15} /></span><div><strong>Kontrol berbasis peran aktif</strong><p>Petugas masuk membuat tiket dan mengurangi slot tersedia. Petugas keluar menghitung biaya, mengonfirmasi pembayaran, lalu sistem mencatat kendaraan keluar.</p></div><button className="text-link" onClick={() => onNavigate("Activity")}>Lihat aktivitas <Icon name="chevron" size={14} /></button></Panel>
  </>;
}

function OwnerDashboard({ data, onNavigate }) {
  const capacity = data?.statusKapasitas;
  const today = data?.hariIni;
  const month = data?.bulanIni;
  return <>
    <PageHeading kicker="OWNER OVERVIEW" title="Ringkasan usaha" description="Pantau pendapatan, transaksi, dan okupansi parkir." actions={<button className="button button-outline" onClick={() => onNavigate("Reports")}><Icon name="reports" size={16} />Buka laporan</button>} />
    <div className="stats-grid workflow-stats owner-stats"><Metric label="Pendapatan hari ini" value={today ? currency(today.totalPendapatan) : "—"} note={`${today?.totalTransaksiSelesai ?? "—"} transaksi selesai`} icon="reports" tone="sage" /><Metric label="Pendapatan bulan ini" value={month ? currency(month.totalPendapatan) : "—"} note={`${month?.totalTransaksiSelesai ?? "—"} transaksi selesai`} icon="reports" /><Metric label="Kendaraan masuk bulan ini" value={month ? month.totalKendaraanMasuk : "—"} note="Semua status transaksi" icon="vehicle" tone="amber" /><Metric label="Kendaraan sedang parkir" value={data ? data.kendaraanSedangParkir : "—"} note="Transaksi masih aktif" icon="activity" /><Metric label="Okupansi saat ini" value={capacity ? `${capacity.okupansiPersen}%` : "—"} note={capacity ? `${capacity.slotTerisi} dari ${capacity.totalSlot} slot` : "Menunggu data"} icon="capacity" tone="sage" /></div>
    <div className="dashboard-middle workflow-middle"><CapacitySummary capacity={capacity} /><Panel className="flow-overview-panel owner-overview-panel"><div className="panel-kicker">LAPORAN USAHA</div><h2>Ringkasan periode</h2><p>Filter aktivitas untuk melihat kendaraan, transaksi, dan pendapatan pada periode tertentu.</p><div className="report-preview"><div><span>Transaksi selesai</span><strong>{today?.totalTransaksiSelesai ?? "—"}</strong></div><div><span>Rata-rata bulan ini</span><strong>{month && month.totalTransaksiSelesai ? currency(Math.round(month.totalPendapatan / month.totalTransaksiSelesai)) : "—"}</strong></div></div><button className="button button-primary button-small" onClick={() => onNavigate("Reports")}>Lihat rekap laporan <Icon name="chevron" size={15} /></button></Panel></div>
  </>;
}

function EntryWorkspace({ token, onToast, refreshKey, onRefresh }) {
  const resource = useResource(token, "/parkir/petugas-masuk/dashboard", refreshKey);
  const [plate, setPlate] = useState("");
  const [vehicleType, setVehicleType] = useState("");
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState("");
  const [ticket, setTicket] = useState(null);
  const data = resource.data;
  const rates = data?.daftarTarif || [];
  useEffect(() => {
    if (rates.length && !rates.some((item) => item.jenisKendaraan === vehicleType)) setVehicleType(rates[0].jenisKendaraan);
  }, [rates, vehicleType]);

  async function submit(event) {
    event.preventDefault();
    setActionError("");
    setSaving(true);
    try {
      const result = await apiRequest("/parkir/masuk", { token, method: "POST", body: { platNomor: plate.trim().toUpperCase(), jenisKendaraan: vehicleType } });
      if (!result?.data?.noTiket) throw new Error("Kendaraan masuk, tetapi nomor tiket tidak ditemukan pada respons server.");
      setTicket(result);
      setPlate("");
      onToast("Kendaraan tercatat. Serahkan tiket dan buka palang secara manual.");
      onRefresh();
    } catch (error) {
      setActionError(error.message);
    } finally {
      setSaving(false);
    }
  }

  return <>
    <PageHeading kicker="SHIFT · GERBANG MASUK" title="Pencatatan kendaraan" description="Validasi kendaraan, catat nomor polisi, lalu buat tiket parkir." />
    {resource.loading && !data ? <LoadingPanel label="Memuat kapasitas dan tarif kendaraan…" /> : resource.error ? <ErrorPanel error={resource.error} onRetry={onRefresh} /> : <>
      <div className="stats-grid workflow-stats gate-stats"><Metric label="Kapasitas total" value={data?.kapasitas?.totalSlot ?? "—"} note="Slot parkir" icon="capacity" /><Metric label="Slot tersedia" value={data?.kapasitas?.slotTersedia ?? "—"} note={data?.kapasitas?.isPenuh ? "Kapasitas penuh" : "Siap menerima kendaraan"} icon="check" tone="sage" /><Metric label="Kendaraan masuk hari ini" value={data?.totalMasukHariIni ?? "—"} note="Sejak pergantian hari" icon="entry" /></div>
      <div className="gate-layout"><Panel className="gate-form-panel"><div className="panel-heading"><div><div className="panel-kicker">LANGKAH 01 · INPUT KENDARAAN</div><h2>Catat kendaraan masuk</h2></div><span className="step-number">01</span></div><p className="panel-description">Masukkan plat nomor dan jenis kendaraan. Sistem akan memvalidasi tarif dan ketersediaan slot sebelum menerbitkan tiket.</p><form className="workflow-form" onSubmit={submit}><label className="form-label">NOMOR PLAT<input value={plate} onChange={(event) => setPlate(event.target.value.toUpperCase())} placeholder="Contoh: B 1234 ABC" required maxLength={16} /></label><label className="form-label">JENIS KENDARAAN<select value={vehicleType} onChange={(event) => setVehicleType(event.target.value)} required disabled={!rates.length}><option value="" disabled>Pilih jenis kendaraan</option>{rates.map((rate) => <option value={rate.jenisKendaraan} key={rate.id}>{rate.jenisKendaraan} · {currency(rate.tarifPerJam)}/jam</option>)}</select></label>{!rates.length && <InlineError>Tarif kendaraan belum tersedia. Hubungi admin untuk menambahkan tarif.</InlineError>}{actionError && <InlineError>{actionError}</InlineError>}<button className="button button-primary workflow-submit" disabled={saving || !rates.length || data?.kapasitas?.isPenuh}>{saving ? <><span className="button-spinner" />Memproses…</> : <><Icon name="plus" size={16} />Catat & buat tiket</>}</button>{data?.kapasitas?.isPenuh && <p className="form-hint danger-hint">Slot penuh. Kendaraan baru tidak dapat masuk.</p>}</form></Panel>
        <div className="gate-side-column"><CapacitySummary capacity={data?.kapasitas} /><Panel className="rate-panel"><div className="panel-kicker">TARIF BERLAKU</div><h2>Tarif kendaraan</h2>{rates.length ? <div className="rate-list">{rates.map((rate) => <div key={rate.id}><span>{rate.jenisKendaraan}</span><strong>{currency(rate.tarifPerJam)}<small> / jam</small></strong></div>)}</div> : <p className="form-hint">Belum ada data tarif dari server.</p>}</Panel></div></div>
      {ticket && <Panel className="ticket-result"><div className="ticket-result-head"><span className="ticket-success"><Icon name="check" size={17} /></span><div><div className="panel-kicker">TIKET BERHASIL DIBUAT</div><h2>{ticket.data.platNomor}</h2></div><button className="button button-outline button-small no-print" onClick={() => window.print()}><Icon name="print" size={15} />Cetak tiket</button></div><div className="ticket-data-grid"><div><span>Nomor tiket</span><strong className="ticket-code">{ticket.data.noTiket}</strong></div><div><span>Jenis kendaraan</span><strong>{ticket.data.jenisKendaraan}</strong></div><div><span>Waktu masuk</span><strong>{dateTime(ticket.data.waktuMasuk)}</strong></div><div><span>Slot tersedia</span><strong>{ticket.data.slotTersedia} / {ticket.data.totalSlot}</strong></div></div><div className="manual-action"><span className="manual-action-number">02</span><div><strong>Serahkan tiket, lalu buka palang secara manual</strong><span>{ticket.instruksiPetugas || "Berikan tiket kepada pengendara sebelum masuk."}</span></div><span className="manual-pill">TINDAKAN PETUGAS</span></div></Panel>}
      {data?.kendaraanTerbaru?.length > 0 && <Panel className="recent-entry-panel"><div className="panel-heading"><div><div className="panel-kicker">TRANSAKSI AKTIF</div><h2>Kendaraan terbaru masuk</h2></div><span className="capacity-live"><i className="live-dot" />{data.kendaraanTerbaru.length} terbaru</span></div><div className="table-scroll"><table className="data-table"><thead><tr><th>TIKET</th><th>NOMOR PLAT</th><th>JENIS</th><th>WAKTU MASUK</th><th>PETUGAS</th><th>STATUS</th></tr></thead><tbody>{data.kendaraanTerbaru.map((item) => <tr key={item.id}><td className="ticket-code">{item.noTiket}</td><td>{item.platNomor}</td><td>{item.jenisKendaraan}</td><td>{dateTime(item.waktuMasuk)}</td><td>{item.petugasMasuk?.nama || "—"}</td><td><StatusBadge status="MASUK" /></td></tr>)}</tbody></table></div></Panel>}
    </>}
  </>;
}

function ExitWorkspace({ token, onToast, refreshKey, onRefresh }) {
  const resource = useResource(token, "/parkir/petugas-keluar/dashboard", refreshKey);
  const [ticketNumber, setTicketNumber] = useState("");
  const [ticket, setTicket] = useState(null);
  const [receipt, setReceipt] = useState(null);
  const [amount, setAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("TUNAI");
  const [checking, setChecking] = useState(false);
  const [paying, setPaying] = useState(false);
  const [actionError, setActionError] = useState("");

  async function checkTicket(event) {
    event.preventDefault();
    setActionError("");
    setTicket(null);
    setReceipt(null);
    setChecking(true);
    try {
      const result = await apiRequest("/parkir/cek-tiket", { token, method: "POST", body: { noTiket: ticketNumber.trim().toUpperCase() } });
      setTicket(result);
      setAmount(String(result.totalTarif));
      onToast("Tiket valid. Sampaikan total tarif kepada pelanggan.");
    } catch (error) {
      setActionError(error.message);
    } finally {
      setChecking(false);
    }
  }

  async function confirmPayment(event) {
    event.preventDefault();
    setActionError("");
    if (!ticket) return;
    if (Number(amount) < Number(ticket.totalTarif)) {
      setActionError(`Nominal pembayaran kurang dari total ${currency(ticket.totalTarif)}.`);
      return;
    }
    setPaying(true);
    try {
      const result = await apiRequest("/parkir/bayar", { token, method: "POST", body: { noTiket: ticket.noTiket, nominalDibayar: Number(amount), metodePembayaran: paymentMethod } });
      if (!result?.struk) throw new Error("Pembayaran berhasil tetapi data struk tidak tersedia dari server.");
      setReceipt(result);
      setTicket(null);
      setTicketNumber("");
      onToast("Pembayaran dikonfirmasi. Cetak struk dan buka palang secara manual.");
      onRefresh();
    } catch (error) {
      setActionError(error.message);
    } finally {
      setPaying(false);
    }
  }

  return <>
    <PageHeading kicker="SHIFT · GERBANG KELUAR" title="Pemeriksaan & pembayaran" description="Validasi tiket, sampaikan tarif, konfirmasi pembayaran, lalu selesaikan kendaraan keluar." />
    {resource.loading && !resource.data ? <LoadingPanel label="Memuat kapasitas dan transaksi keluar…" /> : resource.error ? <ErrorPanel error={resource.error} onRetry={onRefresh} /> : <>
      <div className="stats-grid workflow-stats gate-stats"><Metric label="Kendaraan di dalam" value={resource.data?.kapasitas?.slotTerisi ?? "—"} note={`dari ${resource.data?.kapasitas?.totalSlot ?? "—"} slot`} icon="vehicle" /><Metric label="Kendaraan keluar hari ini" value={resource.data?.totalKeluarHariIni ?? "—"} note="Transaksi selesai" icon="exit" tone="sage" /><Metric label="Pendapatan hari ini" value={currency(resource.data?.totalPendapatanHariIni)} note="Pembayaran terkonfirmasi" icon="reports" tone="amber" /></div>
      <div className="gate-layout exit-gate-layout"><Panel className="gate-form-panel"><div className="panel-heading"><div><div className="panel-kicker">LANGKAH 01 · CEK TIKET</div><h2>Hitung biaya parkir</h2></div><span className="step-number">01</span></div><p className="panel-description">Masukkan nomor tiket untuk memeriksa kendaraan, durasi, dan tarif yang dihitung sistem.</p><form className="workflow-form ticket-lookup-form" onSubmit={checkTicket}><label className="form-label">NOMOR TIKET<input value={ticketNumber} onChange={(event) => setTicketNumber(event.target.value.toUpperCase())} placeholder="Contoh: TKT-20261114-4821" required /></label><button className="button button-primary workflow-submit" disabled={checking}>{checking ? <><span className="button-spinner" />Memeriksa…</> : <><Icon name="search" size={16} />Cek tiket & hitung tarif</>}</button></form>{actionError && <InlineError>{actionError}</InlineError>}
        {ticket && <div className="ticket-check-result"><div className="ticket-check-head"><span className="ticket-success"><Icon name="check" size={16} /></span><div><span className="panel-kicker">TIKET VALID</span><strong>{ticket.platNomor}</strong></div><span className="status-badge active">{ticket.jenisKendaraan}</span></div><div className="ticket-data-grid"><div><span>Nomor tiket</span><strong className="ticket-code">{ticket.noTiket}</strong></div><div><span>Waktu masuk</span><strong>{dateTime(ticket.waktuMasuk)}</strong></div><div><span>Durasi</span><strong>{ticket.durasiJam} jam · {ticket.durasiMenit} menit</strong></div><div><span>Tarif per jam</span><strong>{currency(ticket.tarifPerJam)}</strong></div></div>{ticket.isGracePeriod && <div className="grace-notice">Masa toleransi berlaku. Biaya parkir untuk tiket ini adalah Rp 0.</div>}<div className="total-due"><span>Total yang perlu disampaikan</span><strong>{currency(ticket.totalTarif)}</strong></div><p className="form-hint">{ticket.instruksiPetugas}</p></div>}
      </Panel>
        <Panel className="exit-process-panel"><div className="panel-kicker">ALUR KELUAR</div><h2>Konfirmasi sebelum palang dibuka</h2><div className="exit-steps"><div className="exit-step"><span className="exit-step-number">01</span><span className="exit-step-icon"><Icon name="search" /></span><div><strong>Cek tiket & tarif</strong><small>Pastikan plat dan durasi sesuai.</small></div></div><div className={`exit-step ${ticket || receipt ? "step-complete" : ""}`}><span className="exit-step-number">02</span><span className="exit-step-icon"><Icon name="check" /></span><div><strong>Konfirmasi pembayaran</strong><small>Catat nominal dan metode bayar.</small></div></div><div className={`exit-step ${receipt ? "step-complete" : ""}`}><span className="exit-step-number">03</span><span className="exit-step-icon"><Icon name="print" /></span><div><strong>Cetak struk & buka palang</strong><small>Tindakan manual oleh petugas.</small></div></div></div></Panel></div>
      {ticket && <Panel className="payment-panel"><div className="payment-header"><div><div className="panel-kicker">LANGKAH 02 · PEMBAYARAN</div><h2>Konfirmasi pembayaran</h2></div><div className="amount-due"><span>Total tarif</span><strong>{currency(ticket.totalTarif)}</strong></div></div><form className="payment-form" onSubmit={confirmPayment}><label className="form-label">NOMINAL DIBAYAR<input type="number" min={ticket.totalTarif} step="1" value={amount} onChange={(event) => setAmount(event.target.value)} required /></label><label className="form-label">METODE PEMBAYARAN<select value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value)}><option value="TUNAI">Tunai</option><option value="QRIS">QRIS</option><option value="KARTU">Kartu</option><option value="TRANSFER">Transfer</option></select></label><div className="payment-change"><span>Perkiraan kembalian</span><strong>{currency(Math.max(0, Number(amount || 0) - Number(ticket.totalTarif)))}</strong></div><button className="button button-primary payment-submit" disabled={paying}>{paying ? <><span className="button-spinner" />Menyimpan pembayaran…</> : <><Icon name="check" size={16} />Konfirmasi pembayaran</>}</button></form></Panel>}
      {receipt && <Receipt result={receipt} onPrint={() => window.print()} />}
      {resource.data?.transaksiTerakhirSelesai?.length > 0 && <Panel className="recent-entry-panel"><div className="panel-heading"><div><div className="panel-kicker">PEMBAYARAN TERVERIFIKASI</div><h2>Transaksi keluar terakhir</h2></div></div><div className="table-scroll"><table className="data-table"><thead><tr><th>TIKET</th><th>NOMOR PLAT</th><th>WAKTU KELUAR</th><th>TARIF</th><th>PETUGAS KELUAR</th><th>STATUS</th></tr></thead><tbody>{resource.data.transaksiTerakhirSelesai.map((item) => <tr key={item.id}><td className="ticket-code">{item.noTiket}</td><td>{item.platNomor}</td><td>{dateTime(item.waktuKeluar)}</td><td>{currency(item.totalTarif)}</td><td>{item.petugasKeluar?.nama || "—"}</td><td><StatusBadge status="SELESAI" /></td></tr>)}</tbody></table></div></Panel>}
    </>}
  </>;
}

function Receipt({ result, onPrint }) {
  const receipt = result.struk;
  return <Panel className="receipt-panel print-area"><div className="receipt-heading"><span className="ticket-success"><Icon name="check" size={17} /></span><div><div className="panel-kicker">LANGKAH 03 · TRANSAKSI SELESAI</div><h2>Pembayaran berhasil</h2></div><button className="button button-outline button-small no-print" onClick={onPrint}><Icon name="print" size={15} />Cetak struk</button></div><div className="receipt-summary"><strong>{receipt.platNomor}</strong><span>{receipt.noTiket} · {receipt.jenisKendaraan}</span></div><div className="ticket-data-grid"><div><span>Waktu masuk</span><strong>{dateTime(receipt.waktuMasuk)}</strong></div><div><span>Waktu keluar</span><strong>{dateTime(receipt.waktuKeluar)}</strong></div><div><span>Durasi parkir</span><strong>{receipt.durasi}</strong></div><div><span>Metode pembayaran</span><strong>{receipt.metodePembayaran}</strong></div><div><span>Total tarif</span><strong>{currency(receipt.totalTarif)}</strong></div><div><span>Dibayar · kembalian</span><strong>{currency(receipt.nominalDibayar)} · {currency(receipt.kembalian)}</strong></div></div><div className="manual-action"><span className="manual-action-number">04</span><div><strong>Cetak struk dan buka palang secara manual</strong><span>{result.instruksiPetugas}</span></div><span className="manual-pill">TINDAKAN PETUGAS</span></div><details className="thermal-details"><summary>Lihat format struk printer thermal</summary><pre>{result.thermalStrukText}</pre></details></Panel>;
}

function AdminUsersPage({ token, onToast }) {
  const [refresh, setRefresh] = useState(0);
  const resource = useResource(token, "/admin/users", refresh);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ nama: "", username: "", password: "", role: "PETUGAS_MASUK" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  function openCreate() {
    setEditing(null);
    setForm({ nama: "", username: "", password: "", role: "PETUGAS_MASUK" });
    setError("");
    setFormOpen(true);
  }
  function openEdit(user) {
    setEditing(user);
    setForm({ nama: user.nama, username: user.username, password: "", role: user.role });
    setError("");
    setFormOpen(true);
  }
  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    const body = editing
      ? { nama: form.nama, role: form.role, ...(form.password ? { password: form.password } : {}) }
      : { ...form };
    try {
      await apiRequest(editing ? `/admin/users/${editing.id}` : "/admin/users", { token, method: editing ? "PUT" : "POST", body });
      setFormOpen(false);
      setRefresh((value) => value + 1);
      onToast(editing ? "Data petugas diperbarui." : "Akun petugas berhasil dibuat.");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }
  function remove(user) {
    setDeleteTarget(user);
  }
  async function confirmRemove() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiRequest(`/admin/users/${deleteTarget.id}`, { token, method: "DELETE" });
      setRefresh((value) => value + 1);
      setDeleteTarget(null);
      onToast("Akun petugas berhasil dihapus.");
    } catch (requestError) {
      onToast(requestError.message);
    } finally {
      setDeleting(false);
    }
  }
  return <>
    <PageHeading title="Data petugas" description="Kelola akun dan hak akses untuk setiap swimlane." actions={<button className="button button-primary button-small" onClick={openCreate}><Icon name="plus" size={15} />Tambah petugas</button>} />
    <ConfirmDialog open={Boolean(deleteTarget)} loading={deleting} title="Hapus akun petugas?" message={deleteTarget ? `Akun ${deleteTarget.nama} (${deleteTarget.username}) akan dihapus.` : ""} onCancel={() => setDeleteTarget(null)} onConfirm={confirmRemove} />
    {formOpen && <Panel className="editor-panel"><div className="panel-heading"><div><div className="panel-kicker">{editing ? "UBAH AKUN" : "AKUN BARU"}</div><h2>{editing ? "Perbarui data petugas" : "Buat akun petugas"}</h2></div><button className="icon-button" onClick={() => setFormOpen(false)} aria-label="Tutup form"><Icon name="close" /></button></div><form className="editor-form" onSubmit={submit}><label className="form-label">NAMA LENGKAP<input value={form.nama} onChange={(event) => setForm({ ...form, nama: event.target.value })} required /></label><label className="form-label">USERNAME<input value={form.username} disabled={Boolean(editing)} onChange={(event) => setForm({ ...form, username: event.target.value })} required /></label><label className="form-label">PERAN<select value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })}><option value="PETUGAS_MASUK">Petugas gerbang masuk</option><option value="PETUGAS_KELUAR">Petugas gerbang keluar</option><option value="ADMIN">Admin</option><option value="OWNER">Owner</option></select></label><label className="form-label">{editing ? "PASSWORD BARU (OPSIONAL)" : "PASSWORD"}<PasswordField minLength={6} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} required={!editing} autoComplete="new-password" /></label>{error && <InlineError>{error}</InlineError>}<div className="editor-actions"><button type="button" className="button button-outline button-small" onClick={() => setFormOpen(false)}>Batal</button><button className="button button-primary button-small" disabled={saving}>{saving ? "Menyimpan…" : editing ? "Simpan perubahan" : "Buat akun"}</button></div></form></Panel>}
    {resource.loading && !resource.data ? <LoadingPanel /> : resource.error ? <ErrorPanel error={resource.error} onRetry={() => setRefresh((value) => value + 1)} /> : <Panel className="data-panel"><div className="panel-heading"><div><div className="panel-kicker">MANAJEMEN AKUN</div><h2>Pengguna terdaftar <span className="heading-count">{resource.data?.length || 0}</span></h2></div></div><div className="table-scroll"><table className="data-table"><thead><tr><th>NAMA</th><th>USERNAME</th><th>PERAN</th><th>BERGABUNG</th><th /></tr></thead><tbody>{resource.data?.map((user) => <tr key={user.id}><td className="admin-name-cell"><span className="avatar table-avatar">{(user.nama || "U").slice(0, 2).toUpperCase()}</span><strong>{user.nama}</strong></td><td>{user.username}</td><td><span className="role-badge">{formatRole(user.role)}</span></td><td>{dateTime(user.createdAt)}</td><td><div className="row-actions"><button className="button button-outline button-small" onClick={() => openEdit(user)}>Ubah</button><button className="button button-danger button-small" onClick={() => remove(user)}>Hapus</button></div></td></tr>)}</tbody></table>{!resource.data?.length && <EmptyState title="Belum ada akun petugas" />}</div></Panel>}
  </>;
}

function AdminTariffsPage({ token, onToast }) {
  const [refresh, setRefresh] = useState(0);
  const resource = useResource(token, "/admin/tarif", refresh);
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  function openForm(tariff = null) {
    setForm(tariff ? { id: tariff.id, jenisKendaraan: tariff.jenisKendaraan, tarifPerJam: String(tariff.tarifPerJam) } : { id: null, jenisKendaraan: "", tarifPerJam: "" });
    setError("");
  }
  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    const editing = Boolean(form.id);
    try {
      await apiRequest(editing ? `/admin/tarif/${form.id}` : "/admin/tarif", { token, method: editing ? "PUT" : "POST", body: { jenisKendaraan: form.jenisKendaraan.trim().toUpperCase(), tarifPerJam: Number(form.tarifPerJam) } });
      setForm(null);
      setRefresh((value) => value + 1);
      onToast(editing ? "Tarif kendaraan diperbarui." : "Tarif kendaraan ditambahkan.");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }
  function remove(tariff) {
    setDeleteTarget(tariff);
  }
  async function confirmRemove() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiRequest(`/admin/tarif/${deleteTarget.id}`, { token, method: "DELETE" });
      setRefresh((value) => value + 1);
      setDeleteTarget(null);
      onToast("Tarif kendaraan dihapus.");
    } catch (requestError) {
      onToast(requestError.message);
    } finally {
      setDeleting(false);
    }
  }
  return <>
    <PageHeading title="Tarif kendaraan" description="Jenis kendaraan yang terdaftar dipakai untuk validasi saat gerbang masuk dan menghitung tarif keluar." actions={<button className="button button-primary button-small" onClick={() => openForm()}><Icon name="plus" size={15} />Tambah tarif</button>} />
    <ConfirmDialog open={Boolean(deleteTarget)} loading={deleting} title="Hapus tarif kendaraan?" message={deleteTarget ? `Tarif ${deleteTarget.jenisKendaraan} akan dihapus.` : ""} onCancel={() => setDeleteTarget(null)} onConfirm={confirmRemove} />
    {form && <Panel className="editor-panel"><div className="panel-heading"><div><div className="panel-kicker">{form.id ? "UBAH TARIF" : "TARIF BARU"}</div><h2>{form.id ? "Perbarui tarif kendaraan" : "Tambahkan jenis kendaraan"}</h2></div><button className="icon-button" onClick={() => setForm(null)} aria-label="Tutup form"><Icon name="close" /></button></div><form className="editor-form two-field-form" onSubmit={submit}><label className="form-label">JENIS KENDARAAN<input value={form.jenisKendaraan} onChange={(event) => setForm({ ...form, jenisKendaraan: event.target.value.toUpperCase() })} placeholder="MOTOR / MOBIL" required /></label><label className="form-label">TARIF PER JAM<input type="text" inputMode="numeric" autoComplete="off" aria-describedby="tariff-rate-hint" placeholder="Contoh: 67.000" value={formatIntegerInput(form.tarifPerJam)} onChange={(event) => setForm({ ...form, tarifPerJam: event.target.value.replace(/\D/g, "") })} required /><small className="form-hint tariff-input-hint" id="tariff-rate-hint">Masukkan nominal rupiah, contoh 67.000.</small></label>{error && <InlineError>{error}</InlineError>}<div className="editor-actions"><button type="button" className="button button-outline button-small" onClick={() => setForm(null)}>Batal</button><button className="button button-primary button-small" disabled={saving}>{saving ? "Menyimpan…" : "Simpan tarif"}</button></div></form></Panel>}
    {resource.loading && !resource.data ? <LoadingPanel /> : resource.error ? <ErrorPanel error={resource.error} onRetry={() => setRefresh((value) => value + 1)} /> : <div className="rate-management-grid">{resource.data?.map((item) => <Panel key={item.id} className="rate-management-card"><div className="rate-card-icon"><Icon name={item.jenisKendaraan.includes("MOTOR") ? "vehicle" : "car"} size={19} /></div><div className="panel-kicker">JENIS KENDARAAN</div><h2>{item.jenisKendaraan}</h2><div className="rate-management-price">{currency(item.tarifPerJam)}<span> / jam</span></div><div className="rate-card-actions"><button className="button button-outline button-small" onClick={() => openForm(item)}>Ubah tarif</button><button className="button button-danger button-small" onClick={() => remove(item)}>Hapus</button></div></Panel>)}{!resource.data?.length && <Panel className="data-panel"><EmptyState title="Tarif belum tersedia" description="Tambahkan tarif agar petugas dapat mencatat kendaraan masuk." /></Panel>}</div>}
  </>;
}

function CapacityPage({ token, onToast }) {
  const [refresh, setRefresh] = useState(0);
  const resource = useResource(token, "/admin/kapasitas", refresh);
  const [totalSlot, setTotalSlot] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => { if (resource.data) setTotalSlot(String(resource.data.totalSlot)); }, [resource.data]);
  async function submit(event) {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      await apiRequest("/admin/kapasitas", { token, method: "PUT", body: { totalSlot: Number(totalSlot) } });
      setRefresh((value) => value + 1);
      onToast("Kapasitas parkir berhasil diperbarui.");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }
  return <>
    <PageHeading title="Kapasitas parkir" description="Atur batas slot keseluruhan dan pantau jumlah kendaraan yang sedang berada di dalam." />
    {resource.loading && !resource.data ? <LoadingPanel /> : resource.error ? <ErrorPanel error={resource.error} onRetry={() => setRefresh((value) => value + 1)} /> : <div className="capacity-page-grid"><CapacitySummary capacity={resource.data} /><Panel className="capacity-edit-panel"><div className="panel-kicker">PENGATURAN KAPASITAS</div><h2>Ubah jumlah slot</h2><p className="panel-description">Jumlah slot baru tidak boleh lebih kecil dari kendaraan yang sedang parkir.</p><form className="capacity-form" onSubmit={submit}><label className="form-label">TOTAL SLOT PARKIR<input type="number" min={Math.max(1, Number(resource.data?.slotTerisi || 0))} value={totalSlot} onChange={(event) => setTotalSlot(event.target.value)} required /></label>{error && <InlineError>{error}</InlineError>}<button className="button button-primary" disabled={saving}>{saving ? "Menyimpan…" : "Simpan kapasitas"}</button></form></Panel><Panel className="capacity-explain-panel"><span className="flow-note-mark"><Icon name="warning" size={15} /></span><div><strong>Aturan kapasitas sistem</strong><p>Kapasitas baru tidak dapat berada di bawah jumlah slot terisi. Slot tersedia dihitung otomatis setelah perubahan disimpan.</p></div></Panel></div>}
  </>;
}

function ActivityPage({ token }) {
  const [form, setForm] = useState({ status: "", ticket: "", plate: "" });
  const [applied, setApplied] = useState({ status: "", ticket: "", plate: "", page: 1 });
  const [refresh, setRefresh] = useState(0);
  const path = useMemo(() => {
    const query = new URLSearchParams({ page: String(applied.page), limit: "10" });
    if (applied.status) query.set("status", applied.status);
    if (applied.ticket) query.set("noTiket", applied.ticket);
    if (applied.plate) query.set("platNomor", applied.plate);
    return `/admin/aktivitas?${query.toString()}`;
  }, [applied]);
  const resource = useResource(token, path, refresh);
  function apply(event) {
    event.preventDefault();
    setApplied({ ...form, page: 1 });
  }
  const pageInfo = resource.data?.pagination;
  const rows = resource.data?.data || [];
  return <>
    <PageHeading title="Aktivitas parkir" description="Telusuri alur kendaraan masuk hingga pembayaran dan keluar." />
    <Panel className="activity-filter-panel"><form className="activity-filter-form" onSubmit={apply}><label className="form-label">STATUS<select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}><option value="">Semua status</option><option value="MASUK">Masuk · masih parkir</option><option value="SELESAI">Selesai · sudah keluar</option></select></label><label className="form-label">NOMOR TIKET<input value={form.ticket} onChange={(event) => setForm({ ...form, ticket: event.target.value.toUpperCase() })} placeholder="TKT-…" /></label><label className="form-label">NOMOR PLAT<input value={form.plate} onChange={(event) => setForm({ ...form, plate: event.target.value.toUpperCase() })} placeholder="B 1234 ABC" /></label><button className="button button-primary button-small"><Icon name="search" size={15} />Terapkan filter</button></form></Panel>
    {resource.loading && !resource.data ? <LoadingPanel /> : resource.error ? <ErrorPanel error={resource.error} onRetry={() => setRefresh((value) => value + 1)} /> : <Panel className="data-panel"><div className="panel-heading"><div><div className="panel-kicker">CATATAN TRANSAKSI</div><h2>Riwayat masuk & keluar <span className="heading-count">{pageInfo?.totalRecords || 0}</span></h2></div><span className="capacity-live"><i className="live-dot" />Dari server</span></div><div className="table-scroll"><table className="data-table activity-table"><thead><tr><th>NO. TIKET</th><th>NOMOR PLAT</th><th>JENIS</th><th>WAKTU MASUK</th><th>WAKTU KELUAR</th><th>DURASI</th><th>TARIF</th><th>PETUGAS</th><th>STATUS</th></tr></thead><tbody>{rows.map((row) => <tr key={row.id}><td className="ticket-code">{row.noTiket}</td><td>{row.platNomor}</td><td>{row.jenisKendaraan}</td><td>{dateTime(row.waktuMasuk)}</td><td>{dateTime(row.waktuKeluar)}</td><td>{row.durasiJam === null || row.durasiJam === undefined ? "—" : `${row.durasiJam} jam`}</td><td>{row.totalTarif === null || row.totalTarif === undefined ? "—" : currency(row.totalTarif)}</td><td>{row.petugasKeluar?.nama || row.petugasMasuk?.nama || "—"}</td><td><StatusBadge status={row.status} /></td></tr>)}</tbody></table>{rows.length === 0 && <EmptyState title="Aktivitas tidak ditemukan" description="Coba ubah filter status, tiket, atau plat nomor." />}</div><div className="pagination"><span>Halaman <strong>{pageInfo?.currentPage || 1}</strong> dari <strong>{Math.max(1, pageInfo?.totalPages || 1)}</strong> · {pageInfo?.totalRecords || 0} catatan</span><div><button disabled={!pageInfo || pageInfo.currentPage <= 1} onClick={() => setApplied((value) => ({ ...value, page: value.page - 1 }))}>Sebelumnya</button><span className="page-number">{pageInfo?.currentPage || 1}</span><button disabled={!pageInfo || pageInfo.currentPage >= pageInfo.totalPages} onClick={() => setApplied((value) => ({ ...value, page: value.page + 1 }))}>Berikutnya</button></div></div></Panel>}
  </>;
}

function ReportsPage({ token, onToast }) {
  const today = new Date();
  const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
  const toDateInput = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  const [filters, setFilters] = useState({ tanggalMulai: toDateInput(firstDay), tanggalAkhir: toDateInput(today), jenisKendaraan: "" });
  const [applied, setApplied] = useState(filters);
  const [exporting, setExporting] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const path = useMemo(() => {
    const query = new URLSearchParams();
    Object.entries(applied).forEach(([key, value]) => { if (value) query.set(key, value); });
    return `/owner/laporan?${query.toString()}`;
  }, [applied]);
  const resource = useResource(token, path, refresh);
  const summary = resource.data?.ringkasan;
  const rows = resource.data?.laporanDetail || [];
  async function exportReport() {
    setExporting(true);
    try {
      const query = new URLSearchParams();
      Object.entries(applied).forEach(([key, value]) => { if (value) query.set(key, value); });
      await downloadCsv(`/owner/laporan/export-csv?${query.toString()}`, token);
      onToast("Laporan CSV berhasil diunduh.");
    } catch (error) {
      onToast(error.message);
    } finally {
      setExporting(false);
    }
  }
  function apply(event) {
    event.preventDefault();
    if (filters.tanggalMulai && filters.tanggalAkhir && filters.tanggalMulai > filters.tanggalAkhir) {
      onToast("Tanggal mulai tidak boleh melewati tanggal akhir.");
      return;
    }
    setApplied({ ...filters });
  }
  return <>
    <PageHeading title="Rekap laporan" description="Filter periode untuk melihat rekap kendaraan, transaksi, dan pendapatan." actions={<button className="button button-outline" onClick={exportReport} disabled={exporting}><Icon name="download" size={15} />{exporting ? "Mengunduh…" : "Ekspor CSV"}</button>} />
    <Panel className="report-filter-panel"><form className="report-filter-form" onSubmit={apply}><label className="form-label">TANGGAL MULAI<input type="date" value={filters.tanggalMulai} onChange={(event) => setFilters({ ...filters, tanggalMulai: event.target.value })} /></label><label className="form-label">TANGGAL AKHIR<input type="date" value={filters.tanggalAkhir} onChange={(event) => setFilters({ ...filters, tanggalAkhir: event.target.value })} /></label><label className="form-label">JENIS KENDARAAN<select value={filters.jenisKendaraan} onChange={(event) => setFilters({ ...filters, jenisKendaraan: event.target.value })}><option value="">Semua jenis</option><option value="MOTOR">Motor</option><option value="MOBIL">Mobil</option><option value="TRUK">Truk</option><option value="BUS">Bus</option></select></label><button className="button button-primary button-small"><Icon name="search" size={15} />Tampilkan laporan</button></form></Panel>
    {resource.loading && !resource.data ? <LoadingPanel label="Menghitung rekap laporan…" /> : resource.error ? <ErrorPanel error={resource.error} onRetry={() => setRefresh((value) => value + 1)} /> : <>
      <div className="stats-grid workflow-stats report-summary-stats"><Metric label="Total transaksi" value={summary?.rekapTransaksi?.totalTransaksi ?? 0} note={`${summary?.rekapTransaksi?.totalSelesai ?? 0} selesai · ${summary?.rekapTransaksi?.totalAktif ?? 0} aktif`} icon="activity" /><Metric label="Total pendapatan" value={currency(summary?.rekapPendapatan?.totalPendapatan)} note="Dari transaksi selesai" icon="reports" tone="sage" /><Metric label="Rata-rata transaksi" value={currency(summary?.rekapPendapatan?.rataRataPendapatanPerTransaksi)} note="Pendapatan per transaksi selesai" icon="vehicle" tone="amber" /></div>
      <Panel className="data-panel report-breakdown"><div className="panel-heading"><div><div className="panel-kicker">KOMPOSISI KENDARAAN</div><h2>Rekap per jenis kendaraan</h2></div></div>{summary?.rekapKendaraan?.length ? <div className="report-breakdown-list">{summary.rekapKendaraan.map((item) => <div className="report-breakdown-row" key={item.jenisKendaraan}><span>{item.jenisKendaraan}</span><div className="breakdown-track"><i style={{ width: item.persentase }} /></div><strong>{item.persentase}</strong><span>{item.jumlahKendaraan} kendaraan</span><span>{currency(item.totalPendapatan)}</span></div>)}</div> : <EmptyState title="Belum ada data kendaraan pada periode ini" />}</Panel>
      <Panel className="data-panel"><div className="panel-heading"><div><div className="panel-kicker">DETAIL PERIODE</div><h2>Transaksi parkir <span className="heading-count">{rows.length}</span></h2></div></div><div className="table-scroll"><table className="data-table activity-table"><thead><tr><th>NO. TIKET</th><th>NOMOR PLAT</th><th>JENIS</th><th>WAKTU MASUK</th><th>WAKTU KELUAR</th><th>DURASI</th><th>TARIF</th><th>PETUGAS MASUK</th><th>STATUS</th></tr></thead><tbody>{rows.map((row) => <tr key={row.id}><td className="ticket-code">{row.noTiket}</td><td>{row.platNomor}</td><td>{row.jenisKendaraan}</td><td>{dateTime(row.waktuMasuk)}</td><td>{dateTime(row.waktuKeluar)}</td><td>{row.durasiJam == null ? "—" : `${row.durasiJam} jam`}</td><td>{row.totalTarif == null ? "—" : currency(row.totalTarif)}</td><td>{row.petugasMasuk}</td><td><StatusBadge status={row.status} /></td></tr>)}</tbody></table>{rows.length === 0 && <EmptyState title="Tidak ada transaksi untuk filter ini" />}</div></Panel>
    </>}
  </>;
}

function StatusBadge({ status }) {
  const text = status === "MASUK" ? "MASIH PARKIR" : status === "SELESAI" ? "SELESAI" : status;
  const variant = status === "MASUK" ? "active" : status === "SELESAI" ? "completed" : status.toLowerCase();
  return <span className={`status-badge ${variant}`}><i className="status-dot" />{text}</span>;
}

function EmptyState({ title, description = "Belum ada catatan yang perlu ditampilkan." }) {
  return <div className="empty-state"><div className="empty-icon"><Icon name="activity" size={20} /></div><strong>{title}</strong><span>{description}</span></div>;
}

export default function WorkflowApp() {
  const [session, setSession] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [sessionError, setSessionError] = useState("");
  const [active, setActive] = useState("Dashboard");
  const [refreshKey, setRefreshKey] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { toast, showToast, clearToast } = useToast();
  const role = session?.user?.role;
  const pageTitle = navigation[role]?.find((item) => item.id === active)?.label || (role === "PETUGAS_MASUK" ? "Gerbang masuk" : role === "PETUGAS_KELUAR" ? "Gerbang keluar" : active);
  const dashboardPath = role === "ADMIN" && active === "Dashboard"
    ? "/admin/dashboard"
    : role === "OWNER" && active === "Dashboard"
      ? "/owner/dashboard"
      : null;
  const dashboard = useResource(session?.token, dashboardPath, refreshKey);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem("tempark-session");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.token && roles.some((role) => role.id === parsed?.user?.role)) {
          setSession(parsed);
          setActive(parsed.user.role === "PETUGAS_MASUK" || parsed.user.role === "PETUGAS_KELUAR" ? "Gate" : "Dashboard");
        } else {
          sessionStorage.removeItem("tempark-session");
          setSessionError("Sesi tersimpan tidak valid. Silakan masuk kembali.");
        }
      }
    } catch {
      sessionStorage.removeItem("tempark-session");
      setSessionError("Sesi tersimpan tidak dapat dibaca. Silakan masuk kembali.");
    } finally {
      setCheckingSession(false);
    }
  }, []);

  function login(result) {
    const newSession = { token: result.token, user: result.user };
    sessionStorage.setItem("tempark-session", JSON.stringify(newSession));
    setSession(newSession);
    setActive(result.user.role === "PETUGAS_MASUK" || result.user.role === "PETUGAS_KELUAR" ? "Gate" : "Dashboard");
    setSessionError("");
  }

  async function logout() {
    const token = session?.token;
    sessionStorage.removeItem("tempark-session");
    setSession(null);
    setActive("Dashboard");
    try {
      await apiRequest("/auth/logout", { token, method: "POST" });
      setSessionError("Sesi TemPark telah diakhiri.");
    } catch (error) {
      setSessionError(`Sesi lokal telah diakhiri, tetapi server tidak mengonfirmasi logout: ${error.message}`);
    }
  }

  function navigate(page) {
    setActive(page);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function refresh() {
    setRefreshKey((value) => value + 1);
  }

  if (checkingSession) return <main className="session-loading"><Brand /><LoadingPanel label="Memeriksa sesi TemPark…" /></main>;
  if (!session) return <><LoginScreen onLogin={login} />{sessionError && <Toast message={sessionError} onClose={() => setSessionError("")} />}</>;

  let content;
  if (role === "ADMIN") {
    if (active === "Dashboard") content = dashboard.loading && !dashboard.data ? <LoadingPanel /> : dashboard.error ? <ErrorPanel error={dashboard.error} onRetry={refresh} /> : <AdminDashboard data={dashboard.data} onNavigate={navigate} />;
    else if (active === "Users") content = <AdminUsersPage token={session.token} onToast={showToast} />;
    else if (active === "Tariffs") content = <AdminTariffsPage token={session.token} onToast={showToast} />;
    else if (active === "Capacity") content = <CapacityPage token={session.token} onToast={showToast} />;
    else if (active === "Activity") content = <ActivityPage token={session.token} />;
    else if (active === "Reports") content = <ReportsPage token={session.token} onToast={showToast} />;
  } else if (role === "OWNER") {
    if (active === "Dashboard") content = dashboard.loading && !dashboard.data ? <LoadingPanel /> : dashboard.error ? <ErrorPanel error={dashboard.error} onRetry={refresh} /> : <OwnerDashboard data={dashboard.data} onNavigate={navigate} />;
    else if (active === "Reports") content = <ReportsPage token={session.token} onToast={showToast} />;
  } else if (role === "PETUGAS_MASUK" && active === "Gate") {
    content = <EntryWorkspace token={session.token} onToast={showToast} refreshKey={refreshKey} onRefresh={refresh} />;
  } else if (role === "PETUGAS_KELUAR" && active === "Gate") {
    content = <ExitWorkspace token={session.token} onToast={showToast} refreshKey={refreshKey} onRefresh={refresh} />;
  }

  return <div className="app-shell workflow-shell"><Sidebar user={session.user} active={active} onNavigate={navigate} onLogout={logout} open={mobileOpen} onClose={() => setMobileOpen(false)} /><main className="main-area"><Topbar user={session.user} title={pageTitle} onMenu={() => setMobileOpen(true)} /><div className="content-area workflow-content">{content}</div><footer className="app-footer"><span>© 2026 TemPark</span><span><i className="live-dot" />Terhubung dengan alur kerja server</span></footer></main><Toast message={toast} onClose={clearToast} /></div>;
}
