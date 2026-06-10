<script setup lang="ts">
const { t } = useI18n();
import { useField, useForm } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import { z } from "zod";
import { Frequency } from "~/interfaces/Enums.interface";
/* Emits */
const emit = defineEmits(["changeStep"]);
/*Store */
const plansStore = usePlans();
const {
  getFrequencyList: frequencyOptions,
  getProductsForPet: products,
  getGrammage: grammage,
} = storeToRefs(plansStore);

/* Variables */
const foodDetail = ref(false);
const { handleSubmit, errors, meta, resetField, resetForm } = useForm({
  validationSchema: toTypedSchema(
    z.object({
      frequency: z
        .number({ message: t("rule.validation.option") })
        .min(1, { message: t("rule.validation.requireForm") }),
      grams: z.number({ message: t("rule.validation.requireForm") }).optional(),
      protein: z
        .array(z.number({ message: t("rule.validation.requireForm") }))
        .min(1, { message: t("rule.validation.checkboxProtein") }),
    })
  ),
});
const { value: frequency } = useField<number>("frequency");
const { value: grams, setValue: setGrams } = useField<number>("grams");
const { value: protein } = useField<any>("protein");

/* Methods */
const onSubmit = handleSubmit(async (values: any) => {
  emit("changeStep", 3, values);
});
const resetFormForReset = () => {
  resetField("protein");
};

const editData = (_data: {}) => {
  resetForm({
    values: {
      frequency: _data.frequency,
      protein: _data.protein,
    },
  });
};
defineExpose({
  onSubmit,
  resetFormForReset,
  editData,
});

watch(
  () => grammage.value,
  (newVal) => {
    if (newVal) {
      setGrams(newVal);
    }
  }
);
</script>

<template>
  <form form @submit.prevent="onSubmit">
    <div class="flex gap-7">
      <span class="general-selectButton form">
        <label for="frequency">{{ t("plan.editPets.frequency") }}</label>
        <SelectButton
          v-model="frequency"
          option-value="id"
          option-label="name"
          :options="frequencyOptions"
          size="large"
        />
        <GeneralInputError :error="errors['frequency']" />
      </span>
      <span class="general-input form-group" style="width: 310px">
        <label for="quantity">{{ t("plan.editPets.quantity") }}</label>
        <InputGroup>
          <InputNumber
            v-model="grams"
            :placeholder="'00'"
            :useGrouping="false"
            disabled
            fluid
          />
          <InputGroupAddon>{{
            t("plan.editPets.gramsPerDay")
          }}</InputGroupAddon>
        </InputGroup>
        <GeneralInputError :error="errors['grams']" />
      </span>
    </div>
    <p class="body-m-highlighted mb-3 mt-5">
      {{ t("plan.editPets.protein") }}
    </p>
    <span v-for="(item, index) in products" :key="item.id" class="card">
      <div class="option">
        <Checkbox
          v-model="protein"
          :value="item.id"
          :inputId="`protein-${item.id}`"
        />
      </div>
      <div class="general-information">
        <img :src="item.imageProduct" :alt="item.name" />
        <div class="flex flex-column justify-content-center">
          <p class="body-m-highlighted">{{ item.name }}</p>
          <p class="body-s-black">
            {{ item.description
            }}<span class="detail" @click="foodDetail = true">{{
              t("plan.editPets.viewDetail")
            }}</span>
          </p>
        </div>
      </div>
    </span>
    <div class="flex flex-column w-full justify-content-end align-items-end">
      <!-- <p class="body-m-highlighted my-4">$50.000 / Mensual</p> -->
      <div class="flex gap-4">
        <Button
          class="app-general-button app-btn-cancel"
          :label="t('button.previous')"
          @click="emit('changeStep', 1)"
        />
        <Button
          type="submit"
          class="app-general-button px-5"
          :class="meta.valid ? 'app-btn-primary' : 'app-btn-disabled'"
          :label="t('button.next')"
          :disabled="!meta.valid"
        />
      </div>
    </div>
  </form>
</template>
<style lang="scss" scoped>
.total {
  font-family: "heading-pro-treble-bold";
  font-style: normal;
  font-weight: bold;
  font-size: $font-size-18;
  line-height: 24px;
  letter-spacing: 0;
  color: $color-25282b;
}
</style>
