import { defineStore } from "pinia";

interface Referral {
  id: number;
  value: number;
  type: string;
  referralType: string;
}

interface State {
  referral: Referral[];
}
const module = "referral-code";
export const useReferralStore = defineStore("referral", {
  state: (): State => ({
    referral: [],
  }),
  actions: {
    async updateReferals(_form: object) {
      const response = await useApiServices({
        method: "POST",
        typeHeader: "auth",
        url: module + "/modify-code-value",
        data: _form,
      });
      return response;
    },
    async getReferalCodes() {
      const response = await useApiServices({
        method: "GET",
        typeHeader: "auth",
        url: module + "/get-code-values",
      });
      if (response.status && response.code === 100) {
        this.referral = response.data.arrayCode;
      }

      return response;
    },
  },
  getters: {
    getInfoReferalCodes: (state): Referral[] => {
      return state.referral;
    },
  },
});
