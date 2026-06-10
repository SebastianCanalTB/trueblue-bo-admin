import { defineStore } from "pinia";
export interface Notifications {
  id: number;
  event: string;
  status: string;
  createdAt: Date;
}
export interface NotificationDetail {
  event: string;
  email: boolean;
  sms: boolean;
  subject: string;
  message: string;
  status: string;
}

interface State {
  notifications: Notifications[];
  notificationDetail: NotificationDetail;
}

const module = "notifications";

export const useNotificationsStore = defineStore("notifications", {
  state: (): State => ({
    notifications: [],
    notificationDetail: {} as NotificationDetail,
  }),
  actions: {
    async updateNotification(_id: number, form: object) {
      const response = await useApiServices({
        method: "PUT",
        typeHeader: "auth",
        url: `${module}/update-event/${_id}`,
        data: form,
      });
      return response;
    },
    async getOneNotification(_id: Number) {
      const response = await useApiServices({
        method: "GET",
        typeHeader: "auth",
        url: `${module}/get-event/${_id}`,
      });
      if (response.status && response.code === 100) {
        this.notificationDetail = response.data;
      }
      return response;
    },
    async getNotifications() {
      this.notifications = [];
      const response = await useApiServices({
        method: "GET",
        typeHeader: "auth",
        url: `${module}/get-events`,
      });
      if (response.status && response.code === 100) {
        this.notifications = response.data as Notifications[];
      }
      return response;
    },
  },
  getters: {
    getNotificationDetail: (state): NotificationDetail => {
      return state.notificationDetail;
    },
    getAllNotifications: (state): Notifications[] => {
      return state.notifications;
    },
  },
});
