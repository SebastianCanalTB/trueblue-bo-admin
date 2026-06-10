import { defineStore } from "pinia";
import type {
  FiltetrUsers,
  GetRolesResponse,
  Users,
} from "~/interfaces/Users.interface";
const module = "onboarding";
interface State {
  users: Users[];
  userDetail: Users;
  roles: GetRolesResponse[];
  filter: FiltetrUsers;
}
export const useUsersStore = defineStore("users", {
  state: (): State => ({
    users: [],
    roles: [],
    userDetail: {} as Users,
    filter: {
      filter: "",
      status: "",
      limit: 10,
      offset: 0,
    },
  }),
  actions: {
    async getUsersList() {
      this.users = [];
      const response = await useApiServices({
        method: "POST",
        typeHeader: "auth",
        url: module + "/get-users",
        data: this.filter,
      });
      if (response.status && response.code === 100) {
        this.users = response.data.admin;
      }
      return response;
    },
    async getCustomerDetail(_id: any) {
      const response = await useApiServices({
        method: "GET",
        typeHeader: "auth",
        url: module + "/get-user-detail/" + _id,
      });
      if (response.status && response.code === 100) {
        this.userDetail = response.data;
      }
      return response;
    },
    async createUsers(_form: any) {
      const response = await useApiServices({
        method: "POST",
        typeHeader: "auth",
        url: module + "/create-account",
        data: _form,
      });
      return response;
    },
    async updateUsers(_form: any, _id: any) {
      const response = await useApiServices({
        method: "PUT",
        typeHeader: "auth",
        url: module + "/update-user/" + _id,
        data: _form,
      });
      return response;
    },
    async changeUserStatus(_id: any) {
      const response = await useApiServices({
        method: "POST",
        typeHeader: "auth",
        url: module + "/change-status/" + _id,
      });
      return response;
    },
    async getRoles() {
      this.roles = [];
      const response = await useApiServices({
        method: "GET",
        typeHeader: "auth",
        url: module + "/get-roles",
      });
      if (response.status && response.code === 100) {
        this.roles = response.data;
      }
      return response;
    },
  },
  getters: {
    getUserDetail: (state): Users => {
      return state.userDetail;
    },
    getAllUsers: (state): Users[] => {
      return state.users;
    },
    getAllRoles: (state): GetRolesResponse[] => {
      const onboardingStore = useOnboardingStore();
      const { getProfileData: profileData } = storeToRefs(onboardingStore);

      const role1 = state.roles.find((r) => r.id === 1);

      const rolesWithUpdatedPermits = state.roles.map((role) => {
        if (role.id === 3 && role1) {
          return {
            ...role,
            permits: [...role1.permits],
          };
        }
        return role;
      });

      // 3️⃣ Lógica de qué roles devolver
      if (profileData?.value?.role.id === 3) {
        return rolesWithUpdatedPermits;
      }

      return rolesWithUpdatedPermits.filter(
        (role) => role.id === 1 || role.id === 2
      );
    },
  },
});
