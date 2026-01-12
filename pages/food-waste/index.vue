<template>
  <view class="container">
    <view class="header-section">
      <text class="page-title">食品报废率计算</text>
      <text class="page-subtitle">成本控制助手</text>
    </view>

    <view class="content-wrapper">
      <view class="card form-card">
        <view class="section-label">销售数据 (必填)</view>
        <view class="form-group">
          <view class="form-item">
            <text class="label">销售食品总价 (元) <text class="required">*</text></text>
             <div class="input-wrapper">
                <text class="currency-symbol">¥</text>
                <input class="input" type="digit" v-model="foodSales" placeholder="0.00" />
             </div>
          </view>
          
           <view class="form-item">
            <text class="label">报废食品售价 (元) <text class="required">*</text></text>
            <div class="input-wrapper">
                <text class="currency-symbol">¥</text>
                <input class="input" type="digit" v-model="scrapFoodPrice" placeholder="0.00" />
            </div>
          </view>
        </view>

        <view class="section-label">参数设置</view>
        <view class="form-group">
           <view class="form-item">
            <text class="label">权重系数</text>
             <view class="weight-selector" @click="showWeightDialog">
               <text class="weight-val">{{weightCoefficient}}</text>
               <text class="edit-btn">修改</text>
             </view>
          </view>
        </view>

        <button class="btn-primary" @click="calculate">开始计算</button>
      </view>

      <view class="result-card" v-if="showResult">
         <view class="result-header">
           <text class="result-title">计算结果</text>
        </view>
        <view class="result-main">
          <text class="result-value">{{wasteRate.toFixed(2)}}</text>
          <text class="result-unit">%</text>
        </view>
        <view class="result-desc">当前报废率指数</view>
      </view>
    </view>

    <!-- 权重系数修改弹窗 -->
    <uni-popup ref="weightPopup" type="center">
      <view class="popup-box">
        <text class="popup-title">修改权重系数</text>
        <input class="popup-input" type="digit" v-model="newWeightCoefficient" placeholder="0.35" />
        <view class="popup-actions">
          <button class="btn-action cancel" @click="closeWeightDialog">取消</button>
          <button class="btn-action confirm" @click="confirmWeightChange">确认</button>
        </view>
      </view>
    </uni-popup>
  </view>
</template>

<script>
  import uniPopup from '@dcloudio/uni-ui/lib/uni-popup/uni-popup.vue';

  export default {
    components: {
        uniPopup
    },
    data() {
      return {
        foodSales: '',
        scrapFoodPrice: '',
        weightCoefficient: 0.35, 
        newWeightCoefficient: 0.35,
        showResult: false,
        wasteRate: 0
      }
    },
    // 分享到微信好友
    onShareAppMessage() {
      return {
        title: '食品报废率计算 - 时流工具箱',
        path: '/pages/food-waste/index',
        imageUrl: '/static/icon.svg'
      }
    },
     // 分享到朋友圈
    onShareTimeline() {
      return {
        title: '食品报废率计算 - 时流工具箱',
        path: '/pages/food-waste/index',
        imageUrl: '/static/icon.svg'
      }
    },
    onLoad() {
      this.$nextTick(() => {
        if (this.$refs.weightPopup) {
            // Ensure closed state
        }
      });
    },
    methods: {
      calculate() {
        if (!this.foodSales || !this.scrapFoodPrice) {
          uni.showToast({
            title: '请输入完整的销售金额',
            icon: 'none'
          })
          return
        }

        const sales = parseFloat(this.foodSales)
        const scrapPrice = parseFloat(this.scrapFoodPrice)
        const weight = parseFloat(this.weightCoefficient)

        this.wasteRate = (scrapPrice * weight / sales) * 100
        this.showResult = true
        
        // Save history logic
        const record = {
          date: new Date().toISOString().split('T')[0],
          foodSales: this.foodSales,
          scrapFoodPrice: this.scrapFoodPrice,
          weightCoefficient: this.weightCoefficient,
          wasteRate: this.wasteRate
        };
        const history = uni.getStorageSync('foodWasteHistory') || [];
        history.push(record);
        if (history.length > 5) history.splice(0, history.length - 5);
        uni.setStorageSync('foodWasteHistory', history);

        uni.pageScrollTo({
            scrollTop: 9999,
            duration: 300
        });
      },

      showWeightDialog() {
        this.newWeightCoefficient = this.weightCoefficient;
        this.$refs.weightPopup.open();
      },

      closeWeightDialog() {
        this.$refs.weightPopup.close();
      },

      confirmWeightChange() {
        if (this.newWeightCoefficient === '') return;
        
        const newWeight = parseFloat(this.newWeightCoefficient)
        if (isNaN(newWeight) || newWeight < 0 || newWeight > 1) {
          uni.showToast({
            title: '系数范围 0 ~ 1',
            icon: 'none'
          })
          return
        }

        this.weightCoefficient = newWeight;
        this.$refs.weightPopup.close();
      }
    }
  }
</script>

<style lang="scss">
  .container {
    padding: 20rpx;
    background-color: #f8f9fc;
    min-height: 100vh;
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

  .section-label {
    font-size: 26rpx;
    font-weight: 700;
    color: #95a5a6;
    text-transform: uppercase;
    letter-spacing: 1rpx;
    margin-bottom: 24rpx;
    padding-left: 10rpx;
    border-left: 6rpx solid #19be6b;
    line-height: 1;
  }
  
  .form-group {
    margin-bottom: 40rpx;
  }

  .form-item {
    margin-bottom: 30rpx;
    
    .label {
      font-size: 28rpx;
      font-weight: 600;
      color: #34495e;
      margin-bottom: 16rpx;
      display: block;
      
      .required {
        color: #ff5252;
        margin-left: 6rpx;
      }
    }
    
    .input-wrapper {
        position: relative;
        display: flex;
        align-items: center;
        
        .currency-symbol {
            position: absolute;
            left: 24rpx;
            color: #95a5a6;
            font-size: 30rpx;
            z-index: 2;
        }
        
        .input {
          background: #f8f9fa;
          height: 96rpx;
          border-radius: 16rpx;
          padding: 0 24rpx 0 60rpx;
          font-size: 34rpx;
          font-weight: 600;
          color: #2c3e50;
          border: 2rpx solid transparent;
          transition: all 0.3s;
          width: 100%;
          
          &:focus {
            background: #fff;
            border-color: #19be6b;
            box-shadow: 0 0 0 4rpx rgba(25, 190, 107, 0.1);
          }
        }
    }
  }

  .weight-selector {
    background: #f8f9fa;
    height: 88rpx;
    border-radius: 16rpx;
    padding: 0 24rpx;
    display: flex;
    justify-content: space-between;
    align-items: center;
    border: 2rpx solid transparent;
    
    &:active {
        background: #f1f2f6;
    }
    
    .weight-val {
        font-size: 32rpx;
        color: #2c3e50;
        font-weight: 600;
    }
    
    .edit-btn {
        color: #19be6b;
        font-size: 28rpx;
        font-weight: 600;
    }
  }

  .btn-primary {
    background: linear-gradient(135deg, #19be6b 0%, #10a359 100%);
    color: #fff;
    height: 96rpx;
    border-radius: 48rpx;
    font-size: 32rpx;
    font-weight: 600;
    line-height: 96rpx;
    box-shadow: 0 8rpx 20rpx rgba(25, 190, 107, 0.25);
    
    &:active {
      transform: scale(0.98);
    }
  }
  
  .result-card {
    background: #2c3e50;
    border-radius: 24rpx;
    padding: 40rpx 30rpx;
    color: #fff;
    box-shadow: 0 10rpx 30rpx rgba(44, 62, 80, 0.2);
    text-align: center;
    
    .result-title {
        font-size: 28rpx;
        opacity: 0.8;
        margin-bottom: 20rpx;
        display: block;
    }
    
    .result-main {
        display: flex;
        justify-content: center;
        align-items: baseline;
        margin-bottom: 10rpx;
        
        .result-value {
            font-size: 80rpx;
            font-weight: 800;
            line-height: 1;
        }
        
        .result-unit {
            font-size: 32rpx;
            margin-left: 8rpx;
            opacity: 0.9;
        }
    }
    
    .result-desc {
        font-size: 24rpx;
        opacity: 0.6;
    }
  }
  
  .popup-box {
      background: #fff;
      width: 560rpx;
      border-radius: 24rpx;
      padding: 40rpx;
      display: flex;
      flex-direction: column;
      align-items: center;
      
      .popup-title {
          font-size: 34rpx;
          font-weight: 700;
          color: #2c3e50;
          margin-bottom: 30rpx;
      }
      
      .popup-input {
          width: 100%;
          height: 88rpx;
          background: #f8f9fa;
          border-radius: 12rpx;
          text-align: center;
          font-size: 36rpx;
          color: #2c3e50;
          margin-bottom: 40rpx;
      }
      
      .popup-actions {
          display: flex;
          gap: 20rpx;
          width: 100%;
          
          .btn-action {
              flex: 1;
              height: 80rpx;
              line-height: 80rpx;
              border-radius: 40rpx;
              font-size: 28rpx;
              margin: 0;
              
              &.cancel {
                  background: #f1f2f6;
                  color: #7f8c8d;
              }
              &.confirm {
                  background: #19be6b;
                  color: #fff;
              }
          }
      }
  }
</style>