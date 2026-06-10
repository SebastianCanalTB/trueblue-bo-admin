import { defineStore } from "pinia";
import type { Alegra } from "~/interfaces/Alegra.interface";
interface FilterAlegra {
  limit: number;
  order_direction: string;
  order_fiel: string;
  offset: number;
  status: string;
}
interface State {
  invoices: Alegra[];
  firstInvoice: Alegra;
}

const module = "alegra";

export const useAlegraStore = defineStore("alegra", {
  state: (): State => ({
    invoices: [],
    firstInvoice: {} as Alegra,
  }),
  actions: {
    async getFirstInvoice() {
      this.firstInvoice = {} as Alegra;
      const response = await useApiServices({
        method: "GET",
        typeHeader: "auth",
        url: `${module}/get-invoices?limit=${1}&order_direction=DESC&order_fiel=date&start=0&status=${""}`,
      });
      if (response.status && response.code === 100) {
        this.firstInvoice = response.data[0];
      }
      return response;
    },
    async getInvoices(_form: FilterAlegra) {
      this.invoices = [];
      const response = await useApiServices({
        method: "GET",
        typeHeader: "auth",
        url: `${module}/get-invoices?limit=${_form.limit}&order_direction=${_form.order_direction}&order_fiel=${_form.order_fiel}&start=${_form.offset}&status=${_form.status}`,
      });
      if (response.status && response.code === 100) {
        this.invoices = response.data;
      }
      return response;
    },
  },
  getters: {
    getAllFirstInvoice: (state): Alegra => {
      return state.firstInvoice;
    },
    getAllInvoices: (state): Alegra[] => {
      return state.invoices;
    },
  },
});
