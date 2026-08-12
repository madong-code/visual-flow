<template>
  <button
    class="fd-btn"
    :class="[
      `fd-btn--${type}`,
      `fd-btn--${size}`,
      { 'fd-btn--circle': circle }
    ]"
    :disabled="disabled"
    @click="$emit('click', $event)"
  >
    <slot />
  </button>
</template>

<script setup lang="ts">
/**
 * FDButton —— 自研按钮（替代 antd/element-plus Button）
 * 仅覆盖流程设计器用到的能力：type / size / circle / disabled
 */
withDefaults(defineProps<{
  type?: 'default' | 'primary' | 'danger'
  size?: 'large' | 'middle' | 'small'
  circle?: boolean
  disabled?: boolean
}>(), {
  type: 'default',
  size: 'middle',
  circle: false,
  disabled: false
})

defineEmits<{
  (e: 'click', evt: MouseEvent): void
}>()
</script>

<style scoped>
.fd-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--fd-border-darker, #d9d9d9);
  border-radius: 6px;
  background: var(--fd-bg-container, #fff);
  color: var(--fd-text-primary, #333);
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;
}

.fd-btn--large {
  height: 40px;
  padding: 0 20px;
}

.fd-btn--middle {
  height: 32px;
  padding: 0 16px;
}

.fd-btn--small {
  height: 26px;
  padding: 0 10px;
  font-size: 13px;
}

.fd-btn--circle {
  border-radius: 50%;
  padding: 0;
  width: 32px;
}

.fd-btn--circle.fd-btn--large {
  width: 40px;
}

.fd-btn--circle.fd-btn--small {
  width: 26px;
}

.fd-btn--default:hover {
  color: var(--fd-primary-color, #1677ff);
  border-color: var(--fd-primary-color, #1677ff);
}

.fd-btn--primary {
  background: var(--fd-primary-color, #1677ff);
  border-color: var(--fd-primary-color, #1677ff);
  color: #fff;
}

.fd-btn--primary:hover {
  background: var(--fd-primary-hover, #4096ff);
  border-color: var(--fd-primary-hover, #4096ff);
}

.fd-btn--danger {
  color: var(--fd-danger, #ff4d4f);
  border-color: var(--fd-danger, #ff4d4f);
  background: var(--fd-bg-container, #fff);
}

.fd-btn--danger:hover {
  color: var(--fd-danger, #ff4d4f);
  border-color: var(--fd-danger, #ff4d4f);
  opacity: 0.85;
}

.fd-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.fd-btn--primary:disabled:hover {
  background: var(--fd-primary-color, #1677ff);
  border-color: var(--fd-primary-color, #1677ff);
}

.fd-btn--default:disabled:hover {
  color: var(--fd-text-primary, #333);
  border-color: var(--fd-border-darker, #d9d9d9);
}
</style>
