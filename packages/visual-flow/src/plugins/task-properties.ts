import { ReapplyModeEnum } from '../types/enums'
import type { FDFormItemType } from '../types'

/**
 * 审批任务节点属性契约（与后端引擎对齐；本地 snake_case 键契约）
 *
 * reapply_mode「退回发起人后的重提方式」与 perform_type / countersign_type 同级，
 * 平铺写在 properties 里（不是 properties.ext）。
 * 引擎只认 NORMAL / RETURN_TO_SOURCE；缺省、空串与其他值一律按 NORMAL 处理，
 * 设计器侧同口径归一，保证不会把空值/非法值写回流程定义。
 */
export function normalizeReapplyMode(value: unknown): ReapplyModeEnum | string {
  // 缺省/空串按 NORMAL；合法值原样返回；非空非法值必须保留原值交给上层报错，不得静默改写
  if (value === undefined || value === null || value === '') return ReapplyModeEnum.normal
  return value as ReapplyModeEnum | string
}

/** 非空且不是 NORMAL/RETURN_TO_SOURCE：配置错误，调用方应提示并保留原值 */
export function isInvalidReapplyMode(value: unknown): boolean {
  return value !== undefined && value !== null && value !== ''
    && value !== ReapplyModeEnum.normal && value !== ReapplyModeEnum.returnToSource
}

/**
 * 办理协同三档与已办撤回开关，与 reapply_mode 同层平铺在 properties，不进 ext / field：
 *   collab_mode          三档单选虚键（none/afterSign/dynamicCountersign），只活在表单模型，
 *                        落盘翻译成 allow_add_sign / dynamic_countersign 两枚引擎键（见 collabModeWrites）
 *   allow_add_sign       布尔，缺省＝不写键＝false（后加签档）
 *   dynamic_countersign  布尔，缺省＝不写键＝false（动态会签档；与 allow_add_sign 互斥）
 *   add_sign_max_rounds  整数 ≥0，缺省＝不写键＝0＝不限轮次；两协同档共用
 *   allow_recall         布尔，缺省＝不写键＝false（已办撤回）
 * 会签节点／申请节点配了由引擎解析期报错；设计器侧整组隐藏（showCollabGroup——
 * 抽屉注入伪键 __collabHidden，伪键永不写回定义）。
 */
export function showAddSignRounds(model: Record<string, any>): boolean {
  return model.collab_mode === 'afterSign' || model.collab_mode === 'dynamicCountersign'
}

/** 空值与 0 都等于「不限轮次」的缺省语义，一律删键 */
export function omitAddSignMaxRounds(value: unknown): boolean {
  if (value === undefined || value === null || value === '') return true
  return Number(value) === 0
}

/** 只收非负整数的字面量；负数、小数、非数字都返回错误文案，交调用方提示且不写回 */
export function validateAddSignMaxRounds(value: unknown): string | undefined {
  if (value === undefined || value === null || value === '') return undefined
  return /^\d+$/.test(String(value).trim()) ? undefined : '后加签轮次上限只能填不小于 0 的整数'
}

/** 引擎侧是整数，文本框里拿到的是字符串，写回前换算 */
export function castAddSignMaxRounds(value: unknown): number | undefined {
  const raw = String(value ?? '').trim()
  return raw === '' ? undefined : Number(raw)
}

/** 办理协同三档取值 */
export type FDCollabMode = 'none' | 'afterSign' | 'dynamicCountersign'

/**
 * 回显派生：两键同 true＝互斥脏态（手写 JSON 才配得出来）⇒ 返回 ''。
 * Select 无此选项，validate 把它变红错，择一修好之前该字段不落盘。
 */
export function deriveCollabMode(model: Record<string, any>): FDCollabMode | '' {
  const addSign = model.allow_add_sign === true
  const dynamic = model.dynamic_countersign === true
  if (addSign && dynamic) return ''
  if (addSign) return 'afterSign'
  if (dynamic) return 'dynamicCountersign'
  return 'none'
}

/** 三档到引擎键的写集；''＝互斥脏态，返回空集（本次不写回） */
export function collabModeWrites(
  value: unknown,
): Array<{ key: string; value?: any; remove?: boolean }> {
  if (value === 'afterSign') {
    return [
      { key: 'allow_add_sign', value: true },
      { key: 'dynamic_countersign', remove: true },
    ]
  }
  if (value === 'dynamicCountersign') {
    return [
      { key: 'dynamic_countersign', value: true },
      { key: 'allow_add_sign', remove: true },
    ]
  }
  if (value === 'none') {
    return [
      { key: 'allow_add_sign', remove: true },
      { key: 'dynamic_countersign', remove: true },
    ]
  }
  return []
}

export function validateCollabMode(value: unknown): string | undefined {
  return value === '' || value === null || value === undefined
    ? '后加签与动态会签互斥，请选择其一'
    : undefined
}

/** allow_recall 布尔，缺省＝不写键＝false */
export function omitAllowRecall(value: unknown): boolean {
  return value !== true
}

/** 协同/撤回组显隐：抽屉对会签节点与申请节点注入 __collabHidden＝true（伪键，永不写回定义） */
export function showCollabGroup(model: Record<string, any>): boolean {
  return model.__collabHidden !== true
}

/**
 * 会签节点判据：perform_type 双形都收（引擎侧数字 1、本设计器历史写法字符串 'ALL'），
 * countersign_type 在场等同会签。
 */
export function isCountersignNode(
  properties: Record<string, any> | undefined | null,
): boolean {
  if (!properties) return false
  const pt = properties.perform_type
  return pt === 1 || pt === 'ALL'
    || (properties.countersign_type !== undefined && properties.countersign_type !== null)
}

/**
 * 一次表单改动落到节点属性该怎么走：
 * set=写值、remove=删键、skip=非法值保持属性原样（error 为待提示文案）、
 * writes=多键写集（办理协同三档：一值翻译成 allow_add_sign/dynamic_countersign 两键的 set/删）。
 * 画布抽屉与钉钉编辑面板共用这一个出口，两种模式的行为不允许分叉。
 */
export function decidePropertyWrite(
  item: FDFormItemType,
  value: any,
  model: Record<string, any>,
): { kind: 'set'; value: any } | { kind: 'remove' } | { kind: 'skip'; error?: string }
  | { kind: 'writes'; writes: Array<{ key: string; value?: any; remove?: boolean }> } {
  const error = item.validate?.(value, model)
  if (error) return { kind: 'skip', error }
  if (item.show && !item.show(model)) return { kind: 'remove' }
  if (item.multiWrite) return { kind: 'writes', writes: item.multiWrite(value, model) }
  if (item.omit?.(value, model)) return { kind: 'remove' }
  return { kind: 'set', value: item.cast ? item.cast(value) : value }
}

// ── 任务时限四键＋回调──────────────────────────────────────────────────────
// reminder_time / expire_time 接受：相对量（锚点＝任务创建时刻，如 15m / +2h）、
// 每日 HH:mm、绝对时间 yyyy-MM-dd HH:mm:ss，或流程变量名；留空＝不配。
// 判据与引擎一致：以数字开头的串必须落进前三档，否则报错；含空白但不是绝对时间也报错
// （变量名不会有空白）。reminder_repeat 只收「正整数＋s/m/h/d」，0 不等于不限——它是非法值。
// callback 只校验形状（不含空白）；是否已注册由运行时判定（未注册＝可见失败）。

const RELATIVE = /^\+?\d+[smhd]$/
const HHMM = /^(\d{1,2}):(\d{2})$/
const DATETIME = /^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2}):(\d{2})$/

function validateTimeExpr(value: unknown, errMsg: string): string | undefined {
  const raw = String(value ?? '').trim()
  if (!raw) return undefined
  if (RELATIVE.test(raw)) return undefined
  const hm = HHMM.exec(raw)
  if (hm) return Number(hm[1]) <= 23 && Number(hm[2]) <= 59 ? undefined : errMsg
  const dt = DATETIME.exec(raw)
  if (dt) {
    const d = new Date(`${dt[1]}-${dt[2]}-${dt[3]}T${dt[4]}:${dt[5]}:${dt[6]}`)
    return Number.isNaN(d.getTime()) ? errMsg : undefined
  }
  if (/^\d/.test(raw) || /\s/.test(raw)) return errMsg
  return undefined
}

/** 提醒时间（变量名允许，不做存在性校验——发起时才求值） */
export function validateReminderTime(value: unknown): string | undefined {
  return validateTimeExpr(value, '格式不合法：支持 15m、HH:mm、yyyy-MM-dd HH:mm:ss 或变量名')
}

/** 期待完成时间（格式同提醒时间） */
export function validateExpireTime(value: unknown): string | undefined {
  return validateTimeExpr(value, '格式不合法：支持 15m、HH:mm、yyyy-MM-dd HH:mm:ss 或变量名')
}

/** 重复提醒间隔：正整数＋s/m/h/d；留空＝只提醒一次 */
export function validateReminderRepeat(value: unknown): string | undefined {
  const raw = String(value ?? '').trim()
  if (!raw) return undefined
  const m = /^(\d+)([smhd])$/.exec(raw)
  if (!m) return '重复间隔须为 正整数＋s/m/h/d（如 30m），且必须大于 0'
  return Number(m[1]) > 0 ? undefined : '重复间隔须为 正整数＋s/m/h/d（如 30m），且必须大于 0'
}

/** 回调名称：留空＝不回调；只校验形状（不含空白） */
export function validateCallbackName(value: unknown): string | undefined {
  const raw = String(value ?? '').trim()
  if (!raw) return undefined
  return /\s/.test(raw) ? '回调名称不能包含空白字符' : undefined
}
