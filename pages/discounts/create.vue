<script lang="ts" setup>
import { useField, useForm } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import { TypeValue } from "~/interfaces/Enums.interface";
const { t } = useI18n();
import { z } from "zod";
const route = useRoute();
const router = useRouter();
const localePath = useLocalePath();
/* Store */
const discountStore = useDiscountStore();
/* List */
const typeValues = Object.entries(TypeValue).map(([key, value]) => ({
  key: t(`table.enums.typeValue.${key}`) || key,
  value,
}));

const listRoutes = computed(() => [
  {
    text: t("breadcrumb.orderDiscount"),
    url: localePath({ name: "discounts", query: { tab: "1" } }),
  },
  {
    text: t("breadcrumb.newDiscount"),
    url: route.fullPath,
  },
]);
/* Variables */
const { handleSubmit, errors, meta } = useForm({
  validationSchema: toTypedSchema(
    z.object({
      applicableOrder: z
        .number({ message: `${t("rule.validation.requireForm")}` })
        .min(1, { message: `${t("rule.validation.requireForm")}` }),
      type: z
        .string({ message: `${t("rule.validation.requireForm")}` })
        .min(1, { message: `${t("rule.validation.requireForm")}` }),
      typeValue: z
        .number({ message: `${t("rule.validation.requireForm")}` })
        .min(1, { message: `${t("rule.validation.zero")}` }),
      startDate: z.date({ message: `${t("rule.validation.requireForm")}` }),
      endDate: z.date({ message: `${t("rule.validation.requireForm")}` }),
      description: z
        .string({ message: `${t("rule.validation.requireForm")}` })
        .min(1, { message: `${t("rule.validation.requireForm")}` }),
    })
  ),
});
const { value: applicableOrder } = useField<number>("applicableOrder");
const { value: type } = useField<string>("type");
const { value: description } = useField<string>("description");
const { value: typeValue } = useField<number>("typeValue");
const { value: startDate } = useField<string>("startDate");
const { value: endDate } = useField<string>("endDate");

const typeValueRules = computed(() => {
  let useGrouping = true;
  let max;
  let prefix;
  let inputId;
  let fractionDigits;
  if (type.value === "percentage") {
    useGrouping = false;
    max = 100;
  } else if (type.value === "value") {
    useGrouping = true;
    prefix = "$ ";
    inputId = "locale-user";
    fractionDigits = 2;
  }
  return {
    useGrouping,
    max,
    prefix,
    inputId,
    fractionDigits,
  };
});
/* Methods */
const resetValue = () => {
  typeValue.value = 0;
};
const onSubmit = handleSubmit(async (values: any) => {
  useLoading(true);
  const sendData = {
    ...values,
    type: type.value === "percentage" ? "Porcentual" : "Valor",
    valueType: typeValue.value,
    discountType: "Descuento",
    applicableOrderNumber: applicableOrder.value,
  };
  const response = await discountStore.createDiscount(sendData);
  if (response.status && response.code === 100) {
    useShowAlert({
      type: "success",
      message: response.message,
    });
    router.push(localePath({ name: "discounts", query: { tab: "1" } }));
  } else {
    useShowAlert({
      type: "error",
      message: response.message,
    });
  }
  useLoading(false);
});
</script>

<template>
  <div class="content-page">
    <GeneralBreadCrumb :routes="listRoutes" />
    <div class="container">
      <p class="h3-primary mb-5">{{ t("discount.title") }}</p>
      <div class="flex flex-column gap-4">
        <span class="general-input form">
          <label for="code">{{
            t("form.couponsAndDiscount.applicableOrder")
          }}</label>
          <InputNumber
            v-model="applicableOrder"
            inputId="withoutgrouping"
            :useGrouping="false"
            placeholder="0"
            fluid
          />

          <GeneralInputError :error="errors['applicableOrder']" />
        </span>
        <div class="flex flex-column gap-3" style="width: 48%">
          <span class="general-radioButton form">
            <label for="type">{{ t("form.couponsAndDiscount.type") }}</label>
            <div class="content">
              <div
                v-for="typeValue in typeValues"
                :key="typeValue.key"
                class="flex items-center gap-2"
              >
                <RadioButton
                  v-model="type"
                  :inputId="typeValue.key"
                  name="dynamic"
                  :value="typeValue.value"
                  @change="resetValue"
                  :invalid="errors['type']"
                />
                <label :for="typeValue.key">{{ typeValue.key }}</label>
              </div>
            </div>
          </span>
          <span class="general-input form-group">
            <InputGroup>
              <InputNumber
                v-model="typeValue"
                :placeholder="'1'"
                fluid
                :useGrouping="typeValueRules.useGrouping"
                :max="typeValueRules.max"
                :inputId="typeValueRules.inputId"
                :prefix="typeValueRules.prefix"
                :minFractionDigits="typeValueRules.fractionDigits"
              />
              <InputGroupAddon>{{
                type === "value" ? "COP" : "%"
              }}</InputGroupAddon>
            </InputGroup>
            <GeneralInputError
              v-if="meta.touched"
              :error="errors['typeValue']"
            />
          </span>
        </div>
        <div class="flex w-full gap-5">
          <span class="general-date form w-full">
            <label for="date">{{
              t("form.couponsAndDiscount.startDate")
            }}</label>
            <span class="general-date filter">
              <DatePicker
                v-model="startDate"
                :placeholder="t('form.couponsAndDiscount.startDate')"
                id="datepicker-12h"
                dateFormat="dd/mm/yy"
                showIcon
                fluid
                showTime
                :maxDate="endDate"
                hourFormat="12"
                iconDisplay="input"
              >
                <template #inputicon="slotProps">
                  <img
                    class="icon-arrow"
                    src="/icons/form/ic_calendar_fill.svg"
                    alt="ic_calendar"
                    @click="slotProps.clickCallback"
                  />
                </template>
              </DatePicker>
              <GeneralInputError :error="errors['startDate']" />
            </span>
          </span>
          <span class="general-date form w-full">
            <label for="date">{{ t("form.couponsAndDiscount.endDate") }}</label>
            <span class="general-date filter">
              <DatePicker
                v-model="endDate"
                :placeholder="t('form.couponsAndDiscount.endDate')"
                id="datepicker-12h"
                dateFormat="dd/mm/yy"
                showIcon
                fluid
                showTime
                :minDate="startDate"
                hourFormat="12"
                iconDisplay="input"
              >
                <template #inputicon="slotProps">
                  <img
                    class="icon-arrow"
                    src="/icons/form/ic_calendar_fill.svg"
                    alt="ic_calendar"
                    @click="slotProps.clickCallback"
                  />
                </template>
              </DatePicker>
              <GeneralInputError :error="errors['endDate']" />
            </span>
          </span>
        </div>
        <span class="general-textarea form">
          <label for="description">{{
            t("form.couponsAndDiscount.description")
          }}</label>
          <Textarea
            v-model="description"
            style="resize: none"
            rows="4"
            maxlength="500"
            :placeholder="t('form.couponsAndDiscount.description')"
          />
          <div class="w-full flex justify-content-between">
            <GeneralInputError class="w-full" :error="errors['description']" />

            <span class="body-s-gray w-full flex justify-content-end">
              {{ description ? description.length : "0" }}/500</span
            >
          </div>
        </span>
      </div>

      <span class="flex w-full justify-content-end mt-5 gap-4">
        <Button
          class="app-general-button app-btn-cancel"
          :label="t('button.cancel')"
          @click="
            router.push(localePath({ name: 'discounts', query: { tab: '1' } }))
          "
        />
        <Button
          type="submit"
          class="app-general-button app-btn-primary px-5"
          :label="t('button.save')"
          @click="onSubmit"
        />
      </span>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.container {
  width: 100%;
  max-width: 700px;
  margin: 55px auto 0 auto;
}
</style>
