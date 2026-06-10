import { defineStore } from "pinia";
import type {
  Orders,
  OrderDetail,
  Filter,
  ProductsDetail,
  PaymentLogGeneral,
  SubOrders,
} from "~/interfaces/Orders.interface";

interface Cities {
  id: number;
  name: string;
}
interface State {
  orders: Orders[];
  quickOrders: Orders[];
  orderDetail: OrderDetail;
  filter: Filter;
  cities: Cities[];
  productsDetail: ProductsDetail[];
  paymentLog: PaymentLogGeneral[];
  refundReasons: any[];
  subOrderList: SubOrders[];
  subOrderProducts: any[];
}
const module = "order";
const subModule = "sub-order";
export const useOrderStore = defineStore("order", {
  state: (): State => ({
    orders: [],
    quickOrders: [],
    orderDetail: {} as OrderDetail,
    filter: {
      limit: 10,
      offset: 0,
      filter: "",
      statusOrder: "",
      nextDelivery: "",
      delivery: "",
      statusPayment: "",
      cityId: "",
    },
    productsDetail: [],
    cities: [],
    paymentLog: [],
    refundReasons: [],
    subOrderList: [],
    subOrderProducts: [],
  }),
  actions: {
    async getSubOrderList(id: number) {
      this.subOrderList = [];
      const response = await useApiServices({
        method: "GET",
        typeHeader: "auth",
        url: `${subModule}/${module}/${id}`,
      });
      if (response.status && response.code === 100) {
        this.subOrderList = response.data.subOrders;
      }
      return response;
    },
    async getSubOrderProducts(orderId: number) {
      this.subOrderProducts = [];
      const response = await useApiServices({
        method: "GET",
        typeHeader: "auth",
        url: `${subModule}/${module}/${orderId}/products`,
      });
      if (response.status && response.code === 100) {
        this.subOrderProducts = response.data;
      }
      return response;
    },
    async createSubOrder(formData: object) {
      const response = await useApiServices({
        method: "POST",
        typeHeader: "auth",
        url: `${subModule}/create`,
        data: formData,
      });
      return response;
    },
    async getQuickOrdersList(formData: object) {
      this.quickOrders = [];
      const response = await useApiServices({
        method: "POST",
        typeHeader: "auth",
        url: module + "/get-all-orders",
        data: formData,
      });
      if (response.status && response.code === 100) {
        this.quickOrders = response.data.userOrders;
      }
      return response;
    },
    async changePaymentStatus(_data: object, _id: any) {
      const response = await useApiServices({
        method: "PATCH",
        typeHeader: "auth",
        url: module + "/change-payment-status/" + _id,
        data: _data,
      });
      return response;
    },
    async editOrder(_form: object) {
      const response = await useApiServices({
        method: "PUT",
        typeHeader: "auth",
        url: `${module}/update-order`,
        data: _form,
      });
      return response;
    },
    async updateUserDetails(_form: object, _id: any) {
      const response = await useApiServices({
        method: "POST",
        typeHeader: "auth",
        url: `${module}/update-user-detail/${_id}`,
        data: _form,
      });
      return response;
    },
    async paymentLogs(_id: any) {
      const response = await useApiServices({
        method: "GET",
        typeHeader: "auth",
        url: `${module}/get-payment-info/${_id}`,
      });
      if (response.status && response.code === 100) {
        this.paymentLog = response?.data.paymentLogs;
      }
      return response;
    },
    async retryPayment(_form: object) {
      const response = await useApiServices({
        method: "POST",
        typeHeader: "auth",
        url: `${module}/retry-payment`,
        data: _form,
      });
      return response;
    },
    async getBoldLink(_form: object) {
      const response = await useApiServices({
        method: "POST",
        typeHeader: "auth",
        url: `${module}/payment-link`,
        data: _form,
      });

      return response;
    },
    async getOrderDetailForProducts(_id: any) {
      const response = await useApiServices({
        method: "GET",
        typeHeader: "auth",
        url: `${module}/get-detail-order-configuration/${_id}`,
      });
      if (response.status && response.code === 100) {
        this.productsDetail = response.data;
      }
      return response;
    },
    async updateAddress(_form: object) {
      const response = await useApiServices({
        method: "POST",
        typeHeader: "auth",
        url: `${module}/change-address`,
        data: _form,
      });
      return response;
    },
    async getOrderLink(_id: any) {
      const response = await useApiServices({
        method: "GET",
        typeHeader: "auth",
        url: `${module}/${_id}/payment-link`,
      });
      return response;
    },
    async getCitiesList() {
      const response = await useApiServices({
        method: "POST",
        typeHeader: "auth",
        url: module + "/get-cities",
        data: {
          filter: "",
          offset: 0,
          limit: "",
          statusOrder: "",
          nextDelivery: "",
        },
      });
      if (response.status && response.code === 100) {
        this.cities = response.data;
      }
      return response;
    },
    async changeOrderStatus(_data: object, _id: any) {
      const response = await useApiServices({
        method: "PATCH",
        typeHeader: "auth",
        url: module + "/change-order-status/" + _id,
        data: _data,
        timeout: 30000,
      });
      return response;
    },
    async changeOrderDate(_id: any, _form: object) {
      const response = await useApiServices({
        method: "PATCH",
        typeHeader: "auth",
        url: module + "/get-order-detail/" + _id + "/change-delivery-date",
        data: _form,
      });

      return response;
    },
    async getOrderDetail(_id: any) {
      const response = await useApiServices({
        method: "GET",
        typeHeader: "auth",
        url: module + "/get-order-detail/" + _id,
      });
      if (response.status && response.code === 100) {
        this.orderDetail = response.data.userOrderDetail;
      }
      return response;
    },
    async getOrdersList() {
      this.orders = [];
      const response = await useApiServices({
        method: "POST",
        typeHeader: "auth",
        url: module + "/get-all-orders",
        data: this.filter,
      });
      if (response.status && response.code === 100) {
        this.orders = response.data.userOrders;
      }
      return response;
    },
    async getRefundReasons() {
      const response = await useApiServices({
        method: "GET",
        typeHeader: "auth",
        url: "reasonToRefund",
      });
      if (response.status && response.code === 100) {
        this.refundReasons = response.data;
      }
      return response;
    },
    async refundOrder(_id: any, _form: object) {
      const response = await useApiServices({
        method: "POST",
        typeHeader: "auth",
        url: `order/${_id}/refund`,
        data: _form,
      });
      return response;
    },
  },
  getters: {
    getAllPaymentLogs: (state): PaymentLogGeneral[] => {
      return state.paymentLog;
    },
    getAllOneOrderDetail: (state): OrderDetail => {
      const data = state.orderDetail;

      if (!data || !data.user?.pets || !data.orderDetail) {
        return data;
      }

      const enrichedOrderDetail = data.orderDetail.map((order) => {
        const pet = data.user.pets.find((p) => p.name === order.pet);

        return {
          ...order,
          petInfo: pet || null, // Información completa de la mascota
        };
      });

      return {
        ...data,
        orderDetail: enrichedOrderDetail,
      };
    },
    getAllSubOrders: (state): SubOrders[] => {
      return state.subOrderList;
    },
    getOrders: (state): Orders[] => {
      return state.orders;
    },
    getQuickOrders: (state): Orders[] => {
      return state.quickOrders;
    },
    getProducts: (state): ProductsDetail[] => {
      return state.productsDetail;
    },
    getCities: (state): Cities[] => {
      return state.cities;
    },
    getAllSubOrderProducts: (state): any[] => {
      return state.subOrderProducts;
    },
  },
});
