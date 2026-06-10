export enum Status {
  active = "active",
  inactive = "inactive",
}

export enum RoleAdmin {
  operative = "operative",
  administrative = "administrative",
  superadmin = "superadmin",
}

export enum StatusPlans {
  active = "active",
  inactive = "inactive",
  deleted = "deleted",
}

export enum Frequency {
  monthly = "monthly",
  fortnightly = "fortnightly",
}

export enum PersonType {
  natural = "natural",
  company = "company",
}

export enum OrderStatus {
  created = "created",
  in_preparation = "in_preparation",
  on_the_way = "on_the_way",
  pending_payment = "pending_payment",
  cancelled = "cancelled",
  delivered = "delivered",
  returned = "returned",
}

export enum PaymentStatus {
  pending = "pending",
  paid = "paid",
  rejected = "rejected",
  to_refund = "to_refund",
  refunded = "refunded",
}

export enum Sex {
  male = "male",
  female = "female",
}

export enum Decision {
  yes = "yes",
  no = "no",
}

export enum TypeValue {
  value = "value",
  percentage = "percentage",
}

export enum TotalUses {
  unlimited = "unlimited",
  limited = "limited",
}

export enum roles {
  operational = "operational",
  commercial = "commercial",
  superAdmin = "superAdmin",
}
