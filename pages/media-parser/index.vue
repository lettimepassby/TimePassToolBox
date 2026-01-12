<template>
  <view class="container">
    <view class="header-section">
      <text class="page-title">短视频去水印</text>
      <text class="page-subtitle">支持抖音 / 小红书 / 快手</text>
    </view>

    <view class="content-wrapper">
      <!-- Input Card -->
      <view class="card input-card">
        <view class="input-area">
            <textarea 
                class="url-input" 
                v-model="inputText" 
                placeholder="请粘贴分享链接 (例如: 7.63 复制打开抖音...)"
                maxlength="-1"
            ></textarea>
            <view class="clear-btn" v-if="inputText" @click="clearInput">
                <text class="clear-icon">×</text>
            </view>
        </view>
        
        <button class="btn-primary" :class="{ 'btn-disabled': !inputText }" @click="parseLink" :loading="loading">
            {{ loading ? '解析中...' : '开始解析' }}
        </button>
      </view>

      <!-- Result Card -->
      <view class="card result-card" v-if="parsedResult">
        <view class="media-preview">
            <swiper v-if="parsedResult.type === 'image'" class="preview-swiper" indicator-dots circular autoplay>
                <swiper-item v-for="(img, index) in (parsedResult.images || [parsedResult.url])" :key="index">
                    <image 
                        :src="img" 
                        mode="aspectFill" 
                        class="preview-img"
                        @click="previewImage(index)"
                    ></image>
                </swiper-item>
            </swiper>
            <video 
                v-else-if="parsedResult.type === 'video'" 
                :src="parsedResult.url" 
                class="preview-video"
                controls
            ></video>
        </view>
        
        <view class="result-info">
            <text class="info-title">{{ parsedResult.title || '无标题资源' }}</text>
            <text class="info-source">来源: {{ parsedResult.source || '未知' }}</text>
        </view>
        
        <view class="action-buttons">
            <button class="btn-action save" @click="saveMedia">
                <text class="btn-icon">⬇</text> 保存到相册
            </button>
             <button class="btn-action copy" @click="copyUrl">
                <text class="btn-icon">🔗</text> 复制链接
            </button>
        </view>
      </view>
      
      <!-- Tips -->
      <view class="tips-section">
          <text class="tips-title">使用说明</text>
          <text class="tips-item">1. 在短视频APP中点击"分享" -> "复制链接"</text>
          <text class="tips-item">2. 回到本页面粘贴链接</text>
          <text class="tips-item">3. 点击解析，解析成功后即可保存无水印资源</text>
      </view>
    </view>
  </view>
</template>

<script>
  import Parser from '@/common/parser.js';

  export default {
    data() {
      return {
        inputText: '',
        loading: false,
        parsedResult: null
      }
    },
    methods: {
      clearInput() {
          this.inputText = '';
          this.parsedResult = null;
      },
      
      async parseLink() {
          if (!this.inputText) return;
          
          this.loading = true;
          this.parsedResult = null;
          
          try {
              const result = await Parser.parse(this.inputText);
              this.parsedResult = result;
              uni.showToast({ title: '解析成功', icon: 'success' });
          } catch (error) {
              uni.showToast({
                  title: error.message || '解析失败，请重试',
                  icon: 'none',
                  duration: 2000
              });
          } finally {
              this.loading = false;
          }
      },
      
      async saveMedia() {
          if (!this.parsedResult) return;
          
          const type = this.parsedResult.type;
          
          if (type === 'image') {
              const images = this.parsedResult.images || [this.parsedResult.url];
              uni.showLoading({ title: `保存中(0/${images.length})...` });
              
              let successCount = 0;
              let failCount = 0;

              for (let i = 0; i < images.length; i++) {
                  try {
                      uni.showLoading({ title: `保存中(${i+1}/${images.length})...` });
                      await this.downloadAndSaveImage(images[i]);
                      successCount++;
                  } catch (e) {
                      console.error('Save failed:', e);
                      failCount++;
                  }
              }
              
              uni.hideLoading();
              uni.showToast({ 
                  title: `成功${successCount}张` + (failCount > 0 ? `, 失败${failCount}张` : ''), 
                  icon: failCount === 0 ? 'success' : 'none' 
              });

          } else {
             // Video save
             const url = this.parsedResult.url;
             uni.showLoading({ title: '视频保存中...' });
             
             uni.downloadFile({
                  url: url,
                  success: (res) => {
                      if (res.statusCode === 200) {
                           uni.saveVideoToPhotosAlbum({
                               filePath: res.tempFilePath,
                               success: () => {
                                   uni.hideLoading();
                                   uni.showToast({ title: '视频已保存', icon: 'success' });
                               },
                               fail: () => {
                                   uni.hideLoading();
                                   uni.showToast({ title: '保存失败', icon: 'none' });
                               }
                           });
                      } else {
                           uni.hideLoading();
                           uni.showToast({ title: '下载失败', icon: 'none' });
                      }
                  },
                  fail: () => {
                      uni.hideLoading();
                      uni.showToast({ title: '请求失败', icon: 'none' });
                  }
             });
          }
      },
      
      downloadAndSaveImage(url) {
          return new Promise((resolve, reject) => {
              uni.downloadFile({
                  url: url,
                  success: (res) => {
                      if (res.statusCode === 200) {
                           uni.saveImageToPhotosAlbum({
                               filePath: res.tempFilePath,
                               success: resolve,
                               fail: reject
                           });
                      } else {
                          reject(new Error('Download failed'));
                      }
                  },
                  fail: reject
              });
          });
      },
      
      copyUrl() {
          if (!this.parsedResult) return;
          uni.setClipboardData({
              data: this.parsedResult.url,
              success: () => {
                  uni.showToast({ title: '链接已复制', icon: 'none' });
              }
          });
      },
      
      previewImage(current = 0) {
          if (this.parsedResult && this.parsedResult.type === 'image') {
              const images = this.parsedResult.images || [this.parsedResult.url];
              uni.previewImage({
                  current: current,
                  urls: images
              });
          }
      }
    }
  }
</script>

<style lang="scss">
  .container {
    padding: 20rpx;
    min-height: 100vh;
    background-color: #f8f9fc;
  }

  .header-section {
    padding: 30rpx 10rpx;
    margin-bottom: 20rpx;
    
    .page-title {
      font-size: 40rpx;
      font-weight: 800;
      color: #2c3e50;
      display: block;
    }
    .page-subtitle {
      font-size: 28rpx;
      color: #7f8c8d;
      margin-top: 10rpx;
    }
  }

  .card {
    background: #fff;
    border-radius: 24rpx;
    padding: 30rpx;
    box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.04);
    margin-bottom: 30rpx;
  }
  
  .input-area {
      position: relative;
      background: #f8f9fa;
      border-radius: 20rpx;
      padding: 24rpx;
      margin-bottom: 30rpx;
      border: 2rpx solid transparent;
      transition: all 0.3s;
      
      &:focus-within {
          background: #fff;
          border-color: #2979ff;
          box-shadow: 0 0 0 4rpx rgba(41, 121, 255, 0.1);
      }
      
      .url-input {
          width: 100%;
          height: 160rpx; // 4 lines
          font-size: 28rpx;
          line-height: 1.5;
          color: #2c3e50;
      }
      
      .clear-btn {
          position: absolute;
          right: 20rpx;
          top: 20rpx;
          width: 40rpx;
          height: 40rpx;
          background: rgba(0,0,0,0.1);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          
          .clear-icon {
              color: #fff;
              font-size: 28rpx;
              line-height: 1;
              margin-top: -4rpx;
          }
      }
  }
  
  .btn-primary {
    background: linear-gradient(135deg, #2979ff 0%, #1565c0 100%);
    color: #fff;
    height: 96rpx;
    border-radius: 48rpx;
    font-size: 32rpx;
    font-weight: 600;
    line-height: 96rpx;
    box-shadow: 0 8rpx 20rpx rgba(41, 121, 255, 0.25);
    transition: all 0.3s;
    
    &:active {
      transform: scale(0.98);
      box-shadow: 0 4rpx 10rpx rgba(41, 121, 255, 0.2);
    }
    
    &.btn-disabled {
        opacity: 0.6;
        background: #bdc3c7;
        box-shadow: none;
    }
  }

  .result-card {
      display: flex;
      flex-direction: column;
      
      .media-preview {
          width: 100%;
          height: 360rpx; // Adjust height if needed for swiper
          background: #000;
          border-radius: 16rpx;
          overflow: hidden;
          margin-bottom: 24rpx;
          position: relative;
          
          .preview-swiper, .preview-img, .preview-video {
              width: 100%;
              height: 100%;
          }
      }
      
      .result-info {
           margin-bottom: 30rpx;
           .info-title {
               font-size: 30rpx;
               font-weight: 700;
               color: #2c3e50;
               display: block;
               margin-bottom: 8rpx;
               overflow: hidden;
               white-space: nowrap;
               text-overflow: ellipsis;
           }
           .info-source {
               font-size: 24rpx;
               color: #95a5a6;
           }
      }
      
      .action-buttons {
          display: flex;
          gap: 20rpx;
          
          .btn-action {
              flex: 1;
              height: 80rpx;
              border-radius: 40rpx;
              font-size: 28rpx;
              display: flex;
              align-items: center;
              justify-content: center;
              margin: 0;
              
              .btn-icon {
                  margin-right: 10rpx;
                  font-size: 32rpx;
              }
              
              &.save {
                  background: #e3f2fd;
                  color: #1976d2;
              }
              &.copy {
                  background: #f5f5f5;
                  color: #616161;
              }
          }
      }
  }
  
  .tips-section {
      padding: 0 20rpx;
      .tips-title {
          font-size: 26rpx;
          font-weight: 700;
          color: #95a5a6;
          margin-bottom: 16rpx;
          display: block;
      }
      
      .tips-item {
          font-size: 24rpx;
          color: #95a5a6;
          margin-bottom: 10rpx;
          display: block;
          line-height: 1.6;
      }
  }
</style>
