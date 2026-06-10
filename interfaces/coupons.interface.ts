export interface GetCouponResponse {
  id: number;
  name: string;
  code: string;
  description?: string;
  type: string;
  valueType: number;
  totalUses: string;
  valueTotalUses: any;
  startDate: string;
  endDate: string;
  status: string;
}

export interface FormUpdateCoupon {
  name?: string;
  code?: string;
  description?: string;
  type?: string;
  valueType?: number;
  totalUses?: string;
  valueTotalUses?: any;
  discountType?: string;
  startDate?: string;
  endDate?: string;
  status?: string;
}

export interface Cupons {
  id: number;
  name: string;
  code: string;
  description: string;
  type: string;
  valueType: number;
  totalUses: string;
  valueTotalUses: null;
  applicableOrderNumber: null;
  discountType: string;
  startDate: Date;
  endDate: Date;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  delete_at: null;
}

export interface FilterCoupons {
  limit: number;
  offset: number;
  filter: string;
  startDate: string;
  endDate: string;
}
