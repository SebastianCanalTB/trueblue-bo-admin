<script setup lang="ts">
import { storeToRefs } from "pinia";
/** variables */
const { t } = useI18n();
const store = useOnboardingStore();
const router = useRouter();
const route = useRoute();
const localePath = useLocalePath();
const activeHoverMenu = ref(false);
const openLogout = ref(false);
const openUpdatePassword = ref(false);
const openEditProfile = ref(false);
const profileOptions = ref();
const onboardingStore = useOnboardingStore();
const { getProfileData: profileData } = storeToRefs(onboardingStore);
const menuProfileOptions = ref([
  {
    label: t("profile.menu.editProfile"),
    icon: "/icons/general/ic_edit_gray.svg",
    class: "edit-profile",
    action: "openEditProfile",
  },
  {
    label: t("profile.menu.changePassword"),
    icon: "/icons/general/ic_lock_fill.svg",
    class: "change-password",
    action: "openUpdatePassword",
  },
  {
    label: t("profile.menu.logOut"),
    icon: "/icons/general/ic_logout.svg",
    class: "logout",
    action: "openLogout",
  },
]);
const { getLoginUser: userData } = storeToRefs(store);

const allMenuItems = [
  {
    text: t("menu.plans"),
    icon: {
      active: "/icons/menu/ic_plans_active.svg",
      inactive: "/icons/menu/ic_plans.svg",
    },
    to: { name: "plans" },
    route: "/plans",
  },
  // {
  //   text: t("menu.client"),
  //   icon: {
  //     active: "/icons/menu/ic_client_active.svg",
  //     inactive: "/icons/menu/ic_client.svg",
  //   },
  //   to: { name: "clients" },
  // },
  {
    text: t("menu.order"),
    icon: {
      active: "/icons/menu/ic_order_active.svg",
      inactive: "/icons/menu/ic_order.svg",
    },
    to: { name: "orders" },
    route: "/orders",
  },
  {
    text: t("menu.users"),
    icon: {
      active: "/icons/menu/ic_users_active.svg",
      inactive: "/icons/menu/ic_users.svg",
    },
    to: { name: "users" },
    route: "/users",
  },
  {
    text: t("menu.products"),
    icon: {
      active: "/icons/menu/ic_product_active.svg",
      inactive: "/icons/menu/ic_product.svg",
    },
    to: { name: "products" },
    route: "/products",
  },
  {
    text: t("menu.shipping"),
    icon: {
      active: "/icons/menu/ic_shipping_active.svg",
      inactive: "/icons/menu/ic_shipping.svg",
    },
    to: { name: "shippingCosts" },
    route: "/shippingCosts",
  },
  {
    text: t("menu.discounts"),
    icon: {
      active: "/icons/menu/ic_coupons_active.svg",
      inactive: "/icons/menu/ic_coupons.svg",
    },
    to: { name: "discounts" },
    route: "/discounts",
  },
  {
    text: t("menu.ads"),
    icon: {
      active: "/icons/menu/ic_ads_active.svg",
      inactive: "/icons/menu/ic_ads.svg",
    },
    to: { name: "advertisements" },
    route: "/advertisements",
  },
  {
    text: t("menu.demand"),
    icon: {
      active: "/icons/menu/ic_demand_active.svg",
      inactive: "/icons/menu/ic_demand.svg",
    },
    to: { name: "demand" },
    route: "/demand",
  },
  {
    text: t("menu.faq"),
    icon: {
      active: "/icons/menu/ic_faq_active.svg",
      inactive: "/icons/menu/ic_faq.svg",
    },
    to: { name: "faq" },
    route: "/faq",
  },
  {
    text: t("menu.notifications"),
    icon: {
      active: "/icons/menu/ic_notification_active.svg",
      inactive: "/icons/menu/ic_notification.svg",
    },
    to: { name: "notifications" },
    route: "/notifications",
  },

  {
    text: t("menu.erp"),
    icon: {
      active: "/icons/menu/ic_erp_active.svg",
      inactive: "/icons/menu/ic_erp.svg",
    },
    to: { name: "ERP" },
    route: "/ERP",
  },
];
const allowedItemsForMarketing = [
  "plans",
  "orders",
  "products",
  "shippingCosts",
];
const items = computed(() => {
  if (userData.value?.role.id === 2) {
    return allMenuItems.filter((item) =>
      allowedItemsForMarketing.includes(item.to.name)
    );
  }
  return allMenuItems;
});
/**methods */
const onHover = () => {
  activeHoverMenu.value = true;
};
const onLeave = () => {
  activeHoverMenu.value = false;
};

const actualPage = ref("");

const toggle = async (event: Event) => {
  // await onboardingStore.getProfile();
  profileOptions.value.toggle(event);
};

const selectOption = (action: string) => {
  action === "openEditProfile" && (openEditProfile.value = true);
  action === "openUpdatePassword" && (openUpdatePassword.value = true);
  action === "openLogout" && (openLogout.value = true);
  profileOptions.value.hide();
};
const validateRouteRole = () => {
  if (items.value?.length > 0) {
    const excludesRoute = [localePath({ name: "profile" })];

    const pageRoute = items.value.find(
      (menu: object) =>
        actualPage.value === localePath(menu?.to) ||
        actualPage.value.startsWith(localePath(menu?.to) + "/")
    );

    if (!pageRoute) {
      // validate exclude path

      if (
        excludesRoute.find(
          (ex) =>
            ex === localePath(actualPage.value) ||
            ex.startsWith(localePath(actualPage.value) + "/")
        )
      ) {
        return true;
      }

      router.push(localePath(items.value[0].to));
      return false;
    }
  } else {
    return;
  }
};
onMounted(() => {
  nextTick(async () => {
    if (userData.value?.id) {
      actualPage.value = route.path;
      await onboardingStore.getProfile();
      validateRouteRole();
    } else {
      router.push(localePath({ name: "index" }));
    }
  });
});

watch(
  () => route.path,
  (newVal, oldVal) => {
    if (route && oldVal !== newVal) {
      actualPage.value = newVal;
    }
  }
);
</script>
<template>
  <div class="app-wraper">
    <div class="menu-aplication" :class="{ 'add-hover-menu': activeHoverMenu }">
      <aside
        class="menu-aplication-content"
        @mouseover="onHover"
        @mouseleave="onLeave"
      >
        <div class="menu-header">
          <div class="logo-menu">
            <img
              class="burgerMenu"
              src="/icons/menu/ic_burgerMenu.svg"
              alt="logo sidebar"
            />
            <div class="hidden-img">
              <img
                class="logo"
                src="public/icons/menu/trueBlueLogo.svg"
                alt=""
              />
            </div>
          </div>
        </div>
        <div class="menu-content">
          <nuxt-link
            v-for="(item, index) in items"
            :key="index"
            class="item-menu"
            :to="localePath(item.to)"
            :class="{
              'router-link-active': route.path.includes(localePath(item.to)),
            }"
          >
            <div class="item-menu-content">
              <img
                width="20"
                height="20"
                :src="
                  route.path.includes(localePath(item.to))
                    ? item.icon.active
                    : item.icon.inactive
                "
                :alt="item.text"
              />
              <span>{{ item.text }}</span>
            </div>
          </nuxt-link>
        </div>
      </aside>
    </div>

    <main class="main-application" :class="{ 'hover-menu': activeHoverMenu }">
      <nav class="nav-application">
        <GeneralLinkText />
        <div class="user-nav-section">
          <img src="/icons/form/ic_notification_fill.svg" alt="" />
          <Button
            class="app-general-button app-btn-transparent"
            @click="toggle"
          >
            <span class="user-name">{{
              useSearchItemJson("fullName", profileData)
            }}</span>
            <img
              src="/icons/form/ic_arrow_dropdown_nav.svg"
              alt="ic_arrow_dropdown_nav"
            />
          </Button>
        </div>
        <Popover ref="profileOptions">
          <div class="flex flex-column gap-4" style="width: 350px">
            <div>
              <div class="general-description">
                <p class="body-l-highlighted">
                  {{ useSearchItemJson("fullName", profileData) }}
                </p>
                <p class="body-m">
                  {{ useSearchItemJson("email", profileData) }}
                </p>
                <p class="body-m">
                  {{ t("form.profile.edit.role") }}:
                  {{ useSearchItemJson("role.name", profileData) }}
                </p>
              </div>
              <ul class="list-none p-0 m-0 flex flex-column">
                <li
                  v-for="option in menuProfileOptions"
                  :key="option.label"
                  class="options-menu"
                  @click="selectOption(option.action)"
                >
                  <img
                    :class="option.class"
                    :src="option.icon"
                    :alt="option.label"
                  />
                  <div>
                    <span class="body-m">{{ option.label }}</span>
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </Popover>
      </nav>
      <div class="content-application">
        <slot />
      </div>
    </main>
    <LayoutsLoginLogout v-if="openLogout" @closeModal="openLogout = false" />
    <LayoutsUpdatePassword
      v-if="openUpdatePassword"
      @closeModal="openUpdatePassword = false"
    />

    <LayoutsEditProfile
      v-if="openEditProfile"
      @closeModal="openEditProfile = false"
    />
  </div>
</template>
