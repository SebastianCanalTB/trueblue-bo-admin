<script lang="ts" setup>
const { t } = useI18n();
import { z } from "zod";
const route = useRoute();
const router = useRouter();
import { useField, useForm } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import { TypeValue, TotalUses, Status } from "~/interfaces/Enums.interface";
/* Store */
const cuponStore = useCuponStore();
const { getCouponById: couponId } = storeToRefs(cuponStore);
/* Variables */
const localePath = useLocalePath();
const currentStatus = ref("");

const typeValues = Object.entries(TypeValue).map(([key, value]) => ({
  key: t(`table.enums.typeValue.${key}`) || key,
  value,
}));
const optionTotalUses = Object.entries(TotalUses).map(([key, value]) => ({
  key: t(`table.enums.totalUses.${key}`) || key,
  value,
}));
const status = Object.entries(Status).map(([key, value]) => ({
  key: t(`table.enums.status.${key}`) || key,
  value,
}));
const listRoutes = computed(() => [
  {
    text: t("breadcrumb.discountCoupons"),
    url: localePath({ name: "discounts" }),
  },
  {
    text: t("breadcrumb.editCoupon"),
    url: route.fullPath,
  },
]);

const { handleSubmit, errors, meta, resetForm } = useForm({
  validationSchema: toTypedSchema(
    z.object({
      name: z
        .string({ message: `${t("rule.validation.requireForm")}` })
        .min(1, { message: `${t("rule.validation.requireForm")}` }),
      code: z
        .string({ message: `${t("rule.validation.requireForm")}` })
        .min(1, { message: `${t("rule.validation.requireForm")}` }),
      description: z
        .string({ message: `${t("rule.validation.requireForm")}` })
        .optional(),
      type: z
        .string({ message: `${t("rule.validation.requireForm")}` })
        .min(1, { message: `${t("rule.validation.requireForm")}` }),
      typeValue: z
        .number({ message: `${t("rule.validation.requireForm")}` })
        .min(1, { message: `${t("rule.validation.requireForm")}` }),
      totalUses: z
        .string({ message: `${t("rule.validation.requireForm")}` })
        .min(1, { message: `${t("rule.validation.requireForm")}` }),
      uses: z
        .number({ message: `${t("rule.validation.requireForm")}` })
        .nullable()
        .optional()
        .refine((val) => totalUses.value === "unlimited" || val >= 1, {
          message: `${t("rule.validation.requireForm")}`,
        }),
      startDate: z.date({ message: `${t("rule.validation.requireForm")}` }),
      endDate: z.date({ message: `${t("rule.validation.requireForm")}` }),
    })
  ),
});
const { value: name } = useField<string>("name");
const { value: code } = useField<string>("code");
const { value: description } = useField<string>("description");
const { value: type } = useField<string>("type");
const { value: typeValue } = useField<string>("typeValue");
const { value: totalUses } = useField<string>("totalUses");
const { value: uses } = useField<string>("uses");
const { value: startDate } = useField<Date>("startDate");
const { value: endDate } = useField<Date>("endDate");

const openHistory = ref(false);
/* Methods */
const resetValue = () => {
  typeValue.value = "";
};
const resetUses = () => {
  uses.value = null;
};
const getCoupon = async () => {
  useLoading(true);
  const response = await cuponStore.getDetailCoupon(route.params.id);
  currentStatus.value = response.data.status;
  useLoading(false);
};

const setInformation = () => {
  resetForm({
    values: {
      name: useSearchItemJson("name", couponId.value),
      code: useSearchItemJson("code", couponId.value),
      description: useSearchItemJson("description", couponId.value),
      type:
        useSearchItemJson("type", couponId.value) === "Porcentual"
          ? "percentage"
          : "value",
      typeValue: useSearchItemJson("valueType", couponId.value),
      totalUses:
        useSearchItemJson("totalUses", couponId.value) === "Ilimitado"
          ? "unlimited"
          : "limited",
      uses: useSearchItemJson("valueTotalUses", couponId.value),
      startDate: new Date(useSearchItemJson("startDate", couponId.value)),
      endDate: new Date(useSearchItemJson("endDate", couponId.value)),
    },
  });
};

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
const onSubmit = handleSubmit(async (values: any) => {
  useLoading(true);
  const sendData = {
    ...values,
    type: type.value === "percentage" ? "Porcentual" : "Valor",
    valueType: typeValue.value,
    totalUses: totalUses.value === "unlimited" ? "Ilimitado" : "Limitado",
    valueTotalUses: uses.value ? uses.value : null,
    discountType: "Cupon",
  };
  const response = await cuponStore.updateCoupon(sendData, route.params.id);
  if (response.status && response.code === 100) {
    useShowAlert({
      type: "success",
      message: response.message,
    });
    router.push(localePath({ name: "discounts" }));
  } else {
    useShowAlert({
      type: "error",
      message: response.message,
    });
  }
  useLoading(false);
});
const changeStatus = async ($event: Event) => {
  useLoading(true);
  const form = {
    status: String($event),
  };
  const response = await cuponStore.updateCoupon(form, route.params.id);
  if (response.status && response.code === 100) {
    useShowAlert({
      type: "success",
      message: response.message,
    });
    await getCoupon();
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
    await getCoupon();
    setInformation();
  });
});
</script>

<template>
  <div class="content-page">
    <GeneralBreadCrumb :routes="listRoutes" />
    <div class="full-content">
      <div class="container">
        <div class="flex flex-column gap-4">
          <p class="h3-primary">{{ t("coupons.edit.title") }}</p>
          <GeneralDetailStatus
            v-if="currentStatus"
            class="mb-3"
            :currentStatus="currentStatus"
            :options="status"
            @change-status="changeStatus"
          />

          <span class="general-input form">
            <label for="name">{{ t("form.couponsAndDiscount.name") }}</label>
            <InputText
              v-model="name"
              type="text"
              :placeholder="t('form.couponsAndDiscount.name')"
            />
            <GeneralInputError :error="errors['name']" />
          </span>
          <span class="general-textarea form">
            <div class="flex gap-2">
              <label for="description">{{
                t("form.couponsAndDiscount.description")
              }}</label>
              <span class="body-s-gray">{{
                t("form.couponsAndDiscount.optional")
              }}</span>
            </div>
            <Textarea
              v-model="description"
              style="resize: none"
              rows="4"
              maxlength="500"
              :placeholder="t('form.couponsAndDiscount.description')"
            />
            <div class="w-full flex justify-content-between">
              <GeneralInputError
                class="w-full"
                :error="errors['description']"
              />

              <span class="body-s-gray w-full flex justify-content-end">
                {{ description ? description.length : "0" }}/500</span
              >
            </div>
          </span>
          <span class="general-input form disabled-form">
            <label for="code">{{ t("form.couponsAndDiscount.code") }}</label>
            <InputText
              v-model="code"
              type="text"
              :placeholder="t('form.couponsAndDiscount.code')"
              :disabled="true"
            />
            <GeneralInputError :error="errors['code']" />
          </span>
          <div class="last-section">
            <div class="flex flex-column gap-3">
              <span class="general-radioButton form disabled">
                <label for="type">{{
                  t("form.couponsAndDiscount.type")
                }}</label>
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
                      :disabled="true"
                    />
                    <label :for="typeValue.key">{{ typeValue.key }}</label>
                  </div>
                </div>
              </span>
              <span class="general-input form-group disabled">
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
                    :disabled="true"
                  />
                  <InputGroupAddon>{{
                    type === "value" ? "COP" : "%"
                  }}</InputGroupAddon>
                </InputGroup>
                <GeneralInputError :error="errors['typeValue']" />
              </span>
            </div>
            <div class="flex flex-column gap-3">
              <span class="general-radioButton form disabled">
                <label for="type">{{
                  t("form.couponsAndDiscount.totalUses")
                }}</label>
                <div class="content">
                  <div
                    v-for="use in optionTotalUses"
                    :key="use.key"
                    class="flex items-center gap-2"
                  >
                    <RadioButton
                      v-model="totalUses"
                      :inputId="use.key"
                      name="uses"
                      :value="use.value"
                      @change="resetUses"
                      :invalid="errors['totalUses']"
                      :disabled="true"
                    />
                    <label :for="use.key">{{ use.key }}</label>
                  </div>
                </div>
              </span>
              <span
                class="general-input form disabled-form"
                :class="{ disabled: totalUses === 'unlimited' }"
              >
                <InputNumber
                  v-model="uses"
                  :placeholder="'-'"
                  fluid
                  :useGrouping="false"
                  :disabled="true"
                />
                <GeneralInputError :error="errors['uses']" />
              </span>
            </div>
            <span class="general-date form">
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
            <span class="general-date form">
              <label for="date">{{
                t("form.couponsAndDiscount.endDate")
              }}</label>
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
        </div>
        <span class="flex w-full justify-content-end mt-6 gap-4">
          <Button
            class="app-general-button app-btn-cancel"
            :label="t('button.cancel')"
            @click="router.push(localePath({ name: 'discounts' }))"
          />
          <Button
            type="submit"
            class="app-general-button app-btn-primary px-5"
            :label="t('button.save')"
            @click="onSubmit"
          />
        </span>
      </div>
      <div class="justify-content-start">
        <!--   <GeneralActivityHistory /> -->
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.full-content {
  width: 100%;
  display: flex;
  justify-content: space-between;
  margin-top: 42px;
}
.container {
  width: 100%;
  max-width: 700px;
  padding-left: 60px;
  margin: 0 auto 0 auto;
  .last-section {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 50px;
  }
}
</style>
