export interface Orders {
  id: number;
  statusPayment: string;
  statusOrder: string;
  createdAt: Date;
  address: string;
  city: string;
  name: string;
  nextDelivery: Date;
  user: User;
}

export interface User {
  id: string;
  photoUrl: string;
}

export interface OrderDetail {
  id: number;
  subtotal: number;
  shipping: number;
  discount: number;
  iva: number;
  total: number;
  frequency: string;
  statusOrder: string;
  createdAt: Date;
  address: string;
  complement: string;
  statusPayment: string | null;
  city: string;
  name: string;
  phone: string;
  email: string;
  identification: string;
  nextDelivery: Date;
  user: User;
  userPlan: UserPlan;
  orderDetail: OrderDetailElement[];
}

export interface OrderDetailElement {
  id: number;
  idealPortion: string;
  pet: string;
  price: number;
  detailProducts: DetailProduct[];
}

export interface DetailProduct {
  id: number;
  name: string;
  numberOfPackages: number;
}

export interface User {
  countryCode: string;
  typePerson: string;
  pets: Pet[];
  documentType: DocumentType;
  photoUrl: string;
}

export interface DocumentType {
  id: number;
  name: string;
  alias: string;
}

export interface Pet {
  id: number;
  name: string;
  age: number;
}

export interface UserPlan {
  id: number;
}

export interface Filter {
  filter: string;
  offset: number;
  limit: number | string;
  statusOrder: string;
  nextDelivery: string;
  delivery: string;
  statusPayment: string;
  cityId: number | string;
}

export interface ProductsDetail {
  id: number;
  idealPortion: string;
  price: number;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  deleted_At: null;
  pets: Pets;
  descriptionProducts: DescriptionProduct[];
}

export interface DescriptionProduct {
  id: number;
  numberOfPackages: number;
  createdAt: Date;
  updatedAt: Date;
  deleted_at: null;
  products: Products;
}

export interface Products {
  id: number;
  name: string;
  imageProduct: string;
  description: string;
  "amount(gr)": number;
  typePet: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Pets {
  id: number;
  name: string;
  sex: string;
  age: number;
  month: number;
  currentWeight: number;
  photo: null;
  sterilization: boolean;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  deleted_at: null;
}

export interface PaymentLogGeneral {
  orderId: number;
  amount: number;
  paymentMethod: string;
  paymentLogs: PaymentLog[];
}

export interface PaymentLog {
  paymentId: number;
  attemptDate: Date;
  type: string;
}

export interface SubOrders {
  id: number;
  orderId: number;
  type: string;
  quickServiceId: null;
  reason: string;
  createdBy: string;
  dispatchMode: string;
  createdAt: Date | string;
  updatedAt: Date | string;
  detailProducts: any[];
}
