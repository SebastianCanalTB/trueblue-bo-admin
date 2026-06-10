import { defineStore } from "pinia";
import type { Orders } from "~/interfaces/Orders.interface";
const module = "quick";
export const useQuickStore = defineStore("quick", {
  state: () => ({
    message: "",
    quickOrders: [] as Orders[],
  }),
  actions: {
    async sendOrderToQuick(_data: object) {
      const response = await useApiServices({
        method: "POST",
        typeHeader: "auth",
        url: module + "/send-order-to-go",
        data: _data,
        timeout: 0,
      });
      return response;
    },
    async getQuickOrders() {
      this.quickOrders = [];

      const response = await useApiServices({
        method: "GET",
        typeHeader: "auth",
        url: module + "/error-orders",
      });
      if (response.status && response.code === 100) {
        this.quickOrders = response.data.userOrders;
      }
      return response;
    },
    
    
  },
  getters: {
    getAllQuickOrders: (state) => state.quickOrders,
  },
});
