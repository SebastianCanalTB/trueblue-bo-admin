<script setup lang="ts">
const { t } = useI18n();

import { useField, useForm, useFieldArray } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import { z } from "zod";
import { Sex, Decision, Status } from "~/interfaces/Enums.interface";
/* emits */
const emit = defineEmits(["nextStep", "petDeleted"]);

/* stores*/
const plansStore = usePlans();
const { getListPets: petsList, getMyPlanDetail: planDetail } =
  storeToRefs(plansStore);
const petsStore = usePetsStore();
const {
  getListRaces: raceOptions,
  getBodyConditions: bodyOptions,
  getActiveLevel: activeOptions,
  getAllPortionsOptions: portionOptions,
} = storeToRefs(petsStore);
/* Variables */
const route = useRoute();
const petId = ref(0);
const openAllInactive = ref(false);
const openDelete = ref(false);
const router = useRouter();
const localePath = useLocalePath();
const buttonDecision = Object.entries(Decision).map(([key, value]) => ({
  key: t(`table.enums.decision.${key}`) || key,
  value,
}));
const buttonSex = Object.entries(Sex).map(([key, value]) => ({
  key: t(`table.enums.sex.${key}`) || key,
  value,
}));
const status = Object.entries(Status).map(([key, value]) => ({
  key: t(`table.enums.status.${key}`) || key,
  value,
}));
const { handleSubmit, errors, resetForm, values, setFieldValue } = useForm({
  validationSchema: toTypedSchema(
    z.object({
      pets: z
        .array(
          z
            .object({
              id: z.number().nullable().optional(),
              name: z
                .string({ message: t("rule.validation.requireForm") })
                .min(1, { message: t("rule.validation.requireForm") }),
              breed: z
                .number({ message: t("rule.validation.requireForm") })
                .min(1, { message: t("rule.validation.requireForm") }),
              sex: z.preprocess(
                (val) => (val === null ? "" : val),
                z
                  .string({ message: t("rule.validation.option") })
                  .min(1, { message: t("rule.validation.requireForm") })
              ),
              year: z
                .number({ message: t("rule.validation.require") })
                .min(0, { message: t("rule.validation.multipleRequires") })
                .nullable()
                .default(0),
              month: z
                .number({ message: t("rule.validation.require") })
                .min(0, { message: t("rule.validation.multipleRequires") })
                .max(11, { message: t("rule.validation.invalidMonth") }) // Mejor usar max en lugar de refine
                .nullable()
                .default(0),
              portions: z.boolean({
                message: t("rule.validation.requireForm"),
              }),
              weight: z
                .string({ message: t("rule.validation.requireForm") })
                .min(1, { message: t("rule.validation.requireForm") })
                .refine(
                  (value: any) => {
                    const parsedValue = parseFloat(value);
                    return !isNaN(parsedValue) && isFinite(parsedValue);
                  },
                  {
                    message: t("rule.validation.requireForm"),
                  }
                ),
              neutered: z.preprocess(
                (val) => (val === null ? "" : val),
                z
                  .string({ message: t("rule.validation.option") })
                  .min(1, { message: t("rule.validation.requireForm") })
              ),
              condition: z
                .number({ message: t("rule.validation.requireForm") })
                .min(1, { message: t("rule.validation.requireForm") }),
              activityLevel: z
                .number({ message: t("rule.validation.requireForm") })
                .min(1, { message: t("rule.validation.requireForm") }),
              status: z.string().optional().default("active"),
            })
            .refine(
              (pet) => {
                return (
                  (pet.year && pet.year > 0) || (pet.month && pet.month > 0)
                );
              },
              {
                message: t("rule.validation.multipleRequires"),
                path: ["year"],
              }
            )
        )
        .min(1, { message: t("rule.validation.requireForm") }),
    })
  ),
});

const { fields: pets, replace } = useFieldArray<any[]>("pets");
const setAllData = () => {
  if (!petsList.value || petsList.value.length === 0) {
    resetForm({
      values: {
        pets: [
          {
            name: "",
            breed: null,
            sex: "",
            year: 1,
            month: 0,
            weight: "",
            neutered: "",
            condition: null,
            activityLevel: null,
            status: "active",
            portions: false,
          },
        ],
      },
    });
    return;
  }

  const mappedPets = petsList.value.map((pet: any) => ({
    id: pet.id,
    name: pet.name || "",
    breed: pet.race?.id || "",
    sex: pet.sex === "Macho" ? "male" : "female" || "",
    year: pet.age ?? 0,
    month: pet.month ?? 0,
    weight: pet.currentWeight?.toString() || "",
    neutered: pet.sterilization === true ? "yes" : "no" || "",
    condition: pet.bodyCondition.id || "",
    activityLevel: pet.petsActivity.id || "",
    status: pet.status,
    portions: pet.isMixedFood,
  }));
  replace(mappedPets);

  resetForm({
    values: {
      pets: mappedPets,
    },
  });
};

const openPetCreate = ref(false);

const getSelectedProducts = () => {
  if (!petsList.value || petsList.value.length === 0) {
    return [];
  }

  return petsList.value.map((pet: any, petIndex: number) => {
    const availableProducts =
      pet.planDescriptions?.[0]?.descriptionProducts || [];

    const productIds = availableProducts
      .map((descProduct: any) => descProduct.products?.id)
      .filter(Boolean);

    return {
      petIndex: petIndex,
      availableProductIds: productIds,
    };
  });
};

const onSubmit = handleSubmit(async (values: any) => {
  useLoading(true);

  const selectedProducts = getSelectedProducts();

  const petsWithCalculations = await Promise.all(
    values.pets.map(async (pet: any, index: number) => {
      const formDataForCalculations = {
        age: pet.year ?? 0,
        month: pet.month ?? 0,
        currentWeight: +pet.weight,
        bodyCondition: pet.condition,
        sterilization: pet.neutered === "yes" ? true : false,
        petsActivity: pet.activityLevel,
        isMixedFood: pet.portions,
      };

      const formDataForProducts = {
        age: pet.year ?? 0,
      };

      const [calculationResult, foodRelatedResult] = await Promise.all([
        plansStore.getCalculation(formDataForCalculations),
        plansStore.getFoodRelatedToPet(formDataForProducts),
      ]);
      const packagesResponse = await plansStore.calculatePackages(
        +route.params.id,
        {
          petId: pet.id,
          gramage: calculationResult.data,
          frequency: planDetail.value?.plan?.frequency.id,
        }
      );
      const petProducts = selectedProducts.find((sp) => sp.petIndex === index);

      return {
        ...pet,
        calculations: {
          grammage: calculationResult.data,
          totalPackages: packagesResponse?.data?.numberOfPackages,
          price: packagesResponse?.data?.price,
        },
        foodRelated: foodRelatedResult.data,
        selectedProducts: petProducts?.availableProductIds || [],
      };
    })
  );

  const finalValues = {
    ...values,
    pets: petsWithCalculations,
    selectedProducts: selectedProducts,
  };

  emit("nextStep", finalValues);
  useLoading(false);

  return finalValues;
});
const removePet = (_id: any) => {
  petId.value = _id;
  openDelete.value = true;
};
const deletePet = async () => {
  useLoading(true);
  const response = await plansStore.deletePet(petId.value);
  useLoading(false);
  if (response.status && response.code === 100) {
    useShowAlert({
      type: "success",
      message: response.message,
    });
    emit("petDeleted");
    openDelete.value = false;
  } else {
    useShowAlert({
      type: "error",
      message: response.message,
    });
  }
};

const inactivePlan = async () => {
  const response = await plansStore.changePlanStatus(
    {
      status: "inactive",
    },
    route.params.id
  );
  if (response.status && response.code === 100) {
    useShowAlert({
      type: "success",
      message: response.message,
    });
    router.push(
      localePath({ name: "plans-id", params: { id: route.params.id } })
    );
  } else {
    useShowAlert({
      type: "error",
      message: response.message,
    });
  }
};
const allPetsInactive = computed(() => {
  if (!pets.value || pets.value.length === 0) return false;

  return pets.value.every((pet) => pet.value.status === "inactive");
});

const revertLastInactivePet = () => {
  if (!pets.value || pets.value.length === 0) return;

  for (let i = pets.value.length - 1; i >= 0; i--) {
    if (pets.value[i].value.status === "inactive") {
      setFieldValue(`pets[${i}].status`, "active");
      break;
    }
  }
};
watch(allPetsInactive, (newValue) => {
  openAllInactive.value = newValue;
});

defineExpose({
  onSubmit,
  setAllData,
});
</script>
<template>
  <div>
    <Accordion
      v-for="(pet, index) in pets"
      :key="`pet-${index}`"
      :value="index.toString()"
      class="general-accordion list mb-4"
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

      <AccordionPanel :value="index.toString()">
        <AccordionHeader>
          {{ pet.value.name || `${t("form.pets.pet")} ${index + 1}` }}
        </AccordionHeader>

        <div class="relative">
          <div class="container-options">
            <img
              class="cursor-pointer"
              src="public/icons/form/ic_delete_fill.svg"
              alt="ic_delete_fill"
              @click="removePet(pet.value.id)"
              v-if="pets.length > 1"
            />
            <GeneralDetailStatus
              :currentStatus="pet.value.status"
              :options="status"
              @changeStatus="pet.value.status = $event"
            />
          </div>
        </div>

        <AccordionContent>
          <div class="form-container">
            <span class="general-input form">
              <label :for="`name-${index}`">{{ t("form.pets.name") }}</label>
              <InputText
                v-model="pet.value.name"
                :id="`name-${index}`"
                type="text"
                :placeholder="t('form.pets.name')"
              />
              <GeneralInputError :error="errors[`pets[${index}].name`]" />
            </span>

            <span class="general-dropdown form">
              <label :for="`breed-${index}`">{{ t("form.pets.breed") }}</label>
              <Select
                v-model="pet.value.breed"
                :id="`breed-${index}`"
                optionValue="id"
                optionLabel="name"
                filter
                :options="raceOptions"
                :placeholder="t('form.pets.placeholder.select')"
              >
                <template #dropdownicon>
                  <img
                    class="icon-arrow"
                    src="/icons/form/ic_arrow.svg"
                    alt="ic_arrow"
                  />
                </template>
                <template #option="slotProps">
                  <div class="general">
                    {{ slotProps.option.name }}
                  </div>
                </template>
              </Select>
              <GeneralInputError :error="errors[`pets[${index}].breed`]" />
            </span>

            <span class="general-selectButton form">
              <label :for="`sex-${index}`">{{ t("form.pets.sex") }}</label>
              <SelectButton
                v-model="pet.value.sex"
                :id="`sex-${index}`"
                option-value="value"
                option-label="key"
                :options="[...buttonSex]"
                size="large"
              />
              <GeneralInputError :error="errors[`pets[${index}].sex`]" />
            </span>

            <span class="general-input form-group">
              <label :for="`age-${index}`">{{ t("form.pets.age") }}</label>
              <div class="flex gap-3">
                <InputGroup>
                  <InputNumber
                    v-model="pet.value.year"
                    :placeholder="'1'"
                    :useGrouping="false"
                    fluid
                  />
                  <InputGroupAddon>{{
                    t("form.pets.placeholder.years")
                  }}</InputGroupAddon>
                </InputGroup>
                <InputGroup>
                  <InputNumber
                    v-model="pet.value.month"
                    :min="0"
                    :max="11"
                    mask="9?9"
                    :placeholder="'11'"
                    :useGrouping="false"
                    fluid
                  />
                  <InputGroupAddon>{{
                    t("form.pets.placeholder.months")
                  }}</InputGroupAddon>
                </InputGroup>
              </div>
              <GeneralInputError
                v-if="
                  errors[`pets[${index}].year`] ||
                  errors[`pets[${index}].month`]
                "
                :error="
                  errors[`pets[${index}].year`] ||
                  errors[`pets[${index}].month`]
                "
              />
            </span>

            <span class="general-input form-group">
              <label :for="`weight-${index}`">{{
                t("form.pets.weight")
              }}</label>
              <InputGroup>
                <InputText
                  v-keyfilter.num
                  v-model="pet.value.weight"
                  :id="`weight-${index}`"
                  :placeholder="t('form.pets.weight')"
                  :maxlength="2"
                />
                <InputGroupAddon>{{
                  t("form.pets.placeholder.kg")
                }}</InputGroupAddon>
              </InputGroup>
              <GeneralInputError :error="errors[`pets[${index}].weight`]" />
            </span>

            <span class="general-selectButton form">
              <label :for="`neutered-${index}`">{{
                t("form.pets.neutered")
              }}</label>
              <SelectButton
                class="short"
                v-model="pet.value.neutered"
                :id="`neutered-${index}`"
                option-value="value"
                option-label="key"
                :options="[...buttonDecision]"
                size="large"
              />
              <GeneralInputError :error="errors[`pets[${index}].neutered`]" />
            </span>

            <span class="general-dropdown form">
              <label :for="`condition-${index}`">{{
                t("form.pets.condition")
              }}</label>
              <Select
                v-model="pet.value.condition"
                :id="`condition-${index}`"
                optionValue="id"
                optionLabel="bodyCondition"
                :options="bodyOptions"
                :placeholder="t('form.pets.placeholder.select')"
              >
                <template #dropdownicon>
                  <img
                    class="icon-arrow"
                    src="/icons/form/ic_arrow.svg"
                    alt="ic_arrow"
                  />
                </template>
              </Select>
              <GeneralInputError :error="errors[`pets[${index}].condition`]" />
            </span>

            <span class="general-dropdown form">
              <label :for="`activityLevel-${index}`">{{
                t("form.pets.activityLevel")
              }}</label>
              <Select
                v-model="pet.value.activityLevel"
                :id="`activityLevel-${index}`"
                optionValue="id"
                optionLabel="title"
                :options="activeOptions"
                :placeholder="t('form.pets.placeholder.select')"
              >
                <template #dropdownicon>
                  <img
                    class="icon-arrow"
                    src="/icons/form/ic_arrow.svg"
                    alt="ic_arrow"
                  />
                </template>
              </Select>
              <GeneralInputError
                :error="errors[`pets[${index}].activityLevel`]"
              />
            </span>
            <span class="general-dropdown form">
              <label for="portions">{{ t("form.pets.mixedFood") }}</label>
              <Select
                v-model="pet.value.portions"
                :id="`portion-${index}`"
                optionValue="value"
                optionLabel="name"
                :options="portionOptions"
                :placeholder="t('form.pets.placeholder.select')"
              >
                <template #dropdownicon>
                  <img
                    class="icon-arrow"
                    src="/icons/form/ic_arrow.svg"
                    alt="ic_arrow"
                  />
                </template>
                <template #option="slotProps">
                  <div class="general">
                    {{ slotProps.option.name }}
                  </div>
                </template>
              </Select>

              <GeneralInputError :error="errors[`pets[${index}].portions`]" />
            </span>
          </div>
        </AccordionContent>
      </AccordionPanel>
    </Accordion>
  </div>

  <div class="w-full flex justify-content-end mt-3">
    <span class="flex gap-1 align-items-center">
      <Button
        class="app-general-button app-btn-secondary"
        @click="openPetCreate = true"
      >
        <i class="pi pi-plus" style="color: #003b71"></i>
        {{ t("plan.editPets.addPet") }}
      </Button>
    </span>
  </div>
  <GeneralDialog
    v-if="openDelete"
    @close-modal="openDelete = false"
    @on-submit="deletePet"
    :title="t('plan.editPets.deletePet.title')"
    :description="t('plan.editPets.deletePet.description')"
    :button-text="t('button.delete')"
    :width="'480px'"
  />
  <GeneralDialog
    v-if="openAllInactive"
    @close-modal="(revertLastInactivePet(), (openAllInactive = false))"
    @on-submit="inactivePlan"
    :title="t('plan.editPets.inactiveAllPets.title')"
    :description="t('plan.editPets.inactiveAllPets.description')"
    :button-text="t('button.inactive')"
    :width="'480px'"
  />
  <PlansPetsCreate
    v-if="openPetCreate"
    @close-modal="openPetCreate = false"
    @on-submit="emit('petDeleted')"
  />
</template>
<style scoped lang="scss">
.form-container {
  align-items: start;
  display: grid;
  gap: 30px 40px;
  grid-template-columns: repeat(2, 1fr);
  margin-top: 30px;
  width: 100%;
}
.container-options {
  bottom: 17px;
  display: flex;
  gap: 22px;
  justify-content: end;
  position: absolute;
  right: 55px;
  width: fit-content;
}
</style>
