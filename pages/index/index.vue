<template>
  <view class="container">
    <!-- Header Section -->
    <view class="header-bg">
      <view class="header-content">
        <view class="greeting">
          <text class="sub-greeting">欢迎回来，</text>
          <text class="main-greeting">时流工具箱</text>
        </view>
        <view class="user-avatar">
          <image src="/static/icon.svg" mode="aspectFit"></image>
        </view>
      </view>
      
      <!-- Stats Widget (Mockup) -->
      <view class="stats-widget">
        <view class="stat-item">
          <text class="stat-value">3</text>
          <text class="stat-label">活跃工具</text>
        </view>
         <view class="stat-divider"></view>
        <view class="stat-item">
          <text class="stat-value">高效</text>
          <text class="stat-label">工作流</text>
        </view>
      </view>
    </view>

    <!-- Content Area -->
    <view class="content-wrapper">
      <text class="section-title">工作台</text>
      
      <view class="tools-grid">
        <!-- Starbucks Tool (Featured) -->
        <view class="tool-card featured-card" @click="navigateTo('starbucks')">
            <view class="card-bg-decoration circle-1"></view>
            <view class="card-bg-decoration circle-2"></view>
            
            <view class="card-content-left">
                <view class="icon-box-large">
                    <text class="emoji-icon">☕</text>
                </view>
                <view class="text-group">
                    <text class="card-title-large">星巴克</text>
                    <text class="card-desc-large">业绩计算助手</text>
                </view>
            </view>
            <view class="action-btn">
                <text class="arrow-icon">➜</text>
            </view>
        </view>

        <!-- Grid Layout -->
        <view class="sub-grid">
            <!-- Media Parser (New) -->
            <view class="tool-card standard-card" @click="navigateTo('media-parser')">
              <view class="card-icon-wrapper bg-blue">
                <text class="card-icon">🎬</text>
              </view>
              <text class="card-title">去水印</text>
              <text class="card-desc">短视频解析</text>
            </view>

            <!-- Food Waste -->
            <view class="tool-card standard-card" @click="navigateTo('food-waste')">
              <view class="card-icon-wrapper bg-green">
                <text class="card-icon">🍽️</text>
              </view>
              <text class="card-title">食品报废</text>
              <text class="card-desc">成本控制</text>
            </view>

            <!-- History -->
            <view class="tool-card standard-card" @click="navigateTo('history')">
               <view class="card-icon-wrapper bg-purple">
                <text class="card-icon">📊</text>
              </view>
              <text class="card-title">历史记录</text>
              <text class="card-desc">数据归档</text>
            </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
  export default {
    methods: {
      navigateTo(path) {
        uni.navigateTo({
          url: `/pages/${path}/index`
        })
      }
    }
  }
</script>

<style lang="scss">
  .container {
    min-height: 100vh;
    background-color: #f4f6fa;
  }
  
  // ... (Header styles unchanged) ...

  /* Header Section */
  .header-bg {
    background: linear-gradient(135deg, #2979ff 0%, #00e5ff 100%);
    padding: 80rpx 40rpx 140rpx;
    border-bottom-left-radius: 60rpx;
    border-bottom-right-radius: 60rpx;
    position: relative;
    box-shadow: 0 10rpx 40rpx rgba(41, 121, 255, 0.2);
  }

  .header-content {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 40rpx;
  }

  .greeting {
    display: flex;
    flex-direction: column;
  }

  .sub-greeting {
    font-size: 28rpx;
    color: rgba(255, 255, 255, 0.8);
    margin-bottom: 8rpx;
  }

  .main-greeting {
    font-size: 48rpx;
    font-weight: 800;
    color: #fff;
    letter-spacing: 1rpx;
  }

  .user-avatar {
    width: 100rpx;
    height: 100rpx;
    background: rgba(255, 255, 255, 0.2);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 2rpx solid rgba(255, 255, 255, 0.3);
    
    image {
        width: 60rpx;
        height: 60rpx;
    }
  }

  /* Stats Widget */
  .stats-widget {
    position: absolute;
    bottom: -60rpx;
    left: 40rpx;
    right: 40rpx;
    background: #fff;
    border-radius: 30rpx;
    padding: 30rpx;
    display: flex;
    justify-content: space-around;
    align-items: center;
    box-shadow: 0 20rpx 60rpx rgba(0, 0, 0, 0.08);
  }
  
  .stat-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      
      .stat-value {
          font-size: 36rpx;
          font-weight: 800;
          color: #2c3e50;
      }
      .stat-label {
          font-size: 24rpx;
          color: #95a5a6;
          margin-top: 6rpx;
      }
  }
  
  .stat-divider {
      width: 2rpx;
      height: 60rpx;
      background: #f0f0f0;
  }

  /* Content */
  .content-wrapper {
    padding: 100rpx 40rpx 40rpx;
  }

  .section-title {
    font-size: 32rpx;
    font-weight: 800;
    color: #2c3e50;
    margin-bottom: 30rpx;
    display: block;
    padding-left: 10rpx;
  }

  /* Cards */
  .tools-grid {
      display: flex;
      flex-direction: column;
      gap: 30rpx;
  }

  .featured-card {
      background: linear-gradient(120deg, #6c5ce7 0%, #a29bfe 100%);
      border-radius: 40rpx;
      padding: 40rpx;
      color: #fff;
      display: flex;
      justify-content: space-between;
      align-items: center;
      position: relative;
      overflow: hidden;
      box-shadow: 0 20rpx 40rpx rgba(108, 92, 231, 0.3);
      height: 200rpx;
      
      .card-bg-decoration {
          position: absolute;
          background: rgba(255,255,255,0.1);
          border-radius: 50%;
      }
      .circle-1 {
          width: 300rpx;
          height: 300rpx;
          top: -100rpx;
          right: -50rpx;
      }
      .circle-2 {
           width: 150rpx;
          height: 150rpx;
          bottom: -40rpx;
          left: 40rpx;
      }
      
      .card-content-left {
          display: flex;
          align-items: center;
          z-index: 1;
      }
      
      .icon-box-large {
          width: 100rpx;
          height: 100rpx;
          background: rgba(255,255,255,0.2);
          backdrop-filter: blur(10px);
          border-radius: 30rpx;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-right: 30rpx;
          
          .emoji-icon {
              font-size: 50rpx;
          }
      }
      
      .text-group {
          display: flex;
          flex-direction: column;
          
          .card-title-large {
              font-size: 36rpx;
              font-weight: 800;
              margin-bottom: 8rpx;
          }
          .card-desc-large {
              font-size: 26rpx;
              opacity: 0.9;
          }
      }
      
      .action-btn {
          width: 80rpx;
          height: 80rpx;
          background: #fff;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1;
          .arrow-icon {
              color: #6c5ce7;
              font-weight: bold;
              font-size: 32rpx;
          }
      }
  }

  .sub-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 30rpx;
  }

  .standard-card {
      background: #fff;
      border-radius: 40rpx;
      padding: 40rpx;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      box-shadow: 0 10rpx 30rpx rgba(0,0,0,0.05);
      transition: all 0.3s;
      
      &:active {
          transform: scale(0.96);
      }
      
      .card-icon-wrapper {
          width: 100rpx;
          height: 100rpx;
          border-radius: 30rpx;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 24rpx;
          
          &.bg-green { background: rgba(25, 190, 107, 0.1); color: #19be6b; }
          &.bg-purple { background: rgba(156, 39, 176, 0.1); color: #9c27b0; }
          &.bg-blue { background: rgba(41, 121, 255, 0.1); color: #2979ff; }
      }
      
      .card-icon {
          font-size: 44rpx;
      }
      
      .card-title {
          font-size: 30rpx;
          font-weight: 700;
          color: #2c3e50;
          margin-bottom: 8rpx;
      }
      
      .card-desc {
          font-size: 22rpx;
          color: #95a5a6;
      }
  }
</style>
