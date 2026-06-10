import { defineStore } from "pinia";
export const useSystemStore = defineStore("system", {
  state: () => ({
    data: {
      modalInactiveUser: false,
    },
  }),
  actions: {
    setModalData(data: boolean) {
      this.data.modalInactiveUser = data;
    },
  },
  getters: {
    getModalData: (state) => {
      return state.data.modalInactiveUser;
    },
  },
  persist: [
    {
      pick: ["data"],
      storage: piniaPluginPersistedstate.cookies(),
    },
  ],
});
