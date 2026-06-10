import { defineStore } from "pinia";
import type {
  GetCouponResponse,
  Cupons,
  FormUpdateCoupon,
  FilterCoupons,
} from "~/interfaces/coupons.interface";
interface State {
  cupons: Cupons[];
  couponById: GetCouponResponse;
  filter: FilterCoupons;
}
const module = "cupon";
export const useCuponStore = defineStore("cupon", {
  state: (): State => ({
    cupons: [],
    couponById: {} as GetCouponResponse,
    filter: {
      limit: 10,
      offset: 0,
      filter: "",
      startDate: "",
      endDate: "",
    },
  }),
  actions: {
    async getCuponsList() {
      this.cupons = [];
      const response = await useApiServices({
        method: "POST",
        typeHeader: "auth",
        url: module + "/get-all-cupons",
        data: this.filter,
      });
      if (response.status && response.code === 100) {
        this.cupons = response.data.cupons;
      }
      return response;
    },
    async createCupon(_form: any) {
      const response = await useApiServices({
        method: "POST",
        typeHeader: "auth",
        url: module + "/create-cupon",
        data: _form,
      });

      return response;
    },
    async getDetailCoupon(_id: string | string[]) {
      const response = await useApiServices({
        method: "GET",
        url: `${module}/get-detail-cupon/${_id}`,
        typeHeader: "auth",
      });
      if (response.status && response.code === 100) {
        this.couponById = response.data as GetCouponResponse;
      }
      return response;
    },
    async updateCoupon(_form: FormUpdateCoupon, _id: string | string[]) {
      const response = await useApiServices({
        method: "PUT",
        typeHeader: "auth",
        url: `${module}/update-cupon/${_id}`,
        data: _form,
      });
      return response;
    },
  },
  getters: {
    getAllCupons: (state): Cupons[] => {
      return state.cupons;
    },
    getCouponById: (state): GetCouponResponse => {
      return state.couponById;
    },
  },
});
