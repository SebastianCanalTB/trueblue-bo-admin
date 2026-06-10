<script setup lang="ts">
/** page meta */
definePageMeta({ layout: "login" });

/** variables */
const step = ref("email");
const data = ref({});
const router = useRouter();
const localePath = useLocalePath();
const { t } = useI18n();

/** methods */
const returnStep = () => {
  if (step.value === "email") {
    router.push(localePath({ name: "index" }));
  } else {
    step.value = "email";
  }
};

const change = (event: any) => {
  data.value = { ...event.data, ...data.value };
  step.value = event.change;
};

onMounted(() => {
  nextTick(() => {
    setLoginUser({ user: undefined, authToken: undefined });
  });
});
</script>
<template>
  <Card
    class="card-login"
    :style="{
      'max-width': step === 'validateCode' ? '370px' : '592px',
    }"
    :pt="{
      footer: {
        class: 'flex justify-content-end mt-5',
      },
    }"
  >
    <template #content>
      <Button
        class="app-general-button app-btn-back mb-4"
        style="max-width: 205px"
        :label="t('text.return')"
        icon="pi pi-arrow-left"
        @click="returnStep"
      />
      <ForgotPasswordFormEmail v-if="step === 'email'" @change="change" />
      <ForgotPasswordValidateCode
        v-if="step === 'validateCode'"
        :user="data"
        @return="returnStep"
        @change="change"
      />
      <ForgotPassword v-if="step === 'changePassword'" @return="returnStep" />
    </template>
  </Card>
</template>
