import { defineStore } from 'pinia'
import type {
  Administrator,
  FilterAdministrator,
} from '~/interfaces/Administrators.interface'

const module = 'admin'

interface State {
  admins: Administrator[]
  admin: Administrator
}

export const useAdministratorsStore = defineStore('administrators', {
  state: (): State => ({
    admins: [],
    admin: {} as Administrator,
  }),
  actions: {
    async getAdministrators(_form: FilterAdministrator) {
      this.admins = []
      const response = await useApiServices({
        method: 'POST',
        url: `${module}/get-admins`,
        typeHeader: 'auth',
        data: _form,
      })

      if (response.status && response.code === 100) {
        this.admins = response.data.items as Administrator[]
      }

      return response
    },
    async getAdministrator(id: string) {
      this.admin = {} as Administrator
      const response = await useApiServices({
        method: 'GET',
        url: `${module}/get-admin/${id}`,
        typeHeader: 'auth',
      })

      if (response.status && response.code === 100) {
        this.admin = response.data.item as Administrator
      }

      return response
    },
    async createAdministrators(_form: any) {
      const response = await useApiServices({
        method: 'POST',
        url: `${module}/create-admin`,
        typeHeader: 'auth',
        data: _form,
      })

      return response
    },
    async editAdministrator(id: string, _form: any) {
      const response = await useApiServices({
        method: 'PUT',
        url: `${module}/update-admin/${id}`,
        typeHeader: 'auth',
        data: _form,
      })

      return response
    },
  },
  getters: {
    getAllAdmins: (state): Administrator[] => {
      return state.admins
    },
  },
})
