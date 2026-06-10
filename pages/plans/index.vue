<script setup lang="ts">
import ExcelJS from "exceljs";
import type { TableFields } from "~/interfaces/Table.interface";
import { StatusPlans, Frequency } from "~/interfaces/Enums.interface";
/* Store */
const plansStore = usePlans();
/* Variables */
const { t } = useI18n();
const router = useRouter();
const fullDate = ref();

const localePath = useLocalePath();
const { form, getAllPlans: plans } = storeToRefs(plansStore);
const status = Object.entries(StatusPlans).map(([key, value]) => ({
  key: t(`table.enums.status.${key}`) || key,
  value,
}));
/*
Frequency options
*/
const frequency = Object.entries(Frequency).map(([key, value]) => ({
  key: t(`table.enums.frequency.${key}`) || key,
  value,
}));
const frequencyOptions = ref([
  {
    value: "2 semanas",
    label: "2 semanas",
  },
  {
    value: "4 semanas",
    label: "4 semanas",
  },
]);
/*
Table configuration
*/
const table = ref<TableFields>({
  headers: [
    {
      header: t("table.plans.planId"),
      field: "id",
      type: "link",
    },
    {
      header: t("table.plans.clientId"),
      field: "user.id",
      headerStyle: "justify-items: center",
      type: "long-words",
      fieldClass: "secondary-title text-center",
    },
    {
      header: t("table.plans.userName"),
      fieldClass: "color-p-black",
      type: "fullname",
      field: "user.firstName",
      lastname: "user.lastName",
    },
    {
      header: t("table.plans.status"),
      field: "status",
      type: "status",
    },
    {
      header: t("table.plans.frequency"),
      field: "frequency.name",
    },
    {
      header: t("table.plans.nextPayment"),
      field: "reminderDate",
      headerStyle: "justify-items: center",
      type: "date",
      fieldClass: "text-center",
    },
    {
      header: t("table.plans.source"),
      field: "source",
    },
    {
      header: t("table.plans.nextDelivery"),
      field: "order[0].nextDelivery",
      type: "date",
      headerStyle: "justify-items: center",
      fieldClass: "text-center",
    },
    {
      header: t("table.plans.orders"),
      field: "user.ordersCount",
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
  getData();
};
const changeRows = async (rows: number) => {
  form.value.limit = rows;
  table.value.limit = rows;
  getData();
};
const exportToXLSX = async () => {
  useLoading(true);

  const originalLimit = form.value.limit;
  const originalOffset = form.value.offset;

  try {
    form.value.limit = 0;
    form.value.offset = 0;
    const result = await plansStore.getPlansList();
    const dataPlans = result?.data?.data || [];

    if (dataPlans.length === 0) {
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
    const getNestedValue = (obj, path) => {
      return path.split(".").reduce((current, key) => {
        if (key.includes("[") && key.includes("]")) {
          const arrayKey = key.split("[")[0];
          const index = parseInt(key.split("[")[1].split("]")[0]);
          return current?.[arrayKey]?.[index];
        }
        return current?.[key];
      }, obj);
    };
    dataPlans.forEach((order) => {
      const rowData: any = {};

      table.value.headers.forEach((header) => {
        let value = getNestedValue(order, header.field);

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
            .map((v) => v.toString().length)
        );
        column.width = Math.min(Math.max(maxLength, 10), 50);
      }
    });

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    const fileName = `planes_${useFormatDate(new Date().toISOString(), "date-table")}.xlsx`;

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
    await getData();
    useLoading(false);
  }
};
const detailPlan = ($event: any) => {
  router.push(localePath({ name: "plans-id", params: { id: $event.id } }));
};
const clearFilters = () => {
  form.value = {
    filter: "",
    offset: form.value.offset,
    limit: form.value.limit,
    status: "",
    nextDelivery: "",
    frequency: "",
  };
  fullDate.value = "";
};
const getData = async () => {
  useLoading(true);
  table.value.loading = true;
  table.value.pages = 0;
  table.value.limit = form.value.limit;
  const response = await plansStore.getPlansList();

  table.value.pages = response?.data?.rows || 0;
  table.value.loading = false;
  useLoading(false);
};
const dateManagement = () => {
  if (form.value.nextDelivery) {
    form.value.nextDelivery = "";
  }
  form.value.nextDelivery = useFormatDate(
    fullDate.value.toISOString(),
    "date-send"
  );
};
onMounted(() => {
  nextTick(async () => {
    getData();
  });
});
useFilteredWatch(form, getData);
</script>
<template>
  <section class="content-page">
    <div class="flex gap-2 flex-wrap mb-3">
      <span class="general-input filter" style="width: 343px">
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
      <span class="general-dropdown filter" style="width: 166px">
        <Select
          v-model="form.status"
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
          v-model="form.frequency"
          :placeholder="t('table.filters.frequency')"
          option-value="value"
          option-label="label"
          :options="[{ value: '', label: 'Todos' }, ...frequencyOptions]"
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
        class="app-general-button app-btn-primary px-5 ml-3"
        @click="router.push(localePath({ name: 'plans-create' }))"
      >
        <i class="pi pi-plus" style="color: #ffff"></i>
        {{ t("clients.create.newClient") }}
      </Button>
    </div>
    <GeneralTable
      :headers="table.headers"
      :fields="plans"
      :empty="table.empty"
      :loading="table.loading"
      :limit="table.limit"
      :pages="table.pages"
      :offset="form.offset"
      @change-page="changePage"
      @change-rows="changeRows"
      @view-details="detailPlan"
    />
  </section>
</template>
