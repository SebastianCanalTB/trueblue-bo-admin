<script setup lang="ts">
import type { TableFields } from "~/interfaces/Table.interface";
import { Status } from "~/interfaces/Enums.interface";
import { debounce } from "chart.js/helpers";
const { t } = useI18n();
const router = useRouter();
const localePath = useLocalePath();
/* Store */
const usersStore = useUsersStore();
const {
  getAllUsers: customers,
  filter: userFilter,
  getAllRoles: roles,
} = storeToRefs(usersStore);
const activityHistoryRef = ref();
/* List */
const status = Object.entries(Status).map(([key, value]) => ({
  key: t(`table.enums.status.${key}`) || key,
  value,
}));
/* Variables */
const table = ref<TableFields>({
  headers: [
    {
      header: t("table.users.id"),
      field: "id",
      type: "link-truncated",
      fieldClass: "not-border",
    },
    {
      header: t("table.users.fullname"),
      field: "fullName",
      fieldClass: "color-p-black border",
    },
    {
      header: t("table.users.email"),
      field: "email",
    },
    {
      header: t("table.users.role"),
      field: "role.name",
    },
    {
      header: t("table.users.registerDate"),
      field: "createdAt",
      type: "date",
    },
    {
      header: t("table.users.lastAccess"),
      field: "lastEntry",
      type: "date",
    },
    {
      header: t("table.users.status"),
      field: "status",
      type: "status",
    },
  ],
  empty: "",
  loading: false,
  limit: 0,
  pages: 0,
});

/* Methods */
const detailUser = ($event: any) => {
  router.push(localePath({ name: "users-id-edit", params: { id: $event.id } }));
};

const getList = async () => {
  useLoading(true);
  table.value.pages = 0;
  table.value.limit = userFilter.value.limit;
  const response = await usersStore.getUsersList();
  table.value.pages = response?.data?.rows || 0;
  activityHistoryRef.value?.getSecondaryLog();
  useLoading(false);
};

const changePage = async (page: number) => {
  userFilter.value.offset = page?.page;
  userFilter.value.limit = page?.rows;
  table.value.limit = page?.rows;
};
const changeRows = async (rows: number) => {
  userFilter.value.limit = rows;
  table.value.limit = rows;
};

const debouncedGetList = debounce(getList, 500);

watch(
  userFilter.value,
  async (currentFilter) => {
    if (!currentFilter.filter) {
      await getList();
    } else {
      debouncedGetList();
    }
  },
  { deep: true }
);

onMounted(() => {
  nextTick(async () => {
    await getList();
  });
});
</script>

<template>
  <div class="content-page">
    <div class="my-5">
      <GeneralActivityHistory ref="activityHistoryRef" />
    </div>
    <div class="flex gap-2 flex-wrap mb-3">
      <span class="general-input filter" style="width: 343px">
        <IconField iconPosition="right">
          <InputText
            v-model="userFilter.filter"
            :placeholder="t('table.filters.searchBar')"
          />
          <InputIcon>
            <img
              class="icon-arrow"
              src="/icons/form/ic_search_bar.svg"
              alt="ic_search"
          /></InputIcon>
        </IconField>
      </span>
      <span class="general-dropdown filter" style="width: 166px">
        <Select
          v-model="userFilter.status"
          :placeholder="t('table.filters.status')"
          option-value="value"
          option-label="key"
          :options="[{ key: 'Todos', value: '' }, ...status]"
        >
          <template #option="slotProps">
            <span class="selected-option">
              {{ slotProps.option.key }}
            </span>
          </template>
          <template #dropdownicon>
            <img
              class="icon-arrow"
              src="/icons/form/ic_arrow.svg"
              alt="ic_arrow"
            />
          </template>
        </Select>
      </span>
      <Button
        class="app-general-button app-btn-primary px-5 ml-auto"
        @click="router.push(localePath({ name: 'users-create' }))"
        :label="t('users.addUser')"
        icon="pi pi-plus"
      />
    </div>
    <GeneralTable
      :headers="table.headers"
      :fields="customers"
      :empty="table.empty"
      :loading="table.loading"
      :limit="table.limit"
      :pages="table.pages"
      :offset="userFilter.offset"
      @change-page="changePage"
      @change-rows="changeRows"
      @view-details="detailUser"
    />
  </div>
</template>
