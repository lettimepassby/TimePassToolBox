<template>
  <view class="container">
    <view class="header-section">
      <text class="page-title">星巴克业绩计算</text>
      <text class="page-subtitle">{{currentDate}}</text>
    </view>

    <view class="content-wrapper">
      <view class="card form-card">
        <view class="section-label">基础信息</view>
        <view class="form-group">
          <view class="form-item">
            <text class="label">门店名称</text>
            <input class="input" type="text" v-model="store" placeholder="请输入门店名称" />
          </view>
        </view>

        <view class="section-label">销售与目标</view>
        <view class="form-group">
          <view class="form-row">
            <view class="form-item half">
              <text class="label">PSD (当日销售) <text class="required">*</text></text>
              <input class="input" type="digit" v-model="psd" placeholder="0.00" />
            </view>
             <view class="form-item half">
              <text class="label">AOP (单日目标)</text>
              <input class="input" type="digit" v-model="aop" placeholder="0.00" />
            </view>
          </view>
           <view class="form-row">
             <view class="form-item half">
              <text class="label">Comp (去年同期)</text>
              <input class="input" type="digit" v-model="comp" placeholder="0.00" />
            </view>
             <view class="form-item half">
              <text class="label">Sales LW (上周)</text>
              <input class="input" type="digit" v-model="salesLw" placeholder="0.00" />
            </view>
          </view>
        </view>

        <view class="section-label">单量数据 (ADT)</view>
        <view class="form-group">
          <view class="form-item">
            <text class="label">ADT (总单量) <text class="required">*</text></text>
            <input class="input" type="digit" v-model="adt" placeholder="0" />
          </view>
          <view class="form-row">
            <view class="form-item half">
              <text class="label">In Store ADT</text>
              <input class="input" type="digit" v-model="inStoreAdt" placeholder="0" />
            </view>
            <view class="form-item half">
              <text class="label">MOP ADT</text>
              <input class="input" type="digit" v-model="mopAdt" placeholder="0" />
            </view>
          </view>
           <view class="form-item">
            <text class="label">Walk in ADT LW (上周)</text>
            <input class="input" type="digit" v-model="walkInAdtLw" placeholder="0" />
          </view>
        </view>

        <view class="section-label">产品销售</view>
        <view class="form-group">
           <view class="form-row">
            <view class="form-item half">
              <text class="label">Total Food (全渠道)</text>
              <input class="input" type="digit" v-model="totalFood" placeholder="0" />
            </view>
            <view class="form-item half">
              <text class="label">In Store Food</text>
              <input class="input" type="digit" v-model="inStoreFood" placeholder="0" />
            </view>
          </view>
           <view class="form-row">
            <view class="form-item half">
              <text class="label">SR USD/Units</text>
              <input class="input" type="digit" v-model="srValue" placeholder="0.00" />
            </view>
            <view class="form-item half">
              <text class="label">LTO USD (新品销量)</text>
              <input class="input" type="digit" v-model="ltoUsd" placeholder="0" />
            </view>
          </view>
        </view>

        <button class="btn-primary" @click="calculate">计算业绩</button>
      </view>

      <view class="result-card" v-if="showResult">
        <view class="result-header">
           <text class="result-title">计算结果</text>
           <button class="btn-copy" @click="copyResult">复制</button>
        </view>
       
        <view class="result-grid">
           <!-- Gap Analysis -->
           <view class="result-row">
             <view class="r-group">
                <text class="r-label">VS AOP</text>
                <text class="r-value" :class="vsAop >= 0 ? 'text-green' : 'text-red'">{{vsAop}}</text>
             </view>
              <view class="r-group text-right">
                <text class="r-label">VS Sales LW</text>
                <text class="r-value" :class="vsSalesLw >= 0 ? 'text-green' : 'text-red'">{{vsSalesLw}}</text>
             </view>
           </view>
           <view class="result-row">
             <view class="r-group">
                <text class="r-label">Comp 差异</text>
                <text class="r-value" :class="compDiff >= 0 ? 'text-green' : 'text-red'">{{compDiff}}</text>
             </view>
           </view>
           
           <view class="result-divider"></view>
           
           <!-- Metrics -->
           <view class="result-row">
             <text class="r-label">AT (客单价)</text>
             <text class="r-value">{{at}}</text>
           </view>
           <view class="result-row">
             <text class="r-label">Walk in ADT</text>
             <text class="r-value">{{walkInAdt}}</text>
           </view>
           <view class="result-row">
             <text class="r-label">Walk in ADT LW</text>
             <text class="r-value">{{walkInAdtLw || '-'}}</text>
           </view>
            <view class="result-row">
             <text class="r-label">LTO USD</text>
             <text class="r-value">{{ltoUsd || '-'}}</text>
           </view>
           
           <view class="result-divider"></view>
           
           <!-- UPTs -->
            <view class="result-row">
             <text class="r-label">全渠道 Food UPT</text>
             <text class="r-value">{{allChannelFoodUpt || '-'}}</text>
           </view>
            <view class="result-row">
             <text class="r-label">店内 Food UPT</text>
             <text class="r-value">{{inStoreFoodUpt || '-'}}</text>
           </view>
            <view class="result-row">
             <text class="r-label">店内 SR UPT</text>
             <text class="r-value">{{inStoreSrUpt || '-'}}</text>
           </view>
        </view>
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
        
        // Inputs
        psd: '',
        aop: '',
        comp: '',
        salesLw: '',
        
        adt: '',
        inStoreAdt: '',
        mopAdt: '',
        walkInAdtLw: '',
        
        totalFood: '',
        inStoreFood: '',
        srValue: '',
        ltoUsd: '',
        
        // Results
        showResult: false,
        vsAop: '',
        compDiff: '',
        vsSalesLw: '',
        at: '',
        walkInAdt: '',
        allChannelFoodUpt: '',
        inStoreFoodUpt: '',
        inStoreSrUpt: ''
      }
    },
    onShareAppMessage() {
      return {
        title: '星巴克业绩计算工具',
        path: '/pages/starbucks/index'
      }
    },
    mounted() {
      const today = new Date();
      const year = today.getFullYear();
      const month = String(today.getMonth() + 1).padStart(2, '0');
      const day = String(today.getDate()).padStart(2, '0');
      this.currentDate = `${year}-${month}-${day}`;

      const lastStore = uni.getStorageSync('lastStore');
      if (lastStore) {
        this.store = lastStore;
      }
    },
    methods: {
      calculate() {
        if (!this.psd || !this.adt) {
          uni.showToast({
            title: 'PSD 和 ADT 为必填项',
            icon: 'none'
          })
          return
        }

        uni.setStorageSync('lastStore', this.store);

        // Parse Inputs
        const psd = parseFloat(this.psd);
        const aop = this.aop ? parseFloat(this.aop) : 0;
        const comp = this.comp ? parseFloat(this.comp) : 0;
        const salesLw = this.salesLw ? parseFloat(this.salesLw) : 0;
        
        const adt = parseFloat(this.adt);
        const inStoreAdt = this.inStoreAdt ? parseFloat(this.inStoreAdt) : 0;
        const mopAdt = this.mopAdt ? parseFloat(this.mopAdt) : 0;
        
        const totalFood = this.totalFood ? parseFloat(this.totalFood) : 0;
        const inStoreFood = this.inStoreFood ? parseFloat(this.inStoreFood) : 0;
        const srValue = this.srValue ? parseFloat(this.srValue) : 0;

        // Calculations
        // VS AOP = AOP - PSD
        this.vsAop = (aop && psd) ? (aop - psd).toFixed(2) : 'N/A';
        
        // Comp Diff = Comp - PSD
        this.compDiff = (comp && psd) ? (comp - psd).toFixed(2) : 'N/A';
        
        // VS Sales LW = Sales LW - PSD
        this.vsSalesLw = (salesLw && psd) ? (salesLw - psd).toFixed(2) : 'N/A';
        
        // AT = PSD / ADT
        this.at = (psd && adt) ? (psd / adt).toFixed(2) : '0.00';
        
        // Walk in ADT = In Store + MOP
        this.walkInAdt = inStoreAdt + mopAdt;
        
        // All Channel Food UPT = (Total Food / ADT) * 1000
        this.allChannelFoodUpt = (totalFood && adt) ? Math.round((totalFood / adt) * 1000) : 'N/A';
        
        // In Store Food UPT = (In Store Food / In Store ADT) * 1000
        this.inStoreFoodUpt = (inStoreFood && inStoreAdt) ? Math.round((inStoreFood / inStoreAdt) * 1000) : 'N/A';
        
        // In Store SR UPT = (SR Value / In Store ADT) * 1000
        this.inStoreSrUpt = (srValue && inStoreAdt) ? Math.round((srValue / inStoreAdt) * 1000) : 'N/A';
        
        this.showResult = true;
        
        this.saveHistory();
        
        setTimeout(() => {
            uni.pageScrollTo({
                scrollTop: 9999,
                duration: 300
            });
        }, 100);
      },
      
      saveHistory() {
          const record = {
              date: this.currentDate,
              store: this.store,
              psd: this.psd,
              vsAop: this.vsAop,
              compDiff: this.compDiff,
              at: this.at,
              walkInAdt: this.walkInAdt,
              ltoUsd: this.ltoUsd,
              allChannelFoodUpt: this.allChannelFoodUpt,
              inStoreFoodUpt: this.inStoreFoodUpt,
              inStoreSrUpt: this.inStoreSrUpt,
              walkInAdtLw: this.walkInAdtLw,
              vsSalesLw: this.vsSalesLw
          };
          
          let history = uni.getStorageSync('starbucksHistory') || [];
          history.push(record);
           if (history.length > 10) {
              history.splice(0, history.length - 10);
           }
           uni.setStorageSync('starbucksHistory', history);
      },

      copyResult() {
        let text = `日期：${this.currentDate}\n`;
        text += `门店：${this.store || '-'}\n`;
        text += `PSD：${this.psd}\n`;
        text += `VS AOP：${this.vsAop}\n`;
        text += `Comp差异：${this.compDiff}\n`;
        text += `ADT：${this.adt}\n`;
        text += `AT：${this.at}\n`;
        text += `walk in ADT：${this.walkInAdt}\n`;
        text += `LTO USD：${this.ltoUsd || '-'}\n`;
        text += `全渠道Food UPT：${this.allChannelFoodUpt}\n`;
        text += `店内Food UPT：${this.inStoreFoodUpt}\n`;
        text += `店内SR UPT：${this.inStoreSrUpt}\n`;
        text += `walk in adt LW：${this.walkInAdtLw || '-'}\n`;
        text += `sales LW差异：${this.vsSalesLw}`;

        uni.setClipboardData({
          data: text,
          success: () => {
            uni.showToast({ title: '已复制', icon: 'success' });
          }
        });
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
    border-left: 6rpx solid #2979ff;
    line-height: 1;
  }

  .form-group {
    margin-bottom: 40rpx;
  }
  
  .form-row {
    display: flex;
    justify-content: space-between;
    gap: 20rpx;
  }
  
  .half {
    flex: 1;
  }

  .form-item {
    margin-bottom: 24rpx;
    
    .label {
      font-size: 26rpx;
      font-weight: 600;
      color: #34495e;
      margin-bottom: 12rpx;
      display: block;
      
      .required {
        color: #ff5252;
        margin-left: 6rpx;
      }
    }
    
    .input {
      background: #f8f9fa;
      height: 80rpx;
      border-radius: 16rpx;
      padding: 0 24rpx;
      font-size: 28rpx;
      color: #2c3e50;
      border: 2rpx solid transparent;
      transition: all 0.3s;
      
      &:focus {
        background: #fff;
        border-color: #2979ff;
        box-shadow: 0 0 0 4rpx rgba(41, 121, 255, 0.1);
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
    margin-top: 20rpx;
    
    &:active {
      transform: scale(0.98);
      box-shadow: 0 4rpx 10rpx rgba(41, 121, 255, 0.2);
    }
  }

  .result-card {
    background: #2c3e50;
    border-radius: 24rpx;
    padding: 30rpx;
    color: #fff;
    box-shadow: 0 10rpx 30rpx rgba(44, 62, 80, 0.2);
    margin-bottom: 40rpx;
  }
  
  .result-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 30rpx;
    padding-bottom: 20rpx;
    border-bottom: 1rpx solid rgba(255,255,255,0.1);

    .result-title {
      font-size: 32rpx;
      font-weight: 700;
      color: #fff;
    }
    
    .btn-copy {
      background: rgba(255,255,255,0.15);
      color: #fff;
      font-size: 24rpx;
      padding: 0 24rpx;
      height: 56rpx;
      line-height: 56rpx;
      border-radius: 28rpx;
      margin: 0;
    }
  }
  
  .result-grid {
    .result-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24rpx;
      
      .r-group {
        display: flex;
        flex-direction: column;
        
        &.text-right {
            align-items: flex-end;
        }
      }
      
      .r-label {
        color: rgba(255,255,255,0.6);
        font-size: 26rpx;
        margin-bottom: 4rpx;
      }
      
      .r-value {
        font-size: 32rpx;
        font-weight: 700;
        color: #fff;
        
        &.text-green { color: #69f0ae; }
        &.text-red { color: #ff5252; }
      }
    }
    
    .result-divider {
      height: 1rpx;
      background: rgba(255,255,255,0.1);
      margin: 20rpx 0;
    }
  }
</style>