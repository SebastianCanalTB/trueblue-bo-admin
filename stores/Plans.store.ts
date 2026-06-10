import { defineStore } from "pinia";
import type {
  FilterPlans,
  FilterOrders,
  Plan,
  PlanDetail,
  OrderList,
  ListProducts,
  Summary,
  PetsList,
  AddressList,
  Cities,
  Municipalities,
  ReasonsToInactive,
} from "~/interfaces/Plans.interface";
interface Frequency {
  id: number;
  name: string;
  days: number;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}
interface DocumentType {
  id: number;
  name: string;
  alias: string;
  createdAt: Date;
  updatedAt: Date;
}
export interface Address {
  id: number;
  address: string;
  complement: string;
  latitude: string;
  longitude: string;
  predetermined: boolean;
}

interface State {
  form: FilterPlans;
  orderList: OrderList[];
  plan: Plan[];
  planDetail: PlanDetail;
  formOrders: FilterOrders;
  frequency: Frequency;
  documentTypes: DocumentType[];
  listProducts: ListProducts[];
  grammage: Number;
  holyDates: Date[];
  summary: Summary;
  pets: PetsList[];
  address: AddressList[];
  addressDetail: Address;
  cities: Cities[];
  municipalities: Municipalities[];
  reasonsToInactive: ReasonsToInactive[];
}

const module = "plan";
export const usePlans = defineStore("plans", {
  state: (): State => ({
    plan: [],
    documentTypes: [],
    orderList: [],
    address: [],
    planDetail: {} as PlanDetail,
    frequency: {} as Frequency,
    summary: {} as Summary,
    addressDetail: {} as Address,
    listProducts: [],
    grammage: 0,
    holyDates: [] as Date[],
    pets: [],
    cities: [],
    municipalities: [],
    form: {
      filter: "",
      offset: 0,
      limit: 10,
      status: "",
      nextDelivery: "",
      frequency: "",
    },
    formOrders: {
      filter: "",
      offset: 0,
      limit: 10,
      statusOrder: "",
      statusPayment: "",
      nextDelivery: "",
      status: "",
    },
    reasonsToInactive: [],
  }),
  actions: {
    async getReasonsToInactive() {
      this.reasonsToInactive = [];
      const response = await useApiServices({
        method: "GET",
        typeHeader: "auth",
        url: "/reasons-to-inactive",
      });
      if (response.status && response.code === 100) {
        this.reasonsToInactive = response.data;
      }
      return response;
    },
    async getMunicipalities(_id: any) {
      const response = await useApiServices({
        method: "GET",
        typeHeader: "auth",
        url: module + "/get-city-group/" + _id + "/cities",
      });
      if (response.status && response.code === 100) {
        this.municipalities = response.data;
      }
      return response;
    },
    async getCitiesList() {
      const response = await useApiServices({
        method: "GET",
        typeHeader: "auth",
        url: module + "/get-city-group",
      });
      if (response.status && response.code === 100) {
        this.cities = response.data;
      }
      return response;
    },
    async updateUserData(_form: object, _id: number) {
      const response = await useApiServices({
        method: "PUT",
        typeHeader: "auth",
        url: `${module}/${_id}/update-profile`,
        data: _form,
      });
      return response;
    },
    async createOrder(_form: object) {
      const response = await useApiServices({
        method: "POST",
        typeHeader: "auth",
        url: `order/create-order`,
        data: _form,
      });
      return response;
    },
    async calculatePackages(_id: number, _form: any) {
      const response = await useApiServices({
        method: "POST",
        typeHeader: "auth",
        url: `${module}/${_id}/calculate-packages`,
        data: _form,
      });
      return response;
    },
    async updateAllPets(_id: number, _form: any) {
      const response = await useApiServices({
        method: "PUT",
        typeHeader: "auth",
        url: `${module}/${_id}/update-pets`,
        data: _form,
      });
      return response;
    },
    async deletePet(_id: number) {
      const response = await useApiServices({
        method: "DELETE",
        typeHeader: "auth",
        url: module + `/delete-pet/` + _id,
      });
      return response;
    },
    async createPet(_data: object, _id: number) {
      const response = await useApiServices({
        method: "POST",
        typeHeader: "auth",
        url: module + "/create-pet/" + _id,
        data: _data,
      });

      return response;
    },
    async getNonDeliveryDates() {
      const response = await useApiServices({
        method: "GET",
        typeHeader: "auth",
        url: module + "/get-dates",
      });

      if (response.status && response.code === 100) {
        const normalizedData = response.data.map((item) => ({
          ...item,
          dates: item.date,
        }));

        normalizedData.forEach((item) => delete item.date);

        this.holyDates = this.holyDates.concat(normalizedData);
      }

      return response;
    },
    async getNonShippingDate() {
      this.holyDates = [];
      const response = await useApiServices({
        method: "GET",
        typeHeader: "auth",
        url: module + "/get-non-shipping-dates",
      });
      if (response.status && response.code === 100) {
        this.holyDates = response.data.holidays;
      }
      return response;
    },
    async updateAddressFromPlan(_form: object, _planId: number, _id: number) {
      const response = await useApiServices({
        method: "PUT",
        typeHeader: "auth",
        url: module + `/${_planId}/update-address/` + _id,
        data: _form,
      });
      return response;
    },
    async predeterminedAddress(_planId: number, _id: number) {
      const response = await useApiServices({
        method: "PATCH",
        typeHeader: "auth",
        url: module + `/${_planId}/mark-address-default/` + _id,
      });
      return response;
    },
    async deleteAddress(_planId: number, _id: number) {
      const response = await useApiServices({
        method: "DELETE",
        typeHeader: "auth",
        url: module + `/${_planId}/delete-address/` + _id,
      });
      return response;
    },
    async createAddress(_data: object, _id: number) {
      const response = await useApiServices({
        method: "POST",
        typeHeader: "auth",
        url: module + "/create-address/" + _id,
        data: _data,
      });

      return response;
    },
    async getAddressDetail(_id: any) {
      const response = await useApiServices({
        method: "GET",
        typeHeader: "auth",
        url: module + "/get-address-detail/" + _id,
      });
      if (response.status && response.code === 100) {
        this.addressDetail = response.data;
      }
      return response;
    },
    async getAddress(_id: any) {
      this.address = [];
      const response = await useApiServices({
        method: "GET",
        typeHeader: "auth",
        url: module + "/get-address-plans/" + _id,
      });
      if (response.status && response.code === 100) {
        this.address = response.data;
      }
      return response;
    },
    async changePlanDate(_id: any, _form: object) {
      const response = await useApiServices({
        method: "PUT",
        typeHeader: "auth",
        url: module + "/change-next-delivery-date/" + _id,
        data: _form,
      });

      return response;
    },
    async getReferralOrDiscountInfo(_form: object) {
      const response = await useApiServices({
        method: "POST",
        typeHeader: "auth",
        url: module + "/get-info-discounts",
        data: _form,
      });

      return response;
    },
    async validatePhoneNumber(_form: any) {
      const response = await useApiServices({
        method: "POST",
        typeHeader: "auth",
        url: module + "/user-validation",
        data: _form,
      });
      return response;
    },
    async getTransferStatus(_id: any) {
      const response = await useApiServices({
        method: "GET",
        typeHeader: "auth",
        url: module + "/transfer-status/" + _id,
      });
      return response;
    },
    async createNewUser(_form: any) {
      const response = await useApiServices({
        method: "POST",
        typeHeader: "auth",
        url: module + "/registry",
        data: _form,
      });
      return response;
    },
    async getDocumentsRegister() {
      const response = await useApiServices({
        method: "GET",
        typeHeader: "auth",
        url: module + "/get-document-type-register",
      });
      if (response.status && response.code === 100) {
        this.documentTypes = response.data;
      }
      return response;
    },
    async getPurchaseValues(_form: any) {
      this.summary = {} as Summary;
      const response = await useApiServices({
        method: "POST",
        typeHeader: "auth",
        url: module + "/calculate-purchase-value",
        data: _form,
      });
      if (response.status && response.code === 100) {
        this.summary = response.data;
      }
      return response;
    },
    async getFoodRelatedToPet(_form: any) {
      this.listProducts = [];
      const response = await useApiServices({
        method: "POST",
        typeHeader: "auth",
        url: module + "/get-food-related-products",
        data: _form,
      });
      if (response.status && response.code === 100) {
        this.listProducts = response.data;
      }
      return response;
    },
    async getCalculation(_form: object) {
      this.grammage = 0;
      const response = await useApiServices({
        method: "POST",
        typeHeader: "auth",
        url: module + "/get-quantity-food",
        data: _form,
      });
      if (response.status && response.code === 100) {
        this.grammage = response.data;
      }
      return response;
    },
    async changePlanStatus(_form: object, _id: any) {
      const response = await useApiServices({
        method: "PATCH",
        typeHeader: "auth",
        url: module + "/change-plan-status/" + _id,
        data: _form,
      });
      return response;
    },
    async changePlanFrequency(_form: object, _id: any) {
      const response = await useApiServices({
        method: "PUT",
        typeHeader: "auth",
        url: module + "/change-frequency/" + _id,
        data: _form,
      });

      return response;
    },
    async getFrecuencies() {
      const response = await useApiServices({
        method: "GET",
        typeHeader: "auth",
        url: module + "/list-frequencies",
      });
      if (response.status && response.code === 100) {
        this.frequency = response.data;
      }
      return response;
    },
    async getPetsFromPlanDetail(_id: any) {
      const response = await useApiServices({
        method: "GET",
        typeHeader: "auth",
        url: module + "/get-pets/" + _id,
      });
      if (response.status && response.code === 100) {
        this.pets = response.data;
      }
      return response;
    },
    async getOrderFromPlanDetail(_id: any) {
      const response = await useApiServices({
        method: "POST",
        typeHeader: "auth",
        url: module + "/get-orders/" + _id,
        data: this.formOrders,
      });
      if (response.status && response.code === 100) {
        this.orderList = response.data.userOrders;
      }
      return response;
    },
    async getPlanDetail(_id: any) {
      const response = await useApiServices({
        method: "GET",
        typeHeader: "auth",
        url: module + "/get-plan/" + _id,
      });
      if (response.status && response.code === 100) {
        this.planDetail = response.data;
      }
      return response;
    },
    async getPlansList() {
      this.plan = [];
      const response = await useApiServices({
        method: "POST",
        typeHeader: "auth",
        url: module + "/get-plans",
        data: this.form,
      });
      if (response.status && response.code === 100) {
        this.plan = response.data.data;
      }
      return response;
    },
  },
  getters: {
    getAllReasonsToInactive: (state): ReasonsToInactive[] => {
      return state.reasonsToInactive;
    },
    getListMunicipalities: (state): Municipalities[] => {
      return state.municipalities;
    },
    getListCities: (state): Cities[] => {
      return state.cities;
    },
    getOneAddress: (state): Address => {
      return state.addressDetail;
    },
    getAllAdress: (state): AddressList[] => {
      return state.address;
    },
    getAllHolyDays: (state): Date[] => {
      return state.holyDates;
    },
    getListPets: (state): PetsList[] => {
      return state.pets;
    },
    getSummaryData: (state): Summary => {
      return state.summary;
    },
    getGrammage: (state): Number => {
      return state.grammage;
    },
    getListDocumentTypes: (state): DocumentType[] => {
      return state.documentTypes;
    },
    getMyOrderFromPlanDetail: (state): OrderList[] => {
      return state.orderList;
    },
    getProductsForPet: (state): ListProducts[] => {
      return state.listProducts;
    },
    getFrequencyList: (state): Frequency => {
      return state.frequency;
    },
    getMyPlanDetail: (state): PlanDetail => {
      return state.planDetail;
    },
    getAllPlans: (state): Plan[] => {
      return state.plan;
    },
  },
});
