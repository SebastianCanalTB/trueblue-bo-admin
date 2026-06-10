<script setup lang="ts">
const emit = defineEmits(['reload'])
const { t } = useI18n()
const props = defineProps({
  id: {
    type: [String, Number],
    required: true,
  },
  status: {
    type: String,
    required: true,
  },
  service: {
    type: String,
    required: true,
  },
})

const changeStatus = async () => {
  useLoading(true)

  const result = await useApiServices({
    url: props.service + props.id,
    method: 'PUT',
    typeHeader: 'auth',
  })

  if (result.status && result.code === 100) {
    useShowAlert({
      type: 'success',
      message: result.message,
    })
  } else {
    useShowAlert({
      type: 'error',
      message: result.message,
    })
  }

  emit('reload')
  useLoading(false)
}
</script>
<template>
  <div
    class="content-state-selector"
    :class="{ [`${status}`]: true }"
    @click="changeStatus"
  >
    <div class="icon" />
  </div>
</template>

<style lang="scss" scoped>
.content-state-selector {
  position: relative;
  cursor: pointer;
  width: 30px;
  height: 16px;
  border-radius: 8px;
  .icon {
    position: absolute;
    width: 12px;
    height: 12px;
    border-radius: 50%;
    top: 50%;
    transform: translateY(-50%);
  }
  &.active {
    background: $secondary;
    .icon {
      right: 2px;
      background: $color-white;
    }
  }

  &.inactive {
    background: rgb($color-8a8aa3, 0.2);
    .icon {
      left: 2px;
      background: $color-575e6b;
    }
  }
}
</style>
