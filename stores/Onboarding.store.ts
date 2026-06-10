import { defineStore } from "pinia";
import type { User } from "~/interfaces/User.interface";
import type { ProfileData } from "~/interfaces/Profile.interface";

interface State {
  authToken: string;
  accessToken: string;
  user: User | unknown;
  profileData: ProfileData;
}

export const useOnboardingStore = defineStore("onboarding", {
  state: (): State => ({
    user: undefined,
    authToken: "",
    accessToken: "",
    profileData: {} as ProfileData,
  }),
  actions: {
    async login(form: object) {
      const result = await useApiServices({
        method: "POST",
        url: "onboarding/login",
        data: form,
      });

      if (result?.status && result.code === 100) {
        setLoginUser(result?.data);
      }

      return result;
    },

    async passwordRecovery(form: object) {
      const result = await useApiServices({
        method: "POST",
        url: "onboarding/password-recovery",
        data: form,
      });

      return result;
    },

    async sendCode(form: object) {
      const result = await useApiServices({
        method: "POST",
        url: "onboarding/password-recovery",
        data: form,
      });

      return result;
    },

    async verifyCode(form: object) {
      const result = await useApiServices({
        method: "POST",
        url: "onboarding/verify-code",
        data: form,
      });

      return result;
    },

    async updatePassword(form: object) {
      const result = await useApiServices({
        method: "POST",
        url: "onboarding/update-password",
        data: form,
        typeHeader: "auth",
      });

      if (result.status && result.code === 100) {
        setLoginUser({ user: undefined, authToken: undefined });
      }

      return result;
    },
    async updatePasswordProfile(form: object) {
      const result = await useApiServices({
        method: "POST",
        url: "onboarding/update-password-profile",
        data: form,
        typeHeader: "auth",
      });

      return result;
    },
    async logout() {
      const result = await useApiServices({
        method: "POST",
        url: "/onboarding/logout",
        typeHeader: "auth",
      });

      setLoginUser({ user: undefined, authToken: undefined });

      return result;
    },

    async getProfile() {
      const result = await useApiServices({
        method: "GET",
        url: "/onboarding/get-profile",
        typeHeader: "auth",
      });
      if (result.status && result.code === 100) {
        this.profileData = result.data;
      }
      return result;
    },
    async updateProfile(form: any) {
      const result = await useApiServices({
        method: "POST",
        url: "/onboarding/update-profile",
        typeHeader: "auth",
        data: form,
      });
      return result;
    },
  },
  getters: {
    getLoginUser: (state) => {
      return state.user;
    },
    getProfileData: (state) => {
      return state.profileData;
    },
  },
  persist: true,
});
