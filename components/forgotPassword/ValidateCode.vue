<script setup lang="ts">
/** props */
const props = defineProps(["user"]);
/** emits */
const emit = defineEmits(["change", "return"]);

/** variables */
const { t } = useI18n();
const code = ref("");
const time = ref(30);
const interval = ref();
const countdown = ref(30);
const wrongCode = ref(false);
const isCountdownFinished = ref(false);
let intervalId = null;
/** methods */
const handleOnComplete = async () => {
  if (code.value.length === 4) {
    const codeEnc = useEncrypt(code.value);
    const result = await useOnboardingStore().verifyCode({
      admin: props.user?.user,
      code: codeEnc.password,
      iv: codeEnc.iv,
      pushToken: "",
      platform: "backoffice",
      version: "1.0.0",
    });

    if (result.status && result.code === 100) {
      emit("change", { data: props.user, change: "changePassword" });
      setLoginUser({ user: null, ...result.data });
      useShowAlert({
        type: "success",
        message: result.message,
      });
    } else {
      useShowAlert({
        type: "error",
        message: result.message,
      });
    }
  }
};
const startCountdown = () => {
  countdown.value = 30;
  isCountdownFinished.value = false;
  intervalId = setInterval(() => {
    if (countdown.value > 0) {
      countdown.value--;
    } else {
      isCountdownFinished.value = true;
      clearInterval(intervalId);
    }
  }, 1000);
};
const sendCode = async () => {
  const result = await useOnboardingStore().sendCode({
    user: props.user?.user,
  });

  if (result.status && result.code === 100) {
    useShowAlert({
      type: "success",
      message: result.message,
    });
  } else {
    useShowAlert({
      type: "error",
      message: result.message,
    });
  }
  startCountdown();
};

onMounted(() => {
  startCountdown();
});
</script>
<template>
  <h1 class="h3-primary">
    {{ t("title.validateCode") }}
  </h1>

  <p class="body-m mt-3">
    {{ t("text.validateCode") }}
    <span class="color-p heading-pro-treble-regular"> {{ user?.user }}</span>
  </p>
  <InputOtp v-model="code" class="otp-input my-5" @change="handleOnComplete" />

  <p class="flex align-items-center gap-2">
    {{ $t("form.code.notRecieved") }}
    <template v-if="!isCountdownFinished">
      <p class="color-p">
        {{ " " + $t("form.code.segs", { data: countdown }) }}
      </p>
    </template>
    <template v-else>
      <p class="color-p cursor-pointer" @click="sendCode">
        {{ $t("form.code.resend") }}
      </p>
    </template>
  </p>
</template>
