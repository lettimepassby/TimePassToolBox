# 时流工具箱使用说明

## 项目介绍
时流工具箱是一个基于uni-app开发的多功能工具应用，包含星巴克业绩计算和食品报废率计算等实用功能。

## 项目结构
```
├── App.vue
├── README.md
├── index.html
├── main.js
├── manifest.json
├── package-lock.json
├── package.json
├── pages.json
├── pages/
│   ├── food-waste/            # 食品报废率计算页面
│   │   └── index.vue
│   ├── index/                 # 主界面
│   │   └── index.vue
│   └── starbucks/             # 星巴克业绩计算页面
│       └── index.vue
├── static/                    # 静态资源
│   └── logo.png
├── uni.promisify.adaptor.js
├── uni.scss
├── unpackage/
│   └── dist/
│       └── cache/
└── vue.config.js              # Vue配置文件
```

## 使用方法
推荐使用HBuilderX运行本项目：
1. 下载并安装[HBuilderX](https://www.dcloud.io/hbuilderx.html)
2. 打开HBuilderX，导入本项目
3. 连接手机或启动模拟器
4. 点击运行按钮，选择对应的运行方式

### 星巴克业绩计算功能使用说明
1. 进入星巴克业绩计算页面
2. 系统会自动填充当前日期
3. 页面会尝试加载上一次使用的门店名称
4. 填写必填字段：PSD、店内PSD、店内ADT
5. 选填字段可根据实际情况填写
6. 点击"计算业绩"按钮查看计算结果

## 功能说明
### 1. 星巴克业绩计算
- 自动获取当前日期
- 记忆上次使用的门店名称
- 支持PSD、PSD目标、Comp等多项参数的输入
- 计算并展示店内AT、Food UPT、SR UPT等关键指标
- 显示PSD与目标的差距及Comp%差距
- 对于未填写的可选参数，结果中显示为"N/A"

### 2. 食品报废率计算
计算食品报废率，帮助控制成本和减少浪费。

## 注意事项
1. 本项目基于uni-app开发，推荐使用HBuilderX运行以获得最佳体验
2. 星巴克业绩计算中的PSD、店内PSD和店内ADT为必填项
3. 若遇到运行问题，请检查是否已安装uni-app相关依赖