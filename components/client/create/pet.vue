<script lang="ts" setup>
const { t } = useI18n();
import { useField, useForm } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import { z } from "zod";
import { Sex, Decision } from "~/interfaces/Enums.interface";
import { InputNumber, InputText } from "primevue";
/* Emits */
const emit = defineEmits(["changeStep"]);

/* stores */
const petsStore = usePetsStore();

const {
  getListRaces: races,
  getActiveLevel: activeOptions,
  getBodyConditions: bodyOptions,
  getAllPortionsOptions: portionOptions,
} = storeToRefs(petsStore);
/* Variables */
const buttonDecision = Object.entries(Decision).map(([key, value]) => ({
  key: t(`table.enums.decision.${key}`) || key,
  value,
}));
const buttonSex = Object.entries(Sex).map(([key, value]) => ({
  key: t(`table.enums.sex.${key}`) || key,
  value,
}));
const { handleSubmit, errors, meta, resetForm } = useForm({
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
          .min(1, { message: t("rule.validation.requireForm") }),
        condition: z
          .number({ message: t("rule.validation.requireForm") })
          .min(1, { message: t("rule.validation.requireForm") }),
        activityLevel: z
          .number({ message: t("rule.validation.requireForm") })
          .min(1, { message: t("rule.validation.requireForm") }),
        year: z
          .number({ message: t("rule.validation.require") })
          .min(0, { message: t("rule.validation.multipleRequires") })
          .nullable()
          .default(0),
        portions: z.boolean({ message: t("rule.validation.requireForm") }),
        month: z
          .number({ message: t("rule.validation.require") })
          .min(0, { message: t("rule.validation.multipleRequires") })
          .nullable()
          .default(0)
          .refine(
            (value) => {
              const number = value;
              if (number > 11) {
                return false;
              } else {
                return true;
              }
            },
            { message: t("rule.validation.require") }
          ),
      })
      .refine(
        (data) => {
          const yearsNumber = parseInt(data.year, 10);
          const monthsNumber = parseInt(data.month, 10);
          return yearsNumber > 0 || monthsNumber > 0;
        },
        {
          message: t("rule.validation.multipleRequires"),
          path: ["year", "month"],
        }
      )
  ),
});

const { value: name } = useField<string>("name");
const { value: breed } = useField<number>("breed");
const { value: sex } = useField<string>("sex");
const { value: year } = useField<number>("year");
const { value: month } = useField<number>("month");
const { value: portions } = useField<boolean>("portions");
const { value: weight } = useField<string>("weight");
const { value: neutered } = useField<string>("neutered");
const { value: condition } = useField<string>("condition");
const { value: activityLevel } = useField<string>("activityLevel");
/* Methods */
const onSubmit = handleSubmit(async (values: any) => {
  emit("changeStep", 2, values);
});
const editPet = (_data: {}) => {
  resetForm({
    values: {
      name: _data.name,
      breed: _data.breed,
      sex: _data.sex,
      year: _data.year,
      month: _data.month,
      weight: _data.weight,
      neutered: _data.neutered,
      condition: _data.condition,
      activityLevel: _data.activityLevel,
      portions: _data.portions,
    },
  });
};
defineExpose({
  resetForm,
  editPet,
});
</script>

<template>
  <form form @submit.prevent="onSubmit">
    <div class="form-container">
      <span class="general-input form">
        <label for="name">{{ t("form.pets.name") }}</label>
        <InputText
          v-keyfilter="/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/"
          v-model="name"
          type="text"
          :placeholder="t('form.pets.name')"
        />
        <GeneralInputError :error="errors['name']" />
      </span>
      <span class="general-dropdown form">
        <label for="breed">{{ t("form.pets.breed") }}</label>
        <Select
          v-model="breed"
          optionValue="id"
          optionLabel="name"
          :options="races"
          filter
          autoFilterFocus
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
      <span class="general-input form-group">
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
      <span class="general-input form-group">
        <label for="weight">{{ t("form.pets.weight") }}</label>
        <InputGroup>
          <InputText
            v-keyfilter.num
            v-model="weight"
            id="weight"
            :maxlength="2"
            :placeholder="t('form.pets.weight')"
          />
          <InputGroupAddon>{{ t("form.pets.placeholder.kg") }}</InputGroupAddon>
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
      <span class="general-dropdown form">
        <label for="condition">{{ t("form.pets.condition") }}</label>
        <Select
          v-model="condition"
          optionValue="id"
          optionLabel="bodyCondition"
          :placeholder="t('form.pets.placeholder.select')"
          :options="bodyOptions"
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
      <span class="general-dropdown form">
        <label for="activityLevel">{{ t("form.pets.activityLevel") }}</label>
        <Select
          v-model="activityLevel"
          optionValue="id"
          optionLabel="title"
          :placeholder="t('form.pets.placeholder.select')"
          :options="activeOptions"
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
      <span class="general-dropdown form">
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
    <span class="flex w-full gap-4 justify-content-end mt-6">
      <Button
        class="app-general-button app-btn-cancel"
        :label="t('button.previous')"
        @click="emit('changeStep', 0)"
      />
      <Button
        type="submit"
        class="app-general-button px-5"
        :class="meta.valid ? 'app-btn-primary' : 'app-btn-disabled'"
        :label="t('button.next')"
        :disabled="!meta.valid"
      />
    </span>
  </form>
</template>

<style lang="scss" scoped>
.form-container {
  align-items: start;
  display: grid;
  gap: 45px;
  grid-template-columns: repeat(2, 1fr);
  width: 100%;
  padding: 15px 20px;
}
</style>
