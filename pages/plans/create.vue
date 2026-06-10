<script setup lang="ts">
/* Stores */
const planStore = usePlans();
const petsStore = usePetsStore();
const orderStore = useOrderStore();

/* Variables */
const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const localePath = useLocalePath();
const currentStep = ref(0);
const editSteps = ["customerInformation", "pet", "idealPlan", "checkout"];
const planData = ref({
  userData: {},
  pets: [],
  summary: {},
});
const openDialog = ref(false);
const orderId = ref(0);
const refPets = ref();
const refIdealPlan = ref();
const isEditingPet = ref(false);
const currentPetIndex = ref(0);

/*
Breadcrumb
*/
const listRoutes = computed(() => [
  {
    text: t("breadcrumb.plans"),
    url: localePath({ name: "plans" }),
  },
  {
    text: t("breadcrumb.newClient"),
    url: route.fullPath,
  },
]);

/* Methods */
const changeStep = async (_event: number, data: {}) => {
  if (_event > currentStep.value) {
    if ((currentStep.value === 0 && _event === 1) || route.query.edit) {
      planData.value.userData = data;
      currentStep.value = _event;
      if (route.query.edit) {
        route.query.edit = null;
      }
    } else if (currentStep.value === 1 && _event === 2) {
      useLoading(true);
      if (!planData.value.pets) {
        planData.value.pets = [];
      }

      const formDataForCalculations = {
        age: data.year,
        month: data.month,
        currentWeight: +data.weight,
        bodyCondition: data.condition,
        sterilization: data.neutered === "yes" ? true : false,
        petsActivity: data.activityLevel,
        isMixedFood: data.portions,
      };

      await planStore.getCalculation(formDataForCalculations);
      const formDataForProduts = {
        age: data.year,
      };
      await planStore.getFoodRelatedToPet(formDataForProduts);

      if (planData.value.pets[currentPetIndex.value]) {
        planData.value.pets[currentPetIndex.value].petData = data;
      } else {
        planData.value.pets.push({
          petData: data,
          idealPlan: null,
        });
      }

      currentStep.value = _event;
      useLoading(false);
    } else if (currentStep.value === 2 && _event === 3) {
      if (planData.value.pets && planData.value.pets.length > 0) {
        if (planData.value.pets[currentPetIndex.value]) {
          planData.value.pets[currentPetIndex.value].idealPlan = data;
        }

        const servicePayload = transformMultiplePetsToServiceFormat(
          planData.value
        );

        await planStore.getPurchaseValues(servicePayload);
      }
      currentStep.value = _event;
    } else if (currentStep.value === 3 && _event === 4) {
      useLoading(true);
      planData.value.summary = data;
      const transformedData = transformToCreateUserFormat(planData.value);

      const response = await planStore.createNewUser(transformedData);
      if (response.status && response.code === 100) {
        const responseTransfer = await planStore.getTransferStatus(
          response.data.user.id
        );

        orderId.value =
          responseTransfer.error?.data?.data || responseTransfer.data.order.id;
        useShowAlert({
          type: "success",
          message: response.message,
        });
        currentStep.value = _event;

        openDialog.value = true;
      } else {
        useShowAlert({
          type: "error",
          message: response.message,
        });
      }
      useLoading(false);
    } else {
      currentStep.value = _event;
    }
  } else {
    currentStep.value = _event;
  }
};

// Nueva función para alidar que la mascota actual esté completa
const validateCurrentPet = () => {
  const currentPet = planData.value.pets[currentPetIndex.value];
  if (!currentPet) return false;

  return currentPet.petData && currentPet.idealPlan;
};

const addPet = async () => {
  if (planData.value.pets.length > 0) {
    const isCurrentPetComplete = validateCurrentPet();

    if (!isCurrentPetComplete) {
      useShowAlert({
        type: "warning",
        message:
          "Por favor completa la información de la mascota actual antes de agregar una nueva.",
      });
      return;
    }
  }

  currentPetIndex.value = planData.value.pets.length;

  currentStep.value = 1;

  await nextTick(() => {
    refPets.value?.resetForm();
    refIdealPlan.value?.resetFormForReset();
  });
};

const editPet = (index: number) => {
  currentPetIndex.value = index;
  currentStep.value = 1;
  isEditingPet.value = true;

  const petToEdit = planData.value.pets[index];
  if (petToEdit) {
    refPets.value.editPet(petToEdit.petData);
    refIdealPlan.value.editData(petToEdit.idealPlan);
  }
};
const deletePet = async (index: number) => {
  planData.value.pets.splice(index, 1);
  const servicePayload = transformMultiplePetsToServiceFormat(planData.value);

  await planStore.getPurchaseValues(servicePayload);
};

const getPetsSummary = computed(() => {
  return planData.value.pets
    .filter((pet) => pet.petData && pet.idealPlan)
    .map((pet, index) => ({
      index,
      name: pet.petData.name,
      breed: pet.petData.breed,
      isComplete: !!(pet.petData && pet.idealPlan),
    }));
});

const transformToCreateUserFormat = (planData) => {
  const userData = planData.userData;
  const pets = planData.pets;
  const summary = planData.summary;
  const frequency = pets[0]?.idealPlan?.frequency || 1;

  const addressParts = userData.shippingAddress.includes("Cra,")
    ? userData.shippingAddress
    : userData.shippingAddress.split(",");
  const baseAddress = addressParts[0] || userData.shippingAddress;

  return {
    user: {
      firstName: userData.name,
      lastName: userData.lastName,
      email: userData.email,
      countryCode: "+57",
      phone: userData.phone,
      pushToken: "123123123",
      version: "1.0",
      type: "lc",
      platform: "user_web",
      termsAndConditions: true,
      documentType: userData.documentType || 1,
      document: userData.document.toString(),
      typePerson: userData.personType === "natural" ? "natural" : "company",
    },
    pets: pets
      .filter((pet) => pet.idealPlan)
      .map((pet) => ({
        name: pet.petData.name,
        sex: pet.petData.sex === "male" ? "Macho" : "Hembra",
        age: pet.petData.year || 0,
        month: pet.petData.month || 0,
        currentWeight: parseInt(pet.petData.weight),
        bodyCondition: pet.petData.condition,
        sterilization: pet.petData.neutered === "yes" ? true : false,
        race: pet.petData.breed,
        petsActivity: pet.petData.activityLevel,
        isMixedFood: pet.petData.portions,
        planDetail: {
          detailProducts: pet.idealPlan.protein,
        },
      })),
    frequency: frequency,
    addresses: {
      address: baseAddress,
      cities: userData.municipality,
      latitude: "",
      longitude: "",
      complement: userData.complement || "",
    },
    deliveryDate: useFormatDate(
      summary.deliveryDate.toISOString(),
      "date-send"
    ),
    cupon: summary.couponCodeId || "",
    referral: summary.referralCode,
  };
};

const transformMultiplePetsToServiceFormat = (planData) => {
  return {
    cuponId: null,
    referralCodeId: null,
    planId: null,
    frequency: planData.pets[0]?.idealPlan?.frequency || 1,
    pets: planData.pets
      .filter((pet) => pet.idealPlan)
      .map((pet) => ({
        grams: pet.idealPlan.grams,
        pet: pet.petData.name,
        products: pet.idealPlan.protein,
      })),
  };
};

const goToOrderDetail = () => {
  router.push(localePath({ name: "orders-id", params: { id: orderId.value } }));
};

const getData = async () => {
  useLoading(true);
  await petsStore.getRaces();
  await petsStore.getListBodyConditions();
  await petsStore.getActivities();
  await planStore.getDocumentsRegister();
  await planStore.getFrecuencies();
  await planStore.getCitiesList();
  await orderStore.getCitiesList();
  useLoading(false);
  await planStore.getNonShippingDate();
};

onMounted(() => {
  nextTick(() => {
    getData();
  });
});
</script>

<template>
  <div class="content-page">
    <GeneralBreadCrumb :routes="listRoutes" />
    <div class="mt-5 xl:ml-7">
      <p class="general-title mb-5">{{ t("clients.create.newClient") }}</p>
      <div class="flex">
        <div class="mr-6">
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
                  {{ t(`clients.create.stepper.${step}`) }}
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
        <div class="content" :class="{ checkout: currentStep === 3 }">
          <div v-show="currentStep === 0">
            <ClientCreateCustomerInformation @change-step="changeStep" />
          </div>
          <div v-show="currentStep === 1">
            <ClientCreatePet @change-step="changeStep" ref="refPets" />
          </div>
          <div v-show="currentStep === 2">
            <ClientCreateIdealPlan
              @change-step="changeStep"
              ref="refIdealPlan"
            />
          </div>
          <div v-show="currentStep === 3">
            <ClientCreateCheckout
              @change-step="changeStep"
              @addPet="addPet"
              @edit="editPet"
              @delete="deletePet"
              :planData="planData"
            />
          </div>
        </div>
      </div>
    </div>
    <GeneralDialog
      v-if="openDialog"
      @on-submit="goToOrderDetail"
      :title="t('plan.dialog.title')"
      :description="t('plan.dialog.description')"
      :buttonText="t('button.orderDetail')"
      :cancelButton="false"
      :width="'480px'"
    />
  </div>
</template>

<style lang="scss" scoped>
.content {
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding-right: 130px;
  @media (width <= 1200px) {
    padding: 0;
  }
  &.checkout {
    padding: 0 !important;
  }
}
</style>
