"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type {
  CatalogVehicle,
  Deposit,
  Employee,
  EmployeeDetail,
  Purchase,
  Sale,
  SiteData,
  StockVehicle,
} from "@/lib/types";

type Tab =
  | "dashboard"
  | "catalog"
  | "stock"
  | "purchases"
  | "sales"
  | "deposits"
  | "tombola"
  | "employees"
  | "accounting"
  | "blacklist"
  | "reports"
  | "admin";

const NAV: Array<{ id: Tab; label: string; icon: string }> = [
  { id: "dashboard", label: "Tableau de bord", icon: "🏠" },
  { id: "catalog", label: "Magasin", icon: "🚘" },
  { id: "stock", label: "Stock", icon: "📦" },
  { id: "purchases", label: "Achats", icon: "🛒" },
  { id: "sales", label: "Ventes", icon: "💰" },
  { id: "deposits", label: "Dépôt-vente", icon: "🔄" },
  { id: "tombola", label: "Tombola", icon: "🎟️" },
  { id: "employees", label: "Employés", icon: "👥" },
  { id: "accounting", label: "Comptabilité", icon: "🧾" },
  { id: "blacklist", label: "Blacklist", icon: "⛔" },
  { id: "reports", label: "Rapports", icon: "📊" },
  { id: "admin", label: "Administration", icon: "⚙️" },
];

const euro = (value: number) =>
  new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(Number.isFinite(value) ? value : 0);

const number = (value: number) => new Intl.NumberFormat("fr-FR").format(value || 0);

function dateLabel(value: string) {
  if (!value) return "—";
  const date = new Date(`${value}T12:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("fr-FR").format(date);
}

function normalize(value: unknown) {
  return String(value ?? "").toLocaleLowerCase("fr").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function includesSearch(query: string, ...values: unknown[]) {
  const needle = normalize(query);
  if (!needle) return true;
  return values.some((value) => normalize(value).includes(needle));
}

function statusTone(value: string) {
  const normalized = normalize(value);
  if (normalized.includes("rembourser") && !normalized.includes("a rembourser")) return "success";
  if (normalized.includes("repris")) return "warning";
  if (normalized.includes("banni") || normalized.includes("blacklist")) return "danger";
  if (normalized.includes("a rembourser") || normalized.includes("a payer")) return "danger";
  return "neutral";
}

function Badge({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "success" | "warning" | "danger" | "info" }) {
  return <span className={`badge ${tone}`}>{children}</span>;
}

function Empty({ text }: { text: string }) {
  return <div className="empty-state">{text}</div>;
}

function Search({ value, onChange, placeholder = "Rechercher…" }: { value: string; onChange: (value: string) => void; placeholder?: string }) {
  return <input className="search-input" type="search" value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} />;
}

export default function HomePage() {
  const [tab, setTab] = useState<Tab>("dashboard");
  const [data, setData] = useState<SiteData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`/api/data?ts=${Date.now()}`, { cache: "no-store" });
      if (!response.ok) throw new Error(`Erreur ${response.status}`);
      setData(await response.json() as SiteData);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Impossible de charger les données.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const current = NAV.find((item) => item.id === tab) ?? NAV[0];

  return (
    <main className="app-shell">
      <aside className={`sidebar ${mobileOpen ? "open" : ""}`}>
        <div className="sidebar-brand">
          <div className="brand-mark">SA</div>
          <div><strong>Stan Auto</strong><span>Centre de gestion</span></div>
          <button className="close-mobile" onClick={() => setMobileOpen(false)} aria-label="Fermer">×</button>
        </div>
        <nav>
          {NAV.map((item) => (
            <button key={item.id} className={tab === item.id ? "active" : ""} onClick={() => { setTab(item.id); setMobileOpen(false); }}>
              <span className="nav-icon">{item.icon}</span><span>{item.label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-footer">
          <span className="readonly-dot" /> Lecture seule
          <small>Le site ne modifie pas Google Sheets.</small>
        </div>
      </aside>

      {mobileOpen && <button className="sidebar-overlay" onClick={() => setMobileOpen(false)} aria-label="Fermer le menu" />}

      <section className="workspace">
        <header className="topbar">
          <div className="title-wrap">
            <button className="menu-button" onClick={() => setMobileOpen(true)} aria-label="Ouvrir le menu">☰</button>
            <div><p className="eyebrow">PANNEAU DE GESTION</p><h1>{current.icon} {current.label}</h1></div>
          </div>
          <div className="sync-actions">
            {data && <Badge tone={data.meta.source === "google" ? "success" : data.meta.source === "fallback" ? "warning" : "info"}>{data.meta.sourceLabel}</Badge>}
            <button className="secondary-button" onClick={() => void load()} disabled={loading}>{loading ? "Actualisation…" : "↻ Actualiser"}</button>
          </div>
        </header>

        {error && <div className="alert error">{error}</div>}
        {data?.meta.warning && <div className="alert warning">Google Sheets n’a pas pu être lu : {data.meta.warning}. L’instantané Excel est affiché à la place.</div>}

        {loading && !data ? <LoadingScreen /> : null}
        {data && (
          <>
            {tab === "dashboard" && <Dashboard data={data} setTab={setTab} />}
            {tab === "catalog" && <CatalogPanel data={data} />}
            {tab === "stock" && <StockPanel data={data} />}
            {tab === "purchases" && <PurchasesPanel data={data} />}
            {tab === "sales" && <SalesPanel data={data} />}
            {tab === "deposits" && <DepositsPanel data={data} />}
            {tab === "tombola" && <TombolaPanel data={data} />}
            {tab === "employees" && <EmployeesPanel data={data} />}
            {tab === "accounting" && <AccountingPanel data={data} />}
            {tab === "blacklist" && <BlacklistPanel data={data} />}
            {tab === "reports" && <ReportsPanel data={data} />}
            {tab === "admin" && <AdminPanel data={data} onRefresh={load} />}
          </>
        )}
      </section>
    </main>
  );
}

function LoadingScreen() {
  return <div className="panel loading-panel"><div className="spinner" /><div><strong>Chargement de Stan Auto</strong><p className="muted">Lecture des données…</p></div></div>;
}

function Dashboard({ data, setTab }: { data: SiteData; setTab: (tab: Tab) => void }) {
  const unpaidDeposits = data.deposits.filter((item) => {
    const status = normalize(item.status);
    return status.includes("a rembourser") || status.includes("a payer") || status.includes("en vente");
  });
  const unknownPurchases = data.stock.filter((item) => item.purchaseLabel);
  const latestSales = [...data.sales].filter((item) => item.date).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
  const latestPurchases = [...data.purchases].filter((item) => item.date).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
  const ranking = sellerRanking(data.sales).slice(0, 5);
  const maxSeller = Math.max(1, ...ranking.map((item) => item.turnover));

  const cards = [
    { label: "Véhicules sur le parc", value: number(data.financials.vehiclesOnLot || data.stock.length), hint: `${data.stock.length} lignes dans l'onglet Stock`, icon: "🚘" },
    { label: "Valeur du parc", value: euro(data.financials.fleetValue || data.stock.reduce((sum, item) => sum + item.salePrice, 0)), hint: "Valorisation comptable", icon: "🏷️" },
    { label: "Ventes semaine", value: number(data.financials.vehiclesSold || data.sales.length), hint: euro(data.financials.totalSales), icon: "💰" },
    { label: "Achats semaine", value: number(data.financials.vehiclesPurchased || data.purchases.length), hint: euro(data.financials.totalPurchases), icon: "🛒" },
    { label: "Bénéfice net", value: euro(data.financials.netProfit), hint: `Brut : ${euro(data.financials.grossProfit)}`, icon: "📈", accent: true },
    { label: "Commissions", value: euro(data.financials.totalCommissions), hint: `Salaires : ${euro(data.financials.totalSalary)}`, icon: "👥" },
  ];

  return <div className="content-stack">
    <section className="hero-card">
      <div><p className="eyebrow">SYNTHÈSE DIRECTION</p><h2>Vue d’ensemble de l’activité Stan Auto</h2><p>Les données ci-dessous proviennent de la source actuellement affichée. Toutes les fonctions sont en lecture seule.</p></div>
      <div className="hero-numbers"><span>Coffre théorique</span><strong>{euro(data.financials.theoreticalCash)}</strong><small>Début de semaine : {euro(data.financials.startCash)}</small></div>
    </section>

    <div className="stats-grid">{cards.map((card) => <article className={`stat-card ${card.accent ? "accent" : ""}`} key={card.label}><div className="stat-head"><span>{card.label}</span><b>{card.icon}</b></div><strong>{card.value}</strong><small>{card.hint}</small></article>)}</div>

    <div className="three-columns">
      <section className="panel span-two"><PanelTitle title="Classement vendeurs" count={ranking.length} action={<button className="text-link" onClick={() => setTab("employees")}>Voir les employés →</button>} />
        <div className="ranking-list">{ranking.map((item, index) => <div className="ranking-row" key={item.name}><span className="rank">#{index + 1}</span><div className="ranking-main"><div><strong>{item.name}</strong><span>{item.sales} vente{item.sales > 1 ? "s" : ""} · {euro(item.commission)} commission</span></div><div className="bar"><i style={{ width: `${Math.max(5, (item.turnover / maxSeller) * 100)}%` }} /></div></div><strong>{euro(item.turnover)}</strong></div>)}</div>
      </section>
      <section className="panel"><PanelTitle title="À surveiller" />
        <div className="alert-list">
          <button onClick={() => setTab("deposits")}><span>🔄</span><div><strong>{unpaidDeposits.length} dépôts à suivre</strong><small>En vente / à payer / à rembourser</small></div></button>
          <button onClick={() => setTab("blacklist")}><span>⛔</span><div><strong>{data.blacklist.vehicles.length} véhicules blacklistés</strong><small>{data.blacklist.people.length} personnes blacklistées</small></div></button>
          <button onClick={() => setTab("stock")}><span>⚠️</span><div><strong>{unknownPurchases.length} prix d’achat à vérifier</strong><small>Lignes « DEPOT VENTE » ou « non trouvé »</small></div></button>
        </div>
      </section>
    </div>

    <div className="two-columns">
      <section className="panel"><PanelTitle title="Derniers achats" count={data.purchases.length} action={<button className="text-link" onClick={() => setTab("purchases")}>Tout voir →</button>} /><CompactTransactions items={latestPurchases.map((item) => ({ title: item.model, subtitle: `${item.plate} · ${item.employee || "—"}`, value: euro(item.purchasePrice), date: dateLabel(item.date) }))} /></section>
      <section className="panel"><PanelTitle title="Dernières ventes" count={data.sales.length} action={<button className="text-link" onClick={() => setTab("sales")}>Tout voir →</button>} /><CompactTransactions items={latestSales.map((item) => ({ title: item.model, subtitle: `${item.plate} · ${item.employee || "—"}`, value: euro(item.salePrice), date: dateLabel(item.date) }))} /></section>
    </div>
  </div>;
}

function CatalogPanel({ data }: { data: SiteData }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const rows = data.catalog.filter((item) => {
    const matches = includesSearch(query, item.brand, item.model, item.garage, item.blacklist);
    const blacklisted = normalize(item.blacklist).includes("blacklist") && !normalize(item.blacklist).includes("non blacklist");
    return matches && (filter === "all" || (filter === "blacklist" ? blacklisted : !blacklisted));
  });

  return <div className="content-stack"><div className="stats-grid four"><Stat label="Véhicules catalogue" value={number(data.catalog.length)} /><Stat label="Modèles blacklistés" value={number(data.catalog.filter((v) => normalize(v.blacklist).includes("blacklist") && !normalize(v.blacklist).includes("non blacklist")).length)} /><Stat label="Prix moyen magasin" value={euro(avg(data.catalog.map((v) => v.storePrice)))} /><Stat label="Prix moyen conseillé" value={euro(avg(data.catalog.map((v) => v.salePrice)))} /></div>
    <section className="panel"><PanelTitle title="Catalogue / Magasin" count={rows.length} /><Toolbar><Search value={query} onChange={setQuery} placeholder="Modèle, marque, garage…" /><select value={filter} onChange={(e) => setFilter(e.target.value)}><option value="all">Tous les véhicules</option><option value="ok">Non blacklistés</option><option value="blacklist">Blacklistés</option></select></Toolbar>
      <div className="table-wrap"><table><thead><tr><th>Véhicule</th><th>Stock</th><th>Magasin</th><th>Achat conseillé</th><th>Vente conseillée</th><th>Blacklist</th><th>Garage</th><th>V.max</th><th>Stockage</th></tr></thead><tbody>{rows.map((v, index) => <tr key={`${v.brand}-${v.model}-${index}`}><td><strong>{v.model}</strong><span className="cell-sub">{v.brand}</span></td><td>{v.stock}</td><td>{euro(v.storePrice)}</td><td>{euro(v.purchaseRounded)}</td><td><strong>{euro(v.salePrice)}</strong></td><td><Badge tone={normalize(v.blacklist).includes("non blacklist") ? "success" : "danger"}>{v.blacklist || "—"}</Badge></td><td>{v.garage || "—"}</td><td>{v.maxSpeed || "—"}</td><td>{v.storage || "—"}</td></tr>)}</tbody></table>{!rows.length && <Empty text="Aucun véhicule ne correspond à la recherche." />}</div>
    </section></div>;
}

function StockPanel({ data }: { data: SiteData }) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<StockVehicle | null>(null);
  const rows = data.stock.filter((item) => includesSearch(query, item.model, item.plate, item.garage, item.comments));
  const buyValue = data.stock.reduce((sum, item) => sum + item.purchasePrice, 0);
  const saleValue = data.stock.reduce((sum, item) => sum + item.salePrice, 0);

  return <div className="content-stack"><div className="stats-grid four"><Stat label="Véhicules en stock" value={number(data.stock.length)} /><Stat label="Valeur d’achat connue" value={euro(buyValue)} /><Stat label="Valeur de vente" value={euro(saleValue)} /><Stat label="Marge potentielle" value={euro(saleValue - buyValue)} /></div>
    <section className="panel"><PanelTitle title="Stock actuel" count={rows.length} /><Toolbar><Search value={query} onChange={setQuery} placeholder="Plaque, modèle, garage, commentaire…" /></Toolbar><div className="table-wrap"><table><thead><tr><th>Modèle</th><th>Plaque</th><th>Achat</th><th>Vente</th><th>Marge potentielle</th><th>V.max</th><th>Garage</th><th>Commentaire</th></tr></thead><tbody>{rows.map((v) => <tr key={`${v.plate}-${v.row}`} className="clickable" onClick={() => setSelected(v)}><td><strong>{v.model}</strong></td><td><code>{v.plate}</code></td><td>{v.purchaseLabel ? <Badge tone="warning">{v.purchaseLabel}</Badge> : euro(v.purchasePrice)}</td><td><strong>{euro(v.salePrice)}</strong></td><td>{v.purchasePrice ? euro(v.salePrice - v.purchasePrice) : "—"}</td><td>{v.maxSpeed || "—"}</td><td>{v.garage || "—"}</td><td className="truncate">{v.comments || "—"}</td></tr>)}</tbody></table>{!rows.length && <Empty text="Aucun véhicule trouvé." />}</div></section>
    {selected && <VehicleModal vehicle={selected} onClose={() => setSelected(null)} />}
  </div>;
}

function PurchasesPanel({ data }: { data: SiteData }) {
  const [query, setQuery] = useState("");
  const [employee, setEmployee] = useState("all");
  const employees = unique(data.purchases.map((item) => item.employee).filter(Boolean));
  const rows = [...data.purchases].filter((item) => includesSearch(query, item.model, item.plate, item.client, item.employee) && (employee === "all" || item.employee === employee)).sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  return <section className="panel"><PanelTitle title="Historique des achats" count={rows.length} /><Toolbar><Search value={query} onChange={setQuery} placeholder="Plaque, modèle, client…" /><select value={employee} onChange={(e) => setEmployee(e.target.value)}><option value="all">Tous les employés</option>{employees.map((name) => <option key={name}>{name}</option>)}</select></Toolbar><PurchaseTable rows={rows} /></section>;
}

function SalesPanel({ data }: { data: SiteData }) {
  const [query, setQuery] = useState("");
  const [employee, setEmployee] = useState("all");
  const employees = unique(data.sales.map((item) => item.employee).filter(Boolean));
  const rows = [...data.sales].filter((item) => includesSearch(query, item.model, item.plate, item.client, item.employee) && (employee === "all" || item.employee === employee)).sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  const turnover = rows.reduce((sum, item) => sum + item.salePrice, 0);
  const profit = rows.reduce((sum, item) => sum + item.grossProfit, 0);
  const commissions = rows.reduce((sum, item) => sum + item.commission, 0);
  return <div className="content-stack"><div className="stats-grid four"><Stat label="Ventes affichées" value={number(rows.length)} /><Stat label="Montant vendu" value={euro(turnover)} /><Stat label="Bénéfice brut" value={euro(profit)} /><Stat label="Commissions" value={euro(commissions)} /></div><section className="panel"><PanelTitle title="Historique des ventes" count={rows.length} /><Toolbar><Search value={query} onChange={setQuery} placeholder="Plaque, modèle, client…" /><select value={employee} onChange={(e) => setEmployee(e.target.value)}><option value="all">Tous les employés</option>{employees.map((name) => <option key={name}>{name}</option>)}</select></Toolbar><SaleTable rows={rows} /></section></div>;
}

function DepositsPanel({ data }: { data: SiteData }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const statuses = unique(data.deposits.map((item) => item.status).filter(Boolean));
  const rows = [...data.deposits].filter((item) => includesSearch(query, item.model, item.plate, item.owner, item.buyer, item.phone) && (status === "all" || item.status === status)).sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  const pending = data.deposits.filter((item) => normalize(item.status).includes("a rembourser") || normalize(item.status).includes("a payer"));
  return <div className="content-stack"><div className="stats-grid four"><Stat label="Dépôts enregistrés" value={number(data.deposits.length)} /><Stat label="À rembourser / payer" value={number(pending.length)} /><Stat label="Commissions totales" value={euro(data.deposits.reduce((sum, item) => sum + item.commission, 0))} /><Stat label="Valeur de vente" value={euro(data.deposits.reduce((sum, item) => sum + item.salePrice, 0))} /></div><section className="panel"><PanelTitle title="Suivi dépôt-vente" count={rows.length} /><Toolbar><Search value={query} onChange={setQuery} placeholder="Plaque, propriétaire, acheteur…" /><select value={status} onChange={(e) => setStatus(e.target.value)}><option value="all">Tous les états</option>{statuses.map((item) => <option key={item}>{item}</option>)}</select></Toolbar><div className="table-wrap"><table><thead><tr><th>Date</th><th>Véhicule</th><th>Propriétaire</th><th>Téléphone</th><th>État</th><th>Négociation</th><th>Acheteur</th><th>Prix client</th><th>Commission</th><th>Prix final</th></tr></thead><tbody>{rows.map((d) => <tr key={`${d.row}-${d.plate}`}><td>{dateLabel(d.date)}</td><td><strong>{d.model}</strong><span className="cell-sub">{d.plate}</span></td><td>{d.owner}</td><td>{d.phone}</td><td><Badge tone={statusTone(d.status)}>{d.status || "—"}</Badge></td><td>{d.negotiation || "—"}</td><td>{d.buyer || "—"}</td><td>{euro(d.clientPrice)}</td><td>{euro(d.commission)}</td><td><strong>{euro(d.salePrice)}</strong></td></tr>)}</tbody></table>{!rows.length && <Empty text="Aucun dépôt-vente trouvé." />}</div></section></div>;
}

function TombolaPanel({ data }: { data: SiteData }) {
  const sold = Math.max(0, data.tombola.ticketCapacity - data.tombola.ticketsRemaining);
  const retail = data.tombola.prizes.reduce((sum, item) => sum + item.storePrice, 0);
  const invested = data.tombola.prizes.reduce((sum, item) => sum + item.purchasePrice, 0);
  const progress = data.tombola.ticketCapacity ? Math.min(100, (sold / data.tombola.ticketCapacity) * 100) : 0;
  return <div className="content-stack"><section className="tombola-hero"><div><p className="eyebrow">TOMBOLA STAN AUTO</p><h2>{data.tombola.prizes.length} véhicules à gagner</h2><p>Suivi financier et lots directement depuis la fiche Tombola.</p></div><div className="ticket-progress"><div><span>Tickets vendus</span><strong>{number(sold)} / {number(data.tombola.ticketCapacity)}</strong></div><div className="progress"><i style={{ width: `${progress}%` }} /></div><small>{number(data.tombola.ticketsRemaining)} tickets restants</small></div></section><div className="stats-grid four"><Stat label="Valeur magasin des lots" value={euro(retail)} /><Stat label="Investissement lots" value={euro(invested)} /><Stat label="Recettes enregistrées" value={euro(data.tombola.totalIncome)} /><Stat label="Bénéfice actuel" value={euro(data.tombola.profit)} tone={data.tombola.profit < 0 ? "danger" : "success"} /></div><section className="panel"><PanelTitle title="Véhicules de la tombola" count={data.tombola.prizes.length} /><div className="prize-grid">{data.tombola.prizes.map((item, index) => <article className="prize-card" key={`${item.plate}-${index}`}><span className="prize-number">#{index + 1}</span><h3>{item.model}</h3><code>{item.plate}</code><div><span>Valeur magasin</span><strong>{euro(item.storePrice)}</strong></div><div><span>Prix acheté</span><strong>{euro(item.purchasePrice)}</strong></div></article>)}</div></section><section className="panel"><PanelTitle title="Participants" count={data.tombola.participants.length} />{data.tombola.participants.length ? <div className="table-wrap"><table><thead><tr><th>Nom</th><th>Tickets</th><th>Dépense</th></tr></thead><tbody>{data.tombola.participants.map((item) => <tr key={item.row}><td>{item.name}</td><td>{item.tickets}</td><td>{euro(item.expense)}</td></tr>)}</tbody></table></div> : <Empty text="Aucun participant n'est encore renseigné dans la fiche Tombola." />}</section></div>;
}

function EmployeesPanel({ data }: { data: SiteData }) {
  const [query, setQuery] = useState("");
  const [selectedName, setSelectedName] = useState("");
  const rows = data.employees.filter((item) => includesSearch(query, item.name, item.role, item.phone));
  const details = data.employeeDetails.find((item) => item.name === selectedName);
  const selected = data.employees.find((item) => item.name === selectedName);
  return <div className="content-stack"><section className="panel"><PanelTitle title="Effectif Stan Auto" count={rows.length} /><Toolbar><Search value={query} onChange={setQuery} placeholder="Nom, rôle, téléphone…" /></Toolbar><div className="employee-grid">{rows.map((employee) => <EmployeeCard key={employee.name} employee={employee} detail={data.employeeDetails.find((d) => d.name === employee.name)} onClick={() => setSelectedName(employee.name)} />)}</div></section>{selected && <EmployeeDetailPanel employee={selected} detail={details} sales={data.sales.filter((sale) => sale.employee === selected.name)} purchases={data.purchases.filter((purchase) => purchase.employee === selected.name)} onClose={() => setSelectedName("")} />}</div>;
}

function AccountingPanel({ data }: { data: SiteData }) {
  const f = data.financials;
  const entries = f.moneyIn;
  const exits = Math.abs(f.moneyOut) + f.totalSalary + f.taxes + f.repairs + f.mealTickets + f.depositRefunds;
  return <div className="content-stack"><div className="stats-grid four"><Stat label="Chiffre d'affaires" value={euro(f.turnover)} /><Stat label="Bénéfice brut" value={euro(f.grossProfit)} /><Stat label="Bénéfice net" value={euro(f.netProfit)} tone="success" /><Stat label="Impôts" value={euro(f.taxes)} tone="danger" /></div><div className="two-columns"><section className="panel"><PanelTitle title="Flux financiers" /><div className="finance-lines"><FinanceLine label="Total entrées d'argent" value={entries} positive /><FinanceLine label="Total achats / sorties" value={Math.abs(f.moneyOut)} /><FinanceLine label="Salaires" value={f.totalSalary} /><FinanceLine label="Impôts" value={f.taxes} /><FinanceLine label="Réparations" value={f.repairs} /><FinanceLine label="Tickets restaurant" value={f.mealTickets} /><FinanceLine label="Remboursements dépôt-vente" value={f.depositRefunds} /><div className="finance-total"><span>Charges suivies</span><strong>{euro(exits)}</strong></div></div></section><section className="panel"><PanelTitle title="Coffre & activité" /><div className="metric-list"><Metric label="Début de semaine coffre" value={euro(f.startCash)} /><Metric label="Somme théorique" value={euro(f.theoreticalCash)} /><Metric label="Valeur du parc" value={euro(f.fleetValue)} /><Metric label="Interactions" value={number(f.totalInteractions)} /><Metric label="Moyenne / interaction" value={euro(f.averageInteraction)} /><Metric label="Véhicules samedi soir" value={number(f.stockSaturday)} /></div></section></div><section className="panel"><PanelTitle title="Paie & commissions" count={data.employees.length} /><div className="table-wrap"><table><thead><tr><th>Employé</th><th>Rôle</th><th>Achats</th><th>Ventes</th><th>Commission</th><th>Salaire</th></tr></thead><tbody>{data.employees.map((item) => <tr key={item.name}><td><strong>{item.name}</strong></td><td>{item.role}</td><td>{item.purchases}</td><td>{item.sales}</td><td>{euro(item.commission)}</td><td><strong>{euro(item.salary)}</strong></td></tr>)}</tbody></table></div></section></div>;
}

function BlacklistPanel({ data }: { data: SiteData }) {
  const [type, setType] = useState<"vehicles" | "people">("vehicles");
  const [query, setQuery] = useState("");
  const vehicles = data.blacklist.vehicles.filter((item) => includesSearch(query, item.brand, item.model, item.condition, item.reason));
  const people = data.blacklist.people.filter((item) => includesSearch(query, item.name, item.reason));
  return <section className="panel"><PanelTitle title="Blacklist Stan Auto" count={type === "vehicles" ? vehicles.length : people.length} /><div className="segmented"><button className={type === "vehicles" ? "active" : ""} onClick={() => setType("vehicles")}>🚘 Véhicules ({data.blacklist.vehicles.length})</button><button className={type === "people" ? "active" : ""} onClick={() => setType("people")}>👤 Personnes ({data.blacklist.people.length})</button></div><Toolbar><Search value={query} onChange={setQuery} placeholder="Rechercher dans la blacklist…" /></Toolbar>{type === "vehicles" ? <div className="table-wrap"><table><thead><tr><th>Marque</th><th>Modèle</th><th>Condition</th><th>Raison</th></tr></thead><tbody>{vehicles.map((item, index) => <tr key={`${item.model}-${index}`}><td>{item.brand}</td><td><strong>{item.model}</strong></td><td><Badge tone="danger">{item.condition}</Badge></td><td>{item.reason}</td></tr>)}</tbody></table>{!vehicles.length && <Empty text="Aucun véhicule trouvé." />}</div> : <div className="blacklist-cards">{people.map((item, index) => <article key={`${item.name}-${index}`}><div className="person-avatar">{item.name.slice(0, 2).toUpperCase()}</div><div><strong>{item.name}</strong><p>{item.reason}</p></div></article>)}{!people.length && <Empty text="Aucune personne trouvée." />}</div>}</section>;
}

function ReportsPanel({ data }: { data: SiteData }) {
  const ranking = sellerRanking(data.sales).slice(0, 5);
  const problematicStock = data.stock.filter((item) => item.purchaseLabel);
  const pending = data.deposits.filter((item) => normalize(item.status).includes("a rembourser") || normalize(item.status).includes("a payer"));
  return <div className="content-stack"><section className="panel report-actions no-print"><div><h2>Rapport direction</h2><p className="muted">Une synthèse prête à imprimer ou enregistrer en PDF depuis le navigateur.</p></div><button className="primary-button" onClick={() => window.print()}>🖨️ Imprimer / PDF</button></section><article className="report-sheet"><header><div className="brand-mark">SA</div><div><p>STAN AUTO</p><h2>Rapport de gestion</h2><span>Données actualisées le {new Date(data.meta.syncedAt).toLocaleString("fr-FR")}</span></div></header><div className="report-kpis"><div><span>Bénéfice net</span><strong>{euro(data.financials.netProfit)}</strong></div><div><span>Ventes</span><strong>{number(data.financials.vehiclesSold || data.sales.length)}</strong></div><div><span>Achats</span><strong>{number(data.financials.vehiclesPurchased || data.purchases.length)}</strong></div><div><span>Valeur parc</span><strong>{euro(data.financials.fleetValue)}</strong></div></div><section><h3>Situation financière</h3><p>Le chiffre d’affaires suivi est de <strong>{euro(data.financials.turnover)}</strong>, pour un bénéfice brut de <strong>{euro(data.financials.grossProfit)}</strong> et un bénéfice net de <strong>{euro(data.financials.netProfit)}</strong>. Les commissions représentent <strong>{euro(data.financials.totalCommissions)}</strong> et les salaires <strong>{euro(data.financials.totalSalary)}</strong>.</p></section><section><h3>Performance commerciale</h3><div className="report-ranking">{ranking.map((item, index) => <div key={item.name}><span>#{index + 1}</span><strong>{item.name}</strong><em>{item.sales} ventes</em><b>{euro(item.turnover)}</b></div>)}</div></section><section><h3>Points d’attention</h3><ul><li>{pending.length} dépôt(s)-vente sont encore indiqués comme à payer / à rembourser.</li><li>{problematicStock.length} véhicule(s) du stock ont un prix d’achat non numérique ou à vérifier.</li><li>{data.blacklist.vehicles.length} véhicules et {data.blacklist.people.length} personnes sont actuellement référencés dans la blacklist.</li><li>La tombola comporte {data.tombola.prizes.length} lots pour une valeur magasin totale de {euro(data.tombola.prizes.reduce((sum, item) => sum + item.storePrice, 0))}.</li></ul></section><footer>Rapport généré depuis le panneau de gestion Stan Auto · source : {data.meta.sourceLabel}</footer></article></div>;
}

function AdminPanel({ data, onRefresh }: { data: SiteData; onRefresh: () => Promise<void> }) {
  const counts = [{ label: "Catalogue", value: data.catalog.length }, { label: "Stock", value: data.stock.length }, { label: "Achats", value: data.purchases.length }, { label: "Ventes", value: data.sales.length }, { label: "Dépôts", value: data.deposits.length }, { label: "Employés", value: data.employees.length }];
  return <div className="content-stack"><section className="panel"><PanelTitle title="État de la synchronisation" /><div className="sync-card"><div className={`sync-icon ${data.meta.source}`}>{data.meta.source === "google" ? "✓" : "↻"}</div><div><h3>{data.meta.sourceLabel}</h3><p>Dernière lecture : {new Date(data.meta.syncedAt).toLocaleString("fr-FR")}</p><p className="muted">Mode strictement lecture seule : aucune route du site n’écrit dans le classeur.</p></div><button className="secondary-button" onClick={() => void onRefresh()}>Actualiser maintenant</button></div></section><section className="panel"><PanelTitle title="Données chargées" /><div className="count-grid">{counts.map((item) => <div key={item.label}><strong>{number(item.value)}</strong><span>{item.label}</span></div>)}</div></section><section className="panel"><PanelTitle title="Connexion Google Sheets" /><div className="setup-steps"><div><span>1</span><p>Dans Google Cloud, active l’API <strong>Google Sheets API</strong> et crée une clé API.</p></div><div><span>2</span><p>Le Google Sheet Stan Auto doit être accessible en lecture via le lien. Le site utilise uniquement des requêtes <strong>GET</strong>.</p></div><div><span>3</span><p>Sur Vercel → Settings → Environment Variables, ajoute <code>GOOGLE_SHEETS_ID</code> et <code>GOOGLE_SHEETS_API_KEY</code>.</p></div><div><span>4</span><p>Redéploie le projet. Le badge en haut passera automatiquement à <strong>Google Sheets — lecture seule</strong>.</p></div></div><div className="code-box"><code>GOOGLE_SHEETS_ID=ID_DU_CLASSEUR</code><code>GOOGLE_SHEETS_API_KEY=TA_CLE_API</code></div><p className="muted small-note">Si Google Sheets est indisponible ou mal configuré, le site revient automatiquement à l’instantané Excel inclus dans le projet.</p></section></div>;
}

function PanelTitle({ title, count, action }: { title: string; count?: number; action?: React.ReactNode }) {
  return <div className="panel-title"><div><h2>{title}</h2>{typeof count === "number" && <span className="panel-count">{number(count)}</span>}</div>{action}</div>;
}

function Toolbar({ children }: { children: React.ReactNode }) { return <div className="toolbar">{children}</div>; }

function Stat({ label, value, tone }: { label: string; value: string; tone?: "success" | "danger" }) {
  return <article className={`stat-card mini ${tone ?? ""}`}><span>{label}</span><strong>{value}</strong></article>;
}

function CompactTransactions({ items }: { items: Array<{ title: string; subtitle: string; value: string; date: string }> }) {
  if (!items.length) return <Empty text="Aucune donnée récente." />;
  return <div className="compact-list">{items.map((item, index) => <div key={`${item.title}-${index}`}><div><strong>{item.title}</strong><span>{item.subtitle}</span></div><div><strong>{item.value}</strong><span>{item.date}</span></div></div>)}</div>;
}

function PurchaseTable({ rows }: { rows: Purchase[] }) {
  return <div className="table-wrap"><table><thead><tr><th>Date</th><th>Véhicule</th><th>Plaque</th><th>Client</th><th>Employé</th><th>Magasin</th><th>Acheté</th><th>Vente conseillée</th></tr></thead><tbody>{rows.map((item) => <tr key={`${item.row}-${item.plate}`}><td>{dateLabel(item.date)}</td><td><strong>{item.model}</strong></td><td><code>{item.plate}</code></td><td>{item.client || "—"}</td><td>{item.employee || "—"}</td><td>{euro(item.storePrice)}</td><td><strong>{euro(item.purchasePrice)}</strong></td><td>{euro(item.recommendedSalePrice)}</td></tr>)}</tbody></table>{!rows.length && <Empty text="Aucun achat trouvé." />}</div>;
}

function SaleTable({ rows }: { rows: Sale[] }) {
  return <div className="table-wrap"><table><thead><tr><th>Date</th><th>Véhicule</th><th>Plaque</th><th>Client</th><th>Employé</th><th>Acheté</th><th>Vendu</th><th>Commission</th><th>Bénéfice</th></tr></thead><tbody>{rows.map((item) => <tr key={`${item.row}-${item.plate}`}><td>{dateLabel(item.date)}</td><td><strong>{item.model}</strong></td><td><code>{item.plate}</code></td><td>{item.client || "—"}</td><td>{item.employee || "—"}</td><td>{euro(item.purchasePrice)}</td><td><strong>{euro(item.salePrice)}</strong></td><td>{euro(item.commission)}</td><td><Badge tone={item.grossProfit >= 0 ? "success" : "danger"}>{euro(item.grossProfit)}</Badge></td></tr>)}</tbody></table>{!rows.length && <Empty text="Aucune vente trouvée." />}</div>;
}

function VehicleModal({ vehicle, onClose }: { vehicle: StockVehicle; onClose: () => void }) {
  const details = [["Prix magasin", euro(vehicle.storePrice)], ["Prix acheté", vehicle.purchaseLabel || euro(vehicle.purchasePrice)], ["Prix conseillé", euro(vehicle.salePrice)], ["Garage", vehicle.garage || "—"], ["Vitesse max", vehicle.maxSpeed || "—"], ["Accélération", vehicle.acceleration || "—"], ["Freinage", vehicle.braking || "—"], ["Virage", vehicle.turning || "—"], ["Stockage", vehicle.storage || "—"], ["Attelage", vehicle.hitch || "—"]];
  return <div className="modal-backdrop" onClick={onClose}><section className="modal" onClick={(event) => event.stopPropagation()}><button className="modal-close" onClick={onClose}>×</button><p className="eyebrow">FICHE VÉHICULE</p><h2>{vehicle.model}</h2><code className="plate-large">{vehicle.plate}</code>{vehicle.comments && <div className="vehicle-note">💬 {vehicle.comments}</div>}<div className="detail-grid">{details.map(([label, value]) => <div key={label}><span>{label}</span><strong>{value}</strong></div>)}</div></section></div>;
}

function EmployeeCard({ employee, detail, onClick }: { employee: Employee; detail?: EmployeeDetail; onClick: () => void }) {
  return <button className="employee-card" onClick={onClick}><div className="employee-avatar">{employee.name.split(" ").map((part) => part[0]).slice(0, 2).join("")}</div><div className="employee-info"><strong>{employee.name}</strong><span>{employee.role}</span><small>{employee.phone || "Téléphone non renseigné"}</small></div><div className="employee-kpis"><span><b>{employee.sales}</b> ventes</span><span><b>{employee.purchases}</b> achats</span></div>{detail && detail.remaining > 0 && <Badge tone="warning">{euro(detail.remaining)} restant</Badge>}</button>;
}

function EmployeeDetailPanel({ employee, detail, sales, purchases, onClose }: { employee: Employee; detail?: EmployeeDetail; sales: Sale[]; purchases: Purchase[]; onClose: () => void }) {
  const realTurnover = sales.reduce((sum, item) => sum + item.salePrice, 0);
  return <section className="panel employee-detail"><div className="panel-title"><div><h2>Fiche de {employee.name}</h2><span className="panel-count">{employee.role}</span></div><button className="secondary-button" onClick={onClose}>Fermer</button></div><div className="stats-grid four"><Stat label="Ventes comptabilité" value={number(employee.sales)} /><Stat label="Achats comptabilité" value={number(employee.purchases)} /><Stat label="Commission" value={euro(employee.commission)} /><Stat label="Salaire" value={euro(employee.salary)} /></div><div className="two-columns"><div className="info-card"><h3>Informations</h3><Metric label="Téléphone" value={detail?.phone || employee.phone || "—"} /><Metric label="Responsable" value={detail?.responsible || "—"} /><Metric label="Date d'entrée" value={detail?.entryDate || "—"} /><Metric label="Date de sortie" value={detail?.exitDate || "—"} /><Metric label="Somme restante" value={detail ? euro(detail.remaining) : "—"} /></div><div className="info-card"><h3>Activité retrouvée</h3><Metric label="Ventes dans la fiche ventes" value={number(sales.length)} /><Metric label="CA des ventes retrouvées" value={euro(realTurnover)} /><Metric label="Achats dans la fiche achats" value={number(purchases.length)} /><Metric label="Remboursements suivis" value={number(detail?.reimbursements.length ?? 0)} /><Metric label="À rembourser" value={euro((detail?.reimbursements ?? []).filter((r) => normalize(r.status).includes("a rembourser")).reduce((sum, r) => sum + r.amount, 0))} /></div></div>{detail?.reimbursements.length ? <div className="table-wrap inner-table"><table><thead><tr><th>Date</th><th>Véhicule</th><th>Plaque</th><th>Somme versée</th><th>État</th><th>Remboursé par</th></tr></thead><tbody>{detail.reimbursements.slice().reverse().slice(0, 20).map((r) => <tr key={`${r.row}-${r.plate}`}><td>{dateLabel(r.date)}</td><td>{r.model}</td><td><code>{r.plate}</code></td><td>{euro(r.amount)}</td><td><Badge tone={statusTone(r.status)}>{r.status}</Badge></td><td>{r.reimbursedBy || "—"}</td></tr>)}</tbody></table></div> : <Empty text="Pas de fiche individuelle détaillée trouvée dans le classeur pour cet employé." />}</section>;
}

function FinanceLine({ label, value, positive }: { label: string; value: number; positive?: boolean }) { return <div className="finance-line"><span>{label}</span><strong className={positive ? "positive" : ""}>{positive ? "+" : "−"}{euro(Math.abs(value))}</strong></div>; }
function Metric({ label, value }: { label: string; value: string }) { return <div className="metric"><span>{label}</span><strong>{value}</strong></div>; }

function sellerRanking(sales: Sale[]) {
  const sellers = new Map<string, { name: string; sales: number; turnover: number; commission: number; profit: number }>();
  sales.forEach((sale) => {
    const name = sale.employee || "Non renseigné";
    const current = sellers.get(name) ?? { name, sales: 0, turnover: 0, commission: 0, profit: 0 };
    current.sales += 1; current.turnover += sale.salePrice; current.commission += sale.commission; current.profit += sale.grossProfit;
    sellers.set(name, current);
  });
  return [...sellers.values()].sort((a, b) => b.turnover - a.turnover);
}

function avg(values: number[]) { return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0; }
function unique(values: string[]) { return [...new Set(values)].sort((a, b) => a.localeCompare(b, "fr")); }
