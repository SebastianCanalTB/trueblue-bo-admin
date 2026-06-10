<script setup lang="ts">
import type { TableFields } from "~/interfaces/Table.interface";
import { OrderStatus, PaymentStatus } from "~/interfaces/Enums.interface";

const orderStore = useOrderStore();
const onboardingStore = useOnboardingStore();
const quickStore = useQuickStore();
const { getProfileData: profileData } = storeToRefs(onboardingStore);

const {
  getAllOneOrderDetail: order,
  getCities: cities,
  getAllPaymentLogs: paymentData,
  getAllSubOrders: subOrders,
} = storeToRefs(orderStore);

/* Variables */
const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const localePath = useLocalePath();
const openEditShipping = ref(false);
const datePickerOpen = ref(false);
const clientInformationDialog = ref(false);
const historyRef = ref();
const firstStatus = ref("");
const config = useRuntimeConfig();
const openRefundDialog = ref(false);
const showCreateSubOrders = ref(false);
const isEditable = computed(() =>
  ["created", "pending_payment", "in_preparation"].includes(
    order.value.statusOrder,
  ),
);

const listRoutes = computed(() => [
  {
    text: t("breadcrumb.orders"),
    url: localePath({ name: "orders" }),
  },
  {
    text: t("breadcrumb.orderDetail") + route.params.id,
    url: route.fullPath,
  },
]);
const paymentStatus = Object.entries(PaymentStatus).map(([key, value]) => ({
  key: t(`table.enums.status.${key}`) || key,
  value,
}));
const listOrderStatusForSuperAdmin = Object.entries(OrderStatus).map(
  ([key, value]) => ({
    key: t(`table.enums.status.${key}`) || key,
    value,
  }),
);
const listOrderStatus = computed(() => {
  const statusValues = new Set(
    Object.values(OrderStatus).filter((v) => typeof v === "string"),
  );

  const allowedStatusMap = {
    created: [
      OrderStatus.in_preparation,
      OrderStatus.cancelled,
      OrderStatus.created,
    ],
    in_preparation: [
      OrderStatus.in_preparation,
      OrderStatus.cancelled,
      OrderStatus.on_the_way,
    ],
    on_the_way: [
      OrderStatus.on_the_way,
      OrderStatus.delivered,
      OrderStatus.returned,
      OrderStatus.cancelled,
    ],
    pending_payment: [
      OrderStatus.pending_payment,
      OrderStatus.in_preparation,
      OrderStatus.cancelled,
      OrderStatus.created,
    ],
  };

  const allowedValues = allowedStatusMap[currentStatusOrder.value] || [];

  return Array.from(statusValues)
    .filter((value) => allowedValues.includes(value as any))

    .map((value) => ({
      key: t(`table.enums.status.${value}`) || value.toString(),
      value,
    }));
});
const listPaymentStatus = computed(() => {
  const statusValues = new Set(
    Object.values(PaymentStatus).filter((v) => typeof v === "string"),
  );

  const allowedStatusMap = {
    paid: [PaymentStatus.paid, PaymentStatus.to_refund],
    to_refund: [PaymentStatus.to_refund, PaymentStatus.refunded],
  };

  const allowedValues = allowedStatusMap[currentPaymentStatus.value] || [];

  return Array.from(statusValues)
    .filter((value) => allowedValues.includes(value as any))

    .map((value) => ({
      key: t(`table.enums.status.${value}`) || value.toString(),
      value,
    }));
});

const ordersTable = ref<TableFields>({
  headers: [
    {
      header: t("table.orders.detail.idCashing"),
      field: "paymentId",
      type: "long-words",
      fieldClass: "title-primary-1 border",
    },
    {
      header: t("table.orders.detail.attemptedDate"),
      field: "attemptDate",
      type: "date",
      headerStyle: "justify-items: center",
      fieldClass: "text-center",
    },
    {
      header: t("table.orders.detail.amountCollected"),
      field: "amount",
      headerStyle: "justify-items: center",
      type: "price",
    },
    {
      header: t("table.orders.detail.paymentMethod"),
      field: "lastFour",
      headerStyle: "justify-items: center",
      fieldClass: "text-center",
    },
    {
      header: t("table.orders.detail.gangway"),
      field: "type",
      headerStyle: "justify-items: center",
      fieldClass: "text-center",
    },
    {
      header: t("table.orders.detail.statusDetail"),
      fieldClass: "w-6rem",
      field: "statusDetail",
    },
    {
      header: t("table.orders.detail.paymentStatus"),
      field: "status",
      type: "status",
    },
  ],
  empty: "",
  loading: false,
  limit: 0,
  pages: 0,
});
const subOrdersTable = ref<TableFields>({
  headers: [
    {
      header: t("table.orders.detail.id"),
      field: "id",
      fieldClass: "text-center",
    },
    {
      header: t("table.orders.detail.type"),
      field: "type",
      type: "only-text-status",
      fieldClass: "text-center",
      headerStyle: "justify-items: center",
    },
    {
      header: t("table.orders.detail.reason"),
      field: "reason",
      fieldClass: "text-center",
      headerStyle: "justify-items: center",
    },
    {
      header: t("table.orders.detail.product"),
      field: "detailProducts",
      type: "products-list",
      headerStyle: "justify-items: center",
    },
    {
      header: t("table.orders.detail.dispatchMode"),
      field: "dispatchMode",
      type: "only-text-status",
      fieldClass: "text-center",
    },
    {
      header: t("table.orders.detail.creationDate"),
      field: "createdAt",
      type: "date",
      headerStyle: "justify-items: center",
      fieldClass: "text-center",
    },
  ],
  empty: "",
  loading: false,
  limit: 0,
  pages: 0,
});
const currentStatusOrder = computed(() =>
  useSearchItemJson("statusOrder", order.value),
);
const currentPaymentStatus = computed(() =>
  useSearchItemJson("statusPayment", order.value),
);
const isBoldGateway = computed(() =>
  String(useSearchItemJson("paymentType", order.value) || "")
    .toLowerCase()
    .includes("bold"),
);
const currentDate = computed(() => useSearchItemJson("delivery", order.value));
const isDeliveryDateValid = computed(() => {
  if (!currentDate.value) return false;

  const deliveryDate = useFormatDate(currentDate.value, "date-send");
  const today = new Date();

  return deliveryDate === useFormatDate(today.toISOString(), "date-send");
});
/* Methods */
const changeStatus = async (status: string) => {
  useLoading(true);

  const response = await orderStore.changeOrderStatus(
    {
      status: status,
    },
    route.params.id,
  );
  if (response.status && response.code === 100) {
    useShowAlert({
      type: "success",
      message: response.message,
    });
    getDetail();
  } else {
    useShowAlert({
      type: "error",
      message: response.message,
    });
  }
  useLoading(false);
};
const changeStatusPayment = async (status?: string, data?: any) => {
  if (status === "to_refund" && !isBoldGateway.value) {
    openRefundDialog.value = true;
    return;
  }
  useLoading(true);

  const response = await orderStore.changePaymentStatus(
    { status: status },
    route.params.id,
  );
  if (response.status && response.code === 100) {
    useShowAlert({
      type: "success",
      message: response.message,
    });
    getDetail();
  } else {
    useShowAlert({
      type: "error",
      message: response.message,
    });
  }
  useLoading(false);
};
const getDetail = async () => {
  useLoading(true);
  await Promise.all([
    orderStore.getOrderDetail(route.params.id),
    orderStore.getSubOrderList(Number(route.params.id)),
    orderStore.paymentLogs(route.params.id),
  ]);
  historyRef.value.getLog();

  useLoading(false);
};
const updateCustomer = async (data) => {
  useLoading(true);

  const formData = {
    name: data.name,
    email: data.email,
    phone: data.phone,
    identification: data.document,
    documentTypeId: data.documentType,
    typePerson: data.personType,
    localeCode: data.localeCode,
  };
  const response = await orderStore.updateUserDetails(
    formData,
    route.params.id,
  );
  if (response.status && response.code === 100) {
    useShowAlert({
      type: "success",
      message: response.message,
    });
    clientInformationDialog.value = false;
    getDetail();
  } else {
    useShowAlert({
      type: "error",
      message: response.message,
    });
  }
  useLoading(false);
};
const updateAddress = async (data) => {
  useLoading(true);

  const formData = {
    orderId: route.params.id,
    address: data.shippingAddress.includes("Cra,")
      ? data.shippingAddress
      : data.shippingAddress.split(",")[0].trim(),
    complement: data.complement,
    cityId: data.municipalityId,
  };
  const response = await orderStore.updateAddress(formData);
  if (response.status && response.code === 100) {
    useShowAlert({
      type: "success",
      message: response.message,
    });
    openEditShipping.value = false;
    getDetail();
  } else {
    useShowAlert({
      type: "error",
      message: response.message,
    });
  }
  historyRef.value.getLog();
  useLoading(false);
};
const copyPaymentLink = async () => {
  const response = await orderStore.getOrderLink(route.params.id);

  if (response.status && response.code === 100) {
    const paymentLink = response.data.paymentLink;

    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(paymentLink);

      useShowAlert({
        type: "success",
        message: "Link de pago copiado al portapapeles exitosamente",
      });

      console.log("Link copiado:", paymentLink);
    } else {
      fallbackCopyTextToClipboard(paymentLink);
    }
  } else {
    useShowAlert({
      type: "error",
      message: response.message,
    });
  }
  historyRef.value.getLog();
};
const copyBoldLink = async () => {
  const formData = {
    amount_type: "CLOSE",
    amount: {
      currency: "COP",
      total_amount: useSearchItemJson("total", order.value),
    },
    orderId: +route.params.id,
    callback_url: config.public.WEB_URL,
    payer_email: useSearchItemJson("email", order.value),
  };
  useLoading(true);
  const response = await orderStore.getBoldLink(formData);
  useLoading(false);

  if (response.status && response.code === 100) {
    const paymentLink = response.data?.payload.url;

    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(paymentLink);

      useShowAlert({
        type: "success",
        message: "Link de bold copiado al portapapeles exitosamente",
      });

      console.log("Link copiado:", paymentLink);
    } else {
      fallbackCopyTextToClipboard(paymentLink);
    }
  } else {
    useShowAlert({
      type: "error",
      message: response.message,
    });
  }
  historyRef.value.getLog();
};
const fallbackCopyTextToClipboard = (text) => {
  const textArea = document.createElement("textarea");
  textArea.value = text;

  textArea.style.top = "0";
  textArea.style.left = "0";
  textArea.style.position = "fixed";
  textArea.style.opacity = "0";

  document.body.appendChild(textArea);
  textArea.focus();
  textArea.select();

  try {
    const successful = document.execCommand("copy");
    if (successful) {
      useShowAlert({
        type: "success",
        message: "Link de pago copiado al portapapeles exitosamente",
      });
      console.log("Link copiado (fallback):", text);
    } else {
      throw new Error("Copy command failed");
    }
  } catch (err) {
    console.error("Fallback: Oops, unable to copy", err);
    useShowAlert({
      type: "error",
      message: "No se pudo copiar el link al portapapeles",
    });
  }

  document.body.removeChild(textArea);
};
const changeStatusForSuperAdmin = async ($event) => {
  useLoading(true);
  const response = await orderStore.changeOrderStatus(
    {
      status: $event,
    },
    route.params.id,
  );
  if (response.status && response.code === 100) {
    useShowAlert({
      type: "success",
      message: response.message,
    });
    getDetail();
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
  const response = await orderStore.changeOrderDate(route.params.id, {
    nextDelivery: _Date,
  });
  if (response.status && response.code === 100) {
    useShowAlert({
      type: "success",
      message: response.message,
    });
    datePickerOpen.value = false;
    getDetail();
  } else {
    useShowAlert({
      type: "error",
      message: response.message,
    });
  }
  useLoading(false);
};
const retryPayment = async () => {
  try {
    useLoading(true);

    const formData = {
      orderId: +route.params.id,
    };

    const response = await orderStore.retryPayment(formData);

    if (response.data.status && response.data.code === 100) {
      useShowAlert({
        type: "success",
        message: response.data.message,
      });
    } else {
      useShowAlert({
        type: "error",
        message: response.data.message,
      });
    }
  } catch (error: any) {
    console.error("Error en retryPayment:", error);
    useShowAlert({
      type: "error",
      message:
        error?.message || "Ocurrió un error inesperado al procesar el pago",
    });
  } finally {
    useLoading(false);
    getDetail();
  }
};
const sendOrderToQuick = async () => {
  try {
    useLoading(true);

    const formData = {
      orderId: +route.params.id,
    };

    const response = await quickStore.sendOrderToQuick(formData);

    if (response.data.status && response.data.code === 100) {
      useShowAlert({
        type: "success",
        message: response.data.message,
      });
    } else {
      useShowAlert({
        type: "error",
        message: response.data.message,
      });
    }
  } catch (error: any) {
    console.error("Error en sendOrderToQuick:", error);
    useShowAlert({
      type: "error",
      message:
        error?.message ||
        "Ocurrió un error inesperado al enviar la orden a Quick",
    });
  } finally {
    useLoading(false);
    getDetail();
  }
};
const handleCreateSubOrder = async (val: any) => {
  useLoading(true);

  const pickUpProducts = val.originItems
    .filter((item: any) => {
      const amount =
        val.subOrderType === "refund" ? item.returnAmount : item.changeAmount;
      return amount > 0;
    })
    .map((item: any) => ({
      productName: item.name,
      numberOfPackages:
        val.subOrderType === "refund" ? item.returnAmount : item.changeAmount,
    }));

  const deliveredProducts =
    val.subOrderType === "change"
      ? val.destinationItems
          .filter((item: any) => item.changeAmount > 0)
          .map((item: any) => ({
            productName: item.name,
            numberOfPackages: item.changeAmount,
          }))
      : [];

  const formData = {
    orderId: Number(route.params.id),
    type: val.subOrderType,
    reason: val.reason,
    products: {
      pickUpProducts,
      deliveredProducts,
    },
  };

  const response = await orderStore.createSubOrder(formData);

  if (response.status && response.code === 100) {
    useShowAlert({
      type: "success",
      message: response.message,
    });
    showCreateSubOrders.value = false;
    getDetail();
  } else {
    useShowAlert({
      type: "error",
      message: response.message,
    });
  }

  useLoading(false);
};

const closeRefundDialog = () => {
  openRefundDialog.value = false;
  getDetail();
};
const processRefund = async (data: any) => {
  useLoading(true);
  const response = await orderStore.refundOrder(route.params.id, data);
  if (response.status && response.code === 100) {
    useShowAlert({
      type: "success",
      message: response.message,
    });
    closeRefundDialog();
  } else {
    useShowAlert({
      type: "error",
      message: response.message,
    });
  }
  useLoading(false);
};
onMounted(async () => {
  await nextTick(async () => {
    getDetail();
    firstStatus.value = paymentData.value[0]?.status?.toLowerCase();
  });
});
</script>

<template>
  <div class="content-page">
    <GeneralBreadCrumb :routes="listRoutes" />
    <section class="flex justify-content-between align-content-center">
      <div class="mt-4">
        <nuxt-link
          class="detail"
          :to="
            localePath({
              name: 'plans-id',
              params: { id: useSearchItemJson('userPlan.id', order) },
            })
          "
        >
          {{ `${t("plan.planID")} ${useSearchItemJson("userPlan.id", order)}` }}
        </nuxt-link>
        <span class="flex align-content-center mb-1 pb-0 gap-3">
          <p class="body-l-highlighted">
            {{ `${t("orders.orderId")} ${route.params.id}` }}
          </p>
        </span>
        <p class="body-s-black">
          {{ t("plan.dateCreation") }}
          {{
            useFormatDate(useSearchItemJson("createdAt", order), "date-table")
          }}
        </p>
        <div class="flex gap-2">
          <GeneralDetailStatus
            v-if="
              order.statusOrder &&
              useSearchItemJson('role.id', profileData) !== 3
            "
            class="mt-2"
            :currentStatus="currentStatusOrder"
            :options="listOrderStatus"
            @change-status="changeStatus"
          />
          <span
            class="general-dropdown detail-status"
            v-else-if="
              order.statusOrder &&
              useSearchItemJson('role.id', profileData) === 3
            "
          >
            <Select
              v-model="currentStatusOrder"
              optionValue="value"
              :options="[...listOrderStatusForSuperAdmin]"
              :class="currentStatusOrder"
              filter
              optionLabel="key"
              :placeholder="t('form.address.select')"
              @value-change="changeStatusForSuperAdmin"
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
          <Button
            v-if="
              (order.statusPayment === 'rejected' ||
                order.statusPayment === null ||
                order.statusPayment === 'pending') &&
              order.statusOrder === 'pending_payment' &&
              useSearchItemJson('lastFour', order)
            "
            class="app-general-button app-btn-retry-payment mt-2"
            icon="pi pi-refresh"
            @click="retryPayment"
          />
        </div>
      </div>
      <GeneralActivityHistory ref="historyRef" />
    </section>
    <section class="fullcontainer">
      <div class="general-information">
        <p class="body-m-highlighted">
          {{ t("orders.clientInformation") }}
        </p>
        <div class="summary">
          <div class="flex justify-content-between mr-auto">
            <div class="item">
              <img
                class="pt-1"
                src="/icons/general/ic_user_fill.svg"
                alt="ic_user_fill"
              />
              <span>
                <p class="body-m-highlighted">
                  {{ useSearchItemJson("name", order) }}
                </p>
                <p class="body-m">
                  {{ useSearchItemJson("email", order) }}
                </p>
                <p class="body-m">
                  {{
                    useSearchItemJson("user.countryCode", order) +
                    " " +
                    useSearchItemJson("phone", order)
                  }}
                </p>
                <p class="body-m">
                  Persona
                  {{
                    t(
                      `table.enums.persontype.${useSearchItemJson("user.typePerson", order)}`,
                    ) +
                    " - " +
                    useSearchItemJson("user.documentType.alias", order) +
                    " " +
                    useSearchItemJson("identification", order)
                  }}
                </p>
              </span>
            </div>
            <div class="">
              <Button
                v-if="isEditable"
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
          <div class="item mr-auto">
            <img
              class="pt-1"
              src="/icons/general/ic_location_line.svg"
              alt="ic_location_line"
            />
            <span>
              <p class="body-m-highlighted">
                {{ useSearchItemJson("address", order) }},
                {{ useSearchItemJson("cities.name", order) }},
                {{ useSearchItemJson("cities.cityGroup.name", order) }}
              </p>
              <p class="body-m">
                {{ useSearchItemJson("complement", order) }}
              </p>
            </span>
            <Button
              v-if="isEditable"
              class="app-general-button app-btn-transparent flex justify-content-end"
              @click="openEditShipping = true"
            >
              <img
                class="pt-1"
                src="/icons/general/ic_edit_fill.svg"
                alt="ic_edit"
              />
            </Button>
          </div>
          <div class="item align-items-center justify-content-start w-full">
            <img
              class="pt-1"
              src="/icons/general/ic_creditCard.svg"
              alt="ic_creditCard"
            />
            <Button
              v-if="
                (order.statusPayment === 'rejected' ||
                  order.statusPayment === null) &&
                (order.statusOrder === 'created' ||
                  order.statusOrder === 'pending_payment')
              "
              class="app-general-button send px-5"
              @click="copyPaymentLink()"
              :label="t('button.sendLink')"
            />
            <Button
              v-if="
                (order.statusPayment === 'rejected' ||
                  order.statusPayment === null) &&
                (order.statusOrder === 'created' ||
                  order.statusOrder === 'pending_payment')
              "
              class="app-general-button app-btn-transparent"
            >
              <img
                src="/icons/general/ic_copy.svg"
                alt=""
                @click="copyPaymentLink()"
              />
            </Button>
            <p v-else>**** {{ useSearchItemJson("lastFour", order) }}</p>
          </div>
          <div
            v-if="
              (order.statusPayment === 'rejected' ||
                order.statusPayment === null ||
                order.statusPayment === 'pending') &&
              (order.statusOrder === 'created' ||
                order.statusOrder === 'pending_payment')
            "
            class="item align-items-center justify-content-start w-full"
          >
            <img
              class="pt-1"
              src="/icons/general/ic_creditCard.svg"
              alt="ic_creditCard"
            />
            <Button
              class="app-general-button send px-5"
              @click="copyBoldLink()"
              :label="t('button.sendBold')"
            /><Button class="app-general-button app-btn-transparent">
              <img
                src="/icons/general/ic_copy.svg"
                alt=""
                @click="copyBoldLink()"
              />
            </Button>
          </div>
        </div>
        <p class="body-m-highlighted mt-3">
          {{ t("orders.orderSummary") }}
        </p>
        <div class="summary">
          <div
            v-if="isEditable && !isDeliveryDateValid"
            class="w-full flex justify-content-end"
          >
            <Button
              class="app-general-button app-btn-transparent"
              @click="
                router.push(
                  localePath({
                    name: 'orders-id-edit',
                    params: { id: route.params.id },
                  }),
                )
              "
            >
              <img src="/icons/general/ic_edit_fill.svg" alt="ic_edit" />
            </Button>
          </div>
          <div
            v-for="(item, index) in order.orderDetail"
            :key="index"
            class="flex justify-content-between w-full"
          >
            <span>
              <p class="body-m-highlighted mb-2">
                {{ item.pet }}
                ({{ item?.petInfo?.age > 0 ? "Adulto" : "Cachorro" }})
              </p>
              <p class="detail">{{ item.idealPortion }}</p>
              <Accordion value="0" class="general-accordion summary-card">
                <template #collapseicon>
                  <img src="/icons/general/ic_arrow_up.svg" alt="" />
                </template>
                <template #expandicon>
                  <img src="/icons/general/ic_arrow_down.svg" alt="" />
                </template>
                <AccordionPanel :value="index">
                  <AccordionHeader>
                    {{
                      item.detailProducts.length +
                      " " +
                      t(
                        `table.plans.${item.detailProducts.length > 1 ? "flavor" : "oneFlavor"}`,
                      )
                    }}
                  </AccordionHeader>
                  <AccordionContent
                    v-for="(desc, index) in item.detailProducts"
                    :key="index"
                  >
                    <p class="body-m">
                      x{{ desc.numberOfPackages }} {{ desc.name }}
                    </p>
                  </AccordionContent>
                </AccordionPanel>
              </Accordion>
            </span>
            <p class="body-m-highlighted">
              {{ useFormatPrice(item.price) }}
            </p>
          </div>
          <hr />
          <div class="w-full flex flex-column gap-2">
            <div class="flex justify-content-between">
              <p class="body-m">{{ t("plan.subtotal") }}</p>
              <p class="body-m">{{ useFormatPrice(order.subtotal) }}</p>
            </div>
            <div class="flex justify-content-between">
              <p class="body-m">{{ t("plan.discount") }}</p>
              <p class="body-m">
                {{
                  order.discount ? "-" + useFormatPrice(order.discount) : "0"
                }}
              </p>
            </div>
            <div class="flex justify-content-between">
              <p class="body-m">{{ t("plan.iva") }}</p>
              <p class="body-m">{{ useFormatPrice(order.iva) }}</p>
            </div>
            <div class="flex justify-content-between">
              <p class="body-m">{{ t("plan.shipping") }}</p>
              <p class="body-m">{{ useFormatPrice(order.shipping) }}</p>
            </div>
          </div>
          <hr />
          <div class="w-full flex flex-column gap-2">
            <div class="flex justify-content-between">
              <p class="body-m-highlighted">{{ t("plan.total") }}</p>
              <p class="body-m-highlighted">
                {{ useFormatPrice(order.total) }} /
                {{ order.frequency }}
              </p>
            </div>
          </div>
        </div>
      </div>
      <div class="table">
        <div class="flex align-items-center justify-content-between">
          <span class="general-date form">
            <label for="date">{{ t("form.deliveryDate") }}</label>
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
          <div
            v-if="
              order.statusPayment === 'paid' ||
              order.statusPayment === 'to_refund' ||
              order.statusPayment === 'refunded'
            "
            class="flex flex-column gap-2 align-items-end"
          >
            <GeneralDetailStatus
              class="mt-2"
              :currentStatus="currentPaymentStatus"
              :options="listPaymentStatus"
              @change-status="changeStatusPayment"
            />
            <p v-if="isBoldGateway" class="body-s-black mt-2">
              La pasarela BOLD no permite reembolsos automáticos.
            </p>
          </div>
        </div>
        <Tabs value="0" class="general-tabs summary">
          <TabList>
            <div class="ml-5 flex">
              <div class="item-tab">
                <Tab value="0">{{ t("orders.detail.collectionHistory") }}</Tab>
                <hr class="tab-division" />
              </div>
              <div v-if="order.statusOrder === 'delivered'" class="item-tab">
                <Tab value="1"
                  >{{ t("orders.detail.subOrders.title") }} ({{
                    subOrders.length
                  }})</Tab
                >
                <hr class="tab-division" />
              </div>
            </div>
          </TabList>
          <TabPanels>
            <TabPanel value="0">
              <div class="flex gap-2 flex-wrap mb-3 align-items-center mt-3">
                <span class="general-date filter">
                  <DatePicker
                    style="width: 251px"
                    dateFormat="dd/mm/yy"
                    :placeholder="t('table.filters.attemptedDate')"
                    showIcon
                    fluid
                    iconDisplay="input"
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
                    :placeholder="t('table.filters.collectionStatus')"
                    option-value="value"
                    option-label="key"
                    :options="[...paymentStatus]"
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
                <div class="flex gap-2 xl:ml-auto">
                  <p class="body-m-highlighted">ID facturación</p>
                  <p class="detail font-14">{{ route.params.id }}</p>
                </div>
              </div>
              <GeneralTable
                :headers="ordersTable.headers"
                :fields="paymentData"
                :empty="ordersTable.empty"
                :loading="ordersTable.loading"
                :limit="ordersTable.limit"
                :pages="ordersTable.pages"
                :viewRegisterPaginator="false"
                :hoverField="firstStatus"
              />
              <!-- @change-page="changePage"
                @change-rows="changeRows" -->
            </TabPanel>
            <TabPanel value="1">
              <div
                v-if="!subOrders || subOrders.length === 0"
                class="w-full flex flex-column align-items-center justify-content-center my-8"
              >
                <img src="/icons/faq/ic_empty.svg" alt="empty_message" />
                <p class="body-s-gray my-4">
                  {{ $t("orders.detail.subOrders.empty") }}
                </p>
                <Button
                  class="app-general-button app-btn-input px-5"
                  style="height: 38px"
                  :label="t('button.createSubOrders')"
                  @click="showCreateSubOrders = true"
                  icon="pi pi-plus"
                />
              </div>
              <div v-else>
                <div
                  class="flex gap-2 flex-wrap mb-3 align-items-center mt-3 justify-content-end"
                >
                  <Button
                    class="app-general-button app-btn-input px-5"
                    style="height: 38px"
                    :label="t('button.createSubOrders')"
                    @click="showCreateSubOrders = true"
                    icon="pi pi-plus"
                  />
                </div>
                <GeneralTable
                  :headers="subOrdersTable.headers"
                  :fields="subOrders"
                  :empty="subOrdersTable.empty"
                  :loading="subOrdersTable.loading"
                  :limit="subOrdersTable.limit"
                  :pages="subOrdersTable.pages"
                  :paginator="false"
                />
              </div>
            </TabPanel>
          </TabPanels>
        </Tabs>
      </div>
    </section>
    <GeneralAddress
      v-if="openEditShipping"
      :city="useSearchItemJson('cities.cityGroup.id', order)"
      :municipality="useSearchItemJson('cities.id', order)"
      :disabledCity="useSearchItemJson('statusPayment', order) === 'paid'"
      @closeModal="openEditShipping = false"
      @onSubmit="updateAddress"
    />
    <GeneralInlineDatePicker
      v-if="datePickerOpen"
      :currentDate="currentDate"
      @closeModal="datePickerOpen = false"
      @delivery-changed="delivered"
    />
    <ClientEdit
      v-if="clientInformationDialog"
      :client="order"
      @closeModal="clientInformationDialog = false"
      @sendData="updateCustomer"
    />
    <GeneralRefundPayment
      v-if="openRefundDialog"
      :gatewayName="useSearchItemJson('paymentType', order)"
      :maxAmount="useSearchItemJson('total', order)"
      @closeModal="closeRefundDialog"
      @onSubmit="processRefund"
    />
    <OrdersSubOrderModal
      v-if="showCreateSubOrders"
      :orderId="Number(route.params.id)"
      @closeModal="showCreateSubOrders = false"
      @onSubmit="handleCreateSubOrder"
    />
  </div>
</template>

<style scoped lang="scss">
.fullcontainer {
  display: flex;
  margin-top: 40px;
  gap: 40px;
  width: 100%;
}
.table {
  width: 100%;
  min-width: 550px;
}
.general-information {
  width: 100%;
  max-width: 380px;
  margin-right: auto;
  display: flex;
  flex-direction: column;
  gap: 5px;
  .summary {
    background-color: $color-white;
    border-radius: 14px;
    padding: 25px 27px;
    display: flex;
    flex-direction: column;
    gap: 20px;
    align-items: center;
    .item {
      display: flex;
      justify-content: start;
      align-items: start;
      gap: 12px;
    }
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
.detail {
  font-weight: normal;
  font-size: $font-size-12;
  line-height: 21px;
  font-style: normal;
  text-decoration: none;

  font-family: "heading-pro-treble-book";
  color: $instruction;
  margin-bottom: 7px;
  &.font-14 {
    font-size: $font-size-14;
    margin: 0;
    line-height: 24px;
  }
}
</style>
