<script lang="ts" setup>
/* Variables */
const { t } = useI18n();
import { OrderStatus } from "~/interfaces/Enums.interface";
import type { TableFields } from "~/interfaces/Table.interface";
import { useDemandStore } from "~/stores/Demand.store";
import type { DemandProductData } from "~/interfaces/Demand.interface";

const demandStore = useDemandStore();

const startDate = ref<Date>(new Date());
const endDate = ref<Date>();
const maxDate = ref<Date>();
const minDate = ref<Date>(new Date());
minDate.value.setDate(minDate.value.getDate() + 1);
const activeFilter = ref<String[]>([]);
const chartData = ref();
const chartOptions = ref();
const loading = ref(false);

const orderStatus = Object.entries(OrderStatus).map(([key, value]) => ({
  key: t(`table.enums.status.${key}`) || key,
  value,
}));

const validateDate = async ($event: any) => {
  startDate.value = $event[0];
  endDate.value = $event[1];
  if (startDate.value) {
    maxDate.value = new Date(startDate.value);
    maxDate.value.setDate(maxDate.value.getDate() + 45);
  }

  if (startDate.value && endDate.value) {
    await fetchDemandData();
  }
};

const fetchDemandData = async () => {
  loading.value = true;
  try {
    if (!startDate.value || !endDate.value) return;

    const payload = {
      startDate: useFormatDate(startDate.value.toISOString(), "date-send"),
      finalDate: useFormatDate(endDate.value.toISOString(), "date-send"),
    };

    await demandStore.getDemandData(payload);

    if (demandStore.getDemandInfo) {
      updateTableHeaders();
      data.value = demandStore.getDemandInfo.data;
      updateGraphData();
      chartData.value = setChartData();
    }
  } catch (error) {
    console.error("Error fetching demand data:", error);
  } finally {
    loading.value = false;
  }
};

const selectFilter = (filter: string) => {
  if (activeFilter.value.includes(filter)) {
    for (let i = 0; i < activeFilter.value.length; i++) {
      if (activeFilter.value[i] === filter) {
        activeFilter.value.splice(i, 1);
      }
    }
  } else {
    activeFilter.value.push(filter);
  }
};
const table = ref<TableFields>({
  headers: [
    {
      header: t("table.demandPlanning.product"),
      field: "product",
      type: "name",
      headerStyle: "padding-left: 1rem;",
    },
  ],
  empty: "",
  loading: false,
  limit: 0,
  pages: 0,
});

const updateTableHeaders = () => {
  if (!demandStore.getDemandInfo) return;

  const productHeader = {
    header: t("table.demandPlanning.product"),
    field: "product",
    type: "name",
    headerStyle: "padding-left: 1rem;",
  };

  // Helper function to get weekday name in Spanish
  const getWeekdayName = (dateString: string): string => {
    const date = new Date(dateString + "T00:00:00"); // Add time to avoid timezone issues
    const weekdays = [
      t("table.demandPlanning.sunday"),
      t("table.demandPlanning.monday"),
      t("table.demandPlanning.tuesday"),
      t("table.demandPlanning.wednesday"),
      t("table.demandPlanning.thursday"),
      t("table.demandPlanning.friday"),
      t("table.demandPlanning.saturday"),
    ];
    return weekdays[date.getDay()];
  };

  const dateHeaders = demandStore.getDemandInfo.days.map((day) => {
    const date = new Date(day + "T00:00:00");
    return {
      header: `${getWeekdayName(day)} (${useFormatDate(
        date.toISOString(),
        "date-table"
      )})`,
      field: day,
      type: "quantity-products",
    };
  });

  table.value.headers = [productHeader, ...dateHeaders];
};

const data = ref<DemandProductData[]>([]);

const graphData = ref<any[]>([]);

const updateGraphData = () => {
  if (!demandStore.getDemandInfo) return;

  const { days, data: productData } = demandStore.getDemandInfo;

  graphData.value = days.map((day) => {
    const products = productData.map((item: DemandProductData) => ({
      product: item.product,
      qty: Number(item[day]) || 0,
    }));

    return {
      date: day,
      products,
    };
  });
};

const setChartData = () => {
  const documentStyle = getComputedStyle(document.documentElement);

  const colors = ["#9CE09C", "#FFA54B", "#FFCF4B"];

  const labels = graphData.value.map((item) =>
    useFormatDate(item.date, "day-label")
  );
  const productNames: string[] = [];

  graphData.value.forEach((entry) => {
    entry.products.forEach((p: any) => {
      if (!productNames.includes(p.product)) {
        productNames.push(p.product);
      }
    });
  });

  const datasets = productNames.map((productName, index) => {
    const color = colors[index % colors.length];
    const data = graphData.value.map((entry) => {
      const productData = entry.products.find(
        (p: any) => p.product === productName
      );
      return productData ? productData.qty : 0;
    });

    return {
      type: "bar",
      label: productName,
      backgroundColor: color,
      data,
    };
  });

  return {
    labels,
    datasets,
  };
};

const setChartOptions = () => {
  const documentStyle = getComputedStyle(document.documentElement);
  const textColor = documentStyle.getPropertyValue("--p-text-color");
  const textColorSecondary = documentStyle.getPropertyValue(
    "--p-text-muted-color"
  );
  const surfaceBorder = documentStyle.getPropertyValue(
    "--p-content-border-color"
  );

  return {
    maintainAspectRatio: false,
    aspectRatio: 0.8,
    plugins: {
      tooltip: {
        backgroundColor: "#ffffff",
        titleColor: "#000000",
        bodyColor: "#000000",
        borderColor: "#ccc",
        borderWidth: 1,
        callbacks: {
          title: function (tooltipItem: any) {
            return tooltipItem[0].dataset.label;
          },
          label: function (tooltipItem: any) {
            const value = tooltipItem.formattedValue;
            const datasetLabel = tooltipItem.label || "";
            return [`Cant: ${value}`, `${datasetLabel}`];
          },
        },
        titleFont: {
          family: "heading-pro-treble-book",
          weight: "bold",
          size: 12,
        },
        bodyFont: {
          family: "heading-pro-treble-book",
          weight: "normal",
          size: 12,
        },
      },
      legend: {
        position: "bottom",
        labels: {
          color: textColor,
          usePointStyle: true,
          pointStyle: "rect",
          font: {
            family: "heading-pro-treble-book",
            size: 12,
          },
        },
      },
    },
    scales: {
      x: {
        stacked: true,
        ticks: {
          color: textColorSecondary,
          font: {
            family: "heading-pro-treble-book",
            size: 12,
          },
        },
        grid: {
          display: false,
        },
      },
      y: {
        stacked: true,
        ticks: {
          color: textColorSecondary,
          font: {
            family: "heading-pro-treble-book",
            size: 12,
          },
        },
        grid: {
          display: false,
        },
      },
    },
  };
};
onMounted(() => {
  nextTick(() => {
    chartData.value = setChartData();
    chartOptions.value = setChartOptions();
  });
});
</script>

<template>
  <div class="content-page">
    <span class="general-date form">
      <label for="date">{{ t("table.filters.date") }}</label>
      <DatePicker
        style="width: 430px"
        dateFormat="DD, dd/mm/yy"
        :placeholder="t('table.filters.dateRange')"
        showIcon
        fluid
        :max-date="maxDate"
        :minDate="minDate"
        selectionMode="range"
        iconDisplay="input"
        @value-change="validateDate"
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
    <div class="my-4 flex justify-content-between align-items-center">
      <p class="body-l-highlighted">
        {{ formatDate(startDate) }}
        {{ endDate ? `- ${formatDate(endDate)}` : "" }}
      </p>
    </div>
    <div class="full-content">
      <div class="table-container">
        <GeneralTable
          :headers="table.headers"
          :fields="data"
          :empty="table.empty"
          :loading="table.loading"
          :limit="table.limit"
          :pages="table.pages"
          :viewRegisterPaginator="false"
          :paginator="false"
        />
      </div>
      <div class="graph-container">
        <span class="general-graph">
          <div class="card">
            <Chart type="bar" :data="chartData" :options="chartOptions" />
          </div>
        </span>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.full-content {
  width: 100%;
  display: flex;
  gap: 1rem;
  .table-container {
    width: 60%;
  }
  .graph-container {
    width: 40%;
    .card {
      border: none;
      padding: 22px;
      border-radius: 16px;
    }
  }
}
</style>
