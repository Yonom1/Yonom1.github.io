# 刘晓睿的个人主页

基于 [Jekyll](https://jekyllrb.com/) 与自定义模板，由 GitHub Pages 托管。中英文页面共用项目、近况与教育数据。

## 内容维护

| 内容 | 文件 |
| --- | --- |
| 姓名、联系方式与站点信息 | `_config.yml`、`_data/authors.yml` |
| 首页介绍、入学去向、个人目标、教育 | `_data/profile.yml` |
| 科研经历（按文件顺序展示） | `_data/experience.yml`、`_includes/experience.html` |
| 论文、作者顺序与会议 | `_data/publications.yml`、`_includes/citation.html` |
| 中英文论文详情 | `papers/*.md`、`en/papers/*.md` |
| 近况（日期倒序） | `_data/news.yml` |
| 项目排序、摘要、封面与首页精选 | `_data/projects.yml` |
| 中文与英文项目详情 | `project/*.md`、`en/project/*.md` |
| 导航 | `_data/navigation.yml` |
| 首页和项目列表模板 | `_includes/home.html`、`_includes/project-list.html` |
| 样式 | `assets/css/main.css` |
| 封面、个人名片 | `_includes/welcome.html`、`_includes/card.html` |
| 三维渲染与过渡 | `assets/js/home.js`、`assets/js/bunny-*.js` |
| 网页使用的轻量图片 | `img/optimized/` |

双语数据在同一条记录中填写 `zh` / `en`，避免两份列表遗漏更新。项目记录的 `selected: true` 控制是否在首页展示；文件顺序就是展示顺序。新增页面时填写 `description`、`lang` 和互相对应的 `translation_url`。

3DGS 是基于组内 Pointrix/msplat 的入组训练项目，代码链接应指向 `my-change-branch`。个人工作、继承的框架能力及实验结论分别按项目记录说明。

## 图片

原图保留在 `img/`。页面使用 `img/optimized/` 内的 WebP：头像为 400 × 400；项目列表使用约 640px 宽的缩略图，详情使用较清晰的版本。更新图片时保留图中信息，填写真实的 `width` / `height`，非首屏图片使用 `loading="lazy"`。

项目列表的 3DGS 对照图取自详情页的 flower 实验，更新原图后应核对 `.experiment` 的取景位置。Lumina-Agent 和 NJUIS-Wiki 使用独立的 SVG 示意图，详情页继续展示原图。

分享链接时使用的 1200 × 630 预览图是 `img/optimized/share.png`。修改标志时请同时检查页眉和封面的 `_includes/mark.html`、浏览器图标 `assets/mark.svg` 和分享预览。

## 论文

在 `_data/publications.yml` 中按署名顺序填写作者。与 `site.social.name` 同名的作者会加粗，`role` 描述本人的署名身份。中英文详情页的 `paper` 字段和文件名与 `slug` 保持一致。近况支持通过 Markdown 链接到相应的论文条目。

在论文数据中填入 `openreview` 记录 ID 后显示 PDF 和 OpenReview 链接，留空时显示即将开放。

SphereBridge 的封面和详情页使用论文图 1 的完整 teaser。渲染对比取自图 5 的 Direct GS 与 MSI 两张 4096 × 4096 透视图。两个局部视图对同一组原图应用相同的裁切，位置由 `assets/css/project.css` 里的 `--crop` 控制。

## 项目详情

项目页按 `_data/projects.yml` 顺序生成前后链接。多个二级标题会生成章节导航。带有 `project-hero` 类的图片和 `project-figure` 内的图片可以点开，用滚轮、双指或加减键缩放，按 0 复位，按 Esc 关闭。

flower 的滑动对比使用 `img/3dgs.png` 前两栏。更换原图时请核对 `assets/css/project.css` 中的尺寸和偏移。完整图及图注保留预测先验和训练曲线。

## 首页交互

外观默认跟随系统。页眉和封面的外观选择器可以手动切换浅色或深色，偏好保存在当前浏览器。全站导航、进度条和邮箱复制由 `assets/js/site.js` 处理。

同一标签页首次直接访问首页显示欢迎封面。站内返回、语言切换和正文锚点跳过封面。点击首页左上角标志或使用 `/#welcome`、`/en/#welcome` 可以重看。无 JavaScript 时直接阅读正文。

封面和名片共用一个画布。封面仅在取景框内响应鼠标，进入主页后仅在名片的点云区域响应。移出后，兔子沿框内最后一次有效移动的方向减速自转，重新进入时从新位置开始采样。移动和静止角速度上限分别由 `movingSpeed` 与 `idleSpeed` 控制，单位为度/秒。可手动暂停，系统偏好减少动态时默认静止并跳过过渡。

Stanford Bunny 模型来自 [Stanford University Computer Graphics Laboratory](https://graphics.stanford.edu/data/3Dscanrep/) 的 `bun_zipper.ply`。本页使用其中 17,800 个顶点，存储量化坐标、法线及局部遮蔽值。网格显示使用 `bun_zipper_res3.ply` 的 3,851 个三角形，法线和深度视图使用 `bun_zipper_res2.ply` 的 16,301 个三角形。法线在相机坐标系中转为 RGB，深度颜色由远处的紫色过渡到近处的黄色。请保留署名，商业用途需获得原作者许可。

首页点云和网格的光照随访客当地时间变化。深度和法线配色不受光照影响。404 页在 `assets/js/missing.js` 中单独保存了从首页点云用最远点采样选出的 404 个三维坐标，无需加载首页模型。GitHub Pages 对缺失路径统一返回根目录的 404 文档，英文路径使用其中的英文模板。

## 本地预览

安装 Ruby 与 Bundler 后，在仓库根目录运行：

```bash
bundle install
bundle exec jekyll serve
```

打开 `http://127.0.0.1:4000/`。发布前检查中文、英文首页与项目详情，以及手机宽度下的内容卡片、导航和图片。

## 发布

确认修改后提交并推送到 `main`，GitHub Pages 会自动构建：

```bash
git add .
git commit -m "Update homepage"
git push origin main
```
