import { defineStore } from "pinia";
import type {
  FormGetAllBanners,
  GetAllBannersResponse,
  GetDetailBannerResponse,
} from "~/interfaces/Banners.interface";

interface State {
  banners: GetAllBannersResponse[];
  banner: GetDetailBannerResponse;
  url: {};
}
const module = "banner";

export const useBannerStore = defineStore("banners", {
  state: (): State => ({
    banners: [],
    banner: {} as GetDetailBannerResponse,
    url: {},
  }),
  actions: {
    async setUrlData(data) {
      this.url = data;
    },
    async getAllBanners(filter: FormGetAllBanners) {
      this.banners = [];
      const response = await useApiServices({
        method: "POST",
        typeHeader: "auth",
        url: `${module}/get-all-banners`,
        data: filter,
      });
      if (response.status && response.code === 100) {
        this.banners = response.data;
      }
    },
    async getDetailBanner(_id: string | string[]) {
      const response = await useApiServices({
        method: "GET",
        url: `${module}/get-detail-banner/${_id}`,
        typeHeader: "auth",
      });
      if (response.status && response.code === 100) {
        this.banner = response.data;
      }
    },
    async updateBanner(form: any, id: string | string[]) {
      const response = await useApiServices({
        method: "PUT",
        url: `${module}/update-banner/${id}`,
        typeHeader: "auth",
        data: form,
        contentType: 0,
      });
      return response;
    },
  },
  getters: {
    getUrl: (state): {} => {
      return state.url;
    },
    getBanners: (state): GetAllBannersResponse[] => {
      return state.banners;
    },
    getBanner: (state): GetDetailBannerResponse => {
      return state.banner;
    },
  },
  persist: true,
});
