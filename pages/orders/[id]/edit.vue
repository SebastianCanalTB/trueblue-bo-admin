<script setup lang="ts">
import { useField, useForm, useFieldArray } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import { z } from "zod";

const orderStore = useOrderStore();

const { getProducts: products } = storeToRefs(orderStore);
const { getAllOneOrderDetail: order } = storeToRefs(orderStore);

/* Variables */
const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const localePath = useLocalePath();
const foodDetail = ref(false);

/* Delivered order state */

const checkedPets = ref<boolean[]>([]);
const expandedPanels = ref<string[]>([]);

/*
Breadcrumb
*/

const listRoutes = computed(() => [
  {
    text: t("breadcrumb.orders"),
    url: localePath({ name: "orders" }),
  },
  {
    text: t("breadcrumb.id") + route.params.id,
    url: localePath({ name: "orders-id", params: { id: route.params.id } }),
  },
  {
    text: t("breadcrumb.editOrder"),
    url: route.fullPath,
  },
]);
/*
Breadcrumb
*/
const isDeliveryDateValid = computed(() => {
  if (!useSearchItemJson("delivery", order.value)) return false;

  const deliveryDate = useFormatDate(
    useSearchItemJson("delivery", order.value),
    "date-send",
  );
  const today = new Date();

  return deliveryDate === useFormatDate(today.toISOString(), "date-send");
});
/*
Validation Schema
*/
const { handleSubmit, errors, setFieldValue, resetForm } = useForm({
  validationSchema: toTypedSchema(
    z.object({
      petData: z
        .array(
          z.object({
            petInfo: z
              .object({
                id: z.number().optional(),
                name: z.string().optional(),
                sex: z.string().optional(),
                age: z.number().optional(),
                month: z.number().optional(),
                currentWeight: z.number().optional(),
                sterilization: z.boolean().optional(),
                race: z.any().optional(),
                petsActivity: z.any().optional(),
                bodyCondition: z.any().optional(),
              })
              .optional(),
            grams: z
              .number({ message: t("rule.validation.requireForm") })
              .min(1, { message: t("rule.validation.requireForm") }),
            selectedProducts: z.array(z.any()).optional(),
            recommendedProducts: z
              .array(
                z.object({
                  id: z.number(),
                  name: z.string(),
                  imageProduct: z.string().optional(),
                  description: z.string().optional(),
                  numberOfPackages: z.number().nullable().default(0),
                }),
              )
              .optional(),
            price: z.number().nullable().optional(),
            maxPackages: z.number().optional(),
            totalSelectedPackages: z.number().optional(),
          }),
        )
        .superRefine((petDataArray, ctx) => {
          petDataArray.forEach((pet, index) => {
            const totalSelected =
              pet.recommendedProducts?.reduce(
                (sum, product) => sum + (product.numberOfPackages || 0),
                0,
              ) || 0;

            if (totalSelected !== pet.maxPackages) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: `Debes seleccionar exactamente ${pet.maxPackages} paquetes. Actualmente tienes ${totalSelected} seleccionados.`,
                path: [index, "totalSelectedPackages"],
              });
            }
          });
        }),
    }),
  ),
});

const { fields: petData, push, remove } = useFieldArray<any>("petData");

const extractGramsFromString = (idealPortion: string): number => {
  const match = idealPortion?.match(/(\d+)/);
  return match ? parseInt(match[1]) : 0;
};

/* Methods */
const initializeFormData = () => {
  if (!order?.value || !order?.value?.orderDetail) {
    console.warn("No order data available");
    return;
  }

  const mappedPets = order.value.orderDetail.map((detail: any) => {
    const selectedProductIds = detail.detailProducts;
    const price = detail.price;
    const pet = order.value.user?.pets?.find((p: any) => p.name === detail.pet);

    const maxPackages =
      selectedProductIds?.reduce(
        (sum: number, product: any) => sum + (product.numberOfPackages || 0),
        0,
      ) || 0;

    const recommendedProductsWithPackages =
      pet?.recommendedProducts?.map((recProduct: any) => {
        const selectedProduct = selectedProductIds?.find(
          (sp: any) => sp.name === recProduct.name,
        );

        return {
          ...recProduct,
          numberOfPackages: selectedProduct?.numberOfPackages || 0,
        };
      }) || [];

    const totalSelectedPackages = recommendedProductsWithPackages.reduce(
      (sum: number, product: any) => sum + (product.numberOfPackages || 0),
      0,
    );

    return {
      petInfo: pet
        ? {
            id: pet.id,
            name: pet.name,
            sex: pet?.sex,
            age: pet?.age,
            month: pet?.month,
            currentWeight: pet?.currentWeight,
            sterilization: pet?.sterilization,
            race: pet?.race,
            petsActivity: pet?.petsActivity,
            bodyCondition: pet?.bodyCondition,
          }
        : null,
      grams: extractGramsFromString(detail.idealPortion),
      selectedProducts: selectedProductIds,
      recommendedProducts: recommendedProductsWithPackages,
      price: price,
      maxPackages: maxPackages,
      totalSelectedPackages: totalSelectedPackages,
    };
  });

  checkedPets.value = mappedPets.map(() => false);

  resetForm({
    values: {
      petData: mappedPets,
    },
  });
};
const distributePackagesAutomatically = (
  recommendedProducts: any[],
  totalPackages: number,
) => {
  if (
    !recommendedProducts ||
    recommendedProducts.length === 0 ||
    totalPackages <= 0
  ) {
    return recommendedProducts;
  }

  const productsCount = recommendedProducts.length;
  const baseQuantity = Math.floor(totalPackages / productsCount);
  const remainder = totalPackages % productsCount;

  return recommendedProducts.map((product, index) => ({
    ...product,
    numberOfPackages: baseQuantity + (index < remainder ? 1 : 0),
  }));
};

const handleAutoDistribute = (petIndex: number) => {
  const pet = petData.value[petIndex]?.value;

  if (!pet || !pet.recommendedProducts || !pet.maxPackages) {
    console.warn("No hay datos suficientes para distribuir paquetes");
    return;
  }

  const distributedProducts = distributePackagesAutomatically(
    pet.recommendedProducts,
    pet.maxPackages,
  );

  distributedProducts.forEach((product, productIndex) => {
    setFieldValue(
      `petData[${petIndex}].recommendedProducts[${productIndex}].numberOfPackages`,
      product.numberOfPackages,
    );
  });

  setFieldValue(`petData[${petIndex}].totalSelectedPackages`, pet.maxPackages);
};

/*
Get total selected packages
*/
const getTotalSelectedPackages = (petIndex: number) => {
  return computed(() => {
    const pet = petData.value[petIndex];
    if (!pet?.value?.recommendedProducts) return 0;

    return pet.value.recommendedProducts.reduce(
      (sum: number, product: any) => sum + (product.numberOfPackages || 0),
      0,
    );
  });
};
const formatDataForSubmit = (petData: any[]) => {
  return {
    orderId: route.params.id,
    pets: petData
      .map((pet) => ({
        pet: pet.petInfo.name || "",
        products:
          pet.recommendedProducts
            ?.filter((product: any) => product.numberOfPackages > 0)
            .map((product: any) => ({
              id: product.id,
              numberOfPackages: product.numberOfPackages,
            })) || [],
      }))
      .filter((pet) => pet.products.length > 0),
  };
};

const onSubmit = handleSubmit(async (values: any) => {
  useLoading(true);
  console.log("Form values:", values);

  // Formatear los datos
  const formattedData = formatDataForSubmit(values.petData);
  const response = await orderStore.editOrder(formattedData);
  if (response.status && response.code === 100) {
    useShowAlert({
      type: "success",
      message: response.message,
    });
    router.push(
      localePath({ name: "orders-id", params: { id: route.params.id } }),
    );
  } else {
    useShowAlert({
      type: "error",
      message: response.message,
    });
  }
  console.log("Formatted data:", formattedData);
  useLoading(false);
});

const isLoading = ref(true);

const getData = async () => {
  isLoading.value = true;
  useLoading(true);

  try {
    await orderStore.getOrderDetail(route.params.id);

    const EDITABLE_STATUSES = ["created", "pending_payment", "in_preparation"];
    if (isDeliveryDateValid.value) {
      router.push(
        localePath({ name: "orders-id", params: { id: route.params.id } }),
      );
    }
    if (EDITABLE_STATUSES.includes(order.value.statusOrder)) {
      await orderStore.getOrderDetailForProducts(route.params.id);
      await nextTick();
      initializeFormData();
    } else {
      router.push(
        localePath({ name: "orders-id", params: { id: route.params.id } }),
      );
    }
  } catch (error) {
    console.error("Error loading order data:", error);
  } finally {
    useLoading(false);
    isLoading.value = false;
  }
};

onMounted(() => {
  nextTick(async () => {
    await getData();
  });
});
</script>
<template>
  <div v-if="!isLoading" class="content-page">
    <GeneralBreadCrumb :routes="listRoutes" />
    <section class="container">
      <div class="content">
        <p class="general-title mb-5">{{ t("orders.edit.title") }}</p>
        <Accordion
          :value="expandedPanels"
          multiple
          class="general-accordion list mt-5"
        >
          <template #collapseicon>
            <div class="container-option">
              <div class="ic_arrow collapse">
                <i class="pi pi-angle-up" style="color: #8ba0c9"></i>
              </div>
            </div>
          </template>
          <template #expandicon>
            <div class="container-option">
              <div class="ic_arrow expand">
                <i
                  class="pi pi-angle-down"
                  style="font-size: 1rem; color: #3db5e6"
                ></i>
              </div>
            </div>
          </template>
          <AccordionPanel
            v-for="(petItem, petIndex) in petData"
            :key="petItem.key"
            :value="petIndex.toString()"
          >
            <AccordionHeader>
              <div
                class="flex justify-content-between align-items-center w-full mr-5"
              >
                <div class="flex gap-3 align-items-center">
                  <span>
                    {{ petItem.value.petInfo?.name || "Sin nombre" }}
                    {{
                      petItem.value.petInfo?.age > 0
                        ? `${petItem.value.petInfo.age} año${petItem.value.petInfo.age > 1 ? "s" : ""}${petItem.value.petInfo.month > 0 ? ` y ${petItem.value.petInfo.month} mes${petItem.value.petInfo.month > 1 ? "es" : ""}` : ""}`
                        : petItem.value.petInfo?.month > 0
                          ? `${petItem.value.petInfo.month} mes${petItem.value.petInfo.month > 1 ? "es" : ""}`
                          : ""
                    }}
                  </span>
                </div>
              </div>
            </AccordionHeader>
            <AccordionContent>
              <div class="w-full">
                <span class="general-input form-group" style="width: 302px">
                  <label for="quantity">{{
                    t("plan.editPets.quantity")
                  }}</label>
                  <InputGroup>
                    <InputNumber
                      v-model="petData[petIndex].value.grams"
                      :placeholder="'00'"
                      :disabled="true"
                      :useGrouping="false"
                      fluid
                    />
                    <InputGroupAddon>{{
                      t("plan.editPets.gramsPerDay")
                    }}</InputGroupAddon>
                  </InputGroup>
                  <GeneralInputError
                    :error="errors[`petData[${petIndex}].grams`]"
                  />
                </span>

                <Card style="margin-bottom: 30px; margin-top: 30px">
                  <template #content>
                    <div class="w-full flex gap-5">
                      <div class="col-5 flex flex-column gap-2">
                        <div class="flex justify-content-between">
                          <p class="body-s-highlighted">
                            {{ t("plan.editPets.weight") }}
                          </p>
                          <p class="body-m">
                            {{ petItem.value.petInfo?.currentWeight }}kg
                          </p>
                        </div>
                        <div class="flex justify-content-between">
                          <p class="body-s-highlighted">
                            {{ t("plan.editPets.sex") }}
                          </p>
                          <p class="body-m">{{ petItem.value.petInfo?.sex }}</p>
                        </div>
                        <div class="flex justify-content-between">
                          <p class="body-s-highlighted">
                            {{ t("plan.editPets.sterilization") }}
                          </p>
                          <p class="body-m">
                            {{
                              petItem.value.petInfo?.sterilization ? "Si" : "No"
                            }}
                          </p>
                        </div>
                      </div>
                      <div class="col-6 flex flex-column gap-2">
                        <div class="flex justify-content-between">
                          <p class="body-s-highlighted">
                            {{ t("plan.editPets.race") }}
                          </p>
                          <p class="body-m">
                            {{ petItem.value.petInfo?.race?.name }}
                          </p>
                        </div>
                        <div class="flex justify-content-between">
                          <p class="body-s-highlighted">
                            {{ t("plan.editPets.petsActivity") }}
                          </p>
                          <p class="body-m">
                            {{ petItem.value.petInfo?.petsActivity?.title }}
                          </p>
                        </div>
                        <div class="flex justify-content-between">
                          <p class="body-s-highlighted">
                            {{ t("plan.editPets.bodyCondition") }}
                          </p>
                          <p class="body-m">
                            {{
                              petItem.value.petInfo?.bodyCondition
                                ?.bodyCondition
                            }}
                          </p>
                        </div>
                      </div>
                    </div>
                  </template>
                </Card>

                <!-- Indicador de paquetes seleccionados -->
                <div class="mb-3">
                  <p class="body-m-highlighted">
                    Paquetes seleccionados:
                    <span
                      :class="
                        getTotalSelectedPackages(petIndex).value ===
                        petItem.value.maxPackages
                          ? 'text-green-500'
                          : 'text-red-500'
                      "
                    >
                      {{ getTotalSelectedPackages(petIndex).value }}
                    </span>
                    / {{ petItem.value.maxPackages }}
                  </p>
                  <GeneralInputError
                    :error="
                      errors[`petData[${petIndex}].totalSelectedPackages`]
                    "
                  />
                </div>
                <Button
                  class="app-general-button app-btn-secondary"
                  @click="handleAutoDistribute(petIndex)"
                  :label="t('plan.editPets.autoDistribute')"
                  icon="pi pi-refresh"
                  :pt="{
                    label: 'underline',
                  }"
                />
                <div class="mt-5">
                  <p class="body-m-highlighted mb-3">
                    {{ t("plan.editPets.protein") }}
                  </p>
                  <div
                    v-for="(product, productIndex) in petItem.value
                      .recommendedProducts"
                    :key="productIndex"
                    class="card-protein mb-3"
                  >
                    <div class="general-information mt-2">
                      <img
                        :src="product.imageProduct"
                        alt="image_products"
                        width="68px"
                        height="76px"
                      />
                      <div
                        class="flex flex-column justify-content-center flex-1"
                      >
                        <p class="body-m-highlighted">
                          {{ product.name }}
                        </p>
                        <p class="body-s-black">
                          {{ product.description }}
                          <span class="detail" @click="foodDetail = true">
                            {{ t("plan.editPets.viewDetail") }}
                          </span>
                        </p>
                      </div>
                      <div class="ml-auto">
                        <span class="general-input group-plan">
                          <InputNumber
                            v-model="product.numberOfPackages"
                            fluid
                            :useGrouping="false"
                            :min="0"
                            :max="petItem.value.maxPackages"
                            :showButtons="true"
                            buttonLayout="horizontal"
                            incrementIcon="pi pi-plus"
                            decrementIcon="pi pi-minus"
                          />
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </AccordionContent>
          </AccordionPanel>
        </Accordion>

        <span
          class="flex gap-5 w-full justify-content-end align-items-end mt-4"
        >
          <Button
            class="app-general-button app-btn-cancel"
            :label="t('button.cancel')"
            @click="
              router.push(
                localePath({
                  name: 'orders-id',
                  params: { id: route.params.id },
                }),
              )
            "
          />
          <Button
            type="submit"
            class="app-general-button app-btn-primary px-5"
            :label="t('button.update')"
            @click="onSubmit"
          />
        </span>
      </div>
    </section>
    <GeneralOrderSummary v-if="order" :petData="petData" :orderDetail="order" />
  </div>
  <PlansDetailFood v-if="foodDetail" @closeDrawer="foodDetail = false" />
</template>

<style lang="scss" scoped>
.container {
  margin-right: 530px;
  .content {
    width: 100%;
    max-width: 1200px;
    margin: 40px 70px;
  }
}
</style>
