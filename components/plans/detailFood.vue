<script lang="ts" setup>
const { t } = useI18n();
/* Emits */
const emit = defineEmits(["closeDrawer"]);
/* Variables */
const drawer = ref(true);
/* Methods */
watch(
  () => drawer.value,
  (newVal: boolean) => {
    if (!newVal) {
      drawer.value = false;
      setTimeout(() => {
        emit("closeDrawer");
      }, 150);
    }
  }
);
</script>

<template>
  <Drawer
    v-model:visible="drawer"
    position="right"
    class="general-drawer activity-history"
  >
    <template #header> Salmón N' Pumpkin</template>
    <template #closeicon>
      <i class="pi pi-times" style="font-size: 18px"></i>
    </template>
    <template #default>
      <div class="content-drawer-food-detail">
        <span class="label-texts">Ingredientes</span>
        <p>
          Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do
          eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad
          minim veniam, quis nostrud exercitation ullamco laboris nisi ut
          aliquip ex ea commodo consequat.
        </p>
      </div>
      <div class="content-drawer-food-detail">
        <span class="label-texts">Información nutricional</span>
        <div class="protein">
          <p>Proteina</p>
          <p>min 9%</p>
        </div>
        <div class="protein">
          <p>Proteina</p>
          <p>min 9%</p>
        </div>
        <p>
          Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam
          nonumy eirmod tempor, sed diam nonumy eirmod tempor.Lorem ipsum dolor
          sit amet, consetetur sadipscing elitr, sed diam nonumy eirmod tempor,
          sed diam nonumy eirmod tempor.
        </p>
      </div>
    </template>
  </Drawer>
</template>
<style lang="scss" scoped>
.content-drawer-food-detail {
  p {
    font-family: "heading-pro-treble-book";
    font-size: $font-size-15;
    line-height: 24px;
    font-style: normal;
    font-weight: normal;
    color: $color-25282b;
  }
  .label-texts {
    font-family: "heading-pro-treble-bold";
    font-style: normal;
    font-weight: 600;
    font-size: $font-size-16;
    line-height: 24px;
    letter-spacing: 0;
    color: $color-25282b;
  }
  .protein {
    display: flex;
    justify-content: space-between;
    width: 70%;
    border-bottom: 1px solid rgba(#707070, 0.3);
    p {
      margin: 11px 0;
    }
  }
}
</style>
