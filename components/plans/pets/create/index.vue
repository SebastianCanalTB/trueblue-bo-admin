<script lang="ts" setup>
const { t } = useI18n();
import { useField, useForm } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import { z } from "zod";
import { Sex, Decision } from "~/interfaces/Enums.interface";
/* Emits */
const emit = defineEmits(["closeModal", "onSubmit"]);
const route = useRoute();
/* Store */
const petsStore = usePetsStore();
const plansStore = usePlans();
const {
  getListRaces: raceOptions,
  getBodyConditions: bodyOptions,
  getActiveLevel: activeOptions,
  getAllPortionsOptions: portionOptions,
} = storeToRefs(petsStore);

/* Variables */
const dialog = ref(true);
const buttonDecision = Object.entries(Decision).map(([key, value]) => ({
  key: t(`table.enums.decision.${key}`) || key,
  value,
}));
const buttonSex = Object.entries(Sex).map(([key, value]) => ({
  key: t(`table.enums.sex.${key}`) || key,
  value,
}));
const { handleSubmit, errors } = useForm({
  validationSchema: toTypedSchema(
    z
      .object({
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
        neutered: z.preprocess(
          (val) => (val === null ? "" : val),
          z
            .string({ message: t("rule.validation.option") })
            .min(1, { message: t("rule.validation.requireForm") })
        ),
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
        condition: z
          .number({ message: t("rule.validation.requireForm") })
          .min(1, { message: t("rule.validation.requireForm") }),
        portions: z.boolean({ message: t("rule.validation.requireForm") }),

        activityLevel: z
          .number({ message: t("rule.validation.requireForm") })
          .min(1, { message: t("rule.validation.requireForm") }),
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
      })
      .refine(
        (pet) => {
          return (pet.year && pet.year > 0) || (pet.month && pet.month > 0);
        },
        {
          message: t("rule.validation.multipleRequires"),
          path: ["year"],
        }
      )
  ),
});

const { value: name } = useField<string>("name");
const { value: breed } = useField<number>("breed");
const { value: sex } = useField<string>("sex");
const { value: year } = useField<number>("year");
const { value: month } = useField<number>("month");
const { value: weight } = useField<string>("weight");
const { value: neutered } = useField<string>("neutered");
const { value: portions } = useField<boolean>("portions");
const { value: condition } = useField<string>("condition");
const { value: activityLevel } = useField<string>("activityLevel");
/* Methods */

const onSubmit = handleSubmit(async (values: any) => {
  const sendData = {
    name: values.name,
    sex: values.sex === "male" ? "Macho" : "Hembra",
    age: values.year,
    month: values.month,
    currentWeight: +values.weight,
    bodyCondition: values.condition,
    sterilization: values.neutered === "yes" ? true : false,
    race: values.breed,
    petsActivity: values.activityLevel,
    isMixedFood: values.portions,
  };
  useLoading(true);
  const response = await plansStore.createPet(sendData, +route.params.id);
  useLoading(false);

  if (response.status && response.code === 100) {
    useShowAlert({
      type: "success",
      message: response.message,
    });
    emit("onSubmit");
    emit("closeModal");
  } else {
    useShowAlert({
      type: "error",
      message: response.message,
    });
  }
});

watch(
  () => dialog.value,
  (newVal: boolean) => {
    if (!newVal) {
      emit("closeModal");
    }
  }
);
</script>

<template>
  <Dialog
    :visible="dialog"
    modal
    style="width: 700px"
    class="general-dialog"
    :draggable="false"
  >
    <template #header>
      <p class="title">{{ t("form.addPet") }}</p>
    </template>
    <template #default>
      <div class="form-container">
        <span class="general-input form dialog">
          <label for="name">{{ t("form.pets.name") }}</label>
          <InputText
            v-model="name"
            type="text"
            :placeholder="t('form.pets.name')"
          />
          <GeneralInputError :error="errors['name']" />
        </span>
        <span class="general-dropdown form dialog">
          <label for="breed">{{ t("form.pets.breed") }}</label>
          <Select
            v-model="breed"
            optionValue="id"
            optionLabel="name"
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

          <GeneralInputError :error="errors['breed']" />
        </span>
        <span class="general-selectButton form">
          <label for="sex">{{ t("form.pets.sex") }}</label>
          <SelectButton
            v-model="sex"
            option-value="value"
            option-label="key"
            :options="[...buttonSex]"
            size="large"
          />
          <GeneralInputError :error="errors['sex']" />
        </span>
        <span class="general-input form-group dialog">
          <label for="age">{{ t("form.pets.age") }}</label>
          <div class="flex gap-3">
            <InputGroup>
              <InputNumber
                v-model="year"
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
                v-model="month"
                inputId="minmax"
                :min="0"
                :max="11"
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
            v-if="errors.year || errors.month"
            :error="errors[errors.year ? 'year' : 'month']"
          />
        </span>
        <span class="general-input form-group dialog">
          <label for="weight">{{ t("form.pets.weight") }}</label>
          <InputGroup>
            <InputMask
              v-model="weight"
              id="weight"
              :placeholder="t('form.pets.weight')"
              mask="99?99"
              slotChar=""
              :auto-clear="false"
            />
            <InputGroupAddon>{{
              t("form.pets.placeholder.kg")
            }}</InputGroupAddon>
          </InputGroup>
          <GeneralInputError :error="errors['weight']" />
        </span>
        <span class="general-selectButton form">
          <label for="neutered">{{ t("form.pets.neutered") }}</label>
          <SelectButton
            class="short"
            v-model="neutered"
            option-value="value"
            option-label="key"
            :options="[...buttonDecision]"
            size="large"
          />
          <GeneralInputError :error="errors['neutered']" />
        </span>
        <span class="general-dropdown form dialog">
          <label for="condition">{{ t("form.pets.condition") }}</label>
          <Select
            v-model="condition"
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

          <GeneralInputError :error="errors['condition']" />
        </span>
        <span class="general-dropdown form dialog">
          <label for="activityLevel">{{ t("form.pets.activityLevel") }}</label>
          <Select
            v-model="activityLevel"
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

          <GeneralInputError :error="errors['activityLevel']" />
        </span>
        <span class="general-dropdown form dialog">
          <label for="portions">{{ t("form.pets.mixedFood") }}</label>
          <Select
            v-model="portions"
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

          <GeneralInputError :error="errors['breed']" />
        </span>
      </div>
    </template>
    <template #footer>
      <span class="flex gap-4">
        <Button
          class="app-general-button app-btn-cancel"
          :label="t('button.cancel')"
          @click="emit('closeModal')"
        />
        <Button
          type="submit"
          class="app-general-button app-btn-primary px-5"
          :label="t('button.save')"
          @click="onSubmit"
        />
      </span>
    </template>
  </Dialog>
</template>

<style lang="scss" scoped>
.form-container {
  align-items: start;
  display: grid;
  gap: 30px 40px;
  grid-template-columns: repeat(2, 1fr);
  width: 100%;
  padding: 15px 20px;
}
</style>
