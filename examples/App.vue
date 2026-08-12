<script setup lang="ts">
import { ref, shallowRef, watch, provide, computed } from 'vue'
import Example from './components/Example.vue'
import VbenProcessCase from './cases/VbenProcessCase.vue'
import NodeApiCase from './cases/NodeApiCase.vue'
import ViewerCase from './cases/ViewerCase.vue'
import CountersignCase from './cases/CountersignCase.vue'
import CustomizeCase from './cases/CustomizeCase.vue'
import DevGuideCase from './cases/DevGuideCase.vue'

interface CaseItem {
  key: string
  label: string
  desc: string
  component: any
}

const cases: CaseItem[] = [
  { key: 'home', label: '首页演示', desc: '画布/钉钉模式基础演示', component: Example },
  { key: 'vben-process', label: '案例1: vben5 process-drawer 风格', desc: '业务方真实写法移植测试', component: VbenProcessCase },
  { key: 'node-api', label: '案例2: 节点 API 操作', desc: 'updateText / setProperties / deleteProperty', component: NodeApiCase },
  { key: 'viewer', label: '案例3: 钉钉模式 · 预览模式', desc: ':viewer=true 与画布模式 isSilentMode 对齐', component: ViewerCase },
  { key: 'countersign', label: '案例4: 会签进度回显', desc: 'countersign_progress 角标 + 成员列表回显', component: CountersignCase },
  { key: 'customize', label: '案例5: 二次开发能力', desc: '自定义节点/表单/控制面板/主题/API', component: CustomizeCase },
  { key: 'dev-guide', label: '案例6: 二开文档示例', desc: '自定义节点(SVG/HTML/Vue)/边/render表单', component: DevGuideCase },
]

const activeKey = ref<string>('home')
const activeCase = shallowRef<any>(Example)
const activeCaseItem = computed(() => cases.find(c => c.key === activeKey.value))

/**
 * 全局模式（仅首页演示使用）：
 * - 提供给 Example.vue 通过 inject('visualFlowMode') 读取
 * - 首页案例内部仍可使用模式切换；顶部导航栏的"画布/钉钉模式"按钮已移除（按需收敛）
 * - 其他案例内部独立管理自己的 mode（不依赖该值）
 */
const designerMode = ref<'canvas' | 'dingtalk'>('canvas')
provide('visualFlowMode', designerMode)

/**
 * 案例下拉菜单状态
 */
const dropdownOpen = ref(false)
const onDropdownBlur = () => {
  // 延时关闭，避免点击菜单项时 blur 早于 mousedown
  setTimeout(() => { dropdownOpen.value = false }, 150)
}
const selectCase = (item: CaseItem) => {
  dropdownOpen.value = false
  handleSelect(item)
}

/**
 * 明亮 / 暗黑 主题切换
 * - 通过切换 <html data-theme> 实现（theme.css 中定义两套 CSS 变量）
 * - 面向其他框架：任何宿主只需在根节点设置 data-theme="dark" 即可启用暗黑
 * - 持久化到 localStorage，刷新保持
 */
const isDark = ref(false)
const applyTheme = () => {
  if (isDark.value) {
    document.documentElement.setAttribute('data-theme', 'dark')
    localStorage.setItem('visual-flow-theme', 'dark')
  } else {
    document.documentElement.removeAttribute('data-theme')
    localStorage.setItem('visual-flow-theme', 'light')
  }
}
const toggleTheme = () => {
  isDark.value = !isDark.value
  applyTheme()
}
// 初始化读取已保存的主题
{
  const saved = localStorage.getItem('visual-flow-theme')
  isDark.value = saved === 'dark'
  if (isDark.value) document.documentElement.setAttribute('data-theme', 'dark')
}

/**
 * 移动端预览开关
 * 激活后主区域宽度收缩为 375px（手机视口），
 * 并给 <html> 加 is-mobile-preview class 触发钉钉模式移动端样式
 * （@media (max-width: 768px) 不会被缩小容器触发，需额外用类选择器）
 * 便于业务方查看节点卡片自适应 + pan/pinch 交互
 */
const isMobilePreview = ref(false)
const toggleMobilePreview = () => {
  isMobilePreview.value = !isMobilePreview.value
}
watch(isMobilePreview, (v) => {
  document.documentElement.classList.toggle('is-mobile-preview', v)
}, { immediate: true })

// 监听 hash 变化支持直接访问指定案例
const syncFromHash = () => {
  const hash = window.location.hash.replace('#/', '').replace('#', '')
  const found = cases.find(c => c.key === hash)
  if (found) {
    activeKey.value = found.key
    activeCase.value = found.component
  }
}

const handleSelect = (item: CaseItem) => {
  activeKey.value = item.key
  activeCase.value = item.component
  window.location.hash = `#/${item.key}`
}

window.addEventListener('hashchange', syncFromHash)
syncFromHash()
</script>

<template>
  <div class="app-shell">
    <nav class="case-nav">
      <div class="case-nav__brand">
        <span class="brand-icon">⚙️</span>
        <span class="brand-text">visual-flow · 演示与验证</span>
      </div>
      <div class="case-nav__tabs">
        <!-- 案例下拉选择器：替代原横铺的多个 tab，节省导航栏空间 -->
        <div class="case-dropdown" :class="{ open: dropdownOpen }">
          <button
            class="case-dropdown__trigger"
            :title="activeCaseItem?.desc || '选择演示案例'"
            @click="dropdownOpen = !dropdownOpen"
            @blur="onDropdownBlur"
          >
            <span class="case-dropdown__prefix">演示案例</span>
            <span class="case-dropdown__divider"></span>
            <span class="case-dropdown__label">{{ activeCaseItem?.label || '请选择' }}</span>
            <span class="case-dropdown__caret" :class="{ open: dropdownOpen }">▾</span>
          </button>
          <ul v-if="dropdownOpen" class="case-dropdown__menu">
            <li
              v-for="item in cases"
              :key="item.key"
              :class="['case-dropdown__item', { active: activeKey === item.key }]"
              :title="item.desc"
              @mousedown.prevent="selectCase(item)"
            >
              <span class="case-dropdown__item-label">{{ item.label }}</span>
              <span class="case-dropdown__item-desc">{{ item.desc }}</span>
            </li>
          </ul>
        </div>
        <button
          :class="['case-tab', 'case-tab--mobile', { active: isMobilePreview }]"
          :title="isMobilePreview ? '退出移动端预览' : '预览移动端效果（375px）'"
          @click="toggleMobilePreview"
        >
          <span class="mobile-icon">{{ isMobilePreview ? '📱' : '📱' }}</span>
          {{ isMobilePreview ? '移动端（开）' : '移动端' }}
        </button>
        <!-- 明亮 / 暗黑 主题切换 -->
        <button
          class="case-tab case-tab--theme"
          :title="isDark ? '切换到明亮模式' : '切换到暗黑模式'"
          @click="toggleTheme"
        >
          <span class="theme-icon">{{ isDark ? '☀️' : '🌙' }}</span>
          <span class="theme-text">{{ isDark ? '明亮' : '暗黑' }}</span>
        </button>
      </div>
    </nav>
    <main :class="['app-main', { 'app-main--mobile': isMobilePreview }]">
      <div class="app-main__viewport">
        <component :is="activeCase" />
      </div>
    </main>
  </div>
</template>

<style scoped>
.app-shell {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: var(--fd-bg-page);
}

.case-nav {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  padding: 0 24px;
  height: 56px;
  background: var(--fd-bg-container);
  border-bottom: 1px solid var(--fd-border-color);
  box-shadow: var(--fd-shadow-sm);
  z-index: 10;
}

.case-nav__brand {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 15px;
  font-weight: 600;
  color: var(--fd-text-primary);
}

.brand-icon {
  font-size: 22px;
}

.case-nav__tabs {
  display: flex;
  gap: 6px;
  margin-left: auto;
}

.case-tab {
  padding: 7px 16px;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: var(--fd-text-regular);
  cursor: pointer;
  font-size: 13px;
  font-weight: 500;
  transition: all 0.18s;
  white-space: nowrap;
}

.case-tab:hover:not(.active) {
  background: var(--fd-primary-bg);
  color: var(--fd-primary-color);
}

.case-tab.active {
  background: var(--fd-primary-color);
  color: #fff;
  box-shadow: 0 2px 6px rgba(48, 104, 236, 0.3);
}

/* 移动端预览开关按钮 */
.case-tab--mobile {
  margin-left: 12px;
  padding: 0 14px;          /* 垂直 padding 为 0，改用固定高度控制，与下拉触发器统一 */
  height: 34px;             /* 与下拉触发器实际高度一致 */
  border: 1px dashed var(--fd-border-darker);
  background: var(--fd-bg-subtle);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  font-size: 13px;
  font-weight: 500;
  line-height: 1;           /* 消除 emoji 撑高行高 */
  box-sizing: border-box;
}

.case-tab--mobile:hover:not(.active) {
  background: var(--fd-primary-bg);
  border-color: var(--fd-primary-color);
  color: var(--fd-primary-color);
}

.case-tab--mobile.active {
  background: var(--fd-success);
  border-color: var(--fd-success);
  box-shadow: 0 2px 6px rgba(103, 194, 58, 0.3);
}

/* 明亮 / 暗黑 主题切换按钮（与移动端按钮同高） */
.case-tab--theme {
  margin-left: 6px;
  height: 34px;
  padding: 0 14px;
  border: 1px solid var(--fd-border-darker);
  border-radius: 4px;
  background: var(--fd-bg-subtle);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  font-size: 13px;
  font-weight: 500;
  line-height: 1;
  box-sizing: border-box;
}

.case-tab--theme:hover {
  border-color: var(--fd-primary-color);
  color: var(--fd-primary-color);
  background: var(--fd-primary-bg);
}

/* 案例下拉选择器：替代原横铺的多个 tab */
.case-dropdown {
  position: relative;
}

.case-dropdown__trigger {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 34px;             /* 与移动端按钮固定高度一致 */
  padding: 0 14px;
  border: 1px solid var(--fd-border-darker);
  border-radius: 4px;
  background: var(--fd-bg-container);
  color: var(--fd-text-primary);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.18s;
  outline: none;
  box-sizing: border-box;
  line-height: 1;
}

.case-dropdown__trigger:hover,
.case-dropdown.open .case-dropdown__trigger {
  border-color: var(--fd-primary-color);
  color: var(--fd-primary-color);
  background: var(--fd-primary-bg);
}

.case-dropdown__label {
  max-width: 240px;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* 前缀标签：告诉用户这是个"选择演示案例"的下拉 */
.case-dropdown__prefix {
  font-size: 12px;
  color: var(--fd-text-secondary);
  white-space: nowrap;
}

.case-dropdown__divider {
  width: 1px;
  height: 12px;
  background: var(--fd-border-darker);
}

.case-dropdown__caret {
  font-size: 10px;
  line-height: 1;
  transition: transform 0.18s;
  color: var(--fd-text-secondary);
}

.case-dropdown__caret.open {
  transform: rotate(180deg);
  color: var(--fd-primary-color);
}

.case-dropdown__menu {
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  z-index: 9999;  /* 需高于 LogicFlow 控制面板（lf-control），否则会被右上角工具栏遮挡 */
  min-width: 320px;
  max-width: 480px;
  margin: 0;
  padding: 6px;
  list-style: none;
  background: var(--fd-bg-container);
  border: 1px solid var(--fd-border-light);
  border-radius: 10px;
  box-shadow: var(--fd-shadow-md);
}

.case-dropdown__item {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 8px 12px;
  border-radius: 6px;
  cursor: pointer;
  transition: background 0.14s;
}

.case-dropdown__item:hover {
  background: var(--fd-primary-bg);
}

.case-dropdown__item.active {
  background: var(--fd-bg-active);
}

.case-dropdown__item.active .case-dropdown__item-label {
  color: var(--fd-primary-color);
}

.case-dropdown__item-label {
  font-size: 13px;
  font-weight: 500;
  color: var(--fd-text-primary);
}

.case-dropdown__item-desc {
  font-size: 11px;
  color: var(--fd-text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.mobile-icon {
  font-size: 14px;
}

.app-main {
  flex: 1;
  min-height: 0;
  position: relative;
  overflow: hidden;
}

.app-main__viewport {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: transparent;
}

/**
 * 移动端预览：
 * 主区域收缩为 375px 宽（iPhone 视口），居中显示，
 * 外面用阴影 + 留白模拟手机外壳；
 * 内部的 :root 上会触发 :root.is-mobile-preview 类选择器，
 * 钉钉模式节点卡片自动从 220px 缩为 160px，padding 收紧等。
 */
.app-main--mobile {
  display: flex;
  justify-content: center;
  align-items: stretch;
  background: #2c2c2c; /* 手机外壳外侧深色背景 */
  padding: 12px;
}

.app-main--mobile .app-main__viewport {
  flex: 0 0 375px;       /* 防止被 flex 拉伸到全宽 */
  width: 375px;
  max-width: 375px;
  background: #f5f7fa;
  border-radius: 24px; /* 手机圆角 */
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3), 0 0 0 8px #1a1a1a, 0 0 0 10px #333;
  overflow: hidden;
}
</style>
