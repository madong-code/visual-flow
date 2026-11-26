<template>
  <FlowDesigner
    v-model:value="graphData"
    :mode="designerMode"
    :theme="theme"
    :highLight="highLightData"
    @on-init="handleInit"
    @on-save="handleSave"
  />
</template>
<script setup lang="ts">
import { inject, ref, type Ref } from 'vue';
import FlowDesigner from '../../packages/visual-flow/index'
import type { FDHighLightType } from '../../packages/visual-flow/src/types';
import CustomHtml from './CustomHtml';
import LeaveJson from '../assets/wf-leave.json'

/**
 * 模式切换按钮已统一移到 App.vue 顶部导航栏（仅 home 案例可见），
 * 这里通过 inject 接收 App.vue 提供的 designerMode。
 */
const designerMode = inject<Ref<'canvas' | 'dingtalk'>>('visualFlowMode', ref('canvas') as Ref<'canvas' | 'dingtalk'>)
// import MyInput from './MyInput.vue'
const theme = {
  activeColor: 'red'
}
// 不传 process-form：演示站直接设计导出完整 JSON 定义的场景，
// fallback 内置 schema.process 完整 15 字段（自定义 processForm 用法见下方注释示例）
// const processForm = {
//   labelWidth: '130px',
//   formItems: [
//     {
//       name: 'name',
//       label: '流程编码',
//       component: 'Input',
//       componentProps: { placeholder: '请输入流程定义唯一编码' }
//     },
//     {
//       name: 'display_name',
//       label: '流程名称',
//       component: 'Input',
//       componentProps: { placeholder: '请输入流程显示名称' }
//     },
//     {
//       name: 'type',
//       label: '流程类型',
//       component: 'Select',
//       defaultValue: 'snaker',
//       componentProps: {
//         placeholder: '请选择流程类型',
//         options: [
//           { label: '主流程', value: 'snaker' },
//           { label: '子流程', value: 'sub' }
//         ]
//       }
//     }
//   ]
// }
const highLightData = ref<FDHighLightType>()
// const dndPanel :Array<FDPatternItem>= [{
//       sort: 1,
//       type: 'custom-html-test',
//       text: '测试',
//       label: '测试',
//       icon: StartSvg,
//       hide: false,
//       nodeClick(event: any){
//         console.log('start', event)
//       }
//     },{
//       type: 'sub_process',
//       sort: 100,
//       drawerTitle: '自定义子流程节点属性',
//       form: {
//         labelWidth: '130px',
//         formItems: [{
//           name: "name1",
//           label: "流程定义唯一编码1",
//           component: 'Input',
//           componentProps: {
//             placeholder: '请输入流程定义唯一编码1'
//           }
//         }, ]
//       }
//     }]
// const control = [{
//   key: 'save',
//   // hide: true
// }, {
//       key: 'my-zoom-out',
//       iconClass: 'lf-control-save',
//       title: '自定义保存',
//       text: '自定义保存',
//       // sort: 45,
//       onClick: (lf: any) => {
        
//         console.log(lf.getGraphData())
//       },
//     },]
const graphData = ref(LeaveJson);
  // const handleClick = () =>{
  //   highLightData.value = {
  //     "history_node_names": ["1"],
  //     "history_edge_names": ["1-2"],
  //     "active_node_names": ["2"]
  //   }
  // }
  const handleInit = (lf: any) => {
    // 钉钉模式 emit 的 api 实例没有 register 方法（只在画布模式的 lf 上存在）
    if (typeof lf?.register === 'function') {
      lf.register(CustomHtml);
    }
  }
  const handleSave = (data: any) => {
    console.log('save', data)
  } 
</script>
<style>
.lf-control-myicon {
  background: url('../../packages/visual-flow/src/assets/start.svg');
}
</style>
