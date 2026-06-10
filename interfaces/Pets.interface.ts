export interface Races {
  id: number;
  name: string;
  status: string;
}
export interface BodyCondition {
  id: number;
  name: string;
  description: string;
  image: string;
}
export interface ListActivity {
  id: number;
  title: string;
  description: string;
  image: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}
export interface PetDetails {
  id: number;
  name: string;
  sex: string;
  age: number;
  month: number;
  currentWeight: number;
  sterilization: boolean;
  race: Races;
  petsActivity: ListActivity;
  bodyCondition: BodyCondition;
  planDescription: PlanDescription;
  total: number;
  nextDelivery: Date;
}

export interface PlanDescription {
  id: number;
  idealPortion: string;
  descriptionProducts: DescriptionProduct[];
}

export interface DescriptionProduct {
  id: number;
  products: Races;
}
