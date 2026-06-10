<script setup lang="ts">
import debounce from "lodash/debounce";
import { useField, useForm, useFieldArray } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import { z } from "zod";

/* emits */
const plansStore = usePlans();
const { getFrequencyList: frequencyOptions, getMyPlanDetail: plan } =
  storeToRefs(plansStore);
const foodDetail = ref(false);
const selectedDetailProduct = ref(null);
const allData = ref(null);
const { t } = useI18n();
const route = useRoute();
const distributePackagesAutomatically = (selectedProducts, totalPackages) => {
  if (
    !selectedProducts ||
    selectedProducts.length === 0 ||
    totalPackages <= 0
  ) {
    return selectedProducts;
  }

  const productsCount = selectedProducts.length;
  const baseQuantity = Math.floor(totalPackages / productsCount);
  const remainder = totalPackages % productsCount;

  return selectedProducts.map((product, index) => ({
    ...product,
    quantity: baseQuantity + (index < remainder ? 1 : 0),
  }));
};

const { handleSubmit, errors, resetForm, values, meta, setFieldValue } =
  useForm({
    validationSchema: toTypedSchema(
      z.object({
        frequency: z.preprocess(
          (val) => (val === null ? "" : val),
          z
            .number({ message: t("rule.validation.option") })
            .min(1, { message: t("rule.validation.requireForm") })
        ),
        pets: z.array(
          z.object({
            petData: z
              .object({
                id: z.number().optional(),
                name: z.string().optional(),
                breed: z.number().optional(),
                sex: z.string().optional(),
                year: z.number().optional(),
                month: z.number().optional(),
                weight: z.string().optional(),
                neutered: z.string().optional(),
                condition: z.number().optional(),
                activityLevel: z.number().optional(),
                portions: z.boolean().optional(),
                status: z.string().optional(),
                calculations: z.object({
                  grammage: z
                    .number({ message: t("rule.validation.requireForm") })
                    .min(1, { message: t("rule.validation.requireForm") }),
                  totalPackages: z
                    .number({ message: t("rule.validation.requireForm") })
                    .min(1, { message: t("rule.validation.requireForm") }),
                  price: z.number().optional(),
                }),
                foodRelated: z.array(z.any()).optional(),
                selectedProducts: z
                  .array(
                    z.object({
                      id: z
                        .number({
                          message: t("rule.validation.checkboxProtein"),
                        })
                        .min(1, {
                          message: t("rule.validation.checkboxProtein"),
                        }),
                      name: z.string().optional(),
                      quantity: z
                        .number()
                        .min(0, {
                          message: t("rule.validation.positiveNumber"),
                        })
                        .nullable()
                        .optional()
                        .default(0),
                    })
                  )
                  .min(1, { message: t("rule.validation.checkboxProtein") }),
              })
              .transform((data) => {
                const allQuantitiesEmpty = data.selectedProducts.every(
                  (p) => p.quantity === null || p.quantity === undefined
                );

                if (allQuantitiesEmpty && data.calculations.totalPackages > 0) {
                  data.selectedProducts = distributePackagesAutomatically(
                    data.selectedProducts,
                    data.calculations.totalPackages
                  );
                } else {
                  data.selectedProducts.forEach((product) => {
                    if (
                      product.quantity === null ||
                      product.quantity === undefined
                    ) {
                      product.quantity = 0;
                    }
                  });
                }

                return data;
              })
              .refine(
                (data) => {
                  const totalQuantity = data.selectedProducts.reduce(
                    (sum, product) => {
                      return sum + (product.quantity || 0);
                    },
                    0
                  );

                  return totalQuantity === data.calculations.totalPackages;
                },
                {
                  message: t("rule.validation.quantityMismatch"),
                  path: ["selectedProducts"],
                }
              ),
            idealPlan: z.any().nullable().optional(),
          })
        ),
      })
    ),
  });

const handleAutoDistribute = (petIndex) => {
  const pet = values.pets[petIndex].petData;
  const distributedProducts = distributePackagesAutomatically(
    pet.selectedProducts,
    pet.calculations.totalPackages
  );

  distributedProducts.forEach((product, index) => {
    setFieldValue(
      `pets[${petIndex}].petData.selectedProducts[${index}].quantity`,
      product.quantity
    );
  });
};
const { value: frequency } = useField<number>("frequency");
const { fields: pets, replace } = useFieldArray<any>("pets");

const onSubmit = handleSubmit(async (values: any) => {
  const processedData = {
    frequency: values.frequency,
    pets: values.pets.map((pet: any) => ({
      ...pet.petData,
    })),
  };

  return processedData;
});

const setData = (_data: any) => {
  let petsArray = [];

  petsArray = _data;

  const mappedPets = petsArray.map((pet: any) => {
    return {
      petData: {
        ...pet.petData,
        selectedProducts: pet.petData.foodRelated
          ? pet.petData.foodRelated.map((food: any) => ({
              id: food.id,
              name: food.name,
              quantity: null,
            }))
          : pet.petData.selectedProducts || [],
      },
      idealPlan: pet.idealPlan || null,
    };
  });
  allData.value = mappedPets;
  resetForm({
    values: {
      frequency: plan.value?.plan?.frequency?.id,
      pets: mappedPets,
    },
  });
};

const isProductSelected = (petIndex: number, productId: number) => {
  const pet = pets.value[petIndex]?.value;
  return pet?.petData?.selectedProducts?.includes(productId) || false;
};

const showProductDetail = (product: any) => {
  selectedDetailProduct.value = product;
  foodDetail.value = true;
};
const getProductField = (petIndex: number, productId: number) => {
  return computed({
    get: () => getProductQuantity(petIndex, productId),
    set: (value: number) => updateProductQuantity(petIndex, productId, value),
  });
};
const getProductQuantity = (petIndex: number, productId: number) => {
  const pet = pets.value[petIndex];
  if (!pet?.value?.petData?.selectedProducts) return 0;

  const selectedProduct = pet.value.petData.selectedProducts.find(
    (product: any) => product.id === productId
  );

  return selectedProduct?.quantity || 0;
};
const updateProductQuantity = (
  petIndex: number,
  productId: number,
  quantity: number
) => {
  const pet = pets.value[petIndex];
  if (!pet?.value?.petData?.selectedProducts) return;

  const productIndex = pet.value.petData.selectedProducts.findIndex(
    (product: any) => product.id === productId
  );

  if (productIndex !== -1) {
    pet.value.petData.selectedProducts[productIndex].quantity = quantity;
  }
};
const calculatePackages = debounce(async (index: number, value?: number) => {
  const pet = pets.value[index];
  if (pet?.value?.petData?.calculations) {
    pet.value.petData.calculations.grammage = value
      ? value
      : pet.value.petData.calculations.grammage;
    const data = {
      petId: pet.value.petData.id,
      gramage: value,
      frequency: frequency.value,
    };
    const response = await plansStore.calculatePackages(+route.params.id, data);
    const newQuantity = response?.data.numberOfPackages || 0;
    pet.value.petData.calculations.totalPackages = newQuantity;
    pet.value.petData.calculations.price = response?.data.price || 0;
  }
}, 500);
const changeQty = (index: number, event: any) => {
  // if (event.value > 3571) {
  //   useShowAlert({
  //     type: "error",
  //     message: "El valor debe de ser menor a 3571",
  //   });
  //   return;
  // }
  calculatePackages(index, event.value);
};
const changePackages = async () => {
  useLoading(true);

  const updatePromises = values?.pets?.map(async (petWrapper, index) => {
    const pet = petWrapper.petData || petWrapper;

    if (!pet.id || !pet.calculations?.grammage) {
      return null;
    }

    const packagesResponse = await plansStore.calculatePackages(
      +route.params.id,
      {
        petId: pet.id,
        gramage: pet.calculations.grammage,
        frequency: values.frequency,
      }
    );

    if (packagesResponse?.data) {
      return {
        index,
        totalPackages: packagesResponse.data.numberOfPackages,
        price: packagesResponse.data.price,
      };
    }
    return null;
  });

  const results = await Promise.all(updatePromises);

  results.forEach((result) => {
    if (result) {
      setFieldValue(
        `pets[${result.index}].petData.calculations.totalPackages`,
        result.totalPackages
      );
      setFieldValue(
        `pets[${result.index}].petData.calculations.price`,
        result.price
      );
    }
  });

  useLoading(false);
};

defineExpose({
  onSubmit,
  setData,
});
</script>

<template>
  <div>
    <span class="general-selectButton form m-3">
      <label for="frequency">{{ t("plan.editPets.frequency") }}</label>
      <SelectButton
        v-if="frequencyOptions"
        v-model="frequency"
        option-value="id"
        option-label="name"
        :options="frequencyOptions"
        @value-change="changePackages()"
        size="large"
      />
      <GeneralInputError :error="errors['frequency']" />
    </span>
    <Accordion :value="['0']" class="general-accordion list mt-5">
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
        v-for="(pet, petIndex) in pets"
        :key="`pet-${pet.value?.petData?.id || petIndex}`"
        :value="petIndex.toString()"
      >
        <AccordionHeader>
          <div class="flex justify-content-between w-full mr-5">
            <div class="flex gap-2">
              <span>{{ pet.value.petData.name }}</span>
              <span
                v-if="pet.value.petData.status === 'inactive'"
                class="inactive-pet m-0"
              >
                {{ t("table.state.inactive") }}</span
              >
            </div>
            <span>{{
              useFormatPrice(pet.value.petData.calculations.price)
            }}</span>
          </div>
        </AccordionHeader>

        <AccordionContent>
          <div class="w-full">
            <div class="flex flex-column gap-2">
              <span class="general-input form-group" style="width: 302px">
                <label for="quantity">{{ t("plan.editPets.quantity") }} </label>
                <InputGroup>
                  <InputNumber
                    v-model="pet.value.petData.calculations.grammage"
                    :placeholder="'00'"
                    :useGrouping="false"
                    :min="0"
                    :max="3571"
                    :maxLength="4"
                    fluid
                    @input="changeQty(petIndex, $event)"
                  />
                  <InputGroupAddon>{{
                    t("plan.editPets.gramsPerDay")
                  }}</InputGroupAddon>
                </InputGroup>
                <GeneralInputError
                  :error="
                    errors[`pets[${petIndex}].petData.calculations.grammage`]
                  "
                />
              </span>
              <span class="quantity-packages my-2">
                {{ t("plan.editPets.mustAdd") }}
                <strong>
                  {{ pet.value.petData.calculations.totalPackages }}
                  {{ t("plan.editPets.package") }}
                </strong>
              </span>
              <p class="body-s-highlighted" style="font-size: 13px">
                {{ t("plan.editPets.selected") }} {{ pet.value.petData.name }}.
                {{ t("plan.editPets.quantityRecommended") }}
                {{
                  useSearchItemJson(
                    "petData.calculations.grammage",
                    allData[petIndex]
                  )
                }}
              </p>
              <Button
                class="app-general-button app-btn-secondary w-6"
                @click="handleAutoDistribute(petIndex)"
                :label="t('plan.editPets.autoDistribute')"
                icon="pi pi-refresh"
                :pt="{
                  label: 'underline',
                }"
              />
            </div>
            <div class="mt-5">
              <p class="body-m-highlighted mb-3">
                {{ t("plan.editPets.protein") }}
              </p>
              <span
                v-for="(item, index) in pet.value.petData.foodRelated"
                :key="`product-${item.id}-${index}`"
                class="card-protein"
                :class="{
                  selected: isProductSelected(petIndex, item.id),
                }"
              >
                <div class="ml-auto mt-2">
                  <span class="general-input group-plan">
                    <InputNumber
                      v-model="getProductField(petIndex, item.id).value"
                      fluid
                      :useGrouping="false"
                      :min="0"
                      :max="pet.value.petData.calculations.totalPackages"
                      :showButtons="true"
                      buttonLayout="horizontal"
                      incrementIcon="pi pi-plus"
                      decrementIcon="pi pi-minus"
                    ></InputNumber>
                    <!-- <GeneralInputError :error="errors['phone']" /> -->
                  </span>
                </div>

                <div class="general-information">
                  <img :src="item.imageProduct" :alt="item.name" />
                  <div class="flex flex-column justify-content-center">
                    <p class="body-m-highlighted">{{ item.name }}</p>
                    <p class="body-s-black">
                      {{ item.description }}
                      <span class="detail" @click="showProductDetail(item)">
                        {{ t("plan.editPets.viewDetail") }}
                      </span>
                    </p>
                  </div>
                </div>
              </span>

              <GeneralInputError
                v-if="meta.touched"
                :error="errors[`pets[${petIndex}].petData.selectedProducts`]"
              />
            </div>
          </div>
        </AccordionContent>
      </AccordionPanel>
    </Accordion>
    <GeneralInputError
      v-if="meta.touched && Object.keys(errors).length > 0"
      error="Revisa los datos ingresados en el formulario antes de continuar"
    />
    <!-- Modal de detalle del producto -->
    <PlansDetailFood
      v-if="foodDetail"
      :product="selectedDetailProduct"
      @closeDrawer="foodDetail = false"
    />
  </div>
</template>
