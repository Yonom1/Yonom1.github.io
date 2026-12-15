# 刘晓睿的个人主页

基于 [Jekyll](https://jekyllrb.com/) 与自定义模板，由 GitHub Pages 托管。中英文页面共用项目、近况与教育数据。

## 内容维护

| 内容 | 文件 |
| --- | --- |
| 姓名、联系方式与站点信息 | `_config.yml`、`_data/authors.yml` |
| 首页介绍、入学去向、个人目标、教育 | `_data/profile.yml` |
| 近况（日期倒序） | `_data/news.yml` |
| 项目排序、摘要、封面与首页精选 | `_data/projects.yml` |
| 荣誉 | `_data/honors.yml` |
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

## 首页交互

外观默认跟随系统。页眉和封面的外观选择器可以手动切换浅色或深色，偏好保存在当前浏览器。全站导航、进度条和邮箱复制由 `assets/js/site.js` 处理。

同一标签页首次直接访问首页显示欢迎封面。站内返回、语言切换和正文锚点跳过封面。点击首页左上角标志或使用 `/#welcome`、`/en/#welcome` 可以重看。无 JavaScript 时直接阅读正文。

封面和名片共用一个画布。封面仅在取景框内响应鼠标，进入主页后仅在名片的点云区域响应。移出后，兔子沿框内最后一次有效移动的方向减速自转，重新进入时从新位置开始采样。移动和静止角速度上限分别由 `movingSpeed` 与 `idleSpeed` 控制，单位为度/秒。可手动暂停，系统偏好减少动态时默认静止并跳过过渡。

Stanford Bunny 模型来自 [Stanford University Computer Graphics Laboratory](https://graphics.stanford.edu/data/3Dscanrep/) 的 `bun_zipper.ply`。本页使用其中 17,800 个顶点，存储量化坐标、法线及局部遮蔽值。网格显示使用 `bun_zipper_res3.ply` 的 3,851 个三角形，法线和深度视图使用 `bun_zipper_res2.ply` 的 16,301 个三角形。法线在相机坐标系中转为 RGB，深度颜色由远处的紫色过渡到近处的黄色。请保留署名，商业用途需获得原作者许可。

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
