export interface FilterCategories {
  filter: string;
  status: string;
  createDate: string;
  limit: number;
  offset: number;
}

export interface FilterQuestions {
  filter: string;
  status: string;
  createDate: string;
  limit: number;
  offset: number;
}

export interface GetCategoriesResponse {
  id: number;
  name: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  questionsCount: number;
}

export interface GetQuestionsResponse {
  id: number;
  question: string;
  answer: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface FormCreateCategory {
  name: string;
}

export interface FormCreateQuestion {
  question: string;
  answer: string;
  categoryId: number;
}

export interface FormUpdateCategory {
  name: string;
}

export interface FormUpdateQuestion {
  question?: string;
  answer?: string;
  categoryId?: number;
  status?: string;
}

export interface GetCategoryByIdResponse {
  id: number;
  name: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface GetQuestionByIdResponse {
  id: number;
  question: string;
  answer: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  category: CategoryByQuestion;
}

export interface CategoryByQuestion {
  id: number;
  name: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface GetAllCategoriesByQuestionResponse {
  id: number;
  name: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}
