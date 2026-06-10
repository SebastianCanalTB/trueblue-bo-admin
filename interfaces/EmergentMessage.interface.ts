export interface GetAllPopUpMessagesResponse {
  id: number;
  frontPage: boolean;
  image: string;
  title: string;
  message: string;
  frequency: string;
  module: string;
  hasAnAccount: boolean;
  label: string;
  link: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface FilterPopUpMessage {
  filter: string;
  status: string;
  createDate: string;
  limit: number;
  offset: number;
}

export interface GetFrequencies {
  name: string;
}

export interface GetModules {
  name: string;
}

export interface GetDetailPopUpMessageResponse {
  id: number;
  frontPage: boolean;
  image: string;
  title: string;
  message: string;
  frequency: string;
  module: string;
  hasAnAccount: boolean;
  label: string;
  link: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}
