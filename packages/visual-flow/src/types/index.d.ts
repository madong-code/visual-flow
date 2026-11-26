import type { VNode, PropType } from "vue";
/**
 * 图数据结构（自包含，与 @logicflow/core 的 GraphConfigData 结构等价）
 * 不直接引用 @logicflow/core，保证类型链可独立解析
 */
export declare type FDGraphConfigData = {
  nodes?: Array<Record<string, any>>;
  edges?: Array<Record<string, any>>;
}
/**
 * 流程设计器配置数据
 */
export declare type FDConfigData = {
  name?: string; // 唯一编码-流程名称
  display_name?: string; // 流程显示名称
  type?: string; // 流程类型
  instance_url?: string; // 启动实例要填写的表单key
  expire_time?: string; // 期待完成时间变量key
  instance_no_class?: string; // xx.DefaultNoGenerator	实例编号生成器实现类
  mode?: 'canvas' | 'dingtalk'; // 渲染模式
} & FDGraphConfigData
/**
 * 主题颜色配置
 */
export declare type FDThemeConfig = {
  primaryColor?: string; // 主题色
  edgePrimaryColor?: string; // 边主题色
  activeColor?: string; // 进行时节点颜色
  historyColor?: string; // 历史节点/边颜色
  backgroundColor ?: string;// 画布背景颜色
}
/**
 * 节点成员进度（node_progress 列表项）
 */
export declare type FDNodeProgressMember = {
  id: string; // 用户ID
  name: string; // 用户姓名（后端组装）
  done?: boolean; // 是否已完成（历史任务办理人）
  active?: boolean; // 当前轮到的办理人（进行中任务 / 顺序会签）
  pending?: boolean; // 是否未轮到（依次协办模式排队中，灰色显示）
}
export declare type FDNodeCosignMember = {
  id: string; // 用户ID
  name: string; // 用户姓名（后端组装）
  seq?: number; // 依次模式顺位号（从 1 开始，并行模式也有值但无意义）
  done?: boolean; // 已办结
  active?: boolean; // 办理中（并行待办理 / 依次轮到）
  pending?: boolean; // 未轮到（依次模式排队）
}
/**
 * 运行时协办组元数据（加签/会签，后端从协办表聚合）
 */
export declare type FDNodeCosign = {
  kind?: 'add_sign' | 'countersign'; // 协办类型：加签 / 会签
  mode?: 'back_to_me' | 'forward'; // 前加签=办结回到本节点终审 / 后加签=直接流转
  order?: 'parallel' | 'serial'; // 并行 / 依次
  total?: number; // 协办组总人数（含未轮到）
  finished?: number; // 已办结人数
  label?: string; // 后端组装徽标文案：如 '加签中 1/3'
  initiator?: string; // 发起人姓名（协办记录 created_by）
  comment?: string; // 发起意见
  members?: Array<FDNodeCosignMember>; // 协办组专属名单（与节点办理人 members 区分）
}
/**
 * 高亮数据类型
 */
export declare type FDHighLightType = {
  history_node_names?: Array<string>; // 历史节点名称
  history_edge_names?: Array<string>; // 历史边名称
  active_node_names?: Array<string>; // 活跃节点名称
  suspended_node_names?: Array<string>; // 挂起节点名称（加签/会签等待协办的锚点）
  /**
   * 节点成员进度（可选）：key=节点 id，value=该节点办理人列表及完成状态
   * 任意节点可带（历史节点 done、进行中节点 active、依次未轮到 pending）；
   * 会签节点额外带 type 区分并行/顺序；
   * 运行时加签/会签节点额外带 cosign 元数据与 suspended 挂起标记
   * 钉钉模式 NodeCard 存在时渲染成员列表回显，不存在时保持现状
   */
  node_progress?: {
    [nodeId: string]: {
      type?: 'PARALLEL' | 'SEQUENTIAL'; // 会签类型（仅会签节点）
      members: Array<FDNodeProgressMember>;
      cosign?: FDNodeCosign; // 运行时协办组（加签/会签）
      suspended?: boolean; // 锚点任务挂起（等待协办办结）
    }
  }
}
/**
 * 拖拽面板数据类型
 */
export declare type FDPatternItem = {
  type?: string;
  text?: string;
  label?: string;
  icon?: string;
  className?: string;
  properties?: object;
  callback?: () => void;
  hide?: boolean; // 是否隐藏
  sort?: number; // 排序字段
  drawerTitle?: string;// 抽屉标题
  nodeClick?: (e: any) => void;
  form?: FDFormType; // 表单配置
};
/**
 * 表单数据类型
 */
export declare type FDFormType = {
  labelWidth?: string;
  formItems: Array<FDFormItemType>;
} 
/**
 * 表单项数据类型
 */
export declare type FDFormItemType = {
  name: string; // 表单项名称
  label?: string; // 表单项标签
  component?: 'Input' | 'Select'; // 表单组件
  render?: (args: any) => VNode;
  componentProps?: any; // 表单组件属性
  slot?: string;
  helpMessage?: string | Array<string>;
  formItemProps?: any;
  // 默认值
  defaultValue?: any;
  // 条件显隐：返回 false 时表单隐藏该项，写回时按"删键"处理
  show?: (model: Record<string, any>) => boolean;
  // 写回前判空：返回 true 时不写回（删键），如空值/0/false 等缺省语义
  omit?: (value: any, model: Record<string, any>) => boolean;
  // 写回前校验：返回错误文案（或词条 key）时拦写并提示
  validate?: (value: any, model: Record<string, any>) => string | undefined;
  // 一值写多键：办理协同三档等虚拟键翻译为引擎键写集
  multiWrite?: (value: any, model: Record<string, any>) => Array<{ key: string; value?: any; remove?: boolean }>;
  // 写回前换型：如文本框里的整数字面量 → Number
  cast?: (value: any) => any;
}
/**
 * 控制面板数据类型
 */
export declare type FDControlItem = {
  key?: string; // 唯一编码
  iconClass?: string; // 图标类
  title?: string; // 标题
  text?: string; // 文本
  onClick?: Function // 事件函数
  hide?: boolean; // 是否隐藏
  sort?: number; // 排序字段
}