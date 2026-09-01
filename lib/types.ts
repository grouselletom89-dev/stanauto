export type DataSource = "google" | "snapshot" | "fallback";

export type DataMeta = {
  source: DataSource;
  sourceLabel: string;
  syncedAt: string;
  sheetConfigured: boolean;
  warning?: string;
};

export type CatalogVehicle = {
  brand: string;
  model: string;
  stock: number;
  storePrice: number;
  purchasePrice: number;
  purchaseRounded: number;
  salePrice: number;
  blacklist: string;
  garage: string;
  maxSpeed: string;
  acceleration: string;
  braking: string;
  turning: string;
  storage: string;
  hitch: string;
};

export type StockVehicle = {
  row: number;
  model: string;
  plate: string;
  garage: string;
  storePrice: number;
  purchasePrice: number;
  purchaseLabel: string;
  salePrice: number;
  comments: string;
  maxSpeed: string;
  acceleration: string;
  braking: string;
  turning: string;
  storage: string;
  hitch: string;
};

export type Purchase = {
  row: number;
  date: string;
  model: string;
  plate: string;
  storePrice: number;
  purchasePrice: number;
  recommendedSalePrice: number;
  client: string;
  employee: string;
};

export type Sale = {
  row: number;
  date: string;
  model: string;
  plate: string;
  storePrice: number;
  client: string;
  employee: string;
  salePrice: number;
  purchasePrice: number;
  turnover: number;
  commission: number;
  grossProfit: number;
};

export type Deposit = {
  row: number;
  date: string;
  model: string;
  plate: string;
  owner: string;
  status: string;
  negotiation: string;
  buyer: string;
  phone: string;
  dealerPrice: number;
  dealerPriceLabel: string;
  clientPrice: number;
  commission: number;
  salePrice: number;
};

export type BlacklistedVehicle = {
  brand: string;
  model: string;
  condition: string;
  reason: string;
};

export type BlacklistedPerson = {
  name: string;
  reason: string;
};

export type TombolaParticipant = {
  row: number;
  name: string;
  tickets: number;
  expense: number;
};

export type TombolaPrize = {
  row: number;
  model: string;
  plate: string;
  garage: string;
  storePrice: number;
  purchasePrice: number;
  salePrice: number;
};

export type TombolaData = {
  ticketCapacity: number;
  ticketsRemaining: number;
  totalIncome: number;
  profit: number;
  participants: TombolaParticipant[];
  prizes: TombolaPrize[];
};

export type Employee = {
  row: number;
  role: string;
  name: string;
  phone: string;
  purchases: number;
  sales: number;
  commission: number;
  recruitments: number;
  administrative: string;
  salary: number;
};

export type Reimbursement = {
  row: number;
  date: string;
  model: string;
  plate: string;
  amount: number;
  status: string;
  reimbursedBy: string;
};

export type EmployeeDetail = {
  sheetName: string;
  name: string;
  birthDate: string;
  grade: string;
  entryDate: string;
  exitDate: string;
  phone: string;
  responsible: string;
  remaining: number;
  reimbursements: Reimbursement[];
  absences: Array<{ date: string; reason: string }>;
  sanctions: Array<{ date: string; type: string; reason: string }>;
};

export type Financials = {
  stockSaturday: number;
  vehiclesOnLot: number;
  totalCommissions: number;
  vehiclesPurchased: number;
  vehiclesSold: number;
  totalSalary: number;
  totalSales: number;
  averageInteraction: number;
  totalInteractions: number;
  mealTickets: number;
  repairs: number;
  totalPurchases: number;
  fleetValue: number;
  grossProfit: number;
  startCash: number;
  turnover: number;
  depositRefunds: number;
  moneyIn: number;
  netProfit: number;
  theoreticalCash: number;
  taxes: number;
  moneyOut: number;
};

export type SiteData = {
  meta: DataMeta;
  catalog: CatalogVehicle[];
  stock: StockVehicle[];
  purchases: Purchase[];
  sales: Sale[];
  deposits: Deposit[];
  blacklist: {
    vehicles: BlacklistedVehicle[];
    people: BlacklistedPerson[];
  };
  tombola: TombolaData;
  employees: Employee[];
  employeeDetails: EmployeeDetail[];
  financials: Financials;
};
