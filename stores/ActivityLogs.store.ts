import { defineStore } from "pinia";
import type { FormLog, GetLogResponse } from "~/interfaces/Activity.interface";

interface State {
  formAudit: FormLog;
  log: GetLogResponse[];
}

const module = "activity";

export const useActivityStore = defineStore("audit", {
  state: (): State => ({
    formAudit: {
      limit: 0,
      offset: 0,
    },
    log: [],
  }),
  actions: {
    async createComment(
      _route: string,
      _id: number,
      _data: { comment: string }
    ) {
      const response = await useApiServices({
        method: "POST",
        typeHeader: "auth",
        url: `${module}/${_route}/${_id}/create-comment`,
        data: _data,
      });
      return response;
    },
    async getActivityLog(_route: string, _id: string | number) {
      this.log = [];
      const response = await useApiServices({
        method: "POST",
        typeHeader: "auth",
        url:  `${module}/${_route}/${_id}/get-logs`,
        data: this.formAudit,
      });
      if (response.code === 100 && response.status) {
        this.log = this.log.concat(response.data.logsLocal);
      }
      return response;
    },
    async getActivityLogsForOthers(_route: string, id?: string | number) {
      this.log = [];
      const response = await useApiServices({
        method: "POST",
        typeHeader: "auth",
        url: `${module}/${_route}/get-logs${id ? `/${id}` : ""}`,
        data: this.formAudit,
      });
      if (response.code === 100 && response.status) {
        this.log = this.log.concat(response.data.logsLocal);
      }
      return response;
    },
    async createCommentForOthers(
      _route: string,
      _id: number,
      _data: { comment: string }
    ) {
      const response = await useApiServices({
        method: "POST",
        typeHeader: "auth",
        url: `${module}/${_route}/${_id}/create-comment`,
        data: _data,
      });
      return response;
    },
  },
  getters: {
    getAllAudits: (state): GetLogResponse[] => {
      return state.log;
    },
  },
});
