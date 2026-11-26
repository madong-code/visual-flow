// SubProcess.ts
import { h } from "@logicflow/core";
import { RectResize } from "@logicflow/extension";
import subProcessSvgStr from '../assets/subProcess.svg?raw'
import { parseSvg, getCssVar } from '../tool'
import { ColorEnum, NodeStateEnum } from "../types/enums";
const paths = parseSvg(subProcessSvgStr)
class SubProcessModel extends RectResize.model {
  setAttributes(): void {
    // 允许节点拖拽调整大小
    this.resizable = true;
    if((this.text && this.text.value == "") || !this.text) {
      this.text.value = "子流程";
    }
    // 运行时协办徽标（加签/会签）：文本后缀注入（仅 viewer 预览时由 highLight 注入 properties，不会落盘）
    const cosignProps = this.properties.cosign as { label?: string } | undefined;
    if (cosignProps?.label && this.text && !this.text.value.includes(`（${cosignProps.label}）`)) {
      this.text.value = `${this.text.value}（${cosignProps.label}）`;
    }
    // 从 properties 读取宽高，明确指定则用 properties 的，否则强制默认 120×40
    // （BaseNodeModel 默认 _height=80 会导致直接 this.height=40 被覆盖，必须无条件覆盖）
    const { width, height } = this.properties as { width?: number | string; height?: number | string };
    const parsedWidth = width !== undefined && width !== null ? Number(width) : NaN;
    const parsedHeight = height !== undefined && height !== null ? Number(height) : NaN;
    if (!isNaN(parsedWidth) && parsedWidth > 0) {
      this.width = parsedWidth;
    } else {
      // 与 Task 宽度一致，120×40 协调不变形
      this.width = 120;
    }
    if (!isNaN(parsedHeight) && parsedHeight > 0) {
      this.height = parsedHeight;
    } else {
      this.height = 40;
    }
  }
  getNodeStyle() {
    const theme = this.graphModel.props.theme;
    const style = super.getNodeStyle();
    if(this.properties.state == NodeStateEnum.history) {
      style.stroke = theme.historyColor || ColorEnum.historyColor;
    } else if(this.properties.state == NodeStateEnum.active) {
      style.stroke = theme.activeColor || ColorEnum.activeColor;
    } else if(this.properties.state == NodeStateEnum.suspended) {
      // 挂起（加签/会签等待协办）：橙色虚线描边
      style.stroke = '#fa8c16';
      style.strokeDasharray = '4 3';
      style.strokeWidth = 2;
    } else {
      style.stroke = getCssVar('--fd-node-stroke', theme.nodeDefaultColor || ColorEnum.nodeDefaultColor);
    }
    // 节点内部填充色随主题变化（暗黑下为深色）
    if (!theme?.fill) {
      style.fill = getCssVar('--fd-node-fill', style.fill || '#ffffff');
    }
    // style.strokeDasharray = "3 3";
    return style;
  }
}

class SubProcessView extends RectResize.view {
  private getLabelShape() {
    const { model } = this.props;
    const { x, y, width, height } = model;
    const style = model.getNodeStyle();
    return h(
      "svg",
      {
        x: x - width / 2 + 5,
        y: y - height / 2 + 5,
        width: 25,
        height: 25,
        viewBox: "0 0 1024 1024"
      },
      ...paths.map(d=>{
        return h("path", {
          fill: style.stroke,
          d
        })
      }),
    );
  }
  
  /**
   * 完全自定义节点外观方法
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  getResizeShape(): any {
    const { model } = this.props;
    const { x, y, width, height, radius } = model;
    const style = model.getNodeStyle();
    return h("g", {}, [
      h("rect", {
        ...style,
        x: x - width / 2,
        y: y - height / 2,
        rx: radius,
        ry: radius,
        width,
        height
      }),
      this.getLabelShape()
    ]);
  }
}

export default {
  type: "sub_process",
  view: SubProcessView,
  model: SubProcessModel,
};
