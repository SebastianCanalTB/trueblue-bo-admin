export interface FormShippingCost {
  filter: string;
  status: string;
  limit: number;
  offset: number;
}

export interface GetShippingCostResponse {
  id: number;
  city: string;
  shippingCost: number;
  limitForFreeDeliveries: number;
  notApplicable: boolean;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface GetShippingCostByIdResponse {
  id: number;
  city: string;
  shippingCost: number;
  limitForFreeDeliveries: number;
  notApplicable: boolean;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface FormUploadFile {
  file: File;
}

export interface FormUpdateShippingCost {
  shippingCost: number;
  limitForFreeDeliveries: number;
  notApplicable: boolean;
}
