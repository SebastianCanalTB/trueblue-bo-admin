<script setup lang="ts">
import type { TableFields } from "~/interfaces/Table.interface";
import { Status } from "~/interfaces/Enums.interface";
import { debounce } from "chart.js/helpers";
const { t } = useI18n();
import ExcelJS from "exceljs";
/* Store */
const shippingCostStore = useShippingCostStore();
const { getShippingCosts: shippingCostsList } = storeToRefs(shippingCostStore);
/* List */
const status = Object.entries(Status).map(([key, value]) => ({
  key: t(`table.enums.status.${key}`) || key,
  value,
}));
/* Variables */
const openShippingCostsDetail = ref(false);
const openBulk = ref(false);
const municipalitySelected = ref({});
const historyRef = ref();
const table = ref<TableFields>({
  headers: [
    {
      header: t("table.shippingCosts.municipality"),
      field: "city",
      type: "link",
    },
    {
      header: t("table.shippingCosts.shipping"),
      field: "shippingCost",
      headerStyle: "justify-items: center",
      type: "price",
    },
    {
      header: t("table.shippingCosts.freeDelivery"),
      field: "limitForFreeDeliveries",
      headerStyle: "justify-items: center",
      type: "price",
    },
    {
      header: t("table.shippingCosts.status"),
      field: "status",
      type: "status",
    },
  ],
  fields: [],
  empty: "",
  loading: false,
  limit: 0,
  pages: 0,
});
/* Methods */

const formShippingCost = ref({
  filter: "",
  status: "",
  limit: 10,
  offset: 0,
});

const getAllShippingCosts = async () => {
  useLoading(true);
  table.value.pages = 0;
  table.value.limit = formShippingCost.value.limit;
  table.value.fields = [];
  const response = await shippingCostStore.getAllShippingCostList(
    formShippingCost.value
  );
  historyRef.value.getSecondaryLog();
  table.value.fields = response?.data?.shippingCost;
  table.value.pages = response?.data?.rows || 0;
  useLoading(false);
};

const changePage = async (page: { page: number; rows: number }) => {
  formShippingCost.value.offset = page?.page;
  formShippingCost.value.limit = page?.rows;
  table.value.limit = page?.rows;
  getAllShippingCosts();
};
const changeRows = async (rows: number) => {
  formShippingCost.value.limit = rows;
  table.value.limit = rows;
  getAllShippingCosts();
};

const exportXlsx = async () => {
  useLoading(true);

  const originalFilter = { ...formShippingCost.value };
  const originalLimit = formShippingCost.value.limit;
  const originalOffset = formShippingCost.value.offset;

  try {
    formShippingCost.value.limit = 0;
    formShippingCost.value.offset = 0;

    const allDataResponse = await shippingCostStore.getAllShippingCostList(
      formShippingCost.value
    );
    const allData = allDataResponse?.data?.shippingCost || [];

    if (allData.length === 0) {
      useShowAlert({
        type: "warning",
        message: "No hay datos para exportar",
      });
      return;
    }

    const headerXlsx: any = {
      city: t("shippingCosts.xlsx.city"),
      shippingCost: t("shippingCosts.xlsx.shipping"),
      limitForFreeDeliveries: t("shippingCosts.xlsx.freeDelivery"),
      status: t("shippingCosts.xlsx.status"),
    };

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Costos de Envio");

    worksheet.columns = table.value.headers
      .filter((header) => header.header)
      .map((header) => ({
        header: headerXlsx[header.field] || header.header,
        key: header.field,
        width: 30,
      }));

    worksheet.getRow(1).eachCell((cell) => {
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FF0070C0" },
      };
      cell.font = {
        color: { argb: "FFFFFFFF" },
        bold: true,
      };
      cell.alignment = {
        vertical: "middle",
        horizontal: "center",
        wrapText: true,
      };
      cell.border = {
        top: { style: "thin" },
        left: { style: "thin" },
        bottom: { style: "thin" },
        right: { style: "thin" },
      };
    });

    // Añadir datos
    allData.forEach((row: any) => {
      const rowData: any = {};

      table.value.headers.forEach((header) => {
        let value = row[header.field];

        if (value === null || value === undefined) {
          value = "N/A";
        } else if (value === "active" || value === "inactive") {
          value = t(`table.enums.status.${value}`);
        } else if (
          header.field === "shippingCost" &&
          typeof value === "number"
        ) {
          value = new Intl.NumberFormat("es-CO", {
            style: "currency",
            currency: "COP",
          }).format(value);
        }

        rowData[header.field] = value;
      });

      worksheet.addRow(rowData);
    });

    worksheet.columns.forEach((column) => {
      if (column.key) {
        const maxLength = Math.max(
          ...worksheet
            .getColumn(column.key)
            .values.filter((v) => v !== null && v !== undefined)
            .map((v) => v.toString().length),
          10 // Ancho mínimo
        );
        column.width = Math.min(maxLength + 2, 50);
      }
    });

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    const url = window.URL.createObjectURL(blob);
    const fileName = `Costos_envio_${useFormatDate(new Date().toISOString(), "date-table")}.xlsx`;

    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();

    // Limpieza después de la descarga
    setTimeout(() => {
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    }, 100);
  } catch (error) {
    console.error("Error en exportXlsx:", error);
    useShowAlert({
      type: "error",
      message: "Error al generar el archivo de exportación",
    });
  } finally {
    formShippingCost.value.limit = originalLimit;
    formShippingCost.value.offset = originalOffset;

    if (
      JSON.stringify(formShippingCost.value) !== JSON.stringify(originalFilter)
    ) {
      await getAllShippingCosts();
    }

    useLoading(false);
  }
};

const detailShipping = (_event: {
  id: string;
  municipality: string;
  shipping: string;
  freeDelivery: string;
  status: string;
}) => {
  municipalitySelected.value = _event;
  openShippingCostsDetail.value = true;
};

useFilteredWatch(formShippingCost, getAllShippingCosts);

onMounted(() => {
  nextTick(async () => {
    await getAllShippingCosts();
  });
});
</script>

<template>
  <div class="content-page">
    <section class="flex justify-content-between align-items-center">
      <div class="flex gap-3">
        <img src="/icons/general/colombia.svg" alt="ic_colombia" />
        <p class="body-l-highlighted">{{ t("shippingCosts.country") }}</p>
      </div>
      <GeneralActivityHistory ref="historyRef" />
    </section>
    <section class="flex gap-2 flex-wrap mb-4 mt-7">
      <span class="general-input filter" style="width: 343px">
        <IconField iconPosition="right">
          <InputText
            v-model="formShippingCost.filter"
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
          v-model="formShippingCost.status"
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
        class="app-general-button app-btn-secondary pl-2 xl:ml-auto"
        @click="exportXlsx"
      >
        <img src="public/icons/form/ic_upload-export.svg" alt="" />
        {{ t("table.filters.export") }}
      </Button>
      <Button
        class="app-general-button app-btn-primary px-5 ml-3"
        @click="openBulk = true"
      >
        {{ t("table.filters.bulkCosts") }}
      </Button>
    </section>
    <GeneralTable
      :headers="table.headers"
      :fields="shippingCostsList"
      :empty="table.empty"
      :loading="table.loading"
      :limit="table.limit"
      :pages="table.pages"
      @change-page="changePage"
      @change-rows="changeRows"
      @view-details="detailShipping"
    />
  </div>
  <ShippingCostsEdit
    v-if="openShippingCostsDetail"
    :detail="municipalitySelected"
    @closeModal="openShippingCostsDetail = false"
    @updateShipping="getAllShippingCosts"
  />
  <ShippingCostsBulkCosts
    v-if="openBulk"
    @closeModal="openBulk = false"
    @upload="getAllShippingCosts"
  />
</template>

<style lang="scss" scoped></style>
