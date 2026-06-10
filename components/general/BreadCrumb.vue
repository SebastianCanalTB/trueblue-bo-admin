<script setup lang="ts">
import type { ItemRoute } from '~/interface/item-route.interface'

export interface Props {
  routes: ItemRoute[]
}

withDefaults(defineProps<Props>(), {
  routes: () => [],
})
</script>

<template>
  <div>
    <ul>
      <li v-for="(item, key) in routes" :key="key">
        <nuxt-link :to="item.url" @click="item.action" class="body-s-black"
          >{{ item.text }}
          <span v-if="key !== routes.length - 1 && routes.length"
            ><img
              src="/icons/ic_arrow_bread.svg"
              alt="right-arrow"
            /> </span
        ></nuxt-link>
      </li>
    </ul>
  </div>
</template>

<style scoped lang="scss">
ul {
  display: flex;
  list-style: none;
  padding: 0;
  margin: 0;
}
ul li a {
  text-decoration: none;
  span{
    margin: 0 12px;
  }
}

ul li:last-child a {
  color: $secondary;
  cursor: auto;
}
</style>
