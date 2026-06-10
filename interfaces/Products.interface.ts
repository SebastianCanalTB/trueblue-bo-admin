export interface Products {
  id: number;
  name: string;
  imageProduct: string;
  description: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  references: Reference[];
}

export interface Reference {
  id: number;
  amount: number;
  price: number;
  createdAt: Date;
  updatedAt: Date;
}
export interface FilterProducts {
  filter: string;
  status: string;
  limit: number;
  offset: number;
}

export interface ProductDetail {
  complementaryImage: string;
  typePet: string;
  id: number;
  name: string;
  imageProduct: string;
  description: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  references: Reference[];
  nutritionalInformation: NutritionalInformation;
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
