# Whale Framely — Experience Review

独立产品体验研究，非 Whale 官方页面。Whale 是公司品牌；Whale TV 是旗下另一款产品，不在本次评估范围。页面文字、3W2H 决策摘要、叙事过渡与照片映射位于 `src/whale-content.json`，设备实拍位于 `public/images/whale/`，九张用户提供的参考图位于 `public/images/references/`。PRD V0.2 位于 `public/whale-calendar-prd-v0.2.md`，同名 HTML 是阅读页；第 17 章为决策摘要、参考图转译与视觉叙事。V0.1 保留作为原始草案。

## 本地开发

```sh
npm install
npm run build
```

预览可运行 `npx vite --base=/project/whale-experience/`。发布基路径为 `/project/whale-experience/`，构建后把 `dist/` 内容复制到作品站的 `site/project/whale-experience/`。项目未配置 Lint 命令；构建包含 TypeScript 检查。

替换照片时，在 `src/whale-content.json` 中更新文件名与说明，放入相应图片目录，再构建。第三方参考图仅用于设计原则对照，不能标作 Whale 产品画面或原创概念；公开使用前仍需核对原作者与授权。真机观察、照片事实、方案和待验证问题应保持清晰区分。
