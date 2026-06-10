<script setup lang="ts">
import ExcelJS from "exceljs";
import type { TableFields } from "~/interfaces/Table.interface";
import { OrderStatus, PaymentStatus } from "~/interfaces/Enums.interface";
/* Stores */
const orderStore = useOrderStore();

const {
  getOrders: ordersList,
  filter: form,
  getCities: cities,
} = storeToRefs(orderStore);
/* Variables */
const { t } = useI18n();
const router = useRouter();
const localePath = useLocalePath();
const fullDate = ref();
const fullDelivery = ref();
const paymentStatus = Object.entries(PaymentStatus).map(([key, value]) => ({
  key: t(`table.enums.status.${key}`) || key,
  value,
}));
const status = Object.entries(OrderStatus).map(([key, value]) => ({
  key: t(`table.enums.status.${key}`) || key,
  value,
}));

const openQuickOrders = ref(false);
/*
Table configuration
*/
const table = ref<TableFields>({
  headers: [
    {
      header: t("table.orders.orderId"),
      field: "id",
      type: "link",
    },
    {
      header: t("table.orders.clientId"),
      field: "userId",
      type: "long-words",
      headerStyle: "justify-items: center",
      fieldClass: "secondary-title text-center",
    },
    {
      header: t("table.orders.fullname"),
      field: "name",
      fieldClass: "body-m-highlighted",
      subField: "phone",
    },

    {
      header: t("table.orders.paymentStatus"),
      field: "statusPayment",
      type: "status",
    },
    {
      header: t("table.orders.nextPayment"),
      field: "nextPayment",
      type: "date",
    },
    {
      header: t("table.orders.deliveryDate"),
      field: "delivery",
      type: "date",
    },
    {
      header: t("table.orders.nextDeliveryDate"),
      field: "nextDelivery",
      type: "date",
    },
    {
      header: t("table.orders.city"),
      field: "city.group.name",
    },
    {
      header: t("table.orders.municipality"),
      field: "city.name",
    },

    {
      header: t("table.orders.deliveryAddress"),
      field: "address",
    },
    {
      header: t("table.orders.status"),
      field: "statusOrder",
      type: "status",
    },
    {
      header: t("table.orders.number"),
      field: "orderNumberInPlan",
      type: "quantity",
      headerStyle: "justify-items: center",
    },
  ],
  empty: "",
  loading: false,
  limit: 0,
  pages: 0,
});

/* Methods */
const changePage = async (page: number) => {
  form.value.offset = page?.page;
  form.value.limit = page?.rows;
  table.value.limit = page?.rows;
  getList();
};
const changeRows = async (rows: number) => {
  form.value.limit = rows;
  table.value.limit = rows;
  getList();
};
const detailOrder = ($event: any) => {
  router.push(localePath({ name: "orders-id", params: { id: $event.id } }));
};
const getList = async () => {
  useLoading(true);
  table.value.loading = true;
  table.value.pages = 0;
  table.value.limit = form.value.limit;
  const result = await orderStore.getOrdersList();
  table.value.pages = result?.data?.rows || 0;
  table.value.loading = false;
  useLoading(false);
};
const dateManagement = () => {
  if (form.value.nextDelivery) {
    form.value.nextDelivery = "";
  }
  form.value.nextDelivery = useFormatDate(
    fullDate.value.toISOString(),
    "date-send",
  );
};
const dateManagementDelivery = () => {
  if (form.value.delivery) {
    form.value.delivery = "";
  }
  form.value.delivery = useFormatDate(
    fullDelivery.value.toISOString(),
    "date-send",
  );
};
// Métodos

const exportToXLSX = async () => {
  useLoading(true);

  const originalLimit = form.value.limit;
  const originalOffset = form.value.offset;

  try {
    form.value.limit = 10000;
    form.value.offset = 0;
    const result = await orderStore.getOrdersList();
    const allOrders = result?.data?.userOrders || [];

    if (allOrders.length === 0) {
      useShowAlert({
        type: "error",
        message: "Sin datos para exportar",
      });
      return;
    }

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Órdenes");

    const headerStyle = {
      fill: {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FF0070C0" },
      },
      font: {
        bold: true,
        color: { argb: "FFFFFFFF" },
      },
      border: {
        top: { style: "thin" },
        left: { style: "thin" },
        bottom: { style: "thin" },
        right: { style: "thin" },
      },
    };

    const headers = table.value.headers.map((header) => ({
      header: header.header,
      key: header.field,
      width: 20,
    }));

    worksheet.columns = headers;
    worksheet.getRow(1).eachCell((cell) => {
      cell.style = headerStyle;
    });

    allOrders.forEach((order) => {
      const rowData: any = {};

      table.value.headers.forEach((header) => {
        let value = header.field
          .split(".")
          .reduce((obj, key) => (obj ? obj[key] : null), order);

        if (value === null || value === undefined) value = "";
        if (header.type === "date" && value) {
          value = useFormatDate(value, "date-table");
        }
        if (header.type === "status" && value) {
          value = t(`table.enums.status.${value}`);
        }

        rowData[header.field] = value;
      });

      worksheet.addRow(rowData);
    });

    worksheet.columns.forEach((column) => {
      if (column.width) {
        const maxLength = Math.max(
          ...worksheet
            .getColumn(column.key as string)
            .values.filter((v) => v !== null && v !== undefined)
            .map((v) => v.toString().length),
        );
        column.width = Math.min(Math.max(maxLength, 10), 50);
      }
    });

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    const fileName = `orders_${useFormatDate(new Date().toISOString(), "date-table")}.xlsx`;

    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    a.click();
  } catch (error) {
    console.log(error);
    useShowAlert({
      type: "error",
      message: "Error al exportar",
    });
  } finally {
    form.value.limit = originalLimit;
    form.value.offset = originalOffset;
    await getList();
    useLoading(false);
  }
};
const clearFilters = () => {
  form.value = {
    filter: "",
    offset: form.value.offset,
    limit: form.value.limit,
    statusOrder: "",
    nextDelivery: "",
    delivery: "",
    cityId: "",
  };
  fullDate.value = "";
  fullDelivery.value = "";
};
onMounted(() => {
  nextTick(async () => {
    getList();
    await orderStore.getCitiesList();
  });
});
useFilteredWatch(form, getList);
</script>

<template>
  <div class="content-page">
    <div class="flex gap-2 flex-wrap mb-3">
      <span class="general-input filter" style="width: 267px">
        <IconField iconPosition="right">
          <InputText
            v-model="form.filter"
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
      <span class="general-date filter">
        <DatePicker
          v-model="fullDelivery"
          style="width: 250px"
          dateFormat="dd/mm/yy"
          :placeholder="t('table.filters.delivery')"
          showIcon
          fluid
          iconDisplay="input"
          @update:model-value="dateManagementDelivery"
        >
          <template #inputicon="slotProps">
            <img
              class="icon-arrow"
              src="/icons/form/ic_calendar_fill.svg"
              alt="ic_calendar"
              @click="slotProps.clickCallback"
            />
          </template>
        </DatePicker>
      </span>
      <span class="general-date filter">
        <DatePicker
          v-model="fullDate"
          style="width: 250px"
          dateFormat="dd/mm/yy"
          :placeholder="t('table.filters.deliveryDate')"
          showIcon
          fluid
          iconDisplay="input"
          @update:model-value="dateManagement"
        >
          <template #inputicon="slotProps">
            <img
              class="icon-arrow"
              src="/icons/form/ic_calendar_fill.svg"
              alt="ic_calendar"
              @click="slotProps.clickCallback"
            />
          </template>
        </DatePicker>
      </span>
      <span class="general-dropdown filter" style="width: 166px">
        <Select
          v-model="form.cityId"
          :placeholder="t('table.filters.city')"
          :options="[...cities]"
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
      <span class="general-dropdown filter" style="width: 166px">
        <Select
          v-model="form.statusOrder"
          :placeholder="t('table.filters.status')"
          option-value="value"
          option-label="key"
          :options="[{ value: '', key: 'Todos' }, ...status]"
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
      <span class="general-dropdown filter" style="width: 166px">
        <Select
          v-model="form.statusPayment"
          :placeholder="t('table.filters.paymentStatus')"
          option-value="value"
          option-label="key"
          :options="[{ value: '', key: 'Todos' }, ...paymentStatus]"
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
        class="app-general-button app-btn-secondary pl-2 xl:ml-auto"
        @click="clearFilters"
      >
        <i class="pi pi-times"></i>
        {{ t("button.clearFilters") }}
      </Button>
      <Button
        class="app-general-button app-btn-secondary"
        @click="exportToXLSX"
      >
        <img src="public/icons/form/ic_upload-export.svg" alt="" />
        {{ t("table.filters.exportcsv") }}
      </Button>
      <Button
        class="app-general-button app-btn-secondary"
        @click="openQuickOrders = true"
      >
        <i class="pi pi-bolt"></i>
        {{ t("button.toQuick") }}
      </Button>
    </div>
    <GeneralTable
      :headers="table.headers"
      :fields="ordersList"
      :empty="table.empty"
      :loading="table.loading"
      :limit="table.limit"
      :pages="table.pages"
      :offset="form.offset"
      :paginator="true"
      @change-page="changePage"
      @change-rows="changeRows"
      @view-details="detailOrder"
    />
    <OrdersQuickOrdersDrawer
      :visible="openQuickOrders"
      @close="openQuickOrders = false"
      @success="getList"
    />
  </div>
</template>

<style scoped></style>
