<script setup lang="ts">
const productStore = useProductsStore();

const route = useRoute();
const router = useRouter();
const refGeneralInformation = ref();
const refReferences = ref();
const refNutritionalInformation = ref();
const data = ref({
  generalInformation: {},
  // references: {},
  nutritionalInformation: {},
});
const productName = ref("");
const localePath = useLocalePath();
const { t } = useI18n();
const editSteps = [
  "generalInformation",
  // "references",
  "nutritionalInformation",
];
const currentStep = ref(0);

const listRoutes = computed(() => [
  {
    text: t("breadcrumb.products"),
    url: localePath({ name: "products" }),
  },
  {
    text: t("breadcrumb.newProduct"),
    url: route.fullPath,
  },
]);

const nextStep = async (_event: any) => {
  if (currentStep.value < editSteps.length) {
    if (currentStep.value === 0) {
      data.value.generalInformation = _event;
      productName.value = _event.name;
      currentStep.value++;
    } else if (currentStep.value === 1) {
      data.value.nutritionalInformation = _event;
      onSubmit();
      // currentStep.value++;
    }
    // else if (currentStep.value === 2) {
    //   data.value.nutritionalInformation = _event;
    // }
  }
};
const previousStep = () => {
  if (currentStep.value >= 1) {
    currentStep.value--;
  } else {
    router.push(localePath({ name: "products" }));
  }
};
const onSubmit = async () => {
  useLoading(true);

  const sendData = ref({
    name: data.value.generalInformation.name,
    imageProduct:
      typeof data.value.generalInformation.coverImage === "object" &&
      data.value.generalInformation.coverImage
        ? data.value.generalInformation.coverImage.file
        : null,
    complementaryImage: data.value.generalInformation.secondImage
      ? data.value.generalInformation.secondImage.file
      : null,
    typePet: data.value.generalInformation.petCategory,
    ["amount(gr)"]: data.value.generalInformation.amount,
    description: data.value.generalInformation.description,
    // references: JSON.stringify(data.value.references.references),
    imageNutritional:
      typeof data.value.nutritionalInformation.imageBg === "object" &&
      data.value.nutritionalInformation.imageBg
        ? data.value.nutritionalInformation.imageBg.file
        : null,
    ingredients: data.value.nutritionalInformation.ingredients,
    additionalDescription: data.value.nutritionalInformation.description ?? "",
    attributes: JSON.stringify(data.value.nutritionalInformation.nutritions),
  });
  const response = await productStore.createProducts(sendData.value);
  if (response.code === 100 && response.status) {
    useShowAlert({
      type: "success",
      message: response.message,
    });
    router.push(localePath({ name: "products" }));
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
  <div class="content-page">
    <GeneralBreadCrumb :routes="listRoutes" />
    <div class="mt-5 xl:ml-6">
      <h2 class="h3-primary mb-5">
        {{ $t("products.new.title") }}
      </h2>
      <div class="flex">
        <div class="mr-4">
          <div v-for="(step, index) in editSteps" class="stepper" :key="index">
            <div class="step-container">
              <div class="text-circle">
                <div
                  class="circle"
                  :class="{
                    active: index === currentStep,
                    finished: index < currentStep,
                  }"
                ></div>
                <p :class="{ active: index === currentStep }">
                  {{ t(`products.new.stepper.${step}`) }}
                </p>
              </div>
              <div class="line-container">
                <div
                  v-if="index < editSteps.length - 1"
                  class="line"
                  :class="{
                    active: index === currentStep,
                    finished: index < currentStep,
                  }"
                ></div>
              </div>
            </div>
          </div>
        </div>
        <div class="content" :class="{ reference: currentStep === 1 }">
          <div v-show="currentStep === 0">
            <ProductsCreateGeneralInformation
              ref="refGeneralInformation"
              @nextStep="nextStep"
              @previous-step="previousStep"
            />
          </div>
          <!-- <div v-show="currentStep === 1">
            <ProductsCreateReference
              ref="refReferences"
              @nextStep="nextStep"
              @previous-step="previousStep"
            />
          </div> -->
          <div v-show="currentStep === 1">
            <ProductsCreateNutritionalInformation
              :productName="productName"
              ref="refNutritionalInformation"
              @nextStep="nextStep"
              @previousStep="previousStep"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<style scoped lang="scss">
.content {
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  @media (width <= 1200px) {
    padding: 0;
  }
  &.reference {
    max-width: none;
  }
}
</style>
