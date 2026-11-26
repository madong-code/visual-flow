<template>
  <!-- 开始节点 -->
  <div
    v-if="baseType === 'start'"
    :class="['ding-node-pill', 'ding-node-pill--start', highlightClass, { 'is-clickable': !viewer }]"
    @click="!viewer && $emit('edit', node)"
  >
    开始
  </div>

  <!-- 结束节点 -->
  <div
    v-else-if="baseType === 'end'"
    :class="['ding-node-pill', 'ding-node-pill--end', highlightClass, { 'is-clickable': !viewer }]"
    @click="!viewer && $emit('edit', node)"
  >
    结束
  </div>

  <!-- 合并节点（join）：与并行分支容器对称的虚线框容器 -->
  <div
    v-else-if="baseType === 'join'"
    :class="['ding-condition-group', 'ding-join-marker', highlightClass, { 'is-clickable': !viewer }]"
    @click="!viewer && $emit('edit', node)"
  >
    <div class="ding-condition-group__header">
      <span class="ding-condition-group__title">合并节点</span>
    </div>
    <!-- join 删除：钉钉模式连线两端 fork/join 必须同时存在，删除 join 联动移除整个 fork 并行容器 -->
    <button
      v-if="!viewer && canDelete"
      class="ding-condition-group__delete"
      title="删除（联动移除整个并行分支组）"
      @click.stop="$emit('delete', node)"
    >&times;</button>
    <div class="ding-join-marker__inner">
      <span class="ding-join-marker__dot"></span>
      <span class="ding-join-marker__name">{{ node.name || '合并点' }}</span>
    </div>
  </div>

  <!-- 普通任务节点卡片 -->
  <div
    v-else
    :class="['ding-node-card', highlightClass, countersignClass, { 'ding-node-card--suspended': isSuspended }]"
    @click="$emit('edit', node)"
  >
    <div class="ding-node-card__bar" :style="barStyle"></div>
    <div class="ding-node-card__header">
      <span class="ding-node-card__icon">{{ typeIcon }}</span>
      <span class="ding-node-card__title">{{ typeLabel }}</span>
      <!-- 运行时协办角标：加签/会签办理中（如 '加签中 1/3'），优先于静态会签角标 -->
      <span
        v-if="cosignBadge"
        class="ding-node-card__badge ding-node-card__badge--cosign"
      >{{ cosignBadge }}</span>
      <!-- 会签角标：perform_type=ALL 时显示 并行会签/顺序会签 -->
      <span
        v-else-if="countersignBadge"
        class="ding-node-card__badge"
        :class="`ding-node-card__badge--${countersign_type}`"
      >{{ countersignBadge }}</span>
      <span class="ding-node-card__actions" v-if="!viewer">
        <button
          v-if="canDelete"
          class="ding-node-card__action-btn ding-node-card__action-btn--delete"
          @click.stop="$emit('delete', node)"
          title="删除"
        >
          &times;
        </button>
      </span>
    </div>
    <!-- 挂起提示：锚点任务等待协办办结 -->
    <div v-if="isSuspended" class="ding-node-card__suspended-tip">等待协办</div>
    <FDTooltip :title="node.name || '未命名节点'">
      <div class="ding-node-card__body">
        {{ node.name || '未命名节点' }}
      </div>
    </FDTooltip>
    <!-- 会签人员：运行时协办组专属名单（标注发起人与办理状态，仅协办组节点显示） -->
    <div v-if="cosignMembers.length" class="ding-node-card__cosign-members">
      <div class="ding-node-card__cosign-title">
        {{ cosignKindText }}人员{{ cosignInitiator ? `（由 ${cosignInitiator} 发起）` : '' }}
      </div>
      <div
        v-for="m in cosignMembers"
        :key="'cosign-' + m.id"
        :class="['ding-node-card__member', { 'is-done': m.done, 'is-active': m.active, 'is-pending': m.pending && !m.done && !m.active }]"
      >
        <span class="ding-node-card__member-mark">
          {{ m.done ? '✓' : (m.active ? '▶' : '·') }}
        </span>
        <span class="ding-node-card__member-name">{{ m.name }}</span>
        <span v-if="cosignOrder === 'serial'" class="ding-node-card__member-seq">#{{ m.seq }}</span>
      </div>
      <div v-if="cosignComment" class="ding-node-card__cosign-comment" :title="cosignComment">
        意见：{{ cosignComment }}
      </div>
    </div>
    <!-- 成员列表：highLight.node_progress 存在时回显（已处理打勾 / 当前轮到高亮 / 未到灰色）；
         存在协办组时由上方"会签人员"区块接管，避免名单重复 -->
    <div v-if="nodeProgressMembers.length && !cosignMembers.length" class="ding-node-card__members">
      <div
        v-for="m in nodeProgressMembers"
        :key="m.id"
        :class="['ding-node-card__member', { 'is-done': m.done, 'is-active': m.active, 'is-pending': m.pending && !m.done && !m.active }]"
      >
        <span class="ding-node-card__member-mark">
          {{ m.done ? '✓' : (m.active ? '▶' : '·') }}
        </span>
        <span class="ding-node-card__member-name">{{ m.name }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { DingNode } from '../types'
import type { FDHighLightType, FDThemeConfig } from '../../types'
import { FDTooltip } from '../../ui/fd'

const props = withDefaults(defineProps<{
  node: DingNode
  typePrefix: string
  viewer: boolean
  highLight?: FDHighLightType
  theme?: FDThemeConfig
  /** 是否可删除（默认 true：start/end/firstChild 等系统节点传 false） */
  canDelete?: boolean
  /** 节点深度（0=start, 1=第一个任务=申请人, >=2=审批人） */
  depth?: number
}>(), {
  canDelete: true,
  depth: 0
})

defineEmits<{
  (e: 'edit', node: DingNode): void
  (e: 'delete', node: DingNode): void
}>()

const baseType = computed(() => {
  return props.node.type.replace(props.typePrefix, '')
})

const typeLabel = computed(() => {
  switch (baseType.value) {
    case 'task': return props.depth === 1 ? '申请人' : '审批人'
    case 'custom': return '自定义节点'
    case 'sub_process': return '子流程'
    default: return '任务'
  }
})

const typeIcon = computed(() => {
  switch (baseType.value) {
    case 'task': return '✓'
    case 'custom': return '★'
    case 'sub_process': return '▣'
    default: return '●'
  }
})

const isActive = computed(() => {
  if (!props.highLight?.active_node_names) return false
  return props.highLight.active_node_names.includes(props.node.id)
})

const isHistory = computed(() => {
  if (!props.highLight?.history_node_names) return false
  return props.highLight.history_node_names.includes(props.node.id)
})

const highlightClass = computed(() => {
  if (isActive.value) return baseType.value === 'start' || baseType.value === 'end'
    ? 'ding-node-pill--active' : 'ding-node-card--active'
  if (isHistory.value) return baseType.value === 'start' || baseType.value === 'end'
    ? 'ding-node-pill--history' : 'ding-node-card--history'
  return ''
})

// ─── 会签识别 ────────────────────────────────────────────────────────────
// perform_type=ALL 为会签节点；countersign_type 兼容两种存储格式：
//   properties.countersign_type（平铺，vben5 面板保存）
//   properties.field.countersign_type（嵌套，演示数据/旧格式，后端 NodeParser 同规则兜底）
const countersign_type = computed<'PARALLEL' | 'SEQUENTIAL' | ''>(() => {
  if (props.node.properties?.perform_type !== 'ALL') return ''
  const raw = props.node.properties?.countersign_type || props.node.properties?.field?.countersign_type
  return raw === 'SEQUENTIAL' ? 'SEQUENTIAL' : 'PARALLEL'
})

const countersignBadge = computed(() => {
  if (countersign_type.value === 'SEQUENTIAL') return '顺序会签'
  if (countersign_type.value === 'PARALLEL') return '并行会签'
  return ''
})

/** 会签卡片修饰类（描边），供 scss 控制 */
const countersignClass = computed(() => {
  if (countersign_type.value === 'SEQUENTIAL') return 'ding-node-card--seq-countersign'
  if (countersign_type.value === 'PARALLEL') return 'ding-node-card--parallel-countersign'
  return ''
})

// ─── 成员进度回显（viewer 模式，来自 highLight.node_progress）──────────────
// 任意节点可带：历史节点 done、进行中节点 active、依次未轮到 pending、会签节点完整列表
// 存在则渲染成员列表（done 打勾 / active 当前轮到 / pending 未轮到 / 其余未处理），不存在保持现状
const nodeProgressMembers = computed(() => {
  const progress = props.highLight?.node_progress?.[props.node.id]
  if (!progress?.members?.length) return []
  return progress.members.map((m) => ({
    id: m.id,
    name: m.name || m.id,
    done: !!m.done,
    active: !!m.active,
    pending: !!m.pending,
  }))
})

// ─── 运行时协办组（加签/会签）回显 ────────────────────────────────────────
// highLight.node_progress[id].cosign 存在时显示动态徽标（后端组装 label，如 '加签中 1/3'）
const cosignBadge = computed(() => {
  const cosign = props.highLight?.node_progress?.[props.node.id]?.cosign
  if (!cosign) return ''
  if (cosign.label) return cosign.label
  // 兜底：无 label 时按元数据组装
  const kindText = cosign.kind === 'countersign' ? '会签中' : '加签中'
  if (cosign.total) return `${kindText} ${cosign.finished || 0}/${cosign.total}`
  return kindText
})

// 锚点任务挂起（等待协办办结）
const isSuspended = computed(() => {
  const progress = props.highLight?.node_progress?.[props.node.id]
  if (progress?.suspended) return true
  const names = props.highLight?.suspended_node_names
  return !!names?.includes(props.node.id)
})

// ─── 会签组专属名单（锚点卡片"会签人员"区块）────────────────────────────
const cosignMeta = computed(() => props.highLight?.node_progress?.[props.node.id]?.cosign)

const cosignMembers = computed(() => {
  const members = cosignMeta.value?.members
  if (!members?.length) return []
  return members.map((m) => ({
    id: m.id,
    name: m.name || m.id,
    seq: m.seq || 0,
    done: !!m.done,
    active: !!m.active,
    pending: !!m.pending,
  }))
})

const cosignKindText = computed(() => (cosignMeta.value?.kind === 'countersign' ? '会签' : '加签'))
const cosignInitiator = computed(() => cosignMeta.value?.initiator || '')
const cosignComment = computed(() => cosignMeta.value?.comment || '')
const cosignOrder = computed(() => cosignMeta.value?.order || 'parallel')

const barStyle = computed(() => {
  if (isActive.value && props.theme?.activeColor) {
    return { backgroundColor: props.theme.activeColor }
  }
  if (isHistory.value && props.theme?.historyColor) {
    return { backgroundColor: props.theme.historyColor }
  }
  // 会签节点彩条：并行蓝 / 顺序橙（优先于主题色，运行高亮时让位于 active/history）
  if (countersign_type.value === 'SEQUENTIAL') return { backgroundColor: '#fa8c16' }
  if (countersign_type.value === 'PARALLEL') return { backgroundColor: '#1677ff' }
  if (props.theme?.primaryColor) {
    return { backgroundColor: props.theme.primaryColor }
  }
  return {}
})
</script>
