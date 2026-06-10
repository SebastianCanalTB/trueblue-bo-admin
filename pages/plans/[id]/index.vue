<script setup lang="ts">
import ExcelJS from "exceljs";
import type { TableFields } from "~/interfaces/Table.interface";
import {
  OrderStatus,
  PaymentStatus,
  StatusPlans,
} from "~/interfaces/Enums.interface";
import { GeneralUpdateAddrss, PlansProfileEdit } from "#components";

/* Store */
const plansStore = usePlans();
const {
  getMyPlanDetail: plan,
  getMyOrderFromPlanDetail: orders,
  formOrders,
  // getSummaryData: summary,
  getListPets: petsList,
  getAllAdress: addressList,
} = storeToRefs(plansStore);
const orderStore = useOrderStore();
const { getCities: cities } = storeToRefs(orderStore);
/* Variables */
const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const fullDate = ref();
const localePath = useLocalePath();
const originalPlan = ref(null);
const datePickerOpen = ref(false);
const currentStatus = ref("active");
const openTab = ref(route.query.tab ? route.query.tab : "0");
const openChangeStatusDetail = ref(false);
const firstStatus = ref("");
const openEditShipping = ref(false);
const openCreateAddress = ref(false);
const openDelete = ref(false);
const openCantDelete = ref(false);
const openCantDeletePredetermined = ref(false);
const menuAddress = ref();
const addressSelected = ref();
const historyRefPlan = ref();
const clientInformationDialog = ref();
const isLoading = ref(true);
const statusInformation = ref({
  title: "",
  description: "",
  button: "",
  type: "",
});
const listRoutes = computed(() => [
  {
    text: t("breadcrumb.plans"),
    url: localePath({ name: "plans" }),
  },
  {
    text: t("breadcrumb.id") + route.params.id,
    url: route.fullPath,
  },
]);
const orderStatus = Object.entries(OrderStatus).map(([key, value]) => ({
  key: t(`table.enums.status.${key}`) || key,
  value,
}));
const paymentStatus = Object.entries(PaymentStatus).map(([key, value]) => ({
  key: t(`table.enums.status.${key}`) || key,
  value,
}));
const listStatusPlans = Object.entries(StatusPlans)
  .filter(([key, value]) => {
    if (currentStatus.value === "inactive") {
      return value === StatusPlans.deleted || value === StatusPlans.inactive;
    }
    return true;
  })
  .map(([key, value]) => ({
    key: t(`table.enums.status.${key}`) || key,
    value,
  }));
const menuAddressOptions = computed(() => {
  const options = [
    {
      label: t("clients.menuAddresses.delete"),
      command: () => {
        addressList.value.length > 1
          ? addressSelected?.value?.predetermined
            ? (openCantDeletePredetermined.value = true)
            : (openDelete.value = true)
          : (openCantDelete.value = true);
      },
    },
    {
      label: t("clients.menuAddresses.update"),
      command: () => {
        openEditShipping.value = true;
      },
    },
  ];

  if (!addressSelected?.value?.predetermined) {
    options.push({
      label: t("clients.menuAddresses.default"),
      command: () => {
        setAddressAsDefault();
      },
    });
  }

  return options;
});

const ordersTable = ref<TableFields>({
  headers: [
    // {
    //   header: t("table.plans.ordersDetail.NumOrder"),
    //   field: "order",
    //   headerStyle: "justify-items: center",
    //   fieldClass: "text-center",
    // },
    {
      header: t("table.plans.ordersDetail.ordersId"),
      field: "id",
      type: "link",
    },
    {
      header: t("table.plans.ordersDetail.paymentDate"),
      type: "date",
      field: "nextPayment",
    },
    {
      header: t("table.plans.ordersDetail.deliveryDate"),
      type: "date",
      field: "delivery",
    },
    {
      header: t("table.plans.ordersDetail.nextDelivery"),
      type: "date",
      field: "nextDelivery",
    },
    {
      header: t("table.plans.ordersDetail.total"),
      field: "total",
      type: "price",
    },
    {
      header: t("table.plans.ordersDetail.paymentStatus"),
      field: "statusPayment",
      headerStyle: "justify-items: center",
      type: "status",
    },
    {
      header: t("table.plans.ordersDetail.status"),
      field: "statusOrder",
      type: "status",
    },
  ],
  empty: "",
  loading: false,
  limit: 0,
  pages: 0,
});
const petTable = ref<TableFields>({
  headers: [
    {
      header: t("table.pets.name"),
      field: "name",
      fieldClass: "color-p-black",
    },
    {
      header: t("table.pets.age"),
      field: "age",
      yearField: "age",
      monthField: "month",
      type: "age",
    },
    {
      header: t("table.pets.breed"),
      field: "race.name",
    },
    {
      header: t("table.pets.planType"),
      field: "isMixedFood",
      type: "mixedFood",
    },
    {
      header: t("table.pets.quantity"),
      field: "planDescriptions[0].idealPortion",
    },
    {
      header: t("table.pets.flavor"),
      field: "planDescriptions[0].descriptionProducts",
      type: "list",
    },
    {
      header: t("table.pets.status"),
      field: "status",
      type: "status",
    },
  ],
  empty: "",
  loading: false,
  limit: 0,
  pages: 0,
});

const currentStatusPlan = computed(() =>
  useSearchItemJson("plan.status", plan.value),
);
const closeModal = () => {
  openChangeStatusDetail.value = false;
  getData();
};
/* Methods */
const changeStatus = (status: string) => {
  const information: any = {
    inactive: {
      title: t("status.inactive.title"),
      description: t("status.inactive.description"),
      button: t("status.inactive.confirmButton"),
      type: status,
    },
    deleted: {
      title: t("status.deleted.title"),
      description: t("status.deleted.description"),
      button: t("status.deleted.confirmButton"),
      type: status,
    },
  };

  if (information[status]) {
    statusInformation.value = information[status];
    openChangeStatusDetail.value = true;
  } else if (status === "active") {
    statusInformation.value.type = status;
    updatePlan();
  } else {
    console.error(`Status "${status}" no encontrado`);
  }
};

const updatePlan = async ($event?: any) => {
  useLoading(true);
  console.log($event);

  const response = await plansStore.changePlanStatus(
    {
      status: statusInformation.value.type,
      description: $event?.reason ?? "",
      reasonToInactiveId: $event?.rejectionReasonId ?? 0,
    },
    route.params.id,
  );
  if (response.status && response.code === 100) {
    useShowAlert({
      type: "success",
      message: response.message,
    });
    openChangeStatusDetail.value = false;
    if (statusInformation.value.type === "deleted") {
      router.push(localePath({ name: "plans" }));
    }
    getData();
  } else {
    useShowAlert({
      type: "error",
      message: response.message,
    });
  }
  useLoading(false);
};

const changePage = async (page: number) => {};
const changeRows = async (rows: number) => {};
const loading = ref(true);
const getData = async () => {
  loading.value = true;
  useLoading(true);

  const response = await plansStore.getPlanDetail(route.params.id);

  originalPlan.value = useSearchItemJson("status", plan.value);
  useLoading(false);
  loading.value = false;
  historyRefPlan.value.getLog();
};

const getListOrder = async () => {
  useLoading(true);
  ordersTable.value.loading = true;
  ordersTable.value.pages = 0;
  ordersTable.value.limit = formOrders.value.limit;
  const response = await plansStore.getOrderFromPlanDetail(route.params.id);

  ordersTable.value.pages = response?.data?.rows || 0;
  ordersTable.value.loading = false;
  useLoading(false);
};
const dateManagement = () => {
  if (formOrders.value.nextDelivery) {
    formOrders.value.nextDelivery = "";
  }
  formOrders.value.nextDelivery = useFormatDate(
    fullDate.value.toISOString(),
    "date-send",
  );
};
const exportToXLSX = async () => {
  useLoading(true);

  const originalLimit = formOrders.value.limit;
  const originalOffset = formOrders.value.offset;

  try {
    formOrders.value.limit = 10000;
    formOrders.value.offset = 0;
    const result = await plansStore.getOrderFromPlanDetail(route.params.id);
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

    const headers = ordersTable.value.headers.map((header) => ({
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

      ordersTable.value.headers.forEach((header) => {
        let value = header.field
          .split(".")
          .reduce((obj, key) => (obj ? obj[key] : null), order);

        if (value === null || value === undefined) value = "";
        if (header.type === "date" && value) {
          value = useFormatDate(value, "date-table");
        }
        if (header.type === "price" && value) {
          value = useFormatPrice(value);
        }
        if (
          (header.type === "status" || header.type === "only-text-status") &&
          value
        ) {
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
    const fileName = `history_plan_${route.params.id}_${useFormatDate(new Date().toISOString(), "date-table")}.xlsx`;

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
    formOrders.value.limit = originalLimit;
    formOrders.value.offset = originalOffset;
    await getData();
    useLoading(false);
  }
};

const setAddressAsDefault = async () => {
  useLoading(true);
  const response = await plansStore.predeterminedAddress(
    +route.params.id,
    addressSelected.value.id,
  );
  if (response.status && response.code === 100) {
    useShowAlert({
      type: "success",
      message: response.message,
    });
    getData();
    await plansStore.getAddress(route.params.id);
    openEditShipping.value = false;
  } else {
    useShowAlert({
      type: "error",
      message: response.message,
    });
  }
  useLoading(false);
};
const currentDate = computed(() =>
  useSearchItemJson("nextDelivery", orders.value[0]),
);

const newAddress = async (_data) => {
  useLoading(true);

  const sendData = {
    city: _data.values.municipality,
    address: _data.values.shippingAddress.includes("Cra,")
      ? _data.values.shippingAddress
      : splitText(_data.values.shippingAddress),
    complement: _data.values.complement,
    predetermined: _data.values.predetermined,
    latitude: _data.coordinates.lat.toString(),
    longitude: _data.coordinates.lng.toString(),
  };

  const response = await plansStore.createAddress(sendData, +route.params.id);
  if (response.status && response.code === 100) {
    useShowAlert({
      type: "success",
      message: response.message,
    });
    getData();
    await plansStore.getAddress(route.params.id);
    openCreateAddress.value = false;
  } else {
    useShowAlert({
      type: "error",
      message: response.message,
    });
  }

  useLoading(false);
};
const updateAddress = async (_data) => {
  useLoading(true);

  const sendData = {
    city: _data.values.municipality,
    address: splitText(_data.values.shippingAddress),
    complement: _data.values.complement,
    predetermined: _data.values.predetermined,
    latitude: _data.coordinates.lat.toString(),
    longitude: _data.coordinates.lng.toString(),
  };

  const response = await plansStore.updateAddressFromPlan(
    sendData,
    +route.params.id,
    addressSelected.value.id,
  );
  if (response.status && response.code === 100) {
    useShowAlert({
      type: "success",
      message: response.message,
    });
    getData();
    await plansStore.getAddress(route.params.id);
    openEditShipping.value = false;
  } else {
    useShowAlert({
      type: "error",
      message: response.message,
    });
  }

  useLoading(false);
};
const delivered = async (_Date: "") => {
  useLoading(true);
  const response = await plansStore.changePlanDate(route.params.id, {
    nextDeliveryDate: _Date,
  });
  if (response.status && response.code === 100) {
    useShowAlert({
      type: "success",
      message: response.message,
    });
    datePickerOpen.value = false;
    getData();
    await getListOrder();
  } else {
    useShowAlert({
      type: "error",
      message: response.message,
    });
  }

  useLoading(false);
};
const detailOrder = ($event: any) => {
  router.push(localePath({ name: "orders-id", params: { id: $event.id } }));
};
const toggle = ($event: Event, index: number, itemAddress: any) => {
  addressSelected.value = itemAddress;
  menuAddress.value[index].toggle($event);
};
const deleteAddress = async () => {
  useLoading(true);
  const response = await plansStore.deleteAddress(
    +route.params.id,
    addressSelected.value.id,
  );
  if (response.status && response.code === 100) {
    useShowAlert({
      type: "success",
      message: response.message,
    });
    openDelete.value = false;
    await plansStore.getAddress(route.params.id);
    getData();
  } else {
    useShowAlert({
      type: "error",
      message: response.message,
    });
  }
  useLoading(false);
};
const createOrder = async () => {
  useLoading(true);

  const response = await plansStore.createOrder({
    planId: route.params.id,
  });
  if (response.status && response.code === 100) {
    useShowAlert({
      type: "success",
      message: "Orden creada éxitosamente",
    });
    await getListOrder();
  } else {
    useShowAlert({
      type: "error",
      message: response.message,
    });
  }
  historyRefPlan.value.getLog();

  useLoading(false);
};
const updateCustomer = async (data) => {
  useLoading(true);

  const formData = {
    firstName: data.name,
    email: data.email,
    phone: data.phone,
    document: data.document,
    documentTypeId: data.documentType,
    typePerson: data.personType,
    localeCode: data.localeCode,
    lastName: data.surname,
  };
  const response = await plansStore.updateUserData(
    formData,
    Number(route.params.id),
  );
  if (response.status && response.code === 100) {
    useShowAlert({
      type: "success",
      message: response.message,
    });
    clientInformationDialog.value = false;
    getData();
  } else {
    useShowAlert({
      type: "error",
      message: response.message,
    });
  }
  useLoading(false);
};
const getAllData = async () => {
  isLoading.value = true;
  await orderStore.getCitiesList();
  getData();
  firstStatus.value = orders.value[0]?.status;
  await plansStore.getPetsFromPlanDetail(route.params.id);
  await getListOrder();
  // await getPurchaseValue();
  await plansStore.getAddress(route.params.id);
  isLoading.value = false;
};
onMounted(() => {
  nextTick(async () => {
    getAllData();
  });
});
useFilteredWatch(formOrders, getListOrder);
</script>
<template>
  <div class="content-page">
    <GeneralBreadCrumb :routes="listRoutes" />
    <section class="flex justify-content-between align-content-center">
      <div>
        <span class="flex align-content-center mt-6 mb-1 pb-0 gap-3">
          <p class="body-l-highlighted">
            {{ $t("plan.planID") + " " + route.params.id }}
          </p>
          <!-- <img
            class="icon-arrow cursor-pointer"
            src="/icons/general/ic_edit_fill.svg"
            alt="ic_edit"
            @click="
              router.push(
                localePath({
                  name: 'plans-id-edit',
                  params: { id: route.params.id },
                })
              )
            "
          /> -->
        </span>
        <p class="body-s-black">
          {{ t("plan.dateCreation") }}
          {{
            useFormatDate(
              useSearchItemJson("plan.createdAt", plan),
              "date-table",
            )
          }}
        </p>
        <GeneralDetailStatus
          v-if="!loading"
          class="mt-3"
          :currentStatus="currentStatusPlan"
          :options="listStatusPlans"
          @change-status="changeStatus"
        />
      </div>
      <GeneralActivityHistory ref="historyRefPlan" />
    </section>
    <section class="mt-4">
      <p class="body-m-highlighted mb-3">{{ t("plan.summary") }}</p>
      <div class="flex gap-5 w-full">
        <section class="container-summary">
          <div class="summary">
            <section class="detail-summary">
              <div class="flex justify-content-between">
                <div class="item">
                  <img
                    class="pt-1"
                    src="/icons/general/ic_user_fill.svg"
                    alt="ic_user_fill"
                  />
                  <span>
                    <p class="body-m-highlighted">
                      {{ useSearchItemJson("plan.user.firstName", plan) }}
                      {{ useSearchItemJson("plan.user.lastName", plan) }}
                    </p>
                    <p class="body-m">
                      {{ useSearchItemJson("plan.user.email", plan) }}
                    </p>
                    <p class="body-m">
                      +57 {{ useSearchItemJson("plan.user.phone", plan) }}
                    </p>
                    <p class="body-m">
                      Persona
                      {{
                        t(
                          `table.enums.persontype.${useSearchItemJson("plan.user.typePerson", plan)}`,
                        )
                      }}
                      -
                      {{
                        useSearchItemJson("plan.user.documentType.alias", plan)
                      }}
                      {{ useSearchItemJson("plan.user.document", plan) }}
                    </p>
                  </span>
                </div>
                <div class="">
                  <Button
                    class="app-general-button app-btn-transparent flex justify-content-end"
                    @click="clientInformationDialog = true"
                  >
                    <img
                      class="pt-1"
                      src="/icons/general/ic_edit_fill.svg"
                      alt="ic_edit"
                    />
                  </Button>
                </div>
              </div>
              <div class="item">
                <img
                  class="pt-1"
                  src="/icons/general/ic_location_line.svg"
                  alt="ic_location_line"
                />
                <span>
                  <p class="body-m-highlighted">
                    {{ useSearchItemJson("plan.address.address", plan) }}
                  </p>
                  <p class="body-m">
                    {{ useSearchItemJson("plan.address.complement", plan) }}
                  </p>
                </span>
              </div>
              <div class="item">
                <img
                  class="pt-1"
                  src="/icons/general/ic_creditCard.svg"
                  alt="ic_creditCard"
                />
                <span>
                  <p class="body-m-highlighted">
                    **** {{ useSearchItemJson("plan.card.lastFour", plan) }}
                  </p>
                </span>
              </div>
            </section>
            <section class="cost-summary">
              <div
                v-for="(item, index) in petsList"
                :key="index"
                class="flex justify-content-between mb-4 w-full"
              >
                <span>
                  <div class="flex gap-2 mb-3 align-items-center">
                    <p class="body-m-highlighted">{{ item.name }}</p>
                    <p
                      v-if="item.status === 'inactive'"
                      class="inactive-pet m-0"
                    >
                      {{ t("table.state.inactive") }}
                    </p>
                  </div>
                  <p class="detail">
                    {{ item.planDescriptions[0].idealPortion }}
                  </p>
                  <Accordion value="0" class="general-accordion summary-card">
                    <template #collapseicon>
                      <img src="/icons/general/ic_arrow_up.svg" alt="" />
                    </template>
                    <template #expandicon>
                      <img src="/icons/general/ic_arrow_down.svg" alt="" />
                    </template>
                    <AccordionPanel :value="index">
                      <AccordionHeader
                        >{{
                          useSearchItemJson(
                            "planDescriptions[0].descriptionProducts",
                            item,
                          ).length > 0
                            ? useSearchItemJson(
                                "planDescriptions[0].descriptionProducts",
                                item,
                              ).length +
                              " " +
                              t(
                                `table.plans.${
                                  useSearchItemJson(
                                    "planDescriptions[0].descriptionProducts",
                                    item,
                                  ).length > 1
                                    ? "flavor"
                                    : "oneFlavor"
                                }`,
                              )
                            : t("table.plans.empty")
                        }}
                      </AccordionHeader>
                      <AccordionContent>
                        <p
                          class="body-m"
                          v-for="(desc, index) in useSearchItemJson(
                            'planDescriptions[0].descriptionProducts',
                            item,
                          )"
                          :key="index"
                        >
                          x{{ desc.numberOfPackages }} {{ desc.products.name }}
                        </p>
                      </AccordionContent>
                    </AccordionPanel>
                  </Accordion>
                </span>
                <p class="body-m-highlighted">
                  {{
                    useSearchItemJson(
                      "planDescriptions[0].descriptionProducts",
                      item,
                    ).length > 0
                      ? useFormatPrice(
                          useSearchItemJson("planDescriptions[0].price", item),
                        )
                      : "$0"
                  }}
                </p>
              </div>
              <hr />
              <div class="w-full my-4 flex flex-column gap-2">
                <div class="flex justify-content-between w-full">
                  <p class="body-m">{{ t("plan.subtotal") }}</p>
                  <p class="body-m">
                    {{
                      useFormatPrice(useSearchItemJson("values.subtotal", plan))
                    }}
                  </p>
                </div>
                <div class="flex justify-content-between w-full">
                  <p class="body-m">{{ t("plan.shipping") }}</p>

                  <p class="body-m">
                    {{
                      useFormatPrice(useSearchItemJson("values.shipping", plan))
                    }}
                  </p>
                </div>
                <div
                  v-if="useSearchItemJson('discount', summary) > 0"
                  class="flex justify-content-between w-full"
                >
                  <p class="body-m">{{ t("plan.discount") }}</p>
                  <p class="body-m color-app-secondary">
                    -{{
                      useFormatPrice(useSearchItemJson("values.discount", plan))
                    }}
                  </p>
                </div>
                <div class="flex justify-content-between w-full">
                  <p class="body-m">{{ t("plan.iva") }}</p>
                  <p class="body-m">
                    {{ useFormatPrice(useSearchItemJson("values.iva", plan)) }}
                  </p>
                </div>
              </div>
              <hr />
              <div class="w-full mt-4 flex flex-column gap-2">
                <div class="flex justify-content-between w-full">
                  <p class="body-m-highlighted">{{ t("plan.total") }}</p>
                  <p class="body-m-highlighted">
                    {{
                      useFormatPrice(useSearchItemJson("values.total", plan))
                    }}
                  </p>
                </div>
                <div class="flex justify-content-between w-full">
                  <p class="body-m">{{ t("plan.frequency") }}</p>
                  <p class="body-m-highlighted">
                    {{ useSearchItemJson("plan.frequency.name", plan) }}
                  </p>
                </div>
              </div>
            </section>
          </div>
        </section>
        <section class="w-full">
          <div class="flex justify-content-between">
            <span class="general-date form">
              <label for="date">{{ t("table.filters.deliveryDate") }}</label>
              <span
                class="general-input form-group disabled"
                style="width: 350px"
              >
                <InputGroup iconPosition="right">
                  <IconField class="w-full">
                    <InputText
                      disabled
                      :placeholder="useFormatDate(currentDate, 'date-table')"
                    />
                    <InputIcon>
                      <Button
                        class="app-general-button app-btn-secondary p-0"
                        :label="'Cambiar'"
                        @click="datePickerOpen = true"
                    /></InputIcon>
                  </IconField>
                </InputGroup>
              </span>
            </span>
            <Button
              class="app-general-button app-btn-primary px-5 ml-3"
              @click="createOrder()"
              :label="t('button.createPlan')"
              :disabled="
                currentStatusPlan === 'inactive' ||
                (orders[0]?.statusPayment === 'pending' &&
                  orders[0]?.statusOrder === 'pending_payment')
              "
              style="height: 40px"
            >
            </Button>
          </div>
          <Tabs v-model:value="openTab" class="general-tabs summary">
            <TabList>
              <div class="ml-5 flex">
                <div class="item-tab">
                  <Tab value="0">{{ t("plan.orderHistory") }}</Tab>
                  <hr class="tab-division" />
                </div>
                <div class="item-tab">
                  <Tab value="1">{{ t("plan.pets") }}</Tab>
                  <hr class="tab-division" />
                </div>
                <div class="item-tab">
                  <Tab value="2">{{ t("plan.address") }}</Tab>
                  <hr class="tab-division" />
                </div>
              </div>
            </TabList>
            <TabPanels>
              <TabPanel value="0">
                <div>
                  <p class="body-m-highlighted my-3">
                    {{ t("plan.orderHistory") }}
                  </p>
                  <div class="flex gap-2 flex-wrap mb-3">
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
                    <span class="general-dropdown filter" style="width: 197px">
                      <Select
                        v-model="formOrders.statusPayment"
                        :placeholder="t('table.filters.paymentStatus')"
                        option-value="value"
                        option-label="key"
                        :options="[
                          { value: '', key: 'Todos' },
                          ...paymentStatus,
                        ]"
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
                    <span class="general-dropdown filter" style="width: 187px">
                      <Select
                        v-model="formOrders.statusOrder"
                        :placeholder="t('table.filters.status')"
                        option-value="value"
                        option-label="key"
                        :options="[{ value: '', key: 'Todos' }, ...orderStatus]"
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
                      class="app-general-button app-btn-transparent pl-2 xl:ml-auto"
                      @click="exportToXLSX"
                    >
                      <img
                        src="public/icons/form/ic_upload-export.svg"
                        alt=""
                      />
                    </Button>
                  </div>
                  <GeneralTable
                    :headers="ordersTable.headers"
                    :fields="orders"
                    :empty="ordersTable.empty"
                    :loading="ordersTable.loading"
                    :limit="ordersTable.limit"
                    :pages="ordersTable.pages"
                    :offset="formOrders.offset"
                    :viewRegisterPaginator="false"
                    :hoverField="firstStatus"
                    @change-page="changePage"
                    @change-rows="changeRows"
                    @view-details="detailOrder"
                  />
                </div>
              </TabPanel>
              <TabPanel value="1">
                <div>
                  <div class="flex justify-content-between">
                    <p class="body-m-highlighted my-3">
                      {{ t("plan.pets") }}
                    </p>
                    <div class="flex gap-4">
                      <span class="flex gap-1 align-items-center">
                        <Button
                          class="app-general-button app-btn-secondary"
                          @click="
                            router.push(
                              localePath({
                                name: 'plans-id-pets-edit',
                                params: { id: route.params.id },
                                query: { tab: '1' },
                              }),
                            )
                          "
                        >
                          <img
                            src="/icons/general/ic_edit_fill.svg"
                            alt="ic_edit"
                          />
                          {{ t("plan.edit") }}
                        </Button>
                      </span>
                    </div>
                  </div>
                  <GeneralTable
                    :headers="petTable.headers"
                    :fields="petsList"
                    :empty="petTable.empty"
                    :loading="petTable.loading"
                    :limit="petTable.limit"
                    :pages="petTable.pages"
                    :paginator="false"
                    @change-page="changePage"
                    @change-rows="changeRows"
                  />
                </div>
              </TabPanel>
              <TabPanel value="2">
                <div class="w-full flex justify-content-end">
                  <Button
                    class="app-general-button app-btn-secondary"
                    :label="t('button.newAddress')"
                    @click="openCreateAddress = true"
                  >
                    <template #icon>
                      <i class="pi pi-plus"></i>
                    </template>
                  </Button>
                </div>
                <div class="information">
                  <div
                    v-for="(item, index) in addressList"
                    :key="index"
                    class="item"
                    :class="{
                      'last-item': index === addressList.length - 1,
                    }"
                  >
                    <div>
                      <p v-if="item.predetermined" class="highlighted">
                        ({{ t("clients.default") }})
                      </p>
                      <div class="flex gap-1 flex-column">
                        <span class="flex gap-2">
                          <img
                            src="/icons/general/ic_location_line.svg"
                            alt="ic_location"
                          />
                          <p class="body-m-highlighted">{{ item.address }}</p>
                        </span>
                        <p class="body-m">
                          {{ item.complement }} - {{ item.cities.name }}
                        </p>
                      </div>
                    </div>
                    <div>
                      <Button
                        class="app-general-button app-btn-transparent"
                        @click="toggle($event, index, item)"
                      >
                        <i class="pi pi-ellipsis-h" style="color: #003b71"></i>
                      </Button>
                    </div>
                    <TieredMenu
                      ref="menuAddress"
                      :model="menuAddressOptions"
                      popup
                    />
                  </div>
                </div>
              </TabPanel>
            </TabPanels>
          </Tabs>
        </section>
      </div>
    </section>
    <PlansChangeStatus
      v-if="openChangeStatusDetail"
      :general-information="statusInformation"
      @closeModal="closeModal()"
      @changeStatus="updatePlan($event)"
    />
    <GeneralInlineDatePicker
      v-if="datePickerOpen"
      :currentDate="currentDate"
      @closeModal="datePickerOpen = false"
      @delivery-changed="delivered"
    />
    <AddressCreate
      v-if="openCreateAddress"
      @closeModal="openCreateAddress = false"
      @onSubmit="newAddress"
    />
    <GeneralUpdateAddrss
      v-if="openEditShipping"
      :data="addressSelected"
      @closeModal="openEditShipping = false"
      @onSubmit="updateAddress"
    />
    <GeneralDialog
      v-if="openDelete"
      @close-modal="openDelete = false"
      @on-submit="deleteAddress"
      :title="t('plan.addressDetail.delete.title')"
      :description="t('plan.addressDetail.delete.description')"
      :button-text="t('button.delete')"
      :width="'480px'"
    />
    <GeneralDialog
      v-if="openCantDelete"
      @close-modal="openCantDelete = false"
      @on-submit="openCantDelete = false"
      :title="t('plan.addressDetail.cantDelete.title')"
      :description="t('plan.addressDetail.cantDelete.description')"
      :button-text="t('button.understood')"
      :cancelButton="false"
      :width="'480px'"
    />
    <GeneralDialog
      v-if="openCantDeletePredetermined"
      @close-modal="openCantDeletePredetermined = false"
      @on-submit="openCantDeletePredetermined = false"
      :title="t('plan.addressDetail.cantDelete.title')"
      :description="t('plan.addressDetail.cantDeletePredetermined.description')"
      :button-text="t('button.understood')"
      :cancelButton="false"
      :width="'480px'"
    />
    <PlansProfileEdit
      v-if="clientInformationDialog"
      :client="useSearchItemJson('plan.user', plan)"
      @closeModal="clientInformationDialog = false"
      @sendData="updateCustomer"
    />
  </div>
</template>
<style lang="scss" scoped>
.container-summary {
  width: 100%;
  min-width: 300px;
  max-width: 380px;
  margin: 0 auto;

  .summary {
    display: flex;
    flex-direction: column;
    gap: 5px;
    .detail-summary {
      background-color: $color-white;
      border-radius: 14px 14px 0 0;
      padding: 25px 27px;
      display: flex;
      flex-direction: column;
      gap: 20px;
      .item {
        display: flex;
        justify-content: start;
        align-items: start;
        gap: 12px;
      }
    }
    .cost-summary {
      background-color: $color-white;
      border-radius: 0 0 14px 14px;
      padding: 25px 27px;
      display: flex;
      flex-direction: column;
      align-items: center;
      hr {
        border: 1px solid rgb($text-disabled, 0.7);
        width: 100%;
        margin: 0 23px;
      }
      .detail {
        font-family: "heading-pro-treble-book";
        font-size: $font-size-12;
        color: $primary-1;
        margin: 0;
      }
    }
  }
}
</style>
