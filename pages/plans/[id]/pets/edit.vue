<script setup lang="ts">
const plansStore = usePlans();
const petsStore = usePetsStore();
const { getMyPlanDetail: planDetail } = storeToRefs(plansStore);
/* Variables */
const { t } = useI18n();
const route = useRoute();
const localePath = useLocalePath();
const refPets = ref();
const refIdealPlan = ref();
const currentStep = ref(0);
const editSteps = ["pets", "idealPlan", "checkout"];
const router = useRouter();
const summaryData = ref(null);
const listRoutes = computed(() => [
  {
    text: t("breadcrumb.plans"),
    url: localePath({ name: "plans" }),
  },
  {
    text: t("breadcrumb.id") + route.params.id,
    url: localePath({
      name: "plans-id",
      params: { id: route.params.id },
      query: { tab: route.query.tab },
    }),
  },
  {
    text: t("breadcrumb.petEdit"),
    url: route.fullPath,
  },
]);

const planData = ref({
  pets: [],
  summary: {},
});

const savePetsData = async (petsData: any) => {
  planData.value.pets = petsData.map((pet) => ({
    petData: pet,
  }));
  await refIdealPlan.value.setData(planData.value.pets);
};

const saveIdealPlanData = async (petsData: any) => {
  useLoading(true);
  planData.value.pets = petsData;

  const frequencyMap = {
    1: "4 semana",
    2: "2 semanas",
  };

  const petsTransformed = planData.value.pets.pets
    .filter((pet: any) => pet.status === "active")
    .map((pet: any) => {
      const petPrice = pet.calculations.price || 0;

      const products = pet.selectedProducts
        .filter((product: any) => product.quantity > 0)
        .map((product: any) => ({
          name: product.name,
          amount: product.quantity,
        }));

      return {
        price: petPrice,
        pet: pet.name,
        grams: pet.calculations.grammage,
        products: products,
      };
    });

  const subtotal = petsTransformed.reduce(
    (sum: number, pet: any) => sum + pet.price,
    0
  );
  const iva = Math.round(subtotal * 0.05);
  const discount = 0;
  const total = subtotal + iva - discount;

  const purchaseData = {
    subtotal: subtotal,
    iva: iva,
    discount: discount,
    total: total,
    frequency: frequencyMap[planData.value.pets.frequency],
    pets: petsTransformed,
  };

  summaryData.value = purchaseData;

  useLoading(false);
};
const saveCheckoutData = (checkoutData: any) => {
  console.log("Guardando datos de checkout:", checkoutData);
  planData.value.summary = checkoutData;
};

const validateCurrentStep = async (): Promise<boolean> => {
  let stepData;

  switch (currentStep.value) {
    case 0:
      stepData = await refPets.value?.onSubmit();

      if (stepData) {
        savePetsData(stepData.pets);
        return true;
      }
      return false;

    case 1:
      stepData = await refIdealPlan.value?.onSubmit();
      if (stepData) {
        saveIdealPlanData(stepData);
        return true;
      }
      return false;

    case 2:
      await onSubmit();
      return true;

    default:
      return false;
  }
};

const previousStep = () => {
  if (currentStep.value >= 1) {
    currentStep.value--;
  }
};

const handleNextButton = async () => {
  const isValid = await validateCurrentStep();

  if (isValid) {
    if (currentStep.value === 2) {
      return;
    }
    currentStep.value++;
  } else if (isValid && currentStep.value === editSteps.length - 1) {
    console.log("Formulario completado");
  }
};

const onSubmit = async () => {
  await plansStore.changePlanFrequency(
    { frequencyId: planData.value.pets.frequency },
    route.params.id
  );
  const transformPetsData = (pets, frequency) => {
    return pets.map((pet) => ({
      id: pet.id,
      name: pet.name,
      sex: pet.sex === "male" ? "Macho" : "Hembra",
      age: pet.year ?? 0,
      month: pet.month,
      currentWeight: parseFloat(pet.weight),
      sterilization: pet.neutered === "yes",
      raceId: pet.breed,
      bodyConditionId: pet.condition,
      petsActivityId: pet.activityLevel,
      status: pet.status,
      frequency: frequency,
      grammage: +pet.calculations?.grammage || "",
      code: "",
      // isMixedFood: pet.portions,
      products: pet.selectedProducts
        .filter((product) => product.quantity > 0)
        .map((product) => ({
          id: product.id,
          numberOfPackages: product.quantity,
        })),
      checkout: {
        addressId: useSearchItemJson("plan.address.id", planDetail.value),
      },
    }));
  };

  const finalData = transformPetsData(
    planData.value.pets?.pets,
    planData.value.pets.frequency
  );
  useLoading(true);

  const response = await plansStore.updateAllPets(+route.params.id, finalData);
  useLoading(false);

  if (response.status && response.code === 100) {
    useShowAlert({
      type: "success",
      message: response.message,
    });
    router.push(
      localePath({
        name: "plans-id",
        params: { id: route.params.id },
        query: { tab: "1" },
      })
    );
  } else {
    useShowAlert({
      type: "error",
      message: response.message,
    });
  }
};

const getData = async () => {
  useLoading(true);
  await petsStore.getRaces();
  await petsStore.getListBodyConditions();
  await petsStore.getActivities();
  await plansStore.getPetsFromPlanDetail(route.params.id);
  await plansStore.getFrecuencies();
  refPets.value?.setAllData();
  useLoading(false);
  await plansStore.getPlanDetail(route.params.id);
};

onMounted(() => {
  nextTick(() => {
    getData();
  });
});

const resetPlanData = () => {
  planData.value = {
    pets: [],
    summary: {},
  };
};
</script>

<template>
  <div class="content-page" style="padding-bottom: 6rem">
    <GeneralBreadCrumb :routes="listRoutes" />
    <section class="mt-5 xl:ml-7 ml-5">
      <p class="general-title mb-5">{{ t("plan.editPets.title") }}</p>
      <div class="flex">
        <div>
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
                  {{ t(`plan.editPets.stepper.${step}`) }}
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
        <div :class="currentStep === 2 ? 'checkout' : 'content'">
          <div v-show="currentStep === 0">
            <PlansPetsEditPets ref="refPets" @petDeleted="getData" />
          </div>
          <div v-show="currentStep === 1">
            <PlansPetsEditIdealPlan ref="refIdealPlan" />
          </div>
          <div v-show="currentStep === 2">
            <PlansPetsEditCheckout :orderData="summaryData" />
          </div>
        </div>
      </div>
    </section>
  </div>
  <footer>
    <Button
      v-if="currentStep > 0"
      class="app-general-button app-btn-disabled px-5"
      icon="pi pi-arrow-left"
      style="width: 82px"
      @click="previousStep"
    />
    <Button
      class="app-general-button app-btn-primary px-5"
      :label="currentStep === 2 ? t('button.updatePlan') : t('button.next')"
      @click="handleNextButton"
    />
  </footer>
</template>
<style scoped lang="scss">
.content {
  width: 100%;
  margin-left: clamp(80px, 5vw + 20px, 100px);
  margin-right: clamp(200px, 10vw + 50px, 330px);
  @media (width <= 1200px) {
    margin: 0;
  }
}
.checkout {
  width: 100%;
}
footer {
  align-items: center;
  background-color: $color-white;
  bottom: 0;
  display: flex;
  gap: 12px;
  height: 64px;
  justify-content: end;
  padding-right: 80px;
  position: fixed;
  width: calc(100vw - 58px);
  z-index: 10;
}
</style>
