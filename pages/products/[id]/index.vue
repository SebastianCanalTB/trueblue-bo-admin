<script setup lang="ts">
import { Status } from "~/interfaces/Enums.interface";
const productsStore = useProductsStore();
const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const localePath = useLocalePath();

const openTab = ref(route.query.tab?.toString() || "0");
const productName = ref("");
const historyRefProduct = ref();

const refGeneralInformation = ref();
const refReferences = ref();
const refNutritionalInformation = ref();
const { getOneDetailProdcut: product } = storeToRefs(productsStore);
const currentStatus = ref("");
const data = ref({
  generalInformation: {},
  references: {},
  nutritionalInformation: {},
});
const isLoading = ref(true);
/* Valores computados */
const listRoutes = computed(() => [
  {
    text: t("breadcrumb.products"),
    url: localePath({ name: "products" }),
  },
  {
    text: t("breadcrumb.id") + route.params.id,
    url: route.fullPath,
  },
]);

const status = computed(() =>
  Object.entries(Status).map(([key, value]) => ({
    key: t(`table.enums.status.${key}`) || key,
    value,
  }))
);
const changeStatus = async () => {
  useLoading(true);
  const response = await productsStore.changeProductStatus(route.params.id);
  if (response.status && response.code === 100) {
    useShowAlert({
      type: "success",
      message: response.message,
    });
    await getOneProductDetail();
  } else {
    useShowAlert({
      type: "error",
      message: response.message,
    });
  }
  useLoading(false);
};
const productDetail = computed(() => {
  let information = {
    id: product.value.id,
    generalInformation: {
      img: product.value.imageProduct,
      name: product.value.name,
      description: product.value.description,
      complementaryImage: product.value.complementaryImage,
      amount: product.value["amount(gr)"],
      petCategory: product.value.typePet,
    },
    references: product.value.references,
    nutritionalInformation: {
      id: product.value.nutritionalInformation.id,
      img: product.value.nutritionalInformation.imageNutritional,
      name: product.value.name,
      ingredients: product.value.nutritionalInformation.ingredients,
      nutritionalInformation: product.value.nutritionalInformation.attributes,
      additionalDescription:
        product.value.nutritionalInformation.additionalDescription,
    },
  };
  return information;
});

const STEPS = {
  GENERAL: "0",
  REFERENCES: "1",
  NUTRITIONAL: "2",
};
const getOneProductDetail = async () => {
  isLoading.value = true;
  useLoading(true);
  const response = await productsStore.getOneProduct(route.params.id);
  if (response.status && response.code === 100) {
    currentStatus.value = response.data.status;
  } else {
    currentStatus.value = "inactive";
  }
  useLoading(false);
  isLoading.value = false;
  historyRefProduct.value.getLog();
};
/* Métodos */

const nextStep = async (eventData: any) => {
  switch (openTab.value) {
    case STEPS.GENERAL:
      data.value.generalInformation = eventData;
      productName.value = eventData.name;
      openTab.value = STEPS.NUTRITIONAL;
      break;
    case STEPS.REFERENCES:
      data.value.references = eventData;
      openTab.value = STEPS.NUTRITIONAL;
      break;
    case STEPS.NUTRITIONAL:
      data.value.nutritionalInformation = eventData;
      submitData();
      break;
  }
  historyRefProduct.value.getLog();
};

const previousStep = () => {
  switch (openTab.value) {
    case STEPS.REFERENCES:
      openTab.value = STEPS.GENERAL;
      break;
    case STEPS.NUTRITIONAL:
      openTab.value = STEPS.GENERAL;
      break;
    case STEPS.GENERAL:
    default:
      router.push(localePath({ name: "products" }));
      break;
  }
};

const validatePage = () => {
  const validationMap = {
    [STEPS.GENERAL]: () => refGeneralInformation.value?.onSubmit(),
    [STEPS.REFERENCES]: () => refReferences.value?.onSubmit(),
    [STEPS.NUTRITIONAL]: () => {
      refNutritionalInformation.value?.onSubmit();
    },
  };

  validationMap[openTab.value]?.();
};

const submitData = () => {
  console.log("Finished products edition, data:", data.value);
  router.push(localePath({ name: "products" }));
};

watch(openTab, (newTab) => {
  router.replace({
    query: { ...route.query, tab: newTab },
  });
});
onMounted(() => {
  nextTick(async () => {
    await getOneProductDetail();
  });
});
</script>

<template>
  <div class="full-content">
    <GeneralBreadCrumb :routes="listRoutes" />
    <section
      class="flex justify-content-between align-content-center my-5 xl:mx-5 mx-2"
    >
      <div class="mt-4">
        <span class="flex align-content-center mb-1 pb-0 gap-3">
          <h2 class="h3-primary">
            {{ `${t("products.detail.title")} ${route.params.id}` }}
          </h2>
        </span>

        <GeneralDetailStatus
          v-if="currentStatus"
          class="mt-2"
          :currentStatus="currentStatus"
          :options="status"
          @change-status="changeStatus"
        />
      </div>
      <GeneralActivityHistory ref="historyRefProduct" />
    </section>
    <section v-if="!isLoading">
      <Tabs
        v-if="currentStatus === 'active'"
        v-model:value="openTab"
        class="general-tabs summary product"
      >
        <TabList>
          <div class="ml-5 flex">
            <div class="item-tab">
              <Tab :value="STEPS.GENERAL">
                {{ t("products.new.stepper.generalInformation") }}
              </Tab>
              <hr class="tab-division" />
            </div>
            <!-- <div class="item-tab">
              <Tab :value="STEPS.REFERENCES">
                {{ t("products.new.stepper.references") }}
              </Tab>
              <hr class="tab-division" />
            </div> -->
            <div class="item-tab">
              <Tab :value="STEPS.NUTRITIONAL">
                {{ t("products.new.stepper.nutritionalInformation") }}
              </Tab>
              <hr class="tab-division" />
            </div>
          </div>
        </TabList>
        <TabPanels>
          <TabPanel :value="STEPS.GENERAL">
            <ProductsCreateGeneralInformation
              ref="refGeneralInformation"
              :productInformation="productDetail.generalInformation"
              @nextStep="nextStep"
              @previous-step="previousStep"
            />
          </TabPanel>
          <!-- <TabPanel :value="STEPS.REFERENCES">
            <ProductsCreateReference
              ref="refReferences"
              :productInformation="productDetail.references"
              @nextStep="nextStep"
              @previous-step="previousStep"
            />
          </TabPanel> -->
          <TabPanel :value="STEPS.NUTRITIONAL">
            <ProductsCreateNutritionalInformation
              :productName="productDetail.generalInformation.name"
              :productInformation="productDetail.nutritionalInformation"
              ref="refNutritionalInformation"
              @nextStep="nextStep"
              @previous-step="previousStep"
            />
          </TabPanel>
        </TabPanels>
      </Tabs>
      <div
        v-else
        class="flex flex-column gap-3 justify-content-center align-items-center"
      >
        <img
          src="/icons/form/ic_infoCircle_line.svg"
          alt="ic_infoCircle_line"
        />
        <p class="body-s-gray text-center" style="width: 295px">
          {{
            t(
              "Debes activar el producto para editar la información del producto y que sea visible para los usuarios."
            )
          }}
        </p>
      </div>
    </section>
  </div>
</template>
<style lang="scss" scoped>
.full-content {
  padding: 35px 0 0 40px;
}
</style>
