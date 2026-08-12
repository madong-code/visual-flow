/**
 * 二开文档配套的自定义节点 / 边定义
 *
 * 对应 docs/二次开发指南.md：
 * - 「四、自定义节点」：SVG 节点（model/view）/ HTML 节点（HtmlResize）/ Vue 节点（createApp）
 * - 「五、自定义边」：PolylineEdgeModel.getEdgeStyle
 *
 * 用法：在 on-init 里 lf.register(...)（仅画布模式）
 */
import { h, createApp } from 'vue'
import { RectResize, HtmlResize } from '@logicflow/extension'
import { PolylineEdge, PolylineEdgeModel } from '@logicflow/core'
// 复用库内置工具与图标（业务工程应自行封装）
import { parseSvg, getCssVar } from '../../../packages/visual-flow/src/tool'
import { ColorEnum, NodeStateEnum } from '../../../packages/visual-flow/src/types/enums'
import MySvgIconStr from '../../../packages/visual-flow/src/assets/custom.svg?raw'
import MyVueNodeContent from './MyVueNodeContent.vue'

// ───────────────────────────────────────────────
// 1. SVG 节点：矩形 + 图标，颜色跟随暗黑主题
// ───────────────────────────────────────────────
const svgPaths = parseSvg(MySvgIconStr)

class MySvgNodeModel extends RectResize.model {
  setAttributes(): void {
    this.resizable = true
    if (!this.text?.value) this.text.value = 'SVG节点'
    const { width, height } = this.properties || {}
    const w = Number(width)
    const h = Number(height)
    this.width = w > 0 ? w : 120
    this.height = h > 0 ? h : 40
  }
  getNodeStyle() {
    const theme = this.graphModel.props.theme
    const style = super.getNodeStyle()
    if (this.properties.state === NodeStateEnum.history) {
      style.stroke = theme.historyColor || ColorEnum.historyColor
    } else if (this.properties.state === NodeStateEnum.active) {
      style.stroke = theme.activeColor || ColorEnum.activeColor
    } else {
      style.stroke = getCssVar('--fd-node-stroke', theme.nodeDefaultColor || ColorEnum.nodeDefaultColor)
    }
    if (!theme?.fill) {
      style.fill = getCssVar('--fd-node-fill', style.fill || '#ffffff')
    }
    return style
  }
}

class MySvgNodeView extends RectResize.view {
  getResizeShape(): any {
    const { model } = this.props
    const { x, y, width, height, radius } = model
    const style = model.getNodeStyle()
    return h('g', {}, [
      h('rect', {
        ...style,
        x: x - width / 2,
        y: y - height / 2,
        rx: radius,
        ry: radius,
        width,
        height,
      }),
      // 左侧图标
      h(
        'svg',
        {
          x: x - width / 2 + 5,
          y: y - height / 2 + 5,
          width: 25,
          height: 25,
          viewBox: '0 0 1024 1024',
        },
        ...svgPaths.map((d: string) => h('path', { fill: style.stroke, d }))
      ),
    ])
  }
}

export const MySvgNode = { type: 'my-node', view: MySvgNodeView, model: MySvgNodeModel }

// ───────────────────────────────────────────────
// 2. HTML 节点：HtmlResize.setHtml 写 DOM
// ───────────────────────────────────────────────
class MyHtmlNodeModel extends HtmlResize.model {
  setAttributes(): void {
    this.text.editable = false
  }
}

class MyHtmlNodeView extends HtmlResize.view {
  shouldUpdate(): boolean {
    const data = JSON.stringify({
      ...this.props.model.getProperties(),
      isHovered: this.props.model.isHovered,
      isSelected: this.props.model.isSelected,
    })
    if (this.preProperties && this.preProperties === data) return false
    this.preProperties = data
    return true
  }
  // LogicFlow HtmlResizeView 基类签名：rootEl 为 SVGForeignObjectElement，内部按 HTMLElement 使用
  setHtml(rootEl: SVGForeignObjectElement) {
    const root = rootEl as unknown as HTMLElement
    root.innerHTML = ''
    const el = document.createElement('div')
    el.style.width = '100%'
    el.style.height = '100%'
    el.style.display = 'flex'
    el.style.alignItems = 'center'
    el.style.justifyContent = 'center'
    el.style.gap = '6px'
    el.style.fontSize = '12px'
    el.style.borderRadius = '4px'
    el.style.boxSizing = 'border-box'
    el.style.background = this.props.model.isHovered ? '#fff7e6' : '#fffbe6'
    el.style.border = this.props.model.isHovered ? '2px solid #fa8c16' : '2px solid #e6a23c'
    el.innerHTML = '<b style="font-size:10px;background:#e6a23c;color:#fff;padding:1px 5px;border-radius:3px">HTML</b><span>HTML节点</span>'
    root.appendChild(el)
  }
  getText(): null {
    return null
  }
}

export const MyHtmlNode = { type: 'my-html', view: MyHtmlNodeView, model: MyHtmlNodeModel }

// ───────────────────────────────────────────────
// 3. Vue 节点：HtmlResize + createApp 挂载 .vue 组件
// ───────────────────────────────────────────────
class MyVueNodeModel extends HtmlResize.model {
  setAttributes(): void {
    this.text.editable = false
  }
}

class MyVueNodeView extends HtmlResize.view {
  app: any
  vnode: any
  isMounted = false

  constructor(props: any) {
    super(props)
    this.vnode = h(MyVueNodeContent, {
      model: props.model,
      isHovered: props.model.isHovered,
      isSelected: props.model.isSelected,
    })
    this.app = createApp({ render: () => this.vnode })
  }

  shouldUpdate(): boolean {
    const data = JSON.stringify({
      ...this.props.model.getProperties(),
      isHovered: this.props.model.isHovered,
      isSelected: this.props.model.isSelected,
    })
    if (this.preProperties && this.preProperties === data) return false
    this.preProperties = data
    return true
  }

  setHtml(rootEl: SVGForeignObjectElement) {
    const root = rootEl as unknown as HTMLElement
    if (!this.isMounted) {
      root.innerHTML = ''
      const el = document.createElement('div')
      el.style.width = '100%'
      el.style.height = '100%'
      root.appendChild(el)
      this.app.mount(el)
      this.isMounted = true
    } else {
      this.vnode.component.props.isHovered = this.props.model.isHovered
      this.vnode.component.props.isSelected = this.props.model.isSelected
      this.vnode.component.props.model = {
        data: {
          id: this.props.model.id,
          type: this.props.model.type,
          text: this.props.model.text,
          properties: this.props.model.properties,
        },
      }
    }
  }

  getText(): null {
    return null
  }
}

export const MyVueNode = { type: 'my-vue', view: MyVueNodeView, model: MyVueNodeModel }

// ───────────────────────────────────────────────
// 4. 自定义边：覆写 getEdgeStyle 跟随主题
// ───────────────────────────────────────────────
class MyEdgeModel extends PolylineEdgeModel {
  getEdgeStyle() {
    const theme = this.graphModel.props.theme || {}
    const style = super.getEdgeStyle()
    if (this.properties.state === NodeStateEnum.history) {
      style.stroke = theme.historyColor || ColorEnum.historyColor
    } else if (this.properties.state === NodeStateEnum.active) {
      style.stroke = theme.activeColor || ColorEnum.activeColor
    } else {
      style.stroke = getCssVar('--fd-edge-stroke', theme.edgePrimaryColor || ColorEnum.edgePrimaryColor)
    }
    return style
  }
}

class MyEdgeView extends PolylineEdge {}

export const MyEdge = { type: 'my-edge', view: MyEdgeView, model: MyEdgeModel }
