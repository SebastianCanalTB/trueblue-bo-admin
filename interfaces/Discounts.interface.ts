export interface GetDiscountByIdResponse {
  id: number;
  description: string;
  type: string;
  valueType: number;
  applicableOrderNumber: number;
  startDate: string;
  endDate: string;
  status: string;
}

export interface GetAllDiscountsResponse {
  id: number;
  name: any;
  code: any;
  description: string;
  type: string;
  valueType: number;
  totalUses: any;
  valueTotalUses: any;
  applicableOrderNumber: number;
  discountType: string;
  startDate: string;
  endDate: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  delete_at: any;
}

export interface FormDiscount {
  description?: string;
  type?: string;
  valueType?: number;
  discountType?: string;
  startDate?: string;
  endDate?: string;
  applicableOrderNumber?: number;
  status?: string;
}
export interface FilterDiscounts {
  limit: number;
  offset: number;
  filter: string;
  startDate: string;
  endDate: string;
  status: string;
}
