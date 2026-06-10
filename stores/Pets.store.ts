import { defineStore } from "pinia";
import type {
  Races,
  BodyCondition,
  ListActivity,
  PetDetails,
} from "~/interfaces/Pets.interface";
interface State {
  races: Races[];
  bodyConditions: BodyCondition[];
  listActivities: ListActivity[];
  myPetDetail: PetDetails;
  portionOptions: { value: boolean; name: string }[];
}
const module = "pet";
export const usePetsStore = defineStore("pets", {
  state: (): State => ({
    races: [],
    bodyConditions: [],
    listActivities: [],
    portionOptions: [],
    myPetDetail: {} as PetDetails,
  }),
  actions: {
    async createPet(_form: any) {
      const response = await useApiServices({
        method: "POST",
        typeHeader: "auth",
        url: module + "/create-pet",
        data: _form,
      });
      return response;
    },
    async getOnePet(id: any) {
      const response = await useApiServices({
        method: "GET",
        typeHeader: "auth",
        url: module + "/get-detail-pet/" + id,
      });
      if (response.status && response.code === 100) {
        this.myPetDetail = response.data;
      }
      return response;
    },
    async getRaces() {
      const response = await useApiServices({
        method: "POST",
        typeHeader: "auth",
        url: module + "/get-list-races",
        data: { filter: "" },
      });
      if (response.status && response.code === 100) {
        this.races = response.data;
      }
      return response;
    },
    async getListBodyConditions() {
      const response = await useApiServices({
        method: "GET",
        typeHeader: "auth",
        url: "pet/list-body-condition",
      });
      if (response.status && response.code === 100) {
        this.bodyConditions = response.data;
      }
      return response;
    },
    async getActivities() {
      const response = await useApiServices({
        method: "GET",
        typeHeader: "auth",
        url: module + "/get-activities-pets",
      });
      if (response.status && response.code === 100) {
        this.listActivities = response.data;
      }
      return response;
    },
  },
  getters: {
    getAllPortionsOptions: (state): { value: boolean; name: string }[] => {
      const { t } = useI18n();
      state.portionOptions = [
        {
          value: true,
          name: t("plan.portions.mixed"),
        },
        {
          value: false,
          name: t("plan.portions.notMixed"),
        },
      ];
      return state.portionOptions;
    },
    getMyPet: (state): PetDetails => {
      return state.myPetDetail;
    },
    getListRaces: (state): Races[] => {
      return state.races;
    },
    getBodyConditions: (state): BodyCondition[] => {
      return state.bodyConditions;
    },
    getActiveLevel: (state): ListActivity[] => {
      return state.listActivities;
    },
  },
});
