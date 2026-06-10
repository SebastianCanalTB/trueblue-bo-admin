import { defineStore } from "pinia";
import type {
  FilterDiscounts,
  FormDiscount,
  GetAllDiscountsResponse,
  GetDiscountByIdResponse,
} from "~/interfaces/Discounts.interface";

interface State {
  discounts: GetAllDiscountsResponse[];
  discountById: GetDiscountByIdResponse;
  filter: FilterDiscounts;
}
const module = "discount";
export const useDiscountStore = defineStore("discount", {
  state: (): State => ({
    discounts: [],
    discountById: {} as GetDiscountByIdResponse,
    filter: {
      limit: 10,
      offset: 0,
      filter: "",
      startDate: "",
      endDate: "",
      status: "",
    },
  }),
  actions: {
    async getDiscountsList() {
      this.discounts = [];
      const response = await useApiServices({
        method: "POST",
        typeHeader: "auth",
        url: `${module}/get-all-discounts`,
        data: this.filter,
      });
      if (response.status && response.code === 100) {
        this.discounts = response.data.discount;
      }
      return response;
    },
    async getDiscount(_id: string | string[]) {
      const response = await useApiServices({
        method: "GET",
        typeHeader: "auth",
        url: `${module}/get-detail-discount/${_id}`,
      });
      if (response.status && response.code === 100) {
        this.discountById = response.data as GetDiscountByIdResponse;
      }
      return response;
    },
    async createDiscount(_form: FormDiscount) {
      const response = await useApiServices({
        method: "POST",
        typeHeader: "auth",
        url: `${module}/create-discount`,
        data: _form,
      });
      return response;
    },
    async updateDiscount(_form: FormDiscount, _id: string | string[]) {
      const response = await useApiServices({
        method: "PUT",
        typeHeader: "auth",
        url: `${module}/update-discount/${_id}`,
        data: _form,
      });
      return response;
    },
  },
  getters: {
    getAllDiscounts: (state): GetAllDiscountsResponse[] => {
      return state.discounts;
    },
    getDiscountById: (state): GetDiscountByIdResponse => {
      return state.discountById;
    },
  },
});
