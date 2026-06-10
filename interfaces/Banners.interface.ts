export interface GetAllBannersResponse {
  id: number;
  module: string;
  image: string;
  redirection: boolean;
  link: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}
export interface FormGetAllBanners {
  filter: string;
}

export interface GetDetailBannerResponse {
  id: number;
  module: string;
  image: string;
  redirection: boolean;
  link: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}
