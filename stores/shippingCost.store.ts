import { defineStore } from "pinia";
import type {
  FormShippingCost,
  FormUpdateShippingCost,
  FormUploadFile,
  GetShippingCostByIdResponse,
  GetShippingCostResponse,
} from "~/interfaces/ShippingCost.interface";

interface State {
  file: File;
  shippingCostsList: GetShippingCostResponse[];
  shippingCost: GetShippingCostByIdResponse;
}

const module = "shippingCost";

export const useShippingCostStore = defineStore("ShippingCost", {
  state: (): State => ({
    file: {} as File,
    shippingCostsList: [],
    shippingCost: {} as GetShippingCostByIdResponse,
  }),
  actions: {
    async generateTemplate() {
      const config = useRuntimeConfig();
      let response: Response;

      const options = {
        headers: {
          ...getHeaders("auth"),
          "Content-Type":
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        },
        method: "POST",
      } as any;
      try {
        response = await fetch(
          config.public.API_BASE_URL + `/${module}/generate-template`,
          options
        );
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.style.display = "none";
        a.href = url;
        a.download = "template.xlsx";
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        return response;
      } catch (error) {
        useShowAlert({
          type: "error",
          message: "Downlad file error",
        });
      }
    },
    async uploadFile(file: FormUploadFile) {
      const response = await useApiServices({
        method: "POST",
        typeHeader: "auth",
        url: `${module}/upload-file`,
        contentType: 0,
        data: file,
      });
      return response;
    },
    async getAllShippingCostList(form: FormShippingCost) {
      this.shippingCostsList = [];
      const response = await useApiServices({
        method: "POST",
        typeHeader: "auth",
        url: `${module}/get-all-shipping-cost`,
        data: form,
      });
      if (response.code === 100 && response.status) {
        this.shippingCostsList = response.data.shippingCost;
      }
      return response;
    },
    async changeStatus(id: string | string[]) {
      const response = await useApiServices({
        method: "POST",
        typeHeader: "auth",
        url: `${module}/change-status/${id}`,
      });
      return response;
    },
    async getDetailShippingCost(id: string | string[]) {
      const response = await useApiServices({
        method: "GET",
        typeHeader: "auth",
        url: `${module}/get-detail-shipping-cost/${id}`,
      });
      if (response.code === 100 && response.status) {
        this.shippingCost = response.data;
      }
      return response;
    },
    async updateShippingCost(
      form: FormUpdateShippingCost,
      id: string | string[]
    ) {
      const response = await useApiServices({
        method: "PUT",
        typeHeader: "auth",
        url: `${module}/update-shipping-cost/${id}`,
        data: form,
      });
      return response;
    },
  },
  getters: {
    getShippingCosts: (state): GetShippingCostResponse[] => {
      return state.shippingCostsList;
    },
    getShippingCost: (state): GetShippingCostByIdResponse => {
      return state.shippingCost;
    },
  },
});
