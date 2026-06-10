import { defineStore } from "pinia";
import type {
  FilterCategories,
  FilterQuestions,
  FormCreateCategory,
  FormCreateQuestion,
  FormUpdateCategory,
  FormUpdateQuestion,
  GetAllCategoriesByQuestionResponse,
  GetCategoriesResponse,
  GetCategoryByIdResponse,
  GetQuestionByIdResponse,
  GetQuestionsResponse,
} from "~/interfaces/Faq.interface";

interface State {
  categories: GetCategoriesResponse[];
  category: GetCategoryByIdResponse;
  filterCat: FilterCategories;
  questions: GetQuestionsResponse[];
  question: GetQuestionByIdResponse;
  filterQuestion: FilterQuestions;
  categoriesByQuestion: GetAllCategoriesByQuestionResponse[];
}

const module = "faq";

export const useFaqStore = defineStore("faq", {
  state: (): State => ({
    categories: [],
    category: {} as GetCategoryByIdResponse,
    filterCat: {
      filter: "",
      status: "",
      createDate: "",
      limit: 10,
      offset: 0,
    },
    questions: [],
    question: {} as GetQuestionByIdResponse,
    filterQuestion: {
      filter: "",
      status: "",
      createDate: "",
      limit: 10,
      offset: 0,
    },
    categoriesByQuestion: [],
  }),
  actions: {
    /* Categories */
    async getCategoriesList() {
      this.categories = [];
      const response = await useApiServices({
        method: "POST",
        typeHeader: "auth",
        url: `${module}/get-all-categories`,
        data: this.filterCat,
      });
      if (response.status && response.code === 100) {
        this.categories = response.data.categories;
      }
      return response;
    },
    async createCategory(_form: FormCreateCategory) {
      const response = await useApiServices({
        method: "POST",
        typeHeader: "auth",
        url: `${module}/create-category`,
        data: _form,
      });
      return response;
    },
    async updateCategory(_form: FormUpdateCategory, id: string | string[]) {
      const response = await useApiServices({
        method: "PUT",
        typeHeader: "auth",
        url: `${module}/update-caregory/${id}`,
        data: _form,
      });
      return response;
    },
    async getCategoryById(id: string | string[]) {
      this.category = {} as GetCategoryByIdResponse;
      const response = await useApiServices({
        method: "GET",
        typeHeader: "auth",
        url: `${module}/get-detail-category/${id}`,
      });
      if (response.status && response.code === 100) {
        this.category = response.data;
      }
      return response;
    },
    async deleteCategory(id: string | string[]) {
      const response = await useApiServices({
        method: "DELETE",
        typeHeader: "auth",
        url: `${module}/delete-category/${id}`,
      });
      return response;
    },
    async changeCategoryStatus(id: string | string[]) {
      const response = await useApiServices({
        method: "PUT",
        typeHeader: "auth",
        url: `${module}/change-status/${id}`,
      });
      return response;
    },
    /* Questions */
    async getQuestionsList(id: string | string[]) {
      this.questions = [];
      const response = await useApiServices({
        method: "POST",
        typeHeader: "auth",
        url: `${module}/get-all-questions/${id}`,
        data: this.filterQuestion,
      });
      if (response.status && response.code === 100) {
        this.questions = response.data.questions;
      }
      return response;
    },
    async createQuestion(_form: FormCreateQuestion) {
      const response = await useApiServices({
        method: "POST",
        typeHeader: "auth",
        url: `${module}/create-question`,
        data: _form,
      });
      return response;
    },
    async getDetailQuestion(id: string | string[]) {
      const response = await useApiServices({
        method: "GET",
        typeHeader: "auth",
        url: `${module}/get-detail-question/${id}`,
      });
      if (response.status && response.code === 100) {
        this.question = response.data;
      }
      return response;
    },
    async getCategoriesByQuestion() {
      this.categoriesByQuestion = [];
      const response = await useApiServices({
        method: "GET",
        typeHeader: "auth",
        url: `${module}/get-all-categories-by-questions`,
      });
      if (response.status && response.code === 100) {
        this.categoriesByQuestion = response.data;
      }
      return response;
    },
    async updateQuestion(_form: FormUpdateQuestion, id: string | string[]) {
      const response = await useApiServices({
        method: "PUT",
        typeHeader: "auth",
        url: `${module}/update-question/${id}`,
        data: _form,
      });
      return response;
    },
    async deleteQuestion(id: string | string[]) {
      const response = await useApiServices({
        method: "DELETE",
        typeHeader: "auth",
        url: `${module}/delete-question/${id}`,
      });
      return response;
    },
  },
  getters: {
    getCategories: (state): GetCategoriesResponse[] => {
      return state.categories;
    },
    getCategory: (state): GetCategoryByIdResponse => {
      return state.category;
    },
    getQuestions: (state): GetQuestionsResponse[] => {
      return state.questions;
    },
    getQuestion: (state): GetQuestionByIdResponse => {
      return state.question;
    },
    getAllCategoriesByQuestion: (
      state
    ): GetAllCategoriesByQuestionResponse[] => {
      return state.categoriesByQuestion;
    },
  },
});
