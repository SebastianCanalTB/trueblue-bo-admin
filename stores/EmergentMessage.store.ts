import { defineStore } from "pinia";
import type {
  FilterPopUpMessage,
  GetAllPopUpMessagesResponse,
  GetDetailPopUpMessageResponse,
  GetFrequencies,
  GetModules,
} from "~/interfaces/EmergentMessage.interface";

interface State {
  popUpMessages: GetAllPopUpMessagesResponse[];
  popUpMessage: GetDetailPopUpMessageResponse;
  filter: FilterPopUpMessage;
  frequencies: GetFrequencies[];
  modules: GetModules[];
}
const module = "popup";

export const usePopUpMessageStore = defineStore("popUpMessageStore", {
  state: (): State => ({
    popUpMessages: [],
    popUpMessage: {} as GetDetailPopUpMessageResponse,
    filter: {
      filter: "",
      status: "",
      createDate: "",
      limit: 10,
      offset: 0,
    },
    frequencies: [],
    modules: [],
  }),
  actions: {
    async changeStatus(_id: string | string[], _status: string) {
      const response = await useApiServices({
        method: "PATCH",
        typeHeader: "auth",
        url: `${module}/change-status-message/${_id}`,
        data: { status: _status },
      });
      return response;
    },
    async getPopUpMessagesList() {
      this.popUpMessages = [];
      const response = await useApiServices({
        method: "POST",
        typeHeader: "auth",
        url: `${module}/get-all-pop-up-message`,
        data: this.filter,
      });
      if (response.status && response.code === 100) {
        this.popUpMessages = response.data.messages;
      }
      return response;
    },
    async createPopUpMessageList(_form: any) {
      const response = await useApiServices({
        method: "POST",
        typeHeader: "auth",
        url: `${module}/create-pop-up-message`,
        contentType: 0,
        data: _form,
      });
      return response;
    },
    async getFrequencies() {
      this.frequencies = [];
      const response = await useApiServices({
        method: "GET",
        typeHeader: "auth",
        url: `${module}/get-frequencies`,
      });
      if (response.status && response.code === 100) {
        this.frequencies = response.data;
      }
    },
    async getModules() {
      this.modules = [];
      const response = await useApiServices({
        method: "GET",
        typeHeader: "auth",
        url: `${module}/get-modules`,
      });
      if (response.status && response.code === 100) {
        this.modules = response.data;
      }
    },
    async getPopUpMessageById(_id: string | string[]) {
      const response = await useApiServices({
        method: "GET",
        typeHeader: "auth",
        url: `${module}/get-detail-message/${_id}`,
      });
      if (response.status && response.code === 100) {
        this.popUpMessage = response.data;
      }
    },
    async updatePopUpMessage(_form: any, _id: string | string[]) {
      const response = await useApiServices({
        method: "PUT",
        typeHeader: "auth",
        url: `${module}/update-message/${_id}`,
        contentType: 0,
        data: _form,
      });
      return response;
    },
  },
  getters: {
    getAllPopUpMessages: (state): GetAllPopUpMessagesResponse[] => {
      return state.popUpMessages;
    },
    getAllFrequencies: (state): GetFrequencies[] => {
      return state.frequencies;
    },
    getAllModules: (state): GetModules[] => {
      return state.modules;
    },
    getPopMessage: (state): GetDetailPopUpMessageResponse => {
      return state.popUpMessage;
    },
  },
});
