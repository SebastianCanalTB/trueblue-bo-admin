<script lang="ts" setup>
const { t } = useI18n();
const router = useRouter();
const route = useRoute();
/* Variables */
const openTab = ref(route.query.tab ? route.query.tab : "0");
/* Methods */
watch(openTab, (newTab) => {
  router.replace({
    query: { ...route.query, tab: newTab },
  });
});
</script>

<template>
  <div>
    <Tabs v-model:value="openTab" class="general-tabs summary my-5">
      <TabList>
        <div class="flex" style="margin-left: 140px">
          <div class="item-tab table">
            <Tab value="0">{{ $t("banners.bannerTitle") }}</Tab>
            <hr class="tab-division" />
          </div>
          <div class="item-tab table">
            <Tab value="1">{{ $t("banners.emegenteMessages") }}</Tab>
            <hr class="tab-division" />
          </div>
        </div>
      </TabList>
      <TabPanels>
        <TabPanel value="0">
          <BannersList v-if="!route.query.tab || route.query.tab === '0'" />
        </TabPanel>
        <TabPanel value="1">
          <BannersEmergentMessage v-if="route.query.tab === '1'" />
        </TabPanel>
      </TabPanels>
    </Tabs>
  </div>
</template>

<style lang="scss" scoped></style>
