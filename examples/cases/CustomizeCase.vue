<!--
  案例5：二次开发能力演示

  集中展示 visual-flow 面向二开的扩展点（画布/钉钉双模式通用）：
  - dndPanel：自定义拖拽节点（自定义表单 form + 节点点击 nodeClick + 图标 icon）
  - control：自定义控制面板按钮
  - theme：主题色配置
  - processForm：自定义流程属性表单
  - viewer：查看模式切换
  - FDDesignerAPI：通过 ref 拿 api 实例操作节点

  业务方可在画布 / 钉钉两种模式下自由组合以上能力。
-->
<template>
  <div class="customize-case">
    <div v-if="!isMobilePreview" class="case-toolbar">
      <div v-if="showModeSwitch" class="mode-switch">
        <button :class="{ active: mode === 'canvas' }" @click="mode = 'canvas'">画布模式</button>
        <button :class="{ active: mode === 'dingtalk' }" @click="mode = 'dingtalk'">钉钉模式</button>
      </div>
      <div class="case-title">二次开发能力演示</div>
      <div class="case-actions">
        <el-button size="small" @click="switchTheme">切换主题</el-button>
        <el-button size="small" type="primary" @click="toggleViewer">
          {{ viewer ? '编辑模式' : '预览模式' }}
        </el-button>
        <el-button size="small" type="warning" @click="testApi">API: setProperties</el-button>
        <el-button size="small" @click="logAll">API: getAllNodes</el-button>
        <el-button size="small" @click="reset">重置</el-button>
      </div>
    </div>

    <div class="case-body">
      <div class="designer-wrap">
        <FlowDesigner
          ref="designerRef"
          v-model:value="graphData"
          :mode="mode"
          :theme="theme"
          :dnd-panel="dndPanel"
          :control="control"
          :process-form="processForm"
          :viewer="viewer"
          :high-light="highLightData"
          @on-init="handleInit"
          @node-click="onNodeClick"
          @on-save="onSave"
        />
      </div>

      <div v-if="!isMobilePreview" class="side-panel">
        <div class="panel-section">
          <div class="panel-header">🧩 当前 dndPanel（自定义节点）</div>
          <div class="tips">
            <p>· <b>审批人</b>：内置 task，改用自定义表单</p>
            <p>· <b>自定义节点</b>：自定义表单 + nodeClick 拦截</p>
            <p>· <b>子流程</b>：内置 sub_process</p>
            <p>· <b>我的按钮</b>：control 新增的自定义工具栏</p>
          </div>
        </div>
        <div class="panel-section">
          <div class="panel-header">📝 操作日志</div>
          <div class="log-list">
            <div v-for="(log, i) in logs" :key="i" :class="['log-item', log.type]">
              <span class="log-time">{{ log.time }}</span>
              <span class="log-msg">{{ log.msg }}</span>
            </div>
            <div v-if="!logs.length" class="empty">暂无操作</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import FlowDesigner from '../../packages/visual-flow/index'
import LeaveJson from '../assets/wf-leave.json'
import { useIsMobilePreview } from '../composables/useIsMobilePreview'
import type { FDPatternItem } from '../../packages/visual-flow/src/types'

const mode = ref<'canvas' | 'dingtalk'>('dingtalk')
const isMobilePreview = useIsMobilePreview()
const viewer = ref(false)

/** dev 演示站才显示模式切换按钮 */
const showModeSwitch = computed(() => import.meta.env.DEV && !isMobilePreview.value)

const designerRef = ref<any>(null)
// 模板 ref 仅挂载用，显式引用避免 vue-tsc 3.x TS6133 误报
void designerRef

const graphData = ref<any>(structuredClone(LeaveJson))

// ─── 主题：两套主题来回切换，演示 theme 能力 ───
const theme = ref<any>({})
const switchTheme = () => {
  theme.value = theme.value.primaryColor
    ? {}
    : { primaryColor: '#e6a23c', activeColor: '#f56c6c', historyColor: '#909399' }
  log('ok', '已切换主题（橙/红）')
}

// ─── 拖拽面板：自定义节点 + 自定义表单 ───
const dndPanel = computed<FDPatternItem[]>(() => {
  const base: FDPatternItem[] = [
    {
      type: 'task',
      text: '审批人',
      label: '审批人',
      // 覆盖内置 task 表单：自定义审批人表单
      form: {
        labelWidth: '120px',
        formItems: [
          { name: 'name', label: '唯一编码', component: 'Input', componentProps: { placeholder: '请输入唯一编码' } },
          { name: 'display_name', label: '显示名称', component: 'Input', componentProps: { placeholder: '请输入显示名称' } },
          { name: 'assignee', label: '审批人', component: 'Input', componentProps: { placeholder: '如 zhangsan,lisi' } },
          { name: 'remark', label: '审批备注', component: 'Input', componentProps: { placeholder: '给审批人的提示' } },
        ],
      },
    },
    {
      type: 'custom',
      text: '自定义节点',
      label: '自定义节点',
      // nodeClick 拦截：演示自定义点击行为（优先级最高）
      nodeClick(event: any) {
        log('ok', `nodeClick 拦截：${event?.data?.id}，未打开默认编辑面板`)
      },
    },
    {
      type: 'sub_process',
      text: '子流程',
      label: '子流程',
    },
  ]
  // 移动端预览隐藏「自定义节点」，避免挡住画布
  if (isMobilePreview.value) {
    return base.filter((i) => i.type !== 'custom')
  }
  return base
})

// ─── 控制面板：保留内置 + 新增自定义按钮 ───
const control = [
  // 保留内置保存
  { key: 'save', hide: false },
  {
    key: 'my-export',
    title: '自定义导出',
    text: '导出',
    sort: 45,
    onClick(lf: any) {
      const data = lf?.getGraphData?.() ?? graphData.value
      log('ok', `自定义导出触发，节点数=${data?.nodes?.length ?? 0}`)
    },
  },
]

// ─── 流程属性表单：自定义 ───
const processForm = {
  labelWidth: '130px',
  formItems: [
    { name: 'name', label: '流程编码', component: 'Input', componentProps: { placeholder: '请输入流程编码' } },
    { name: 'display_name', label: '流程名称', component: 'Input', componentProps: { placeholder: '请输入流程名称' } },
    {
      name: 'type', label: '流程类型', component: 'Select', defaultValue: 'snaker',
      componentProps: {
        options: [
          { label: '主流程', value: 'snaker' },
          { label: '子流程', value: 'sub' },
        ],
      },
    },
  ],
}

// ─── 高亮 ───
const highLightData = ref<any>({
  history_node_names: ['start'],
  history_edge_names: [],
  active_node_names: ['apply'],
})

// ─── API 实例 ───
const api = ref<any>(null)
const handleInit = (instance: any) => {
  api.value = instance
  log('init', `API 就绪（${mode.value} 模式）`)
}

const testApi = () => {
  if (!api.value?.setProperties) {
    log('warn', 'API 未就绪')
    return
  }
  // 给 apply 节点打一个自定义标记
  api.value.setProperties('apply', { customFlag: `二次开发-${Date.now() % 1000}` })
  log('ok', 'setProperties("apply", { customFlag }) 完成')
}

const logAll = () => {
  const nodes = api.value?.getAllNodes?.() || []
  console.log('[二开] 所有节点:', nodes)
  log('info', `共 ${nodes.length} 个节点（已打印 console）`)
}

const onNodeClick = (params: any) => {
  log('event', `node-click: id=${params?.data?.id}, type=${params?.data?.type}`)
}

const onSave = (data: any) => {
  console.log('[二开] 保存:', data)
  log('ok', '触发保存事件 @on-save')
}

const reset = () => {
  graphData.value = structuredClone(LeaveJson)
  log('event', '已重置数据')
}

const toggleViewer = () => {
  viewer.value = !viewer.value
  log('event', `已切换为${viewer.value ? '预览' : '编辑'}模式`)
}

// ─── 日志 ───
interface LogItem { time: string; msg: string; type: string }
const logs = ref<LogItem[]>([])
const log = (type: string, msg: string) => {
  const now = new Date()
  const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`
  logs.value.unshift({ time, msg, type })
  if (logs.value.length > 40) logs.value.pop()
}
</script>

<style scoped>
.customize-case {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.case-toolbar {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 20px;
  background: #fff;
  border-bottom: 1px solid #ebeef5;
  gap: 16px;
  z-index: 5;
}

.case-title {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  flex: 1;
  text-align: center;
}

.mode-switch {
  display: flex;
  gap: 4px;
  padding: 3px;
  background: #f5f7fa;
  border-radius: 18px;
}

.mode-switch button {
  padding: 5px 14px;
  border: none;
  border-radius: 14px;
  background: transparent;
  color: #606266;
  cursor: pointer;
  font-size: 12px;
  transition: all 0.2s;
}

.mode-switch button.active {
  background: #3068EC;
  color: #fff;
}

.case-actions {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  justify-content: flex-end;
}

.case-body {
  flex: 1;
  min-height: 0;
  display: flex;
}

.designer-wrap {
  flex: 1;
  min-width: 0;
  position: relative;
}

.side-panel {
  flex-shrink: 0;
  width: 340px;
  height: 100%;
  background: #fff;
  border-left: 1px solid #ebeef5;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.panel-section {
  display: flex;
  flex-direction: column;
  min-height: 0;
  border-bottom: 1px solid #ebeef5;
}

.panel-section:first-child {
  flex: 1 1 0;
}

.panel-section:last-child {
  flex: 1 1 0;
}

.panel-header {
  flex-shrink: 0;
  padding: 8px 14px;
  font-size: 13px;
  font-weight: 600;
  color: #303133;
  background: #fafbfc;
  border-bottom: 1px solid #ebeef5;
}

.tips {
  flex: 1;
  overflow-y: auto;
  padding: 8px 14px;
  font-size: 12px;
  line-height: 1.8;
  color: #606266;
}

.tips b {
  color: #3068EC;
}

.log-list {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 6px 10px;
}

.log-item {
  display: flex;
  gap: 6px;
  padding: 4px 0;
  font-size: 11px;
  font-family: monospace;
  border-bottom: 1px dashed #f0f2f5;
  line-height: 1.4;
}

.log-time {
  color: #909399;
  flex-shrink: 0;
}

.log-msg {
  flex: 1;
  color: #303133;
}

.log-item.ok .log-msg { color: #67c23a; }
.log-item.warn .log-msg { color: #e6a23c; }
.log-item.event .log-msg { color: #3068EC; }
.log-item.info .log-msg { color: #909399; }
.log-item.init .log-msg { color: #00bcd4; }

.empty {
  text-align: center;
  padding: 30px 16px;
  color: #c0c4cc;
  font-size: 12px;
}
</style>
