<script setup lang="ts">
import debounce from 'lodash/debounce'
import { storeToRefs } from 'pinia'
import type {
  Administrator,
  FilterAdministrator,
} from '~/interfaces/Administrators.interface'
import { RoleAdmin, Status } from '~/interfaces/Enums.interface'
import type { TableFields } from '~/interfaces/Table.interface'
/** stores */
const administratorsStore = useAdministratorsStore()
/** variables */
const { t } = useI18n()
const openCreate = ref(false)
const openEdit = ref(false)
const adminId = ref('')
const { getAllAdmins: admins } = storeToRefs(administratorsStore)
const roles = Object.entries(RoleAdmin).map(([key, value]) => ({
  key: t(`table.enums.role.${key}`) || key, // Valor por defecto si t() retorna null o undefined
  value,
}))

const statuses = Object.entries(Status).map(([key, value]) => ({
  key: t(`table.state.${key}`),
  value,
}))
// variables
const table = ref<TableFields>({
  headers: [
    {
      field: 'id',
      type: 'edit-button',
      header: '',
      headerClass: 'w-2rem',
    },
    {
      field: 'fullname',
      header: t('table.admin.name'),
      subField: 'email',
      fieldClass: 'color-p-black',
    },
    {
      field: 'role',
      type: 'enum',
      enum: 'role',
      header: t('table.admin.role'),
    },
    {
      type: 'state',
      service: 'admin/change-status/',
      field: 'status',
      header: t('table.state.title'),
    },
  ],
  empty: '',
  loading: false,
  limit: 0,
  pages: 0,
})

const form = ref<FilterAdministrator>({
  filter: '',
  limit: 20,
  status: '',
  role: '',
})
const offset = ref(0)

// methods
const init = async () => {
  await getList()
}

const changePage = async (page: number) => {
  offset.value = page
  await getList()
}

const getList = async () => {
  table.value.loading = true
  table.value.pages = 0
  table.value.limit = form.value.limit
  const sendData = { ...form.value, offset: offset.value }

  const result = await administratorsStore.getAdministrators(sendData)

  table.value.pages = result?.data?.rows || 0

  table.value.loading = false
}

const submitCreateAdmin = async () => {
  openCreate.value = false
  await getList()
}

const submitEditAdmin = async () => {
  openEdit.value = false
  await getList()
}

const editItem = (admin: Administrator) => {
  adminId.value = admin.id
  openEdit.value = true
}

onMounted(() => {
  nextTick(async () => {
    await init()
  })
})

watch(
  form.value,
  debounce(async () => {
    await getList()
  }, 500),
  { deep: true },
)
</script>
<template>
  <section class="content-page">
    <div class="general-filter">
      <div class="filter-section">
        <span class="general-input filter" style="min-width: 269px">
          <IconField>
            <InputText
              v-model="form.filter"
              :placeholder="t('table.filters.search')"
              @keyup.enter="getList()"
            />
            <InputIcon>
              <img src="/icons/ic_search_bar.svg" alt="search"
            /></InputIcon>
          </IconField>
        </span>

        <span class="general-dropwdown filter" style="min-width: 166px">
          <Select
            v-model="form.role"
            option-value="value"
            option-label="key"
            :options="[
              {
                key: t('table.filters.all'),
                value: '',
              },
              ...roles,
            ]"
            :placeholder="t('table.filters.role')"
          />
        </span>
        <span class="general-dropwdown filter" style="min-width: 166px">
          <Select
            v-model="form.status"
            option-value="value"
            option-label="key"
            :options="[
              {
                key: t('table.filters.all'),
                value: '',
              },
              ...statuses,
            ]"
            :placeholder="t('table.filters.status')"
          />
        </span>
      </div>
      <Button
        class="app-general-button app-btn-primary px-4"
        :label="t('button.actions.created.admin')"
        @click="openCreate = !openCreate"
      >
        <template #icon> <i class="pi pi-plus" /> </template
      ></Button>
    </div>
    <GeneralTable
      :headers="table.headers"
      :fields="admins"
      :empty="table.empty"
      :loading="table.loading"
      :limit="table.limit"
      :pages="table.pages"
      @change-page="changePage"
      @reload="getList"
      @edit-item="editItem"
    />

    <AdministratorCreate
      v-if="openCreate"
      @on-submit="submitCreateAdmin"
      @close-modal="openCreate = false"
    />

    <AdministratorEdit
      v-if="openEdit"
      :id="adminId"
      @on-submit="submitEditAdmin"
      @close-modal="openEdit = false"
    />
  </section>
</template>
