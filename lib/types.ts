export type CatalogVehicle = {
  brand: string;
  model: string;
  stock: number;
  storePrice: number;
  purchaseRounded: number;
  salePrice: number;
  blacklist: string;
  garage: string;
  maxSpeed: string | number;
  acceleration: string;
  braking: string;
  turning: string;
  storage: string | number;
};

export type StockVehicle = {
  row: number;
  model: string;
  plate: string;
  garage: string;
  storePrice: number;
  purchasePrice: number;
  salePrice: number;
  comments: string;
  maxSpeed: string | number;
  acceleration: string;
  braking: string;
  turning: string;
  storage: string | number;
};
