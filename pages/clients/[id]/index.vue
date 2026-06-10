<script setup lang="ts">
import type { TableFields } from "~/interfaces/Table.interface";
import { Status } from "~/interfaces/Enums.interface";
/* Variables */
const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const localePath = useLocalePath();
const currentStatus = ref("active");
const openCreateAddress = ref(false);
const openEditShipping = ref(false);
const menuAddress = ref();
const addressSelected = ref();
const planId = ref("12345678");
const listRoutes = computed(() => [
  {
    text: t("breadcrumb.clients"),
    url: localePath({ name: "clients" }),
  },
  {
    text: t("breadcrumb.clientId") + route.params.id,
    url: route.fullPath,
  },
]);
const status = Object.entries(Status).map(([key, value]) => ({
  key: t(`table.enums.status.${key}`) || key,
  value,
}));
const table = ref<TableFields>({
  headers: [
    {
      header: t("table.clients.detail.order"),
      field: "order",
      headerStyle: "justify-items: center",
      fieldClass: "text-center",
    },
    {
      header: t("table.clients.detail.orderId"),
      field: "orderId",
      fieldClass: "title-primary-1 border",
    },
    {
      header: t("table.clients.detail.status"),
      field: "status",
      type: "status",
    },
    {
      header: t("table.clients.detail.deliveryDate"),
      field: "deliveryDate",
    },
  ],
  empty: "",
  loading: false,
  limit: 0,
  pages: 0,
});
const dataClient = {
  clientInformation: {
    name: "Yadineth Margarita Gallardo Canales",
    email: "correo@ejemplo.com",
    phone: "+57 311 234 56 78",
    idType: "Persona natural - CC 123456789",
  },
  addresses: [
    {
      id: "1",
      address: "Kra 123A #45B - 67",
      complement: "Barrio XXNN Conjunto Los rosales - Medellín",
      default: true,
    },
    {
      id: "2",
      address: "Kra 123A #45B - 67",
      complement: "Torre 1 apto 234 - Bogotá",
      default: false,
    },
    {
      id: "3",
      address: "Transversal 98A #756B - 54",
      complement:
        "Conjunto Residencial Los Arces, Torre 11 Apto 304 - Bucaramanga",
      default: false,
    },
  ],
};
const data = ref([
  {
    order: "10",
    orderId: "123456",
    status: "created",
    deliveryDate: "DD/MM/YYYY",
  },
  {
    order: "10",
    orderId: "123456",
    status: "paymentApproved",
    deliveryDate: "DD/MM/YYYY",
  },
  {
    order: "10",
    orderId: "123456",
    status: "paymentRejected",
    deliveryDate: "DD/MM/YYYY",
  },
  {
    order: "10",
    orderId: "123456",
    status: "onTheWay",
    deliveryDate: "DD/MM/YYYY",
  },
  {
    order: "10",
    orderId: "123456",
    status: "delivered",
    deliveryDate: "DD/MM/YYYY",
  },
  {
    order: "10",
    orderId: "123456",
    status: "orderCancelled",
    deliveryDate: "DD/MM/YYYY",
  },
  {
    order: "10",
    orderId: "123456",
    status: "paymentDue",
    deliveryDate: "DD/MM/YYYY",
  },
  {
    order: "10",
    orderId: "123456",
    status: "delivered",
    deliveryDate: "DD/MM/YYYY",
  },
  {
    order: "10",
    orderId: "123456",
    status: "orderCancelled",
    deliveryDate: "DD/MM/YYYY",
  },
  {
    order: "10",
    orderId: "123456",
    status: "paymentDue",
    deliveryDate: "DD/MM/YYYY",
  },
]);
const menuAddressOptions = ref([
  {
    label: t("clients.menuAddresses.delete"),
    action: "",
  },
  {
    label: t("clients.menuAddresses.update"),
    command: () => {
      openEditShipping.value = true;
    },
  },
  {
    label: t("clients.menuAddresses.default"),
    action: "",
  },
]);
/* Methods */
const changeStatus = (status: string) => {};
const changePage = async (page: number) => {};
const changeRows = async (rows: number) => {};
const toggle = ($event: Event, index: number, itemAddress: any) => {
  addressSelected.value = itemAddress;
  menuAddress.value[index].toggle($event);
};
onMounted(() => {
  nextTick(() => {
   router.push(localePath({ name: "plans" }));
  });
});
</script>
<template>
  <div class="content-page">
    <GeneralBreadCrumb :routes="listRoutes" />
    <section class="flex justify-content-between align-content-center">
      <div class="mt-4">
        <span class="flex align-content-center mb-1 pb-0 gap-3">
          <p class="body-l-highlighted">
            {{ `${t("clients.id")} ${route.params.id}` }}
          </p>
        </span>
        <p class="detail-plan">
          <span class="highlighted">{{ `${t("plan.planID")} ${planId}` }}</span>
          {{ t("clients.from") }} DD/MM/YYYY
        </p>
        <GeneralDetailStatus
          class="mt-2"
          :currentStatus="currentStatus"
          :options="status"
          @change-status="changeStatus"
        />
      </div>
      <GeneralActivityHistory />
    </section>
    <div class="container">
      <section>
        <div class="mt-7">
          <p class="body-l-highlighted mb-3">
            {{ t("clients.clientData") }}
          </p>
          <div class="only information">
            <p class="body-m-highlighted">
              {{ dataClient.clientInformation.name }}
            </p>
            <p class="body-m">
              {{ dataClient.clientInformation.email }}
            </p>
            <p class="body-m">
              {{ dataClient.clientInformation.phone }}
            </p>
            <p class="body-m">
              {{ dataClient.clientInformation.idType }}
            </p>
          </div>
        </div>
        <div class="mt-5">
          <div
            class="flex justify-content-between align-items-center w-full mb-2"
          >
            <p class="body-l-highlighted">
              {{ t("clients.addresses") }}
            </p>
            <Button
              class="app-general-button app-btn-secondary"
              :label="t('products.new.newParameter')"
              @click="openCreateAddress = true"
            >
              <template #icon>
                <i class="pi pi-plus"></i>
              </template>
            </Button>
          </div>
          <div class="information">
            <div
              v-for="(item, index) in dataClient.addresses"
              :key="index"
              class="item"
              :class="{
                'last-item': index === dataClient.addresses.length - 1,
              }"
            >
              <div>
                <p v-if="item.default" class="highlighted">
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
                  <p class="body-m">{{ item.complement }}</p>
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
              <TieredMenu ref="menuAddress" :model="menuAddressOptions" popup />
            </div>
          </div>
        </div>
      </section>
      <section class="mt-7">
        <p class="body-l-highlighted mb-3">
          {{ t("clients.orderHistory") }}
        </p>
        <GeneralTable
          :headers="table.headers"
          :fields="data"
          :empty="table.empty"
          :loading="table.loading"
          :limit="table.limit"
          :pages="table.pages"
          :viewRegisterPaginator="false"
          @change-page="changePage"
          @change-rows="changeRows"
        />
      </section>
    </div>
  </div>
  <AddressCreate
    v-if="openCreateAddress"
    @closeModal="openCreateAddress = false"
  />
  <GeneralAddress
    v-if="openEditShipping"
    @closeModal="openEditShipping = false"
  />
</template>

<style lang="scss" scoped>
.detail-plan {
  font-family: "heading-pro-treble-book";
  font-style: normal;
  font-weight: normal;
  font-size: $font-size-12;
  line-height: 21px;
  letter-spacing: 0;
  color: $color-575e6b;
  margin: 0;
  .highlighted {
    color: $instruction;
  }
}
.container {
  width: 100%;
  display: flex;
  gap: 70px;
  section {
    width: 50%;
  }
  .information {
    background-color: $color-white;
    border-radius: 14px;
    &.only {
      padding: 25px 27px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .item {
      display: flex;
      justify-content: space-between;
      align-items: start;
      padding: 24px 26px;
      border-bottom: 1px solid rgba($text-disabled, 0.5);
      &.last-item {
        border: none;
      }
      .highlighted {
        font-family: "heading-pro-treble-bold";
        color: $instruction;
        font-size: $font-size-12;
        margin-top: 0;
      }
    }
  }
}
</style>
