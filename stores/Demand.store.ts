import { defineStore } from "pinia";
import type {
  DemandPayload,
  DemandResponse,
  DemandState,
} from "~/interfaces/Demand.interface";

const module = "demand";

export const useDemandStore = defineStore("demand", {
  state: (): DemandState => ({
    demandData: null,
  }),
  actions: {
    async getDemandData(payload: DemandPayload) {
      const response = await useApiServices({
        method: "POST",
        typeHeader: "auth",
        url: module + "/get-demand",
        data: payload,
      });

      if (response.status && response.code === 100) {
        this.demandData = response.data;
      }

      return response;
    },
  },
  getters: {
    getDemandInfo: (state): DemandResponse | null => {
      return state.demandData;
    },
  },
});
