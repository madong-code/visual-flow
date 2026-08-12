import { PolylineEdge, PolylineEdgeModel } from "@logicflow/core";
import { ColorEnum, NodeStateEnum } from "../types/enums";
import { getCssVar } from "../tool";

class TransitionModel extends PolylineEdgeModel {

  getEdgeStyle() {
    const theme = this.graphModel.props.theme || {};
    const style = super.getEdgeStyle();
    // 强制覆盖 stroke，避免 LogicFlow 默认主题的红色穿透
    if(this.properties.state == NodeStateEnum.history) {
      style.stroke = theme.historyColor || ColorEnum.historyColor;
    } else if(this.properties.state == NodeStateEnum.active) {
      style.stroke = theme.activeColor || ColorEnum.activeColor;
    } else {
      style.stroke = getCssVar('--fd-edge-stroke', theme.edgePrimaryColor || ColorEnum.edgePrimaryColor);
    }
    return style;
  }
}
class TransitionEdge extends PolylineEdge {

}
export default {
  type: "transition",
  view: TransitionEdge,
  model: TransitionModel
}