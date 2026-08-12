/**
 * 解析svg字符串，获取path中的d属性值
 */
export const parseSvg = (svgStr: string) => {
  const parser = new DOMParser()
  const svgDoc = parser.parseFromString(svgStr, 'image/svg+xml')
  const svgElements = svgDoc.getElementsByTagName('path')
  const paths = []
  // 遍历svgElements，获取path中的d属性值
  for (let i = 0; i < svgElements.length; i++) {
    const path = svgElements[i]
    const d = path.getAttribute('d')
    if (d) {
      paths.push(d)
    }
  }
  return paths
}

/**
 * 读取 CSS 变量值（用于 canvas 模式节点/边适配暗黑主题）
 * 支持从 <html>（根）读取，也支持回退到默认值
 */
export const getCssVar = (name: string, fallback: string): string => {
  try {
    const root = document.documentElement
    const val = getComputedStyle(root).getPropertyValue(name).trim()
    return val || fallback
  } catch {
    return fallback
  }
}