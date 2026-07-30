"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import type { CatalogVehicle, StockVehicle } from "@/lib/types";

type Tab = "dashboard" | "purchase" | "sale" | "stock" | "deposit" | "blacklist";

type Purchase = {
  date: string;
  model: string;
  plate: string;
  purchasePrice: number;
  client: string;
  employee: string;
  comments: string;
};

type Sale = {
  date: string;
  model: string;
  plate: string;
  client: string;
  employee: string;
  salePrice: number;
  purchasePrice: number;
  commission: number;
  profit: number;
};

type Deposit = {
  date: string;
  model: string;
  plate: string;
  owner: string;
  status: string;
  negotiation: string;
  buyer: string;
  phone: string;
  clientPrice: number;
  commission: number;
  salePrice: number;
};

type AppData = {
  catalog: CatalogVehicle[];
  stock: StockVehicle[];
  purchases: Purchase[];
  sales: Sale[];
  deposits: Deposit[];
  blacklist: {
    vehicles: Array<{ brand: string; model: string; condition: string; reason: string }>;
    people: Array<{ name: string; reason: string }>;
  };
};

const STORAGE_KEY = "stan-auto-demo-v1";
const today = () => new Date().toISOString().slice(0, 10);
const euro = (value: number) =>
  new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(value || 0);

const demoCatalog: CatalogVehicle[] = [
  { brand: "Renault", model: "Clio 5", stock: 0, storePrice: 16254, purchaseRounded: 13000, salePrice: 15000, blacklist: "Non Blacklist", garage: "vhlconcess-1", maxSpeed: 190, acceleration: "Entre 4s et 5s", braking: "Bon freinage", turning: "Tourne correctement", storage: 1680 },
  { brand: "BMW", model: "M5 E39", stock: 1, storePrice: 284690, purchaseRounded: 180000, salePrice: 257000, blacklist: "Non Blacklist", garage: "vhlciv-120", maxSpeed: 250, acceleration: "Entre 3s et 4s", braking: "Bon freinage", turning: "Tourne correctement", storage: 2480 },
  { brand: "BMW", model: "M3 G81 Touring", stock: 1, storePrice: 168265, purchaseRounded: 110000, salePrice: 152000, blacklist: "Non Blacklist", garage: "vhlciv-151", maxSpeed: 270, acceleration: "Entre 3s et 4s", braking: "Incroyable", turning: "Tourne correctement", storage: 2800 },
  { brand: "Dodge", model: "Challenger", stock: 1, storePrice: 310000, purchaseRounded: 180000, salePrice: 279000, blacklist: "Non Blacklist", garage: "vhlciv-75", maxSpeed: 250, acceleration: "Entre 3s et 4s", braking: "Correct", turning: "Prendre large", storage: 2400 },
  { brand: "Porsche", model: "911 Type 996", stock: 1, storePrice: 80600, purchaseRounded: 50000, salePrice: 73000, blacklist: "Non Blacklist", garage: "vhlciv-320", maxSpeed: 175, acceleration: "Entre 4s et 5s", braking: "Bon freinage", turning: "Tourne correctement", storage: 2480 },
  { brand: "Honda", model: "CBR650 R", stock: 0, storePrice: 175270, purchaseRounded: 120000, salePrice: 158000, blacklist: "Blacklist", garage: "motoconcess-35", maxSpeed: 240, acceleration: "Entre 3s et 4s", braking: "Bon freinage", turning: "Incroyable", storage: 0 },
];

const initialData: AppData = {
  catalog: demoCatalog,
  stock: [
    { row: 1, model: "M5 E39", plate: "IML 571", garage: "vhlciv-120", storePrice: 284690, purchasePrice: 180000, salePrice: 257000, comments: "", maxSpeed: 250, acceleration: "Entre 3s et 4s", braking: "Bon freinage", turning: "Tourne correctement", storage: 2480 },
    { row: 2, model: "M3 G81 Touring", plate: "FVG 753", garage: "vhlciv-151", storePrice: 168265, purchasePrice: 110000, salePrice: 152000, comments: "", maxSpeed: 270, acceleration: "Entre 3s et 4s", braking: "Incroyable", turning: "Tourne correctement", storage: 2800 },
    { row: 3, model: "Challenger", plate: "MJJ 085", garage: "vhlciv-75", storePrice: 310000, purchasePrice: 180000, salePrice: 279000, comments: "", maxSpeed: 250, acceleration: "Entre 3s et 4s", braking: "Correct", turning: "Prendre large", storage: 2400 },
  ],
  purchases: [],
  sales: [],
  deposits: [],
  blacklist: {
    vehicles: [{ brand: "Honda", model: "CBR650 R", condition: "BANNI", reason: "Difficulté pour la vendre" }],
    people: [{ name: "Exemple Client", reason: "Exemple de fiche blacklist" }],
  },
};

function field(form: FormData, name: string) {
  return String(form.get(name) ?? "").trim();
}

export default function HomePage() {
  const [tab, setTab] = useState<Tab>("dashboard");
  const [data, setData] = useState<AppData>(initialData);
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState("");
  const [selectedStockPlate, setSelectedStockPlate] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setData(JSON.parse(saved) as AppData);
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data, ready]);

  const selectedVehicle = useMemo(
    () => data.stock.find((vehicle) => vehicle.plate === selectedStockPlate),
    [data.stock, selectedStockPlate],
  );

  const stats = useMemo(() => ({
    stock: data.stock.length,
    purchases: data.purchases.length,
    sales: data.sales.length,
    revenue: data.sales.reduce((total, sale) => total + sale.salePrice, 0),
    profit: data.sales.reduce((total, sale) => total + sale.profit, 0),
    commissions: data.sales.reduce((total, sale) => total + sale.commission, 0),
  }), [data]);

  function notify(text: string) {
    setMessage(text);
    window.setTimeout(() => setMessage(""), 3500);
  }

  function addPurchase(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const model = field(form, "model");
    const plate = field(form, "plate").toUpperCase();
    const catalogVehicle = data.catalog.find((vehicle) => vehicle.model === model);
    if (!catalogVehicle) return;
    if (data.stock.some((vehicle) => vehicle.plate === plate)) {
      notify("Cette plaque existe déjà dans le stock.");
      return;
    }

    const purchasePrice = Number(field(form, "purchasePrice"));
    const purchase: Purchase = {
      date: field(form, "date"), model, plate, purchasePrice,
      client: field(form, "client"), employee: field(form, "employee"),
      comments: field(form, "comments"),
    };
    const stockVehicle: StockVehicle = {
      row: Date.now(), model, plate, purchasePrice,
      garage: catalogVehicle.garage, storePrice: catalogVehicle.storePrice,
      salePrice: catalogVehicle.salePrice, comments: purchase.comments,
      maxSpeed: catalogVehicle.maxSpeed, acceleration: catalogVehicle.acceleration,
      braking: catalogVehicle.braking, turning: catalogVehicle.turning,
      storage: catalogVehicle.storage,
    };
    setData((current) => ({ ...current, purchases: [purchase, ...current.purchases], stock: [stockVehicle, ...current.stock] }));
    formElement.reset();
    notify("Achat enregistré et véhicule ajouté au stock.");
  }

  function addSale(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const plate = field(form, "plate");
    const vehicle = data.stock.find((item) => item.plate === plate);
    if (!vehicle) return;
    const salePrice = Number(field(form, "salePrice"));
    const commission = Math.round(salePrice * 0.06);
    const sale: Sale = {
      date: field(form, "date"), model: vehicle.model, plate,
      client: field(form, "client"), employee: field(form, "employee"),
      salePrice, purchasePrice: vehicle.purchasePrice,
      commission, profit: salePrice - vehicle.purchasePrice,
    };
    setData((current) => ({ ...current, sales: [sale, ...current.sales], stock: current.stock.filter((item) => item.plate !== plate) }));
    setSelectedStockPlate("");
    formElement.reset();
    notify("Vente enregistrée et véhicule retiré du stock.");
  }

  function addDeposit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const clientPrice = Number(field(form, "clientPrice"));
    const commission = Number(field(form, "commission"));
    const deposit: Deposit = {
      date: field(form, "date"), model: field(form, "model"), plate: field(form, "plate").toUpperCase(),
      owner: field(form, "owner"), phone: field(form, "phone"), status: field(form, "status"),
      negotiation: field(form, "negotiation"), buyer: field(form, "buyer"), clientPrice, commission,
      salePrice: clientPrice + commission,
    };
    setData((current) => ({ ...current, deposits: [deposit, ...current.deposits] }));
    formElement.reset();
    notify("Dépôt-vente ajouté.");
  }

  function addVehicleBlacklist(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const vehicle = { brand: field(form, "brand"), model: field(form, "model"), condition: field(form, "condition"), reason: field(form, "reason") };
    setData((current) => ({ ...current, blacklist: { ...current.blacklist, vehicles: [vehicle, ...current.blacklist.vehicles] } }));
    formElement.reset();
    notify("Véhicule ajouté à la blacklist.");
  }

  function addPersonBlacklist(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const person = { name: field(form, "name"), reason: field(form, "reason") };
    setData((current) => ({ ...current, blacklist: { ...current.blacklist, people: [person, ...current.blacklist.people] } }));
    formElement.reset();
    notify("Personne ajoutée à la blacklist.");
  }

  function resetDemo() {
    localStorage.removeItem(STORAGE_KEY);
    setData(initialData);
    setSelectedStockPlate("");
    setTab("dashboard");
    notify("Données de démonstration réinitialisées.");
  }

  const nav: Array<{ id: Tab; label: string; icon: string }> = [
    { id: "dashboard", label: "Tableau de bord", icon: "▦" },
    { id: "purchase", label: "Nouvel achat", icon: "+" },
    { id: "sale", label: "Nouvelle vente", icon: "€" },
    { id: "stock", label: "Stock", icon: "◆" },
    { id: "deposit", label: "Dépôt-vente", icon: "⇄" },
    { id: "blacklist", label: "Blacklist", icon: "!" },
  ];

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand"><div className="brand-mark small">SA</div><div><strong>Stan Auto</strong><span>Version locale</span></div></div>
        <nav>{nav.map((item) => <button key={item.id} className={tab === item.id ? "active" : ""} onClick={() => setTab(item.id)}><span>{item.icon}</span>{item.label}</button>)}</nav>
        <button className="logout-button" onClick={resetDemo}>Réinitialiser la démo</button>
      </aside>

      <section className="workspace">
        <header className="topbar"><div><p className="eyebrow">PANNEAU DE GESTION</p><h1>{nav.find((item) => item.id === tab)?.label}</h1></div><span className="local-badge">Données locales</span></header>
        {message && <p className="alert success">{message}</p>}
        {!ready ? <div className="panel">Chargement…</div> : null}

        {ready && tab === "dashboard" && <Dashboard data={data} stats={stats} />}
        {ready && tab === "purchase" && <PurchaseForm data={data} onSubmit={addPurchase} />}
        {ready && tab === "sale" && <SaleForm data={data} selectedPlate={selectedStockPlate} selectedVehicle={selectedVehicle} onPlateChange={setSelectedStockPlate} onSubmit={addSale} />}
        {ready && tab === "stock" && <StockTable stock={data.stock} />}
        {ready && tab === "deposit" && <DepositPanel data={data} onSubmit={addDeposit} />}
        {ready && tab === "blacklist" && <BlacklistPanel data={data} onVehicleSubmit={addVehicleBlacklist} onPersonSubmit={addPersonBlacklist} />}
      </section>
    </main>
  );
}

function Dashboard({ data, stats }: { data: AppData; stats: { stock: number; purchases: number; sales: number; revenue: number; profit: number; commissions: number } }) {
  const cards = [["Véhicules en stock", stats.stock], ["Achats enregistrés", stats.purchases], ["Ventes enregistrées", stats.sales], ["Chiffre des ventes", euro(stats.revenue)], ["Bénéfice brut", euro(stats.profit)], ["Commissions", euro(stats.commissions)]];
  return <><div className="stats-grid">{cards.map(([label, value]) => <article className="stat-card" key={String(label)}><span>{label}</span><strong>{value}</strong></article>)}</div><div className="two-columns"><section className="panel"><div className="panel-title"><h2>Derniers achats</h2><span>{data.purchases.length}</span></div><div className="compact-list">{data.purchases.slice(0, 8).map((item, index) => <div key={`${item.plate}-${index}`}><div><strong>{item.model}</strong><span>{item.plate}</span></div><div><strong>{euro(item.purchasePrice)}</strong><span>{item.employee}</span></div></div>)}{!data.purchases.length && <p className="muted">Aucun achat saisi pour le moment.</p>}</div></section><section className="panel"><div className="panel-title"><h2>Dernières ventes</h2><span>{data.sales.length}</span></div><div className="compact-list">{data.sales.slice(0, 8).map((item, index) => <div key={`${item.plate}-${index}`}><div><strong>{item.model}</strong><span>{item.client}</span></div><div><strong>{euro(item.salePrice)}</strong><span>{item.employee}</span></div></div>)}{!data.sales.length && <p className="muted">Aucune vente saisie pour le moment.</p>}</div></section></div></>;
}

function PurchaseForm({ data, onSubmit }: { data: AppData; onSubmit: (event: FormEvent<HTMLFormElement>) => void }) {
  return <section className="panel form-panel"><h2>Enregistrer l’achat d’un véhicule</h2><p className="muted">Pour cette version, l’achat est enregistré uniquement dans le navigateur.</p><form className="form-grid" onSubmit={onSubmit}><label>Date<input name="date" type="date" defaultValue={today()} required /></label><label>Modèle<select name="model" required defaultValue=""><option value="" disabled>Choisir un véhicule</option>{data.catalog.map((v, i) => <option key={`${v.model}-${i}`} value={v.model}>{v.brand} — {v.model} ({euro(v.storePrice)})</option>)}</select></label><label>Plaque<input name="plate" placeholder="ABC 123" required /></label><label>Prix d’achat<input name="purchasePrice" type="number" min="1" step="1" required /></label><label>Identité du client<input name="client" required /></label><label>Employé<input name="employee" required /></label><label className="full-width">Commentaires<input name="comments" placeholder="Facultatif" /></label><button className="primary-button full-width">Enregistrer l’achat</button></form></section>;
}

function SaleForm({ data, selectedPlate, selectedVehicle, onPlateChange, onSubmit }: { data: AppData; selectedPlate: string; selectedVehicle?: StockVehicle; onPlateChange: (value: string) => void; onSubmit: (event: FormEvent<HTMLFormElement>) => void }) {
  return <section className="panel form-panel"><h2>Enregistrer une vente</h2><p className="muted">La vente retire immédiatement le véhicule du stock local.</p><form className="form-grid" onSubmit={onSubmit}><label>Date<input name="date" type="date" defaultValue={today()} required /></label><label>Véhicule en stock<select name="plate" value={selectedPlate} onChange={(e) => onPlateChange(e.target.value)} required><option value="" disabled>Choisir un véhicule</option>{data.stock.map((v) => <option key={`${v.plate}-${v.row}`} value={v.plate}>{v.model} — {v.plate}</option>)}</select></label><label>Identité du client<input name="client" required /></label><label>Employé<input name="employee" required /></label><label>Prix de vente<input name="salePrice" type="number" min="1" step="1" defaultValue={selectedVehicle?.salePrice || ""} key={selectedVehicle?.plate || "empty"} required /></label><div className="summary-box"><span>Acheté</span><strong>{selectedVehicle ? euro(selectedVehicle.purchasePrice) : "—"}</strong><span>Conseillé</span><strong>{selectedVehicle ? euro(selectedVehicle.salePrice) : "—"}</strong></div><button className="primary-button full-width" disabled={!data.stock.length}>Enregistrer la vente</button></form></section>;
}

function StockTable({ stock }: { stock: StockVehicle[] }) {
  return <section className="panel"><div className="panel-title"><h2>Véhicules disponibles</h2><span>{stock.length}</span></div><div className="table-wrap"><table><thead><tr><th>Modèle</th><th>Plaque</th><th>Achat</th><th>Vente conseillée</th><th>Vitesse</th><th>Garage</th></tr></thead><tbody>{stock.map((v) => <tr key={`${v.plate}-${v.row}`}><td><strong>{v.model}</strong></td><td>{v.plate}</td><td>{euro(v.purchasePrice)}</td><td>{euro(v.salePrice)}</td><td>{v.maxSpeed || "—"}</td><td>{v.garage || "—"}</td></tr>)}</tbody></table>{!stock.length && <p className="empty-state">Aucun véhicule en stock.</p>}</div></section>;
}

function DepositPanel({ data, onSubmit }: { data: AppData; onSubmit: (event: FormEvent<HTMLFormElement>) => void }) {
  return <div className="content-stack"><section className="panel form-panel"><h2>Nouveau dépôt-vente</h2><form className="form-grid" onSubmit={onSubmit}><label>Date<input name="date" type="date" defaultValue={today()} required /></label><label>Modèle<select name="model" required defaultValue=""><option value="" disabled>Choisir un véhicule</option>{data.catalog.map((v, i) => <option key={`${v.model}-${i}`} value={v.model}>{v.brand} — {v.model}</option>)}</select></label><label>Plaque<input name="plate" required /></label><label>Propriétaire<input name="owner" required /></label><label>Téléphone<input name="phone" required /></label><label>État<select name="status" defaultValue="En vente"><option>En vente</option><option>En attente d&apos;être reprise</option><option>A payer</option><option>Véhicule repris</option><option>Rembourser</option></select></label><label>Négociation<select name="negotiation" defaultValue="Possible"><option>Possible</option><option>Légère</option><option>Impossible</option></select></label><label>Acheteur / employé<input name="buyer" /></label><label>Prix du client<input name="clientPrice" type="number" min="1" required /></label><label>Commission Stan Auto<input name="commission" type="number" min="0" required /></label><button className="primary-button full-width">Ajouter le dépôt-vente</button></form></section><section className="panel"><div className="panel-title"><h2>Dépôts existants</h2><span>{data.deposits.length}</span></div><div className="table-wrap"><table><thead><tr><th>Véhicule</th><th>Propriétaire</th><th>État</th><th>Prix final</th></tr></thead><tbody>{data.deposits.map((d, i) => <tr key={`${d.plate}-${i}`}><td><strong>{d.model}</strong><br/><span className="muted">{d.plate}</span></td><td>{d.owner}</td><td>{d.status}</td><td>{euro(d.salePrice)}</td></tr>)}</tbody></table>{!data.deposits.length && <p className="empty-state">Aucun dépôt-vente.</p>}</div></section></div>;
}

function BlacklistPanel({ data, onVehicleSubmit, onPersonSubmit }: { data: AppData; onVehicleSubmit: (event: FormEvent<HTMLFormElement>) => void; onPersonSubmit: (event: FormEvent<HTMLFormElement>) => void }) {
  return <div className="content-stack"><div className="two-columns"><section className="panel form-panel"><h2>Ajouter un véhicule</h2><form className="form-stack" onSubmit={onVehicleSubmit}><label>Marque<input name="brand" required /></label><label>Modèle<input name="model" required /></label><label>Condition<select name="condition"><option>BANNI</option><option>Blacklist avec conditions</option></select></label><label>Raison<textarea name="reason" required /></label><button className="danger-button">Ajouter à la blacklist</button></form></section><section className="panel form-panel"><h2>Ajouter une personne</h2><form className="form-stack" onSubmit={onPersonSubmit}><label>Nom et prénom<input name="name" required /></label><label>Raison<textarea name="reason" required /></label><button className="danger-button">Ajouter à la blacklist</button></form></section></div><div className="two-columns"><section className="panel"><div className="panel-title"><h2>Véhicules</h2><span>{data.blacklist.vehicles.length}</span></div><div className="compact-list">{data.blacklist.vehicles.map((v, i) => <div key={`${v.model}-${i}`}><div><strong>{v.brand} {v.model}</strong><span>{v.condition}</span></div><div className="reason">{v.reason}</div></div>)}</div></section><section className="panel"><div className="panel-title"><h2>Personnes</h2><span>{data.blacklist.people.length}</span></div><div className="compact-list">{data.blacklist.people.map((p, i) => <div key={`${p.name}-${i}`}><div><strong>{p.name}</strong></div><div className="reason">{p.reason}</div></div>)}</div></section></div></div>;
}
