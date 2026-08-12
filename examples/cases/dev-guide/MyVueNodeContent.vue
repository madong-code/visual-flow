<template>
  <div
    class="my-vue-content"
    :class="{ hovered: isHovered, selected: isSelected }"
  >
    <span class="badge">Vue</span>
    <span class="label">{{ label }}</span>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps({
  model: {
    type: Object,
    required: true,
  },
  isHovered: {
    type: Boolean,
    default: false,
  },
  isSelected: {
    type: Boolean,
    default: false,
  },
})

// 从 model 读取节点文本/属性（与 CustomVue.ts 中同步的数据结构对齐）
const label = computed(() => props.model?.data?.text?.value ?? props.model?.properties?.display_name ?? 'Vue节点')
</script>

<style scoped>
.my-vue-content {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  background: #3068ec;
  color: #fff;
  font-size: 12px;
  border-radius: 4px;
  transition: all 0.18s;
  box-sizing: border-box;
}
.my-vue-content.hovered {
  outline: 2px solid #fa8c16;
}
.my-vue-content.selected {
  outline: 2px solid #52c41a;
}
.badge {
  background: rgba(255, 255, 255, 0.25);
  padding: 1px 5px;
  border-radius: 3px;
  font-size: 10px;
  font-weight: 700;
}
.label {
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
