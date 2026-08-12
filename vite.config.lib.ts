import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'node:url'

// 兼容 ESM（package.json type:module，无 __dirname）
const __dirname = path.dirname(fileURLToPath(import.meta.url))

// https://vitejs.dev/config/
export default defineConfig({
    plugins: [vue(),{
        name: 'svg-transform',
        transform(code, id) {
          if (id.endsWith('.svg')) {
            const base64Str = fs.readFileSync(id, 'base64')
            return {
              code: `export default 'data:image/svg+xml;base64,${base64Str}'`,
              map: null,
            }
          }
        },
      },
      {
        // 构建完成后把 README/LICENSE/NOTICE 复制到 lib/（随包发布，业务工程引 lib 时可直接查看文档与版权声明）
        // 注：docs/ 目录（详细二开文档）仅存于工程源码内部维护，不复制进 lib
        name: 'copy-docs-to-lib',
        apply: 'build',
        writeBundle() {
          const root = path.resolve(__dirname)
          const outDir = path.resolve(__dirname, 'lib')
          for (const f of ['README.md', 'LICENSE', 'NOTICE']) {
            const src = path.join(root, f)
            if (fs.existsSync(src)) {
              fs.copyFileSync(src, path.join(outDir, f))
              console.log(`[copy-docs] ${f} -> lib/${f}`)
            }
          }
        },
      }],
    build: {
        outDir: './lib',
        // 不压缩
        minify: false,
        // 启用sourcemap
        sourcemap: true,
        lib: {
            entry: './packages/visual-flow/index.ts', // 单包双模式入口
            name: 'FlowDesigner',
            // 显式指定产物文件名（es → visual-flow.js，umd → visual-flow.umd.cjs）
            fileName: 'visual-flow',
            formats: ['es', 'umd'],
        },
        rollupOptions: {
            external: ['vue'], // 外部依赖，根据实际情况添加
        },
    }, 
})
