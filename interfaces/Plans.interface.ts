export interface FilterPlans {
  filter: string;
  offset?: number;
  limit: number;
  status: string;
  nextDelivery: string;
  frequency: string;
}

export interface Plan {
  id: number;
  status: string;
  nextPayment: Date;
  nextDelivery: Date;
  order: Order[];
  user: User;
  ordersCount: number;
}

export interface Order {
  frequency: string;
  statusOrder: string;
  name: string;
}

export interface User {
  id: string;
  photoUrl: string;
}

export interface PlanDetail {
  id: number;
  status: string;
  createdAt: Date;
  order: OrderPlan[];
  address: AddressList;
  user: User;
}
export interface ListProducts {
  id: number;
  name: string;
  imageProduct: string;
  description: string;
  "amount(gr)": number;
  typePet: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  nutritionalInformation: NutritionalInformation;
  recommended: boolean;
}

export interface NutritionalInformation {
  id: number;
  imageNutritional: string;
  ingredients: string;
  additionalDescription: string;
  createdAt: Date;
  updatedAt: Date;
  attributes: Attribute[];
}

export interface Attribute {
  id: number;
  key: string;
  value: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface OrderPlan {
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
  city: string;
  name: string;
  phone: string;
  email: string;
  identification: string;
  nextDelivery: Date;
  orderDetail: OrderDetail[];
}

export interface OrderDetail {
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
  id: string;
  countryCode: string;
  typePerson: string;
  documentType: DocumentType;
  pets: Pet[];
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
  sex: string;
  age: number;
  month: number;
  currentWeight: number;
  sterilization: boolean;
  race: Race;
  petsActivity: BodyCondition;
  bodyCondition: BodyCondition;
}

export interface BodyCondition {
  id: number;
  bodyCondition?: string;
  description: string;
  image: string;
  title?: string;
}

export interface Race {
  id: number;
  name: string;
}

export interface OrderList {
  id: number;
  subtotal: number;
  shipping: number;
  discount: number;
  iva: number;
  total: number;
  frequency: string;
  statusPayment: string;
  statusOrder: string;
  createdAt: Date;
  updatedAt: Date;
  brand: string;
  lastFour: string;
  cardName: string;
  address: string;
  complement: string;
  city: string;
  name: string;
  phone: string;
  email: string;
  identification: string;
  nextPayment: null;
  nextDelivery: null;
  asset: boolean;
  attemptApproved: boolean;
  numberOfAttempts: number;
}
export interface FilterOrders {
  filter: string;
  offset: number;
  limit: number;
  statusOrder: string;
  statusPayment: string;
  nextDelivery: string;
  status: string;
}

export interface Summary {
  subtotal: number;
  iva: number;
  discount: number;
  total: number;
  frequency: string;
  pets: PetSummary[];
}

export interface PetSummary {
  price: number;
  pet: string;
  products: ProductSummary[];
}

export interface ProductSummary {
  name: string;
  amount: number;
}

export interface PetsList {
  id: number;
  name: string;
  sex: string;
  age: number;
  month: number;
  race: Race;
  user: User;
}

export interface UserPets {
  id: string;
  order: Order[];
  photoUrl: string;
}

export interface OrderPets {
  id: number;
  orderDetail: OrderDetailPets[];
}

export interface OrderDetailPets {
  idealPortion: string;
  detailProducts: DetailProductPets[];
}

export interface DetailProductPets {
  name: string;
  numberOfPackages: number;
}

export interface AddressList {
  id: number;
  address: string;
  complement: string;
  latitude: string;
  longitude: string;
  predetermined: boolean;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  cities: Cities;
}

export interface Cities {
  id: number;
  name: string;
}

export interface Municipalities extends Cities {
  shippingCost: number;
  alegraId: null | string;
}

export interface ReasonsToInactive {
  id: number;
  name: string;
  status: string;
  createdAt: Date;
}
