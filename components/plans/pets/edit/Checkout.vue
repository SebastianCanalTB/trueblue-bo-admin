<script setup lang="ts">
const props = defineProps({
  orderData: {
    type: Object,
    required: true,
    default: {},
  },
});
const plansStore = usePlans();
const { getMyPlanDetail: plan } = storeToRefs(plansStore);
/* Variables */
const { t } = useI18n();
const openEditShipping = ref(false);
const route = useRoute();
const updateAddress = async (_data) => {
  useLoading(true);

  const sendData = {
    city: _data.values.city,
    address: splitText(_data.values.shippingAddress),
    complement: _data.values.complement,
    predetermined: _data.values.predetermined,
    latitude: _data.coordinates.lat.toString(),
    longitude: _data.coordinates.lng.toString(),
  };

  const response = await plansStore.updateAddressFromPlan(
    sendData,
    +route.params.id,
    plan.value?.plan.address?.id
  );
  if (response.status && response.code === 100) {
    useShowAlert({
      type: "success",
      message: response.message,
    });
    plansStore.getPlanDetail(route.params.id);

    openEditShipping.value = false;
  } else {
    useShowAlert({
      type: "error",
      message: response.message,
    });
  }
  useLoading(false);
};
</script>

<template>
  <section class="container">
    <div class="full-content">
      <div class="flex flex-column gap-2 mb-5">
        <p class="body-l-highlighted">
          1. {{ t("plan.editPlan.clientInformation") }}
        </p>
        <div class="container-information">
          <span class="flex flex-column gap-2">
            <p class="body-s-highlighted">
              {{ t("plan.editPlan.fullname") }}
            </p>
            <p class="body-m">
              {{ useSearchItemJson("plan.user.firstName", plan) }}
              {{ useSearchItemJson("plan.user.lastName", plan) }}
            </p>
          </span>
          <span class="flex flex-column gap-2">
            <p class="body-s-highlighted">{{ t("plan.editPlan.email") }}</p>
            <p class="body-m">
              {{ useSearchItemJson("plan.user.email", plan) }}
            </p>
          </span>
          <span class="flex flex-column gap-2">
            <p class="body-s-highlighted">{{ t("plan.editPlan.phone") }}</p>
            <p class="body-m">
              {{ useSearchItemJson("plan.user.countryCode", plan) }}
              {{ useSearchItemJson("plan.user.phone", plan) }}
            </p>
          </span>
          <span class="flex flex-column gap-2">
            <p class="body-s-highlighted">{{ t("plan.editPlan.type") }}</p>
            <p class="body-m">
              {{
                t(
                  `table.enums.persontype.${useSearchItemJson("plan.user.typePerson", plan)}`
                )
              }}
            </p>
          </span>
          <span class="flex flex-column gap-2">
            <p class="body-s-highlighted">
              {{ t("plan.editPlan.document") }}
            </p>
            <p class="body-m">
              {{ useSearchItemJson("plan.user.documentType.alias", plan) }}
              {{ useSearchItemJson("plan.user.document", plan) }}
            </p>
          </span>
        </div>
      </div>
      <div class="flex flex-column gap-2">
        <div class="flex flex-column gap-2">
          <span class="flex gap-3 align-items-center">
            <p class="body-l-highlighted">
              2. {{ t("plan.editPlan.shippingInformation") }}
            </p>
            <img
              class="icon-arrow cursor-pointer"
              src="/icons/general/ic_edit_gray.svg"
              alt="ic_edit"
              @click="openEditShipping = true"
            />
          </span>
          <div class="container-information">
            <span class="flex flex-column gap-2">
              <p class="body-s-highlighted">{{ t("plan.editPlan.city") }}</p>
              <p class="body-m">
                {{ useSearchItemJson("plan.address.cities.name", plan) }}
              </p>
            </span>
            <span class="flex flex-column gap-2">
              <p class="body-s-highlighted">{{ t("plan.editPlan.address") }}</p>
              <p class="body-m">
                {{ useSearchItemJson("plan.address.address", plan) }}
              </p>
            </span>
            <span class="flex flex-column gap-2">
              <p class="body-s-highlighted">
                {{ t("plan.editPlan.complement") }}
              </p>
              <p class="body-m">
                {{ useSearchItemJson("plan.address.complement", plan) }}
              </p>
            </span>
          </div>
        </div>
      </div>
    </div>
  </section>
  <GeneralPlanSummary
    v-if="orderData"
    :orderDetail="orderData"
    :city="useSearchItemJson('plan.address.cities.id', plan)"
  />
  <GeneralUpdateAddrss
    v-if="openEditShipping"
    :data="plan?.plan?.address"
    @closeModal="openEditShipping = false"
    @onSubmit="updateAddress"
  />
</template>

<style lang="scss" scoped>
.container {
  margin-right: 390px;
  .full-content {
    width: 100%;
    max-width: 900px;
    margin: 0 auto;
  }
  .container-information {
    background-color: $color-white;
    border-radius: 12px;
    display: grid;
    gap: 25px;
    padding: 20px 24px;
    grid-template-columns: repeat(2, 1fr);
    .item {
      grid-column: span 2;
    }
  }
}
</style>
