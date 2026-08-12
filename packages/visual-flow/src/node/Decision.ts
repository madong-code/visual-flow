// Decision.ts
import { ColorEnum, NodeStateEnum } from "../types/enums";
import { DiamondNode, DiamondNodeModel, h } from "@logicflow/core";
import decisionQSvgStr from '../assets/decision-cha.svg?raw'
import { parseSvg, getCssVar } from '../tool'
const paths = parseSvg(decisionQSvgStr)
class DecisionModel extends DiamondNodeModel {
  setAttributes(): void {
    this.text.value = "";
    // 菱形视觉略小于圆（内切占位小），外接框调到 48×48 使其视觉与开始圆(直径40)一致
    this.rx = 24; // 菱形宽 = 2*rx = 48
    this.ry = 24; // 菱形高 = 2*ry = 48
    this.text.draggable = false;
    this.text.editable = false;
    // 禁止节点拖拽调整大小
    this.resizable = false;
  }
  initNodeData(data: any): void {
    super.initNodeData(data);
    // 构造后再强制一次，确保生效
    this.rx = 24;
    this.ry = 24;
  }
  getNodeStyle() {
    const theme = this.graphModel.props.theme;
    const style = super.getNodeStyle();
    if(this.properties.state == NodeStateEnum.history) {
      style.stroke = theme.historyColor || ColorEnum.historyColor;
    } else if(this.properties.state == NodeStateEnum.active) {
      style.stroke = theme.activeColor || ColorEnum.activeColor;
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

class DecisionView extends DiamondNode {
  private getLabelShape() {
    const { model } = this.props;
    const { x, y} = model;
    const style = model.getNodeStyle();
    const innerWH = 20;
    return h(
      "svg",
      {
        x: x - innerWH/2,
        y: y - innerWH/2,
        width: innerWH,
        height: innerWH,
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
  getShape(): any {
  const outCircle = super.getShape();
  return h("g", {}, [
    outCircle,
    this.getLabelShape()
  ]);
}
}

export default {
  type: "decision",
  view: DecisionView,
  model: DecisionModel,
};
