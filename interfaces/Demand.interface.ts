export interface DemandPayload {
  startDate: string;
  finalDate: string;
}

export interface DemandRange {
  startDate: string;
  finalDate: string;
}

export interface DemandProductData {
  product: string;
  [date: string]: string | number;
}

export interface DemandResponse {
  range: DemandRange;
  days: string[];
  data: DemandProductData[];
}

export interface DemandState {
  demandData: DemandResponse | null;
}
