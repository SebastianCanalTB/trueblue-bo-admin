<script setup lang="ts">
import { useField, useForm } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import { z } from "zod";

/* Emits */
const emit = defineEmits(["changeStep", "addPet", "delete", "edit"]);

/* Props */

const props = defineProps({
  planData: {
    type: Object,
    required: true,
  },
});
/* Variables */
const { t } = useI18n();
const router = useRouter();
const localePath = useLocalePath();
const openPanels = ref([]);
const referralDiscountValue = ref();
const referralApplied = ref(false);
const cuponApplied = ref(false);
const referralDiscountAmount = ref(0);
const cuponDiscount = ref();
const couponDiscountAmount = ref(0);
const activeDiscountType = ref(null);
/* stores */

const planStore = usePlans();
const orderStore = useOrderStore();

const {
  getSummaryData: summary,
  getListDocumentTypes: documents,
  getAllHolyDays: holyDates,
} = storeToRefs(planStore);
const { getCities: cities } = storeToRefs(orderStore);
const setPanelRef = (el, index) => {
  if (el) {
    openPanels.value[index] = el;
  }
};
const openMenu = (event, index) => {
  if (openPanels.value[index]) {
    openPanels.value[index].toggle(event);
  }
};
/* Variables */
const { handleSubmit, errors, meta, resetForm } = useForm({
  validationSchema: toTypedSchema(
    z.object({
      deliveryDate: z.date({
        message: t("rule.validation.requireForm"),
      }),
      couponCode: z.string().optional().nullable(),
    }),
  ),
});
const { value: deliveryDate } = useField<Date>("deliveryDate");
const { value: couponCode } = useField<string>("couponCode");

const deleteOrder = (index) => {
  if (openPanels.value[index]) {
    openPanels.value[index].hide();
  }
  emit("delete", index);
};
const editOrder = (index) => {
  openPanels.value[index].hide();
  emit("edit", index);
};
const onSubmit = handleSubmit(async (values: any) => {
  console.log(values);
  emit("changeStep", 4, {
    couponCodeId:
      activeDiscountType.value === "cupon" ? cuponDiscount?.value?.id : "",
    referralCode:
      activeDiscountType.value === "referral"
        ? referralDiscountValue?.value?.id
        : "",
    ...values,
  });
});

const applyDiscountCode = async (code) => {
  useLoading(true);
  try {
    const response = await planStore.getReferralOrDiscountInfo({ code });

    if (response.status && response.code === 100) {
      const subtotal = summary?.value?.subtotal || 0;
      const currentDiscountAmount = summary?.value?.discount || 0;

      const getDiscountInfo = (data) => {
        if (data.referral) {
          const settings = data.referral.settingsUser;
          return {
            type: "referral",
            discountType: settings.type,
            discountValue: settings.value,
            data: data,
          };
        } else if (data.cupons) {
          return {
            type: "cupon",
            discountType: data.cupons.type,
            discountValue: data.cupons.valueType,
            data: data,
          };
        }
        return null;
      };

      const discountInfo = getDiscountInfo(response.data);

      if (!discountInfo) {
        useShowAlert({
          type: "error",
          message: "Tipo de código no reconocido",
        });
        return;
      }

      const calculatedDiscountAmount =
        discountInfo.discountType === "Porcentual"
          ? subtotal * (discountInfo.discountValue / 100)
          : discountInfo.discountValue;

      if (calculatedDiscountAmount > currentDiscountAmount) {
        useShowAlert({
          type: "success",
          message: response.message,
        });

        if (discountInfo.type === "referral") {
          referralDiscountValue.value = discountInfo.data.referral;
          referralDiscountAmount.value = calculatedDiscountAmount;
          activeDiscountType.value = "referral";
          cuponApplied.value = true;
          getDeliveryResume("referral");
        } else {
          cuponDiscount.value = discountInfo.data.cupons;
          couponDiscountAmount.value = calculatedDiscountAmount;
          activeDiscountType.value = "cupon";
          cuponApplied.value = true;
          getDeliveryResume("cupon");
        }
      } else {
        const message =
          discountInfo.type === "referral"
            ? "Tu código de referido no ofrece un mejor descuento"
            : "Tu cupón no ofrece un mejor descuento";

        useShowAlert({
          type: "error",
          message: `${message}. `,
        });
      }
    } else {
      useShowAlert({
        type: "error",
        message: response.message,
      });
    }
  } catch (error) {
    useShowAlert({
      type: "error",
      message: "Error al validar el código",
    });
  }

  useLoading(false);
};
const getDeliveryResume = async (_type?: string) => {
  try {
    const pets = props.planData.pets.map((petItem) => ({
      grams: petItem.idealPlan.grams,
      pet: petItem.petData.name,
      products: petItem.idealPlan.protein,
    }));

    const firstValidPet = props.planData.pets.find(
      (petItem) => petItem.idealPlan,
    );
    const frequency = firstValidPet?.idealPlan?.frequency || 1;

    await planStore.getPurchaseValues({
      planId: null,
      frequency: frequency,
      pets: pets,
      cuponId:
        _type === "cupon" ? cuponDiscount.value?.id || null : null || null,
      referralCodeId:
        _type === "referral"
          ? referralDiscountValue.value?.id || null
          : null || null,
    });
  } catch (error) {
    console.error("Error al obtener valores de compra:", error);
  }
};
const clearDiscountCode = () => {
  cuponApplied.value = false;
  referralDiscountValue.value = null;
  cuponDiscount.value = null;
  referralDiscountAmount.value = 0;
  couponDiscountAmount.value = 0;
  couponCode.value = "";

  getDeliveryResume();

  useShowAlert({
    type: "success",
    message: "Código de descuento removido",
  });
};

/* Methods */
const editInformation = () => {
  router.push(
    localePath({
      name: "plans-create",
      query: { edit: "true" },
    }),
  );
  emit("changeStep", 0);
};
</script>
<template>
  <section class="container">
    <div class="full-content">
      <div class="flex flex-column gap-2 mb-5">
        <span class="flex gap-3 align-items-center">
          <p class="body-l-highlighted">
            1. {{ t("plan.editPlan.clientInformation") }}
          </p>
          <img
            class="icon-arrow cursor-pointer"
            src="/icons/general/ic_edit_gray.svg"
            alt="ic_edit"
            @click="editInformation()"
          />
        </span>

        <div class="container-information">
          <span class="flex flex-column gap-2">
            <p class="body-s-highlighted">
              {{ t("plan.editPlan.fullname") }}
            </p>
            <p class="body-m">{{ planData.userData.name }}</p>
          </span>
          <span class="flex flex-column gap-2">
            <p class="body-s-highlighted">{{ t("plan.editPlan.email") }}</p>
            <p class="body-m">{{ planData.userData.email }}</p>
          </span>
          <span class="flex flex-column gap-2">
            <p class="body-s-highlighted">{{ t("plan.editPlan.phone") }}</p>
            <p class="body-m">+57 {{ planData.userData.phone }}</p>
          </span>
          <span class="flex flex-column gap-2">
            <p class="body-s-highlighted">{{ t("plan.editPlan.type") }}</p>
            <p class="body-m">
              {{ t(`table.enums.persontype.${planData.userData.personType}`) }}
            </p>
          </span>
          <span class="flex flex-column gap-2">
            <p class="body-s-highlighted">
              {{ t("plan.editPlan.document") }}
            </p>
            <p class="body-m">
              {{
                documents.find((c) => c.id === planData.userData.documentType)
                  ?.alias
              }}
              {{ planData.userData.document }}
            </p>
          </span>
        </div>
      </div>
      <div class="flex flex-column gap-2">
        <div class="flex flex-column gap-2">
          <span class="flex gap-3 align-items-center">
            <p class="body-l-highlighted">
              2. {{ t("plan.editPlan.shippingInformation") }}
            </p>
            <img
              class="icon-arrow cursor-pointer"
              src="/icons/general/ic_edit_gray.svg"
              alt="ic_edit"
              @click="editInformation()"
            />
          </span>
          <div class="container-information">
            <span class="flex flex-column gap-2">
              <p class="body-s-highlighted">{{ t("plan.editPlan.city") }}</p>
              <p class="body-m">
                {{
                  cities.find((c) => c.id === planData.userData.municipality)
                    ?.name
                }}
              </p>
            </span>
            <span class="flex flex-column gap-2">
              <p class="body-s-highlighted">{{ t("plan.editPlan.address") }}</p>
              <p class="body-m">
                {{
                  planData.userData.shippingAddress
                    ? splitText(planData.userData.shippingAddress)
                    : ""
                }}
              </p>
            </span>
            <span class="flex flex-column gap-2">
              <p class="body-s-highlighted">
                {{ t("plan.editPlan.complement") }}
              </p>
              <p class="body-m">{{ planData.userData.complement }}</p>
            </span>
          </div>
        </div>
      </div>
    </div>
    <div class="flex w-full gap-4 justify-content-end mt-5">
      <Button
        class="app-general-button app-btn-cancel"
        :label="t('button.previous')"
        @click="emit('changeStep', 2)"
      />
      <Button
        type="submit"
        class="app-general-button px-5 app-btn-primary"
        :label="t('button.save')"
        @click="onSubmit()"
      />
    </div>
  </section>
  <section class="general-summary pb-4">
    <div class="w-full">
      <p class="body-l-highlighted px-6">{{ t("orderSummary.title") }}</p>
      <div
        v-for="(item, index) in summary.pets"
        :key="index"
        class="item-summary"
      >
        <div class="flex justify-content-between my-4 px-6 w-full">
          <span class="w-full">
            <div class="pet-container">
              <p class="pet-name">{{ item.pet }}</p>
              <i
                v-if="summary.pets.length > 1"
                class="pi pi-ellipsis-h"
                style="cursor: pointer"
                @click="openMenu($event, index)"
              ></i>
              <OverlayPanel
                class="menu-summary"
                :ref="(el) => setPanelRef(el, index)"
                appendTo="body"
              >
                <div class="menu">
                  <span @click="deleteOrder(index)">
                    {{ $t("plan.panel.delete") }}
                  </span>
                  <span @click="editOrder(index)">
                    {{ $t("plan.panel.edit") }}
                  </span>
                </div>
              </OverlayPanel>
            </div>
            <div class="flex justify-content-between w-full align-items-center">
              <p class="freq">{{ summary.frequency }} de comida</p>
              <p class="body-s-highlighted">
                {{ useFormatPrice(item.price) }}
              </p>
            </div>
            <div class="flex flex-column w-full">
              <p v-for="(product, i) in item.products" :key="i" class="body-m">
                {{ product.amount }} {{ product.name }}
              </p>
              <div
                class="flex w-full justify-content-between align-items-center"
              >
                <p class="freq">Caja de bienvenida</p>
                <p class="body-s-highlighted">Gratis</p>
              </div>
            </div>
          </span>
        </div>
      </div>
      <div class="add-pet">
        <Button
          class="app-general-button app-btn-add-pet"
          icon="pi pi-plus"
          iconPos="left"
          type="button"
          :label="t('button.addPet')"
          @click="emit('addPet')"
        >
        </Button>
      </div>
      <div class="w-full flex flex-column gap-2 px-6 my-4">
        <p class="body-m-highlighted mb-3">
          {{ t("orderSummary.coupon") }}
        </p>
        <span class="general-input form-group btn">
          <label for="coupon" style="margin-right: auto"
            >Cupón de descuento</label
          >
          <InputGroup v-if="!cuponApplied" iconPosition="right">
            <IconField class="w-full">
              <InputText
                v-model="couponCode"
                :placeholder="t('orderSummary.code')"
              />
              <InputIcon>
                <Button
                  class="app-general-button app-btn-input h-full px-3"
                  :label="t('button.apply')"
                  @click="applyDiscountCode(couponCode)"
              /></InputIcon>
            </IconField>
          </InputGroup>
          <div
            v-else
            class="flex gap-3 mt-2 align-items-center justify-content-between w-full"
          >
            <span
              class="pet-name flex align-items-center"
              style="font-size: 14px"
            >
              <img
                :src="
                  referralDiscountValue
                    ? '/icons/plans/ic_users.svg'
                    : '/icons/plans/ic_cupon.svg'
                "
                :alt="referralDiscountValue ? 'referral' : 'cupon'"
                class="mr-3"
              />
              {{
                referralDiscountValue?.code || cuponDiscount?.code || couponCode
              }}
            </span>
            <div class="flex align-items-center gap-3">
              <p>
                -
                <template v-if="referralDiscountValue">
                  {{
                    referralDiscountValue.settingsUser.type === "Valor"
                      ? useFormatPrice(referralDiscountValue.settingsUser.value)
                      : referralDiscountValue.settingsUser.value + "%"
                  }}
                </template>
                <template v-else-if="cuponDiscount">
                  {{
                    cuponDiscount.type === "Valor"
                      ? useFormatPrice(cuponDiscount.valueType)
                      : cuponDiscount.valueType + "%"
                  }}
                </template>
              </p>
              <i
                class="pi pi-times"
                style="cursor: pointer; color: #003b71"
                @click="clearDiscountCode()"
              ></i>
            </div>
          </div>
        </span>
      </div>
      <hr />
      <div class="w-full flex flex-column gap-2 px-6 mt-4">
        <div class="flex justify-content-between">
          <p class="body-m">{{ t("orderSummary.subtotal") }}</p>
          <p class="body-m">{{ useFormatPrice(summary.subtotal) }}</p>
        </div>
        <div class="flex justify-content-between">
          <p class="body-m">{{ t("orderSummary.discount") }}</p>
          <p class="body-m">{{ useFormatPrice(summary.discount) }}</p>
        </div>
        <div class="flex justify-content-between">
          <p class="body-m">{{ t("orderSummary.iva") }}</p>
          <p class="body-m">{{ useFormatPrice(summary.iva) }}</p>
        </div>

        <div class="flex justify-content-between">
          <p class="body-m">{{ t("orderSummary.shipping") }}</p>
          <p class="body-m">
            {{
              calculateTotalWithDelivery(
                cities.find((c) => c.id === planData.userData.municipality)
                  ?.shippingCost[0],
                summary,
                "delivery",
              )
            }}
          </p>
        </div>
        <hr class="total" />
        <div class="flex justify-content-between">
          <p class="body-m-highlighted">{{ t("orderSummary.total") }}</p>
          <p class="body-m-highlighted">
            {{
              useFormatPrice(
                calculateTotalWithDelivery(
                  cities.find((c) => c.id === planData.userData.municipality)
                    ?.shippingCost[0],
                  summary,
                  "price",
                ),
              )
            }}
          </p>
        </div>
        <div class="flex justify-content-between">
          <p>Frecuencia</p>
          <p>{{ summary.frequency }}</p>
        </div>
        <span class="general-date form summary">
          <label for="date"> {{ t("form.deliveryDate") }}</label>
          <DatePicker
            v-model="deliveryDate"
            placeholder="DD/MM/AAAA"
            dateFormat="dd/mm/yy"
            :minDate="new Date()"
            :disabledDates="[
              new Date(),
              ...holyDates.map((t) => {
                const [year, month, day] = t.dates.split('-');
                return new Date(
                  parseInt(year),
                  parseInt(month) - 1,
                  parseInt(day),
                );
              }),
            ]"
            showIcon
            fluid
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
          <GeneralInputError :error="errors['deliveryDate']" />
        </span>
      </div>
    </div>
  </section>
</template>

<style lang="scss" scoped>
.container {
  margin-right: 390px;
  .full-content {
    width: 100%;
    max-width: 900px;
    margin: 0 auto;
  }
  .container-information {
    background-color: $color-white;
    border-radius: 12px;
    display: grid;
    gap: 25px;
    padding: 20px 24px;
    grid-template-columns: repeat(2, 1fr);
    .item {
      grid-column: span 2;
    }
  }
}
</style>
