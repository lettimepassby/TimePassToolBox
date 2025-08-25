<template>
  <view class="container">
    <view class="header">
      <text class="title">食品报废率计算</text>
    </view>

    <view class="form-container">
      <view class="form-item required">
        <text class="label">销售食品总价 (元) <text class="required-mark">*</text></text>
        <input class="input" type="digit" v-model="foodSales" placeholder="请输入销售食品总价" />
      </view>

      <view class="form-item required">
        <text class="label">报废食品售价 (元) <text class="required-mark">*</text></text>
        <input class="input" type="digit" v-model="scrapFoodPrice" placeholder="请输入报废食品售价" />
      </view>

      <view class="form-item">
        <text class="label">权重系数</text>
        <view class="weight-item" @click="showWeightDialog">
          <text class="weight-value">{{weightCoefficient}}</text>
          <text class="edit-icon">✎</text>
        </view>
      </view>

      <button class="calculate-btn" @click="calculate">计算报废率</button>
    </view>

    <view class="result-container" v-if="showResult">
      <text class="result-title">计算结果</text>
      <view class="result-item">
        <text class="result-label">报废率:</text>
        <text class="result-value">{{wasteRate.toFixed(2)}}%</text>
      </view>
    </view>

    <!-- 权重系数修改弹窗 -->
    <uni-popup ref="weightPopup" type="center">
      <view class="popup-container">
        <text class="popup-title">修改权重系数</text>
        <input class="popup-input" type="digit" v-model="newWeightCoefficient" placeholder="请输入权重系数" />
        <view class="popup-buttons">
          <button class="icon-btn cancel-btn" @click="closeWeightDialog">
            <uni-icons type="closeempty" size="24" color="#e64340"></uni-icons>
          </button>
          <button class="icon-btn confirm-btn" @click="confirmWeightChange">
            <uni-icons type="checkmarkempty" size="24" color="white"></uni-icons>
          </button>
        </view>
      </view>
    </uni-popup>
  </view>
</template>

<script>
  import uniPopup from '@dcloudio/uni-ui/lib/uni-popup/uni-popup.vue';
import UniIcons from '@dcloudio/uni-ui/lib/uni-icons/uni-icons.vue';

  export default {
    components: {
        uniPopup,
        UniIcons
      },
    data() {
      return {
        foodSales: '',
        scrapFoodPrice: '',
        weightCoefficient: 0.35, // 默认权重系数
        newWeightCoefficient: 0.35,
        showResult: false,
        wasteRate: 0
      }
    },
    // 分享到微信好友
    onShareAppMessage() {
      return {
        title: '食品报废率计算工具 - 时流工具箱',
        path: '/pages/food-waste/index',
        imageUrl: '/static/logo.png'
      }
    },
    // 分享到朋友圈
    onShareTimeline() {
      return {
        title: '食品报废率计算工具 - 时流工具箱',
        path: '/pages/food-waste/index',
        imageUrl: '/static/logo.png'
      }
    },

    // 在页面加载时隐藏弹窗
    onLoad() {
      this.$nextTick(() => {
        if (this.$refs.weightPopup) {
          this.$refs.weightPopup.close();
        }
      });
    },

    methods: {
      calculate() {
        if (!this.foodSales || !this.scrapFoodPrice) {
          uni.showToast({
            title: '销售食品总价和报废食品售价为必填项',
            icon: 'none'
          })
          return
        }

        const sales = parseFloat(this.foodSales)
        const scrapPrice = parseFloat(this.scrapFoodPrice)
        const weight = parseFloat(this.weightCoefficient)

        // 计算报废率 = 报废食品售价 * 权重系数 / 食品销售额 * 100%
        this.wasteRate = (scrapPrice * weight / sales) * 100

        this.showResult = true

        // 保存到历史记录
        const record = {
          date: new Date().toISOString().split('T')[0], // 获取当前日期
          foodSales: this.foodSales,
          scrapFoodPrice: this.scrapFoodPrice,
          weightCoefficient: this.weightCoefficient,
          wasteRate: this.wasteRate
        };

        // 获取现有历史记录
        const history = uni.getStorageSync('foodWasteHistory') || [];
        history.push(record);
        
        // 仅保留最近5条记录
        if (history.length > 5) {
          history.splice(0, history.length - 5);
        }
        
        uni.setStorageSync('foodWasteHistory', history);

        uni.showToast({
          title: '计算成功，下拉查看结果',
          icon: 'success'
        });
      },

      // 显示权重系数修改弹窗
      showWeightDialog() {
        this.newWeightCoefficient = this.weightCoefficient;
        this.$refs.weightPopup.open();
      },

      // 关闭弹窗
      closeWeightDialog() {
        this.$refs.weightPopup.close();
      },

      // 确认修改权重系数
      confirmWeightChange() {
        if (this.newWeightCoefficient === '') {
          uni.showToast({
            title: '请输入权重系数',
            icon: 'none'
          })
          return
        }

        const newWeight = parseFloat(this.newWeightCoefficient)
        if (isNaN(newWeight) || newWeight < 0 || newWeight > 1) {
          uni.showToast({
            title: '权重系数必须在0-1之间',
            icon: 'none',
            duration: 2000
          })
          return
        }

        this.weightCoefficient = newWeight;
        this.$refs.weightPopup.close();
      }
    }
  }
</script>

<style scoped>
  .container {
    padding: 20px;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
  }

  .header {
    text-align: center;
    margin-bottom: 30px;
  }

  .title {
    font-size: 24px;
    font-weight: bold;
    color: #333;
  }

  .form-container {
    background-color: #f8f8f8;
    padding: 20px;
    border-radius: 10px;
    margin-bottom: 20px;
  }

  .form-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 15px;
    padding-bottom: 10px;
    border-bottom: 1px solid #eee;
  }

  .required .label {
    position: relative;
  }

  .required-mark {
    color: #e64340;
    font-size: 16px;
    margin-left: 5px;
  }

  .label {
    font-size: 16px;
    color: #333;
    width: 40%;
  }

  .input {
    width: 55%;
    height: 40px;
    border: 1px solid #ddd;
    border-radius: 5px;
    padding: 0 10px;
    font-size: 16px;
  }

  .weight-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 55%;
    padding: 10px;
    background-color: #fff;
    border: 1px solid #ddd;
    border-radius: 5px;
  }

  .weight-value {
    font-size: 16px;
    color: #333;
  }

  .edit-icon {
    font-size: 16px;
    color: #007aff;
    cursor: pointer;
  }

  .calculate-btn {
    background-color: #007aff;
    color: white;
    font-size: 18px;
    margin-top: 10px;
  }

  .result-container {
    background-color: #fff;
    padding: 20px;
    border-radius: 10px;
    box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
  }

  .result-title {
    font-size: 20px;
    font-weight: bold;
    color: #333;
    margin-bottom: 15px;
    display: block;
  }

  .result-item {
    display: flex;
    justify-content: space-between;
    margin-bottom: 10px;
    padding: 5px 0;
  }

  .result-label {
    font-size: 16px;
    color: #666;
    width: 40%;
  }

  .result-value {
    font-size: 16px;
    font-weight: bold;
    color: #333;
    width: 60%;
    text-align: right;
  }

  /* 弹窗样式 */
  .popup-container {
    width: 80%;
    max-width: 300px;
    background-color: #fff;
    border-radius: 10px;
    padding: 20px;
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  /* 确保弹窗居中的样式 */
  .uni-popup {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 999;
    display: flex;
    justify-content: center;
    align-items: center;
    background-color: rgba(0, 0, 0, 0.5);
  }

  .uni-popup--center {
    display: flex;
    justify-content: center;
    align-items: center;
  }

  .popup-title {
    font-size: 18px;
    font-weight: bold;
    color: #333;
    text-align: center;
    margin-bottom: 20px;
    display: block;
  }

  .popup-input {
    width: 100%;
    height: 40px;
    border: 1px solid #ddd;
    border-radius: 5px;
    padding: 0 10px;
    font-size: 16px;
    margin-bottom: 20px;
  }

  .popup-buttons {
    display: flex;
    justify-content: space-around;
    width: 100%;
    margin-top: 20px;
  }

  .icon-btn {
    width: 60px;
    height: 60px;
    border-radius: 50%;
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 0;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
    transition: all 0.3s ease;
  }

  .icon-btn:active {
    transform: scale(0.95);
  }

  .cancel-btn {
    background-color: #f8f8f8;
    border: 1px solid #ddd;
  }

  .confirm-btn {
    background-color: #007aff;
    border: 1px solid #0066cc;
  }
</style>