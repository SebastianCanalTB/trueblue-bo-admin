export interface Alegra {
  id: string;
  date: Date;
  dueDate: Date;
  datetime: Date;
  observations: null;
  anotation: null;
  termsConditions: string;
  status: string;
  client: Client;
  numberTemplate: NumberTemplate;
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  totalPaid: number;
  balance: number;
  decimalPrecision: string;
  warehouse: PriceList;
  term: string;
  type: string;
  operationType: string;
  paymentForm: string;
  paymentMethod: string;
  purchaseOrderNumber: string;
  seller: null;
  priceList: PriceList;
  stamp: Stamp;
  payments: Payment[];
  items: Item[];
  costCenter: null;
  printingTemplate: PrintingTemplate;
}

export interface Client {
  id: string;
  name: string;
  identification: string;
  phonePrimary: string;
  phoneSecondary: null;
  fax: null;
  mobile: string;
  email: string;
  regime: string;
  identificationType: string;
  address: Address;
  kindOfPerson: string;
  identificationObject: IdentificationObject;
}

export interface Address {
  address: null;
  department: null;
  city: null;
}

export interface IdentificationObject {
  type: string;
  number: string;
}

export interface Item {
  name: string;
  description: null;
  price: number;
  discount: number;
  reference: null | string;
  quantity: number;
  id: string;
  productKey: null;
  unit: string;
  tax: Tax[];
  total: number;
}

export interface Tax {
  id: string;
  name: string;
  percentage: string;
  description: string;
  status: string;
  deductible: string;
  type: string;
  categoryFavorable: Category;
  categoryToBePaid: Category;
  rate: null;
  amount: number;
}

export interface Category {
  id: string;
  idParent: string;
  name: string;
  text: string;
  code: null;
  description: string;
  type: string;
  readOnly: boolean;
  nature: string;
  blocked: string;
  status: string;
  categoryRule: CategoryRule;
  use: string;
  showThirdPartyBalance: boolean;
}

export interface CategoryRule {
  id: string;
  name: string;
  key: string;
}

export interface NumberTemplate {
  id: string;
  prefix: string;
  number: string;
  text: string;
  documentType: string;
  fullNumber: string;
  formattedNumber: string;
  isElectronic: boolean;
}

export interface Payment {
  id: string;
  prefix: null;
  number: string;
  date: Date;
  amount: number;
  paymentMethod: string;
  observations: null;
  anotation: null;
  status: string;
}

export interface PriceList {
  id: string;
  name: string;
}

export interface PrintingTemplate {
  id: string;
  name: string;
  pageSize: string;
  supportedPdfEngine: string;
}

export interface Stamp {
  legalStatus: string;
  cufe: string;
  barCodeContent: string;
  date: Date;
  warnings: string[];
}
