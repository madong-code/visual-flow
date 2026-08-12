<!--
  案例6：二开文档示例（docs/二次开发指南.md 配套可运行案例）

  集中演示文档「四、自定义节点」「五、自定义边」「六、自定义表单」的可运行示例：
  - SVG 节点：lf.register(MySvgNode) + 图标跟随主题（getCssVar）
  - HTML 节点：lf.register(MyHtmlNode)（HtmlResize.setHtml）
  - Vue  节点：lf.register(MyVueNode)（HtmlResize + createApp 挂载 .vue 组件）
  - 自定义边：lf.register(MyEdge)（PolylineEdgeModel.getEdgeStyle）
  - render 表单：dndPanel 自定义节点用 render 函数渲染任意 VNode
  所有自定义类型通过 dndPanel 声明后可拖入画布。

  注：lf.register 仅画布模式可用；钉钉模式是树结构，不注册自定义类型。
-->
<template>
  <div class="dev-guide-case">
    <div v-if="!isMobilePreview" class="case-toolbar">
      <div v-if="showModeSwitch" class="mode-switch">
        <button :class="{ active: mode === 'canvas' }" @click="mode = 'canvas'">画布模式</button>
        <button :class="{ active: mode === 'dingtalk' }" @click="mode = 'dingtalk'">钉钉模式</button>
      </div>
      <div class="case-title">二开文档示例（自定义节点/边/表单）</div>
      <div class="case-actions">
        <el-button size="small" type="primary" @click="reset">重置数据</el-button>
      </div>
    </div>

    <div class="case-body">
      <div class="designer-wrap">
        <FlowDesigner
          ref="designerRef"
          v-model:value="graphData"
          :mode="mode"
          :dnd-panel="dndPanel"
          :default-edge-type="defaultEdgeType"
          @on-init="handleInit"
          @node-click="onNodeClick"
          @on-save="onSave"
        />
      </div>

      <div v-if="!isMobilePreview" class="side-panel">
        <div class="panel-section">
          <div class="panel-header">🧩 本案例注册的自定义类型</div>
          <div class="tips">
            <p>· <b>SVG 节点</b> <code>my-node</code>：矩形 + 图标，颜色跟随暗黑主题</p>
            <p>· <b>HTML 节点</b> <code>my-html</code>：<code>HtmlResize.setHtml</code> 写 DOM</p>
            <p>· <b>Vue 节点</b> <code>my-vue</code>：<code>createApp</code> 挂载 .vue 组件</p>
            <p>· <b>自定义边</b> <code>my-edge</code>：覆写 <code>getEdgeStyle</code></p>
            <p>· <b>render 表单</b>：<code>my-node</code> 的「备注」字段用 render 函数渲染</p>
            <p>拖拽面板已加入以上 3 种节点，可拖入画布体验。</p>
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
import { h } from 'vue'
import FlowDesigner from '../../packages/visual-flow/index'
import { useIsMobilePreview } from '../composables/useIsMobilePreview'
import type { FDPatternItem } from '../../packages/visual-flow/src/types'
import customNodeJson from '../assets/wf-custom-node.json'
// 自定义节点/边实现（放在案例内，业务工程应抽成独立模块）
import { MySvgNode, MyHtmlNode, MyVueNode, MyEdge } from './dev-guide/custom-defs'
// 面板图标：复用内置 svg（业务工程可换成自己的图标文件）
import MyNodeIcon from '../../packages/visual-flow/src/assets/custom.svg'
import MyHtmlIcon from '../../packages/visual-flow/src/assets/user-task.svg'

const mode = ref<'canvas' | 'dingtalk'>('canvas')
const isMobilePreview = useIsMobilePreview()
const showModeSwitch = computed(() => import.meta.env.DEV && !isMobilePreview.value)
const designerRef = ref<any>(null)
void designerRef

const graphData = ref<any>(structuredClone(customNodeJson))

/** 自定义边类型（前缀后） */
const defaultEdgeType = 'ingenious:my-edge'

/** 拖拽面板：加入 3 个自定义节点类型 */
const dndPanel = computed<FDPatternItem[]>(() => {
  const base: FDPatternItem[] = [
    {
      type: 'my-node',
      text: 'SVG节点',
      label: '自定义SVG节点',
      icon: MyNodeIcon,
      sort: 10,
      // render 函数表单：演示「六、自定义表单 · render」
      form: {
        labelWidth: '120px',
        formItems: [
          { name: 'name', label: '唯一编码', component: 'Input', componentProps: { placeholder: '请输入唯一编码' } },
          { name: 'display_name', label: '显示名称', component: 'Input', componentProps: { placeholder: '请输入显示名称' } },
          {
            name: 'remark',
            label: '备注',
            render: ({ value, onChange }: any) =>
              h('input', {
                style: 'width:100%;box-sizing:border-box;padding:4px 8px;border:1px solid #dcdfe6;border-radius:4px;font-size:13px;',
                value: value || '',
                onInput: (e: Event) => onChange((e.target as HTMLInputElement).value),
              }),
          },
        ],
      },
    },
    {
      type: 'my-html',
      text: 'HTML节点',
      label: '自定义HTML节点',
      icon: MyHtmlIcon,
      sort: 20,
    },
    {
      type: 'my-vue',
      text: 'Vue节点',
      label: '自定义Vue节点',
      icon: MyHtmlIcon,
      sort: 30,
    },
  ]
  return base
})

/** on-init：仅画布模式 register 自定义节点/边 */
const handleInit = (lf: any) => {
  if (typeof lf?.register !== 'function') {
    log('warn', '钉钉模式无 register，仅画布模式注册自定义类型')
    return
  }
  lf.register(MySvgNode)
  lf.register(MyHtmlNode)
  lf.register(MyVueNode)
  lf.register(MyEdge)
  log('init', '已注册 my-node / my-html / my-vue / my-edge')
}

const onNodeClick = (p: any) => {
  log('event', `node-click: ${p?.data?.type}（${p?.data?.text?.value}）`)
}

const onSave = (data: any) => {
  console.log('[二开] 保存:', data)
  log('ok', '触发保存事件 @on-save')
}

const reset = () => {
  graphData.value = structuredClone(customNodeJson)
  log('event', '已重置数据')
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
.dev-guide-case {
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
.panel-section:first-child { flex: 1 1 0; }
.panel-section:last-child { flex: 1 1 0; }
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
  line-height: 1.9;
  color: #606266;
}
.tips b { color: #3068EC; }
.tips code {
  background: #f0f2f5;
  padding: 1px 4px;
  border-radius: 3px;
  font-size: 11px;
  color: #c7254e;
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
.log-time { color: #909399; flex-shrink: 0; }
.log-msg { flex: 1; color: #303133; }
.log-item.ok .log-msg { color: #67c23a; }
.log-item.warn .log-msg { color: #e6a23c; }
.log-item.event .log-msg { color: #3068EC; }
.log-item.init .log-msg { color: #00bcd4; }
.empty {
  text-align: center;
  padding: 30px 16px;
  color: #c0c4cc;
  font-size: 12px;
}
</style>
