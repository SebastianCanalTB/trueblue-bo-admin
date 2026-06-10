<script lang="ts" setup>
const { t } = useI18n();

const props = defineProps({
  petData: {
    type: Array as PropType<any[]>,
    required: true,
  },
  orderDetail: {
    type: Object as PropType<any>,
    required: false,
    default: null,
  },
});

// Formatear los datos del arreglo para el resumen de la orden
const formattedData = computed(() => {
  if (!props.petData || props.petData.length === 0) {
    return {
      petData: [],
      subtotal: 0,
      shipping: 0,
      discount: 0,
      iva: 0,
      total: 0,
    };
  }

  // Mapear cada mascota con sus productos
  const petDataFormatted = props.petData?.map((pet) => {
    const petValue = pet.value;

    // Calcular el precio total de esta mascota
    const petTotal = petValue.price;

    // Formatear los productos con paquetes seleccionados
    const detailProducts =
      petValue.recommendedProducts
        ?.filter((product: any) => product.numberOfPackages > 0)
        .map((product: any) => ({
          id: product.id,
          name: product.name,
          numberOfPackages: product.numberOfPackages,
        })) || [];

    return {
      pet: petValue.petInfo?.name || "",
      idealPortion: `${petValue.grams}g diarios`,
      detailProducts,
      price: petTotal,
    };
  });

  // Calcular totales
  const subtotal = petDataFormatted.reduce((sum, pet) => sum + pet.price, 0);

  const shipping = props.orderDetail.shipping;
  const discount = props.orderDetail.discount;
  const iva = (subtotal - discount) * 0.05;
  const total = subtotal + shipping - discount + iva;

  return {
    petData: petDataFormatted,
    subtotal,
    shipping,
    discount,
    iva,
    total,
  };
});
</script>

<template>
  <section class="general-summary">
    <div class="w-full">
      <p class="body-l-highlighted mb-5 px-6">{{ t("orderSummary.title") }}</p>
      <div
        v-for="(item, index) in formattedData.petData"
        :key="index"
        class="item-summary"
      >
        <div class="flex justify-content-between my-4 px-6 w-full">
          <span>
            <p class="body-m-highlighted mb-3">{{ item.pet }}</p>
            <p class="detail">{{ item.idealPortion }}</p>
            <Accordion value="0" class="general-accordion summary-card bar">
              <template #collapseicon>
                <img src="/icons/general/ic_arrow_up.svg" alt="" />
              </template>
              <template #expandicon>
                <img src="/icons/general/ic_arrow_down.svg" alt="" />
              </template>
              <AccordionPanel value="0">
                <AccordionHeader>
                  {{ item.detailProducts.length }} productos
                </AccordionHeader>
                <AccordionContent
                  v-for="(product, pIndex) in item.detailProducts"
                  :key="pIndex"
                >
                  <p class="body-m">
                    {{ product.numberOfPackages }} {{ product.name }}
                  </p>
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
          <p class="body-m">{{ useFormatPrice(formattedData.subtotal) }}</p>
        </div>
        <div class="flex justify-content-between">
          <p class="body-m">{{ t("orderSummary.shipping") }}</p>
          <p class="body-m">{{ useFormatPrice(formattedData.shipping) }}</p>
        </div>
        <div
          v-if="formattedData.discount > 0"
          class="flex justify-content-between"
        >
          <p class="body-m">{{ t("orderSummary.discount") }}</p>
          <p class="body-m">- {{ useFormatPrice(formattedData.discount) }}</p>
        </div>
        <div class="flex justify-content-between">
          <p class="body-m">{{ t("orderSummary.iva") }}</p>
          <p class="body-m">{{ useFormatPrice(formattedData.iva) }}</p>
        </div>
        <hr class="total" />
        <div class="flex justify-content-between">
          <p class="body-m-highlighted">{{ t("orderSummary.total") }}</p>
          <p class="body-m-highlighted">
            {{ useFormatPrice(formattedData.total) }}
          </p>
        </div>
      </div>
    </div>
  </section>
</template>
<style lang="scss" scoped></style>
