<script setup lang="ts">
import type { TableFields } from "~/interfaces/Table.interface";
import { Status } from "~/interfaces/Enums.interface";
/* Variables */
const { t } = useI18n();
const router = useRouter();
const localePath = useLocalePath();

const status = Object.entries(Status).map(([key, value]) => ({
  key: t(`table.enums.status.${key}`) || key,
  value,
}));

const table = ref<TableFields>({
  headers: [
    {
      header: t("table.clients.clientId"),
      field: "clientId",
      type: "link",
    },
    {
      header: t("table.clients.fullname"),
      fieldClass: "color-p-black-secondary",
      field: "fullname",
    },
    {
      header: t("table.clients.phone"),
      field: "phone",
    },
    {
      header: t("table.clients.email"),
      field: "email",
    },
    {
      header: t("table.clients.subscriptionId"),
      field: "subscriptionId",
      headerStyle: "justify-items: center",
      fieldClass: "text-center  principal-title",
    },
    {
      header: t("table.clients.completedOrders"),
      field: "completedOrders",
      type: "quantity",
      headerStyle: "justify-items: center",
    },

    {
      header: t("table.orders.status"),
      field: "status",
      type: "status",
    },
  ],
  empty: "",
  loading: false,
  limit: 0,
  pages: 0,
});

const data = ref([
  {
    clientId: "2341525",
    fullname: "Yadineth Margarita Gallardo",
    phone: "3111234567",
    email: "correo@ejemplo.com",
    subscriptionId: "1234",
    completedOrders: "5",
    status: "active",
  },
  {
    clientId: "2341525",
    fullname: "Yadineth Margarita Gallardo",
    phone: "3111234567",
    email: "correo@ejemplo.com",
    subscriptionId: "1234",
    completedOrders: "10",
    status: "inactive",
  },
  {
    clientId: "2341525",
    fullname: "Yadineth Margarita Gallardo",
    phone: "3111234567",
    email: "correo@ejemplo.com",
    subscriptionId: "1234",
    completedOrders: "5",
    status: "active",
  },
  {
    clientId: "2341525",
    fullname: "Yadineth Margarita Gallardo",
    phone: "3111234567",
    email: "correo@ejemplo.com",
    subscriptionId: "1234",
    completedOrders: "10",
    status: "inactive",
  },
]);
/* Methods */
const changePage = async (page: number) => {};
const changeRows = async (rows: number) => {};
const detailClient = ($event: any) => {
  router.push(
    localePath({ name: "clients-id", params: { id: $event.clientId } })
  );
};
onMounted(() => {
  nextTick(() => {
    router.push(localePath({ name: "plans" }));
  });
});
</script>

<template>
  <div class="content-page pt-6">
    <div class="flex gap-2 flex-wrap mb-3">
      <span class="general-input filter" style="width: 343px">
        <IconField iconPosition="right">
          <InputText :placeholder="t('table.filters.searchBar')" />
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
          :placeholder="t('table.filters.status')"
          option-value="value"
          option-label="key"
          :options="[...status]"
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
      <Button class="app-general-button app-btn-secondary pl-2 xl:ml-auto">
        <img src="public/icons/form/ic_upload-export.svg" alt="" />
        {{ t("table.filters.exportcsv") }}
      </Button>
      <Button
        class="app-general-button app-btn-primary px-5 ml-3"
        @click="router.push(localePath({ name: 'clients-create' }))"
      >
        <i class="pi pi-plus" style="color: #ffff"></i>
        {{ t("clients.create.newClient") }}
      </Button>
    </div>
    <GeneralTable
      :headers="table.headers"
      :fields="data"
      :empty="table.empty"
      :loading="table.loading"
      :limit="table.limit"
      :pages="table.pages"
      @change-page="changePage"
      @change-rows="changeRows"
      @view-details="detailClient"
    />
  </div>
</template>

<style lang="scss" scoped></style>
