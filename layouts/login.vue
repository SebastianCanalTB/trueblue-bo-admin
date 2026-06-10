<script setup lang="ts">
const localePath = useLocalePath();
</script>
<template>
  <div class="login-page">
    <div class="content-page">
      <nuxt-link class="logo-brand-login" :to="localePath('/')">
        <img
          width="130"
          height="22"
          src="/icons/login/ic_logo_login.svg"
          alt="logo"
        />
      </nuxt-link>
      <slot />
    </div>
  </div>
</template>
