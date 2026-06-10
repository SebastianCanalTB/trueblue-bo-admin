<script lang="ts" setup>
import type { TableFields } from "~/interfaces/Table.interface";
const { t } = useI18n();
const router = useRouter();
const localePath = useLocalePath();
const alegraStore = useAlegraStore();
const { getAllInvoices: invoices, getAllFirstInvoice: firstInvoice } =
  storeToRefs(alegraStore);
const openModal = ref(false);
const allData = ref();
const table = ref<TableFields>({
  headers: [
    {
      header: t("erp.table.alegraId"),
      field: "alegraFullNumber",
    },
    {
      header: t("erp.table.orderId"),
      field: "orderId",
      type: "link",
    },

    {
      header: t("erp.table.creationDate"),
      field: "date",
      type: "date",
    },
    {
      header: t("erp.table.name"),
      field: "client.name",
    },

    {
      header: t("erp.table.status"),
      field: "status",
      type: "status",
    },
    {
      header: t("erp.table.stampStatus"),
      field: "stamp.legalStatus",
      type: "stampStatus",
    },
  ],
  empty: "",
  loading: false,
  limit: 0,
  pages: 0,
});

const detailNotification = ($event: any) => {
  router.push(
    localePath({ name: "orders-id", params: { id: $event.orderId } })
  );
};
const filter = ref({
  limit: 10,
  order_direction: "DESC",
  order_fiel: "date",
  offset: 0,
  status: "",
});
const changePage = async (page: number) => {
  filter.value.offset = page?.page * filter.value.limit;
  filter.value.limit = page?.rows;
  table.value.limit = page?.rows;
  getData();
};
const status = ref([
  { id: "", name: "Todos" },
  { id: "void", name: "Vaciada" },
  { id: "open", name: "Abierta" },
  { id: "closed", name: "Cerrada" },
  { id: "draft", name: "Borrador" },
]);
const changeRows = async (rows: number) => {
  filter.value.limit = rows;
  table.value.limit = rows;
  getData();
};
const getData = async () => {
  useLoading(true);
  table.value.pages = 0;
  table.value.limit = filter.value.limit;
  const response = await alegraStore.getInvoices(filter.value);
  table.value.pages = firstInvoice.value.id || 0;
  useLoading(false);
};
onMounted(() => {
  nextTick(async () => {
    useLoading(true);
    alegraStore.getFirstInvoice();
    getData();
  });
});
useFilteredWatch(filter, getData);
</script>

<template>
  <div class="content-page">
    <div class="flex gap-4 mb-3">
      <span class="general-dropdown filter" style="width: 166px">
        <Select
          v-model="filter.status"
          :placeholder="t('table.filters.status')"
          :options="status"
          filter
          option-value="id"
          option-label="name"
        >
          <template #dropdownicon>
            <img
              class="icon-arrow"
              src="/icons/form/ic_arrow.svg"
              alt="ic_arrow"
            />
          </template>
        </Select>
      </span>
    </div>
    <GeneralTable
      :headers="table.headers"
      :fields="invoices"
      :empty="table.empty"
      :loading="table.loading"
      :limit="filter.limit"
      :pages="table.pages"
      :offset="0"
      :paginator="true"
      @change-page="changePage"
      @change-rows="changeRows"
      @view-details="detailNotification"
    />
    <Dialog
      v-model:visible="openModal"
      modal
      :style="{ width: '400px' }"
      class="general-dialog"
      :draggable="false"
    >
      <template #header>
        <p class="title">
          {{ allData.client.name }}
        </p>
      </template>
      <template #default>
        {{ allData }}
      </template>
      <template #footer>
        <span class="flex gap-4">
          <Button
            type="button"
            class="app-general-button app-btn-primary px-5"
            :label="t('button.understood')"
            @click="openModal = false"
          />
        </span>
      </template>
    </Dialog>
  </div>
</template>

<style lang="scss" scoped></style>
