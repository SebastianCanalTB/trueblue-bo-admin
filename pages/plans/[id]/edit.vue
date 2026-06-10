<script setup lang="ts">
import { useField, useForm } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import { z } from "zod";
/* Variables */
const plansStore = usePlans();
const {
  getFrequencyList: frequencyOptions,
  getMyPlanDetail: plan,
  getListPets: petsList,
  getSummaryData: summary,
} = storeToRefs(plansStore);
const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const localePath = useLocalePath();
const isLoading = ref(true);
const openEditShipping = ref(false);
const listRoutes = computed(() => [
  {
    text: t("breadcrumb.plans"),
    url: localePath({ name: "plans" }),
  },
  {
    text: t("breadcrumb.id") + route.params.id,
    url: localePath({ name: "plans-id", params: { id: route.params.id } }),
  },
  {
    text: t("breadcrumb.planEdit"),
    url: route.fullPath,
  },
]);

const { handleSubmit, errors, resetForm } = useForm({
  validationSchema: toTypedSchema(
    z.object({
      frequency: z.preprocess(
        (val) => (val === null ? "" : val),
        z
          .number({ message: t("rule.validation.option") })
          .min(1, { message: t("rule.validation.requireForm") })
      ),
    })
  ),
});
const { value: frequency } = useField<string>("frequency");
const transformPetsData = (pets, frequency, summary) => {
  return pets.map((pet) => {
    const petSummary = summary.pets.find(
      (summaryPet) => summaryPet.pet === pet.name
    );

    return {
      id: pet.id,
      name: pet.name,
      sex: pet.sex,
      age: pet.age,
      month: pet.month,
      currentWeight: parseFloat(pet.currentWeight),
      sterilization: pet.sterilization,
      raceId: pet.race.id,
      bodyConditionId: pet.bodyCondition.id,
      petsActivityId: pet.petsActivity.id,
      status: pet.status,
      frequency: frequency,
      grammage: petSummary?.grams || pet.calculations?.grammage || "",
      code: "",
      products:
        petSummary?.products?.map((product) => ({
          id: product.id,
          numberOfPackages: product.amount,
        })) || [],
      checkout: {
        addressId: useSearchItemJson("plan.address.id", plan.value),
      },
    };
  });
};
/* Methods */
const onSubmit = handleSubmit(async (values: any) => {
  useLoading(true);
  const formData = ref({
    frequencyId: values.frequency,
  });

  const finalData = transformPetsData(
    petsList.value,
    values.frequency,
    summary.value
  );
  const responsePlan = await plansStore.updateAllPets(
    +route.params.id,
    finalData
  );
  const response = await plansStore.changePlanFrequency(
    formData.value,
    route.params.id
  );
  if (responsePlan.status && responsePlan.code === 100) {
    useShowAlert({ type: "success", message: responsePlan.message });
    await plansStore.getPlanDetail(route.params.id);
    router.push(
      localePath({ name: "plans-id", params: { id: route.params.id } })
    );
  } else {
    useShowAlert({ type: "error", message: responsePlan.message });
  }
  useLoading(false);
});
const getData = async () => {
  useLoading(true);
  isLoading.value = true;
  await plansStore.getPlanDetail(route.params.id);

  await plansStore.getFrecuencies();
  resetForm({
    values: {
      frequency: plan?.value?.plan?.frequency.id,
    },
  });
  getPurchaseValue();
  isLoading.value = false;
  useLoading(false);
};
const getPurchaseValue = async () => {
  const dataForCalculation = {
    cuponId: "",
    referralCodeId: "",
    planId: route.params.id,
    frequency: frequency.value,
    pets:
      petsList.value
        ?.filter((petItem) => petItem.status === "active")
        ?.map((petItem, index) => {
          const products =
            petItem.planDescriptions[0]?.descriptionProducts?.map(
              (pd) => pd.products.id
            ) || [];

          if (products.length === 0) {
            return null;
          }

          return {
            grams: parseInt(
              petItem?.planDescriptions[0]?.idealPortion.match(/\d+/)?.[0] ||
                "0"
            ),
            pet: petItem.name,
            products: products,
          };
        })
        .filter((pet) => pet !== null) || [],
  };

  await plansStore.getPurchaseValues(dataForCalculation);
};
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
    getData();
    router.push(
      localePath({ name: "plans-id", params: { id: route.params.id } })
    );
    openEditShipping.value = false;
  } else {
    useShowAlert({
      type: "error",
      message: response.message,
    });
  }
  useLoading(false);
};
onMounted(() => {
  nextTick(async () => {
    router.push(
      localePath({ name: "plans-id", params: { id: route.params.id } })
    );
    // await plansStore.getPetsFromPlanDetail(route.params.id);

    // getData();
  });
});
</script>

<template>
  <div v-if="!isLoading" class="content-page">
    <GeneralBreadCrumb :routes="listRoutes" />
    <section class="container">
      <div class="content">
        <p class="general-title">{{ t("plan.editPlan.title") }}</p>
        <div class="my-5 flex flex-column gap-5">
          <!-- <div class="flex flex-column gap-3">
            <p class="body-l-highlighted">
              1. {{ t("plan.editPlan.frequency") }}
            </p>
            <span class="general-selectButton">
              <SelectButton
                v-model="frequency"
                option-value="id"
                option-label="name"
                :options="frequencyOptions"
                size="large"
                @value-change="getPurchaseValue()"
              />
              <GeneralInputError :error="errors['frequency']" />
            </span>
          </div> -->
          <div class="flex flex-column gap-2">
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
                  +57 {{ useSearchItemJson("plan.user.phone", plan) }}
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
                <p class="body-s-highlighted">
                  {{ t("plan.editPlan.address") }}
                </p>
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
        <!-- <div class="flex justify-content-end gap-4">
          <Button
            class="app-general-button app-btn-cancel"
            :label="t('button.cancel')"
            @click="
              router.push(
                localePath({
                  name: 'plans-id',
                  params: { id: route.params.id },
                })
              )
            "
          />
          <Button
            type="submit"
            class="app-general-button app-btn-primary px-5"
            :label="'Editar plan'"
            @click="onSubmit"
          />
        </div> -->
      </div>
    </section>
    <GeneralPlanSummary
      :orderDetail="summary"
      :city="useSearchItemJson('plan.address.cities.id', plan)"
    />
  </div>

  <GeneralUpdateAddrss
    v-if="openEditShipping"
    :data="plan.plan.address"
    @closeModal="openEditShipping = false"
    @onSubmit="updateAddress"
  />
</template>

<style scoped lang="scss">
.container {
  margin-right: 470px;
  .content {
    width: 100%;
    margin: 40px auto 0 80px;
  }
  .container-information {
    background-color: $color-white;
    border-radius: 12px;
    display: grid;
    gap: 25px;
    padding: 20px 24px;
    grid-template-columns: repeat(3, 1fr);
  }
}
</style>
