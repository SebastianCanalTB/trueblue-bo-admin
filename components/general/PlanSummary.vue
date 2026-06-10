<script lang="ts" setup>
const { t } = useI18n();

defineProps({
  orderDetail: {
    type: Object,
    required: true,
  },
  city: {
    type: Number,
    required: true,
  },
});
const orderStore = useOrderStore();
const { getCities: cities } = storeToRefs(orderStore);
onMounted(() => {
  nextTick(async () => {
    await orderStore.getCitiesList();
  });
});
</script>

<template>
  <section class="general-summary">
    <div class="w-full">
      <p class="body-l-highlighted mb-5 px-6">{{ t("orderSummary.title") }}</p>
      <div v-for="(item, i) in orderDetail.pets" :key="i" class="item-summary">
        <div class="flex justify-content-between my-4 px-6 w-full">
          <span
            ><p class="body-m-highlighted mb-3">{{ item.pet }}</p>
            <p class="detail">{{ item.idealPortion }}</p>
            <Accordion value="0" class="general-accordion summary-card bar">
              <template #collapseicon>
                <img src="/icons/general/ic_arrow_up.svg" alt="" />
              </template>
              <template #expandicon>
                <img src="/icons/general/ic_arrow_down.svg" alt="" />
              </template>
              <AccordionPanel value="0">
                <AccordionHeader
                  >{{ item.products.length }} productos</AccordionHeader
                >
                <AccordionContent v-for="product in item.products">
                  <p class="body-m">{{ product.amount }}x {{ product.name }}</p>
                </AccordionContent>
              </AccordionPanel>
            </Accordion>
          </span>
          <p class="body-m-highlighted">{{ useFormatPrice(item.price) }}</p>
        </div>
        <hr />
      </div>
      <div class="w-full flex flex-column gap-2 px-6 mt-4">
        <div class="flex justify-content-between">
          <p class="body-m">{{ t("orderSummary.subtotal") }}</p>
          <p class="body-m">{{ useFormatPrice(orderDetail.subtotal) }}</p>
        </div>

        <div
          v-if="orderDetail.discount > 0"
          class="flex justify-content-between"
        >
          <p class="body-m">{{ t("orderSummary.discount") }}</p>
          <p class="body-m">{{ useFormatPrice(orderDetail.discount) }}</p>
        </div>
        <div class="flex justify-content-between">
          <p class="body-m">{{ t("orderSummary.iva") }}</p>
          <p class="body-m">{{ useFormatPrice(orderDetail.iva) }}</p>
        </div>
        <div class="flex justify-content-between">
          <p class="body-m">{{ t("orderSummary.shipping") }}</p>
          <p class="body-m">
            {{
              calculateTotalWithDelivery(
                cities.find((c) => c.id === city)?.shippingCost[0],
                orderDetail,
                "delivery"
              )
            }}
          </p>
        </div>
        <hr class="total" />
        <div class="flex justify-content-between">
          <p class="body-m-highlighted">{{ t("orderSummary.total") }}</p>
          <p class="body-m-highlighted">
            {{
              useFormatPrice(
                calculateTotalWithDelivery(
                  cities.find((c) => c.id === city)?.shippingCost[0],
                  orderDetail,
                  "price"
                )
              )
            }}
          </p>
        </div>
      </div>
    </div>
  </section>
</template>

<style lang="scss" scoped></style>
