import { createApp } from 'vue'
import './style.css'
import './theme.css'
import App from './App.vue'
// 演示站宿主 UI 仍用 element-plus（仅 examples 自用，npm 包不依赖）
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'

// 暗黑主题持久化：读取 localStorage，默认明亮
const savedTheme = localStorage.getItem('visual-flow-theme') || 'light'
if (savedTheme === 'dark') {
  document.documentElement.setAttribute('data-theme', 'dark')
} else {
  document.documentElement.removeAttribute('data-theme')
}

createApp(App).use(ElementPlus).mount('#app')
