import { defineStore } from "pinia";
import type {
  Products,
  FilterProducts,
  ProductDetail,
} from "~/interfaces/Products.interface.js";

interface State {
  productList: Products[];
  filter: FilterProducts;
  productDetail: ProductDetail;
}
const module = "product";
export const useProductsStore = defineStore("Products", {
  state: (): State => ({
    productList: [],
    filter: {
      filter: "",
      status: "",
      limit: 10,
      offset: 0,
    },
    productDetail: {} as ProductDetail,
  }),
  actions: {
    async getOneProduct(_id: any) {
      const response = await useApiServices({
        method: "GET",
        typeHeader: "auth",
        url: `${module}/get-detail-product/${_id}`,
      });
      if (response.code === 100 && response.status) {
        this.productDetail = response.data;
      }
      return response;
    },
    async deleteImage(_data: any, _id: any) {
      const response = await useApiServices({
        method: "POST",
        typeHeader: "auth",
        url: `${module}/delete-image/${_id}`,
        data: _data,
      });

      return response;
    },
    async deleteContent(_data: any, _id: any) {
      const response = await useApiServices({
        method: "POST",
        typeHeader: "auth",
        url: `${module}/delete-content/${_id}`,
        data: _data,
      });

      return response;
    },
    async updateNutrition(_data: any, id: string | string[]) {
      const response = await useApiServices({
        method: "PUT",
        typeHeader: "auth",
        url: `${module}/update-nutritional/${id}`,
        data: _data,
        contentType: 0,
      });
      return response;
    },
    async updateReference(_data: any, id: string | string[]) {
      const response = await useApiServices({
        method: "PUT",
        typeHeader: "auth",
        url: `${module}/update-references/${id}`,
        data: _data,
      });
      return response;
    },
    async updateGeneralInformaion(_data: any, id: string | string[]) {
      const response = await useApiServices({
        method: "PUT",
        typeHeader: "auth",
        url: `${module}/update-product/${id}`,
        contentType: 0,
        data: _data,
      });
      return response;
    },
    async changeProductStatus(id: string | string[]) {
      const response = await useApiServices({
        method: "PUT",
        typeHeader: "auth",
        url: `${module}/change-status/${id}`,
      });
      return response;
    },
    async getProducts(params?: Partial<FilterProducts>) {
      this.productList = [];
      const response = await useApiServices({
        method: "POST",
        typeHeader: "auth",
        url: `${module}/get-all-products`,
        data: params ? { ...params } : this.filter,
      });
      if (response.code === 100 && response.status) {
        this.productList = response.data.products;
      }
      return response;
    },
    async createProducts(_data: any) {
      const response = await useApiServices({
        method: "POST",
        typeHeader: "auth",
        url: `${module}/create-product`,
        data: _data,
        contentType: 0,
      });

      return response;
    },
  },
  getters: {
    getOneDetailProdcut: (state): ProductDetail => {
      return state.productDetail;
    },
    getAllProducts: (state): Products[] => {
      return state.productList;
    },
  },
});
