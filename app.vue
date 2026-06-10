<template>
  <div>
    <GeneralLoading />
    <NuxtLayout>
      <NuxtPage />
      <Toast position="bottom-center">
        <template #icon>
          <div class="icon-content"></div>
        </template>
      </Toast>
    </NuxtLayout>
  </div>
</template>
