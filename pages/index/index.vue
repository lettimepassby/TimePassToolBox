<template>
  <view class="container">
    <!-- 顶部标题区域 -->
    <view class="header">
      <image class="logo" src="/static/icon.svg"></image>

      <view class="header-text">
        <text class="app-name">时流工具箱</text>
        <text class="app-desc">实用工具集，提升工作效率</text>
      </view>
    </view>

    <!-- 工具卡片区域 -->
    <view class="tools-grid">
      <!-- 星巴克业绩计算工具 -->
      <view class="tool-card" @click="navigateTo('starbucks')">
        <view class="card-icon bg-blue">
          <text class="icon-text">☕</text>
        </view>
        <view class="card-content">
          <text class="card-title">星巴克业绩计算</text>
          <text class="card-desc">快速计算星巴克门店各项业绩指标</text>
        </view>
        <view class="card-arrow">
          <text>→</text>
        </view>
      </view>

      <!-- 食品报废率计算工具 -->
      <view class="tool-card" @click="navigateTo('food-waste')">
        <view class="card-icon bg-green">
          <text class="icon-text">🍽️</text>
        </view>
        <view class="card-content">
          <text class="card-title">食品报废率计算</text>
          <text class="card-desc">计算食品报废率，控制成本</text>
        </view>
        <view class="card-arrow">
          <text>→</text>
        </view>
      </view>
      
      <!-- 旅行规划工具 -->
      <view class="tool-card" @click="navigateTo('travel-planner')">
        <view class="card-icon bg-orange">
          <text class="icon-text">🗺️</text>
        </view>
        <view class="card-content">
          <text class="card-title">旅行规划</text>
          <text class="card-desc">规划最优旅行路线</text>
        </view>
        <view class="card-arrow">
          <text>→</text>
        </view>
      </view>

      <!-- 历史记录工具 -->
      <view class="tool-card" @click="navigateTo('history')">
        <view class="card-icon bg-purple">
          <text class="icon-text">📊</text>
        </view>
        <view class="card-content">
          <text class="card-title">历史记录</text>
          <text class="card-desc">查看历史计算记录</text>
        </view>
        <view class="card-arrow">
          <text>→</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
  export default {
    data() {
      return {
        title: '时流工具箱'
      }
    },
    // 分享到微信好友
    onShareAppMessage(res) {
      return {
        title: '时流工具箱 - 实用工具集，提升工作效率',
        path: '/pages/index/index',
        imageUrl: '/static/logo.png'
      }
    },
    // 分享到朋友圈
    onShareTimeline() {
      return {
        title: '时流工具箱 - 实用工具集，提升工作效率',
        path: '/pages/index/index',
        imageUrl: '/static/logo.png'
      }
    },
    methods: {
      navigateTo(toolName) {
        if (toolName === 'starbucks') {
          uni.navigateTo({
            url: '/pages/starbucks/index'
          })
        } else if (toolName === 'food-waste') {
          uni.navigateTo({
            url: '/pages/food-waste/index'
          })
        } else if (toolName === 'travel-planner') {
          uni.navigateTo({
            url: '/pages/travel-planner/index'
          })
        } else if (toolName === 'history') {
          uni.navigateTo({
            url: '/pages/history/index'
          })
        }
      }
    }
  }
</script>

<style>
  .container {
    padding: 30rpx;
    box-sizing: border-box;
    min-height: 100vh;
    background-color: #f5f5f5;
  }

  .header {
    display: flex;
    align-items: center;
    padding: 30rpx 0;
    margin-bottom: 40rpx;
    border-bottom: 1rpx solid #eee;
  }

  .logo {
    height: 120rpx;
    width: 120rpx;
    margin-right: 20rpx;
    border-radius: 16rpx;
  }

  .header-text {
    flex: 1;
  }

  .app-name {
    font-size: 40rpx;
    font-weight: bold;
    color: #333;
    display: block;
  }

  .app-desc {
    font-size: 24rpx;
    color: #666;
    margin-top: 10rpx;
    display: block;
  }

  .tools-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 30rpx;
  }

  .tool-card {
    display: flex;
    align-items: center;
    background-color: #fff;
    border-radius: 20rpx;
    padding: 30rpx;
    box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.05);
    transition: all 0.3s ease;
  }

  .tool-card:active {
    transform: scale(0.98);
  }

  .card-icon {
    width: 100rpx;
    height: 100rpx;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-right: 30rpx;
  }

  .bg-blue {
    background-color: #e8f4ff;
  }

  .bg-green {
    background-color: #e6ffed;
  }

  .bg-purple {
    background-color: #f9f0ff;
  }
  
  .bg-orange {
    background-color: #fff5e6;
  }

  .icon-text {
    font-size: 50rpx;
  }

  .card-content {
    flex: 1;
  }

  .card-title {
    font-size: 32rpx;
    font-weight: bold;
    color: #333;
    display: block;
  }

  .card-desc {
    font-size: 24rpx;
    color: #666;
    margin-top: 8rpx;
    display: block;
  }

  .card-arrow {
    color: #999;
    font-size: 30rpx;
  }
</style>
