<script setup="" lang="ts">
// variables
const route = useRoute();
const localePath = useLocalePath();
const { t } = useI18n();
const title = ref("");
const routePath = ref([]);

watch(
  () => route.fullPath,
  (newVal: string) => {
    validatePage(newVal);
    // routePath.value = validatePage(newVal)
  }
);

onMounted(() => {
  nextTick(() => {
    routePath.value = validatePage(route.fullPath);
  });
});

/** methods */
const validatePage = (_page: string) => {
  let route = [];

  if (_page.includes("plans")) {
    route = [
      {
        text: t("menu.plans"),
        class: "principal-title",
        goTo: { name: "plans" },
      },
    ];
    title.value = t("menu.plans");
  } else if (_page.includes("orders")) {
    route = [
      {
        text: t("menu.order"),
        class: "principal-title",
        goTo: { name: "orders" },
      },
    ];
    title.value = t("menu.order");
  } else if (_page.includes("clients")) {
    route = [
      {
        text: t("menu.client"),
        class: "principal-title",
        goTo: { name: "clients" },
      },
    ];
    title.value = t("menu.client");
  } else if (_page.includes("users")) {
    route = [
      {
        text: t("menu.users"),
        class: "principal-title",
        goTo: { name: "users" },
      },
    ];
    title.value = t("menu.users");
  } else if (_page.includes("products")) {
    route = [
      {
        text: t("menu.products"),
        class: "principal-title",
        goTo: { name: "products" },
      },
    ];
    title.value = t("menu.products");
  } else if (_page.includes("shippingCosts")) {
    route = [
      {
        text: t("menu.shipping"),
        class: "principal-title",
        goTo: { name: "shippingCosts" },
      },
    ];
    title.value = t("menu.shipping");
  } else if (_page.includes("discounts")) {
    route = [
      {
        text: t("menu.discounts"),
        class: "principal-title",
        goTo: { name: "discounts" },
      },
    ];
    title.value = t("menu.discounts");
  } else if (_page.includes("demand")) {
    route = [
      {
        text: t("menu.demandPlanning"),
        class: "principal-title",
        goTo: { name: "demand" },
      },
    ];
    title.value = t("menu.demandPlanning");
  } else if (_page.includes("advertisements")) {
    route = [
      {
        text: t("menu.ads"),
        class: "principal-title",
        goTo: { name: "advertisements" },
      },
    ];
    title.value = t("menu.ads");
  } else if (_page.includes("faq")) {
    route = [
      {
        text: t("menu.faq"),
        class: "principal-title",
        goTo: { name: "faq" },
      },
    ];
    title.value = t("menu.ads");
  } else if (_page.includes("notifications")) {
    route = [
      {
        text: t("menu.notifications"),
        class: "principal-title",
        goTo: { name: "notifications" },
      },
    ];
    title.value = t("menu.ads");
  } else if (_page.includes("ERP")) {
    route = [
      {
        text: t("menu.erp"),
        class: "principal-title",
        goTo: { name: "ERP" },
      },
    ];
    title.value = t("menu.erp");
  }

  // ? Sección por defecto
  else {
    route = [
      {
        text: t("menu.notFound"),
        class: "principal-title",
        goTo: "",
      },
    ];
    title.value = t("menu.notFound");
  }

  return route;
};

watch(
  () => route.fullPath,
  (newVal) => {
    routePath.value = validatePage(newVal);
  }
);
</script>
<template>
  <div>
    <h1 v-show="routePath.length > 0" class="breadcrumb-page">
      <nuxt-link
        v-for="(item, index) in routePath"
        :key="index"
        :class="{ title: true, [item.class]: true }"
        :to="localePath(item.goTo)"
      >
        <span class="h6-primary">{{ item.text }}</span>
        <span v-if="index + 1 < routePath.length" class="p-mr-3 div-icon" />
      </nuxt-link>
    </h1>
  </div>
</template>
<style lang="scss">
.breadcrumb-page {
  a {
    text-decoration: none !important;
  }
}
</style>
