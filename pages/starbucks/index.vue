<template>
  <view class="container">
    <view class="header">
      <text class="title">星巴克业绩计算</text>
    </view>

    <view class="form-container">
      <view class="form-item">
        <text class="label">日期</text>
        <text class="date-text">{{currentDate}}</text>
      </view>

      <view class="form-item">
        <text class="label">门店</text>
        <input class="input" type="text" v-model="store" placeholder="请输入门店名称" />
      </view>

      <view class="form-item required">
        <text class="label">PSD <text class="required-mark">*</text></text>
        <input class="input" type="digit" v-model="psd" placeholder="请输入PSD" />
      </view>

      <view class="form-item">
        <text class="label">PSD目标</text>
        <input class="input" type="digit" v-model="psdTarget" placeholder="请输入PSD目标" />
      </view>

      <view class="form-item">
        <text class="label">Comp</text>
        <input class="input" type="digit" v-model="comp" placeholder="请输入Comp" />
      </view>

      <view class="form-item required">
        <text class="label">店内PSD <text class="required-mark">*</text></text>
        <input class="input" type="digit" v-model="inStorePsd" placeholder="请输入店内PSD" />
      </view>

      <view class="form-item required">
        <text class="label">店内ADT <text class="required-mark">*</text></text>
        <input class="input" type="digit" v-model="inStoreAdt" placeholder="请输入店内ADT" />
      </view>

      <view class="form-item">
        <text class="label">店内Food</text>
        <input class="input" type="digit" v-model="inStoreFood" placeholder="请输入店内Food" />
      </view>

      <view class="form-item">
        <text class="label">店内SR</text>
        <input class="input" type="digit" v-model="inStoreSr" placeholder="请输入店内SR" />
      </view>

      <view class="form-item">
        <text class="label">SR套装or迷你加油包</text>
        <input class="input" type="text" v-model="srSet" placeholder="请输入套装类型" />
      </view>

      <view class="form-item">
        <text class="label">Mer USD</text>
        <input class="input" type="digit" v-model="merUsd" placeholder="请输入Mer USD" />
      </view>

      <view class="form-item">
        <text class="label">食品销售额</text>
        <input class="input" type="digit" v-model="foodSales" placeholder="请输入食品销售额" />
      </view>

      <view class="form-item">
        <text class="label">报废食品售价</text>
        <input class="input" type="digit" v-model="scrapFoodPrice" placeholder="请输入报废食品售价" />
      </view>

      <view class="form-item">
        <text class="label">CE</text>
        <input class="input" type="text" v-model="ce" placeholder="请输入CE (格式: 100/80)" />
      </view>

      <view class="form-item">
        <text class="label">拉新</text>
        <input class="input" type="digit" v-model="v1" placeholder="请输入拉新数量" />
      </view>

      <view class="form-item">
        <text class="label">MC</text>
        <input class="input" type="digit" v-model="dd" placeholder="请输入MC" />
      </view>

      <button class="calculate-btn" @click="calculate">计算业绩</button>
    </view>

    <view class="result-container" v-if="showResult">
      <text class="result-title">计算结果</text>
      <button class="copy-btn" @click="copyResult">复制结果</button>
      <view class="result-item">
        <text class="result-label">日期:</text>
        <text class="result-value">{{currentDate}}</text>
      </view>
      <view class="result-item">
        <text class="result-label">门店:</text>
        <text class="result-value">{{store}}</text>
      </view>
      <view class="result-item">
        <text class="result-label">PSD:</text>
        <text class="result-value">{{psd}} (VS.单日目标差距: {{psdDiff || 'N/A'}}, VS.Comp%差距: {{compDiff || 'N/A'}})</text>
      </view>
      <view class="result-item">
        <text class="result-label">店内AT:</text>
        <text class="result-value">{{storeAt || 'N/A'}}</text>
      </view>
      <view class="result-item">
        <text class="result-label">店内Food UPT:</text>
        <text class="result-value">{{foodUpt || 'N/A'}}</text>
      </view>
      <view class="result-item">
        <text class="result-label">店内SR UPT:</text>
        <text class="result-value">{{srUpt || 'N/A'}}</text>
      </view>
      <view class="result-item">
        <text class="result-label">SR套装or迷你加油包:</text>
        <text class="result-value">{{srSet || 'N/A'}}</text>
      </view>
      <view class="result-item">
        <text class="result-label">Mer USD:</text>
        <text class="result-value">{{merUsd || 'N/A'}}</text>
      </view>
      <view class="result-item">
        <text class="result-label">Mo%:</text>
        <text class="result-value">{{moPercentage || 'N/A'}}%</text>
      </view>
      <view class="result-item">
        <text class="result-label">CE:</text>
        <text class="result-value">{{ce || 'N/A'}}</text>
      </view>
      <view class="result-item">
        <text class="result-label">拉新:</text>
        <text class="result-value">{{v1 || 'N/A'}}</text>
      </view>
      <view class="result-item">
        <text class="result-label">MC:</text>
        <text class="result-value">{{dd || 'N/A'}}</text>
      </view>
    </view>
  </view>
</template>

<script>
  export default {
    data() {
      return {
        currentDate: '',
        store: '',
        psd: '',
        psdTarget: '',
        comp: '',
        inStorePsd: '',
        inStoreAdt: '',
        inStoreFood: '',
        inStoreSr: '',
        srSet: '',
        merUsd: '',
        foodSales: '',
        scrapFoodPrice: '',
        ce: '',
        v1: '',
        dd: '',
        showResult: false,
        storeAt: '',
        foodUpt: '',
        srUpt: '',
        moPercentage: '',
        psdDiff: '',
        compDiff: ''
      }
    },
    // 分享到微信好友
    onShareAppMessage() {
      return {
        title: '星巴克业绩计算工具 - 时流工具箱',
        path: '/pages/starbucks/index',
        imageUrl: '/static/logo.png'
      }
    },
    // 分享到朋友圈
    onShareTimeline() {
      return {
        title: '星巴克业绩计算工具 - 时流工具箱',
        path: '/pages/starbucks/index',
        imageUrl: '/static/logo.png'
      }
    },
    mounted() {
      // 获取当前日期
      const today = new Date();
      const year = today.getFullYear();
      const month = String(today.getMonth() + 1).padStart(2, '0');
      const day = String(today.getDate()).padStart(2, '0');
      this.currentDate = `${year}-${month}-${day}`;

      // 尝试获取上一次的门店记录（这里可以根据实际需求从本地存储或API获取）
      const lastStore = uni.getStorageSync('lastStore');
      if (lastStore) {
        this.store = lastStore;
      }
    },
    methods: {
      calculate() {
        // 验证必填项
        if (!this.psd || !this.inStorePsd || !this.inStoreAdt) {
          uni.showToast({
            title: 'PSD、店内PSD和店内ADT为必填项',
            icon: 'none'
          })
          return
        }

        // 保存当前门店信息
        uni.setStorageSync('lastStore', this.store);

        // 计算各项指标
        this.storeAt = this.inStorePsd && this.inStoreAdt ? Number((this.inStorePsd / this.inStoreAdt).toFixed(2)) : '';
        this.foodUpt = this.inStoreFood && this.inStoreAdt ? Math.round((this.inStoreFood / this.inStoreAdt) * 1000) : '';
        this.srUpt = this.inStoreSr && this.inStoreAdt ? Math.round((this.inStoreSr / this.inStoreAdt) * 1000) : '';
        this.moPercentage = this.scrapFoodPrice && this.foodSales ? Number(((this.scrapFoodPrice * 0.35) / this.foodSales * 100).toFixed(2)) : '';
        this.psdDiff = this.psd && this.psdTarget ? Number((this.psd - this.psdTarget).toFixed(2)) : '';
        this.compDiff = this.comp && this.psd ? Number((this.psd / this.comp * 100).toFixed(2)) : 'N/A';

        this.showResult = true;

        // 保存到历史记录
        const record = {
          date: this.currentDate,
          store: this.store,
          psd: this.psd,
          psdTarget: this.psdTarget,
          comp: this.comp,
          inStorePsd: this.inStorePsd,
          inStoreAdt: this.inStoreAdt,
          inStoreFood: this.inStoreFood,
          inStoreSr: this.inStoreSr,
          srSet: this.srSet,
          merUsd: this.merUsd,
          foodSales: this.foodSales,
          scrapFoodPrice: this.scrapFoodPrice,
          ce: this.ce,
          v1: this.v1,
          dd: this.dd,
          storeAt: this.storeAt,
          foodUpt: this.foodUpt,
          srUpt: this.srUpt,
          moPercentage: this.moPercentage,
          psdDiff: this.psdDiff,
          compDiff: this.compDiff
        };

        // 获取现有历史记录
        const history = uni.getStorageSync('starbucksHistory') || [];
        history.push(record);
        
        // 仅保留最近5条记录
        if (history.length > 5) {
          history.splice(0, history.length - 5);
        }
        
        uni.setStorageSync('starbucksHistory', history);

        uni.showToast({
          title: '计算成功，下拉查看结果',
          icon: 'success'
        });
      },
      copyResult() {
        // 格式化结果文本
        let formattedDate = this.currentDate.substring(5).replace('-', '.');
        let resultText = `【日期】：${formattedDate}
`;
        resultText += `【门店】： ${this.store || 'N/A'}
`;
        resultText += `PSD: ${this.psd}（VS.单日目标差距：${this.psdDiff || 'N/A'}，VS.Comp%差距：${this.compDiff || 'N/A'}）
`;
        resultText += `店内AT: ${this.storeAt || 'N/A'}
`;
        resultText += `店内Food UPT: ${this.foodUpt || 'N/A'}
`;
        resultText += `店内SR UPT: ${this.srUpt || 'N/A'}
`;
        resultText += `SR套装or迷你加油包: ${this.srSet || 'N/A'}
`;
        resultText += `Mer USD:${this.merUsd || 'N/A'}
`;
        resultText += `Mo%: ${this.moPercentage || 'N/A'}%
`;
        resultText += `CE:${this.ce || 'N/A'}
`;
        resultText += `拉新: ${this.v1 || 'N/A'}
`;
        resultText += `MC: ${this.dd || 'N/A'}`;

        // 复制到剪贴板
        uni.setClipboardData({
          data: resultText,
          success: () => {
            uni.showToast({
              title: '复制成功',
              icon: 'success'
            });
          },
          fail: () => {
            uni.showToast({
              title: '复制失败，请手动复制',
              icon: 'none'
            });
          }
        });
      }
    }
  }
</script>

<style scoped>
  .container {
    padding: 30rpx;
    box-sizing: border-box;
    min-height: 100vh;
    background-color: #f5f5f5;
  }

  .header {
    padding: 30rpx 0;
    border-bottom: 1rpx solid #eee;
    margin-bottom: 40rpx;
  }

  .title {
    font-size: 36rpx;
    font-weight: bold;
    color: #333;
  }

  .form-container {
    background-color: #fff;
    border-radius: 20rpx;
    padding: 30rpx;
    box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.05);
    margin-bottom: 30rpx;
  }

  .form-item {
    margin-bottom: 25rpx;
  }

  .form-item.required .label {
    position: relative;
  }

  .required-mark {
    color: #e64340;
    font-size: 28rpx;
    margin-left: 5rpx;
  }

  .label {
    font-size: 28rpx;
    color: #666;
    display: block;
    margin-bottom: 10rpx;
  }

  .date-text {
    font-size: 30rpx;
    color: #333;
    padding: 25rpx 20rpx;
    background-color: #f9f9f9;
    border-radius: 10rpx;
    display: block;
  }

  .input {
    width: 100%;
    height: 80rpx;
    border: 1rpx solid #ddd;
    border-radius: 10rpx;
    padding: 0 20rpx;
    box-sizing: border-box;
    font-size: 30rpx;
  }

  .calculate-btn {
    width: 100%;
    height: 90rpx;
    line-height: 90rpx;
    background-color: #1989fa;
    color: #fff;
    border-radius: 45rpx;
    font-size: 32rpx;
    margin-top: 20rpx;
  }

  .copy-btn {
    width: 100%;
    height: 80rpx;
    line-height: 80rpx;
    background-color: #36d399;
    color: #fff;
    border-radius: 40rpx;
    font-size: 28rpx;
    margin: 20rpx 0;
  }

  .result-container {
    background-color: #fff;
    border-radius: 20rpx;
    padding: 30rpx;
    box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.05);
  }

  .result-title {
    font-size: 32rpx;
    font-weight: bold;
    color: #333;
    margin-bottom: 20rpx;
    display: block;
  }

  .result-item {
    display: flex;
    justify-content: space-between;
    margin-bottom: 20rpx;
    padding-bottom: 20rpx;
    border-bottom: 1rpx solid #f0f0f0;
  }

  .result-item:last-child {
    border-bottom: none;
    margin-bottom: 0;
    padding-bottom: 0;
  }

  .result-label {
    font-size: 28rpx;
    color: #666;
    width: 40%;
  }

  .result-value {
    font-size: 28rpx;
    color: #333;
    font-weight: bold;
    width: 60%;
    text-align: right;
  }
</style>