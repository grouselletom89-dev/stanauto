import type { EmployeeDetail, SiteData } from "@/lib/types";

type Cell = string | number | boolean | null | undefined;
type Matrix = Cell[][];
export type WorkbookMatrices = Record<string, Matrix>;

const excelEpoch = Date.UTC(1899, 11, 30);

function cell(rows: Matrix, row: number, col: number): Cell {
  return rows[row]?.[col] ?? "";
}

function text(value: Cell): string {
  if (value === null || value === undefined) return "";
  return String(value).trim();
}

function numberValue(value: Cell): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  const normalized = text(value)
    .replace(/\u00a0/g, "")
    .replace(/€/g, "")
    .replace(/\s/g, "")
    .replace(/,/g, ".");
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : 0;
}

function optionalNumber(value: Cell): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  const raw = text(value);
  if (!raw || ["non trouvé", "non trouve", "x", "‎"].includes(raw.toLowerCase())) return null;
  const parsed = Number(raw.replace(/\s/g, "").replace(/,/g, "."));
  return Number.isFinite(parsed) ? parsed : null;
}

function dateValue(value: Cell): string {
  if (typeof value === "number" && value > 30000) {
    return new Date(excelEpoch + value * 86400000).toISOString().slice(0, 10);
  }
  const raw = text(value);
  if (!raw || raw.toUpperCase() === "X") return "";
  const french = raw.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (french) return `${french[3]}-${french[2].padStart(2, "0")}-${french[1].padStart(2, "0")}`;
  return raw;
}

function parseEmployeeDetail(sheetName: string, rows: Matrix): EmployeeDetail {
  const info: Record<string, string> = {};
  rows.forEach((row) => {
    const value = text(row?.[4]);
    if (!value || value === "Informations :" || !value.includes(":")) return;
    const [key, ...rest] = value.split(":");
    info[key.trim().toLowerCase()] = rest.join(":").trim();
  });

  const reimbursements = rows.slice(4).flatMap((row, index) => {
    const model = text(row?.[8]);
    const plate = text(row?.[9]).toUpperCase();
    const amount = optionalNumber(row?.[10]);
    if (!model || !plate || amount === null) return [];
    return [{
      row: index + 5,
      date: dateValue(row?.[7]),
      model,
      plate,
      amount: Math.round(amount),
      status: text(row?.[11]),
      reimbursedBy: text(row?.[12]),
    }];
  });

  return {
    sheetName,
    name: info["nom prénom"] ?? "",
    birthDate: info["date de naissance"] ?? "",
    grade: info.grade ?? "",
    entryDate: info["date d'entrée dans l'entreprise"] ?? "",
    exitDate: info["date de sortie de l'entreprise"] ?? "",
    phone: info["téléphone"] ?? "",
    responsible: text(cell(rows, 2, 7)),
    remaining: Math.round(numberValue(cell(rows, 4, 6))),
    reimbursements,
    absences: [],
    sanctions: [],
  };
}

export function parseWorkbook(m: WorkbookMatrices): SiteData {
  const magasin = m["Magasin"] ?? [];
  const achats = m["Fiche des Achats"] ?? [];
  const stockRows = m["Stock"] ?? [];
  const ventes = m["Fiche des Ventes"] ?? [];
  const tombolaRows = m["Fiche tombola"] ?? [];
  const depotRows = m["Dépot vente"] ?? [];
  const blacklistRows = m["Blacklist"] ?? [];
  const compta = m["Comptabilité"] ?? [];

  const catalog = magasin.slice(3).flatMap((row) => {
    if (!text(row?.[1])) return [];
    return [{
      brand: text(row?.[0]),
      model: text(row?.[1]),
      stock: Math.round(numberValue(row?.[2])),
      storePrice: Math.round(numberValue(row?.[3])),
      purchasePrice: Math.round(numberValue(row?.[4])),
      purchaseRounded: Math.round(numberValue(row?.[5])),
      salePrice: Math.round(numberValue(row?.[6])),
      blacklist: text(row?.[7]),
      garage: text(row?.[8]),
      maxSpeed: text(row?.[9]),
      acceleration: text(row?.[10]),
      braking: text(row?.[11]),
      turning: text(row?.[12]),
      storage: text(row?.[13]),
      hitch: text(row?.[14]),
    }];
  });

  const purchases = achats.slice(5).flatMap((row, index) => {
    const model = text(row?.[2]);
    const plate = text(row?.[3]).toUpperCase();
    if (!model || !plate) return [];
    return [{
      row: index + 6,
      date: dateValue(row?.[1]),
      model,
      plate,
      storePrice: Math.round(numberValue(row?.[4])),
      purchasePrice: Math.round(numberValue(row?.[5])),
      recommendedSalePrice: Math.round(numberValue(row?.[6])),
      client: text(row?.[7]),
      employee: text(row?.[8]),
    }];
  });

  const stock = stockRows.slice(4).flatMap((row, index) => {
    const model = text(row?.[1]);
    const plate = text(row?.[2]).toUpperCase();
    if (!model || !plate) return [];
    const purchase = optionalNumber(row?.[5]);
    return [{
      row: index + 5,
      model,
      plate,
      garage: text(row?.[3]),
      storePrice: Math.round(numberValue(row?.[4])),
      purchasePrice: purchase === null ? 0 : Math.round(purchase),
      purchaseLabel: purchase === null ? text(row?.[5]) : "",
      salePrice: Math.round(numberValue(row?.[6])),
      comments: text(row?.[7]),
      maxSpeed: text(row?.[8]),
      acceleration: text(row?.[9]),
      braking: text(row?.[10]),
      turning: text(row?.[11]),
      storage: text(row?.[12]),
      hitch: text(row?.[13]),
    }];
  });

  const sales = ventes.slice(5).flatMap((row, index) => {
    const model = text(row?.[2]);
    const plate = text(row?.[3]).toUpperCase();
    if (!model || !plate) return [];
    return [{
      row: index + 6,
      date: dateValue(row?.[1]),
      model,
      plate,
      storePrice: Math.round(numberValue(row?.[4])),
      client: text(row?.[5]),
      employee: text(row?.[6]),
      salePrice: Math.round(numberValue(row?.[8])),
      purchasePrice: Math.round(numberValue(row?.[9])),
      turnover: Math.round(numberValue(row?.[10])),
      commission: Math.round(numberValue(row?.[11])),
      grossProfit: Math.round(numberValue(row?.[12])),
    }];
  });

  const deposits = depotRows.slice(3).flatMap((row, index) => {
    const model = text(row?.[1]);
    const plate = text(row?.[2]).toUpperCase();
    if (!model || !plate) return [];
    const dealerPrice = optionalNumber(row?.[8]);
    return [{
      row: index + 4,
      date: dateValue(row?.[0]),
      model,
      plate,
      owner: text(row?.[3]),
      status: text(row?.[4]),
      negotiation: text(row?.[5]),
      buyer: text(row?.[6]),
      phone: text(row?.[7]),
      dealerPrice: dealerPrice === null ? 0 : Math.round(dealerPrice),
      dealerPriceLabel: dealerPrice === null ? text(row?.[8]) : "",
      clientPrice: Math.round(numberValue(row?.[9])),
      commission: Math.round(numberValue(row?.[10])),
      salePrice: Math.round(numberValue(row?.[11])),
    }];
  });

  const blacklistedVehicles = blacklistRows.slice(2).flatMap((row) => text(row?.[2]) ? [{
    brand: text(row?.[1]),
    model: text(row?.[2]),
    condition: text(row?.[3]),
    reason: text(row?.[4]),
  }] : []);

  const blacklistedPeople = blacklistRows.slice(2).flatMap((row) => text(row?.[6]) ? [{
    name: text(row?.[6]),
    reason: text(row?.[7]),
  }] : []);

  const participants = tombolaRows.slice(3).flatMap((row, index) => text(row?.[1]) ? [{
    row: index + 4,
    name: text(row?.[1]),
    tickets: Math.round(numberValue(row?.[2])),
    expense: Math.round(numberValue(row?.[3])),
  }] : []);

  const prizes = tombolaRows.slice(3).flatMap((row, index) => text(row?.[5]) ? [{
    row: index + 4,
    model: text(row?.[5]),
    plate: text(row?.[6]).toUpperCase(),
    garage: text(row?.[7]),
    storePrice: Math.round(numberValue(row?.[8])),
    purchasePrice: Math.round(numberValue(row?.[9])),
    salePrice: Math.round(numberValue(row?.[10])),
  }] : []);

  const employees = compta.slice(3, 13).flatMap((row, index) => text(row?.[2]) ? [{
    row: index + 4,
    role: text(row?.[1]),
    name: text(row?.[2]),
    phone: text(row?.[3]),
    purchases: Math.round(numberValue(row?.[4])),
    sales: Math.round(numberValue(row?.[5])),
    commission: numberValue(row?.[6]),
    recruitments: Math.round(numberValue(row?.[7])),
    administrative: text(row?.[9]),
    salary: numberValue(row?.[10]),
  }] : []);

  const baseSheets = new Set(["Comptabilité", "Magasin", "Fiche des Achats", "Stock", "Fiche des Ventes", "Fiche tombola", "Dépot vente", "Blacklist", "Catalogue Concess", "Exemple  Fiche Achat-Vendeur"]);
  const employeeDetails = Object.entries(m)
    .filter(([name]) => !baseSheets.has(name) && name.includes("|"))
    .map(([name, rows]) => parseEmployeeDetail(name, rows))
    .filter((item) => item.name);

  return {
    meta: {
      source: "google",
      sourceLabel: "Google Sheets — lecture seule",
      syncedAt: new Date().toISOString(),
      sheetConfigured: true,
    },
    catalog,
    stock,
    purchases,
    sales,
    deposits,
    blacklist: { vehicles: blacklistedVehicles, people: blacklistedPeople },
    tombola: {
      ticketCapacity: 2000,
      ticketsRemaining: Math.round(numberValue(cell(tombolaRows, 0, 10))),
      totalIncome: Math.round(numberValue(cell(tombolaRows, 0, 8))),
      profit: Math.round(numberValue(cell(tombolaRows, 0, 12))),
      participants,
      prizes,
    },
    employees,
    employeeDetails,
    financials: {
      stockSaturday: Math.round(numberValue(cell(compta, 15, 2))),
      vehiclesOnLot: Math.round(numberValue(cell(compta, 16, 2))),
      totalCommissions: numberValue(cell(compta, 16, 3)),
      vehiclesPurchased: Math.round(numberValue(cell(compta, 16, 4))),
      vehiclesSold: Math.round(numberValue(cell(compta, 16, 5))),
      totalSalary: numberValue(cell(compta, 16, 9)),
      totalSales: Math.round(numberValue(cell(compta, 17, 2))),
      averageInteraction: numberValue(cell(compta, 18, 3)),
      totalInteractions: Math.round(numberValue(cell(compta, 18, 4))),
      mealTickets: numberValue(cell(compta, 18, 6)),
      repairs: numberValue(cell(compta, 18, 9)),
      totalPurchases: Math.round(numberValue(cell(compta, 18, 2))),
      fleetValue: Math.round(numberValue(cell(compta, 19, 2))),
      grossProfit: numberValue(cell(compta, 22, 1)),
      startCash: numberValue(cell(compta, 22, 2)),
      turnover: numberValue(cell(compta, 22, 3)),
      depositRefunds: numberValue(cell(compta, 22, 4)),
      moneyIn: numberValue(cell(compta, 22, 6)),
      netProfit: numberValue(cell(compta, 24, 1)),
      theoreticalCash: numberValue(cell(compta, 24, 2)),
      taxes: numberValue(cell(compta, 24, 3)),
      moneyOut: numberValue(cell(compta, 24, 6)),
    },
  };
}
