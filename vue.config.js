const { defineConfig } = require('@vue/cli-service')
module.exports = defineConfig({
  transpileDependencies: true,
  pluginOptions: {
    'uni-app': {
      webpack: {
        configure: {
          // 配置项
        }
      }
    }
  }
})