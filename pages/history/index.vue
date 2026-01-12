<template>
  <view class="container">
    <view class="header-section">
      <text class="page-title">历史记录</text>
      <text class="page-subtitle">数据归档</text>
    </view>

    <view class="tab-control">
      <view class="tab-item" :class="{ 'active': currentTab === 'starbucks' }" @click="switchTab('starbucks')">
        <text class="tab-text">星巴克业绩</text>
      </view>
      <view class="tab-item" :class="{ 'active': currentTab === 'foodWaste' }" @click="switchTab('foodWaste')">
        <text class="tab-text">食品报废</text>
      </view>
    </view>

    <view class="content-area">
        <!-- Starbucks List -->
        <template v-if="currentTab === 'starbucks'">
            <view class="empty-state" v-if="starbucksHistory.length === 0">
                <text class="empty-text">暂无数据记录</text>
            </view>
            <view class="history-card" v-for="(item, index) in starbucksHistory" :key="index" @click="viewDetails('starbucks', index)">
                <view class="card-header">
                    <text class="date-badge">{{item.date}}</text>
                    <text class="store-name">{{item.store || 'Unknown Store'}}</text>
                </view>
                <view class="card-body">
                    <view class="data-row">
                        <view class="data-item">
                            <text class="label">PSD</text>
                            <text class="value">{{item.psd}}</text>
                        </view>
                        <view class="data-item">
                            <text class="label">VS AOP</text>
                            <text class="value" :class="getClass(item.vsAop)">{{item.vsAop || '-'}}</text>
                        </view>
                        <view class="data-item">
                            <text class="label">Comp Gap</text>
                            <text class="value" :class="getClass(item.compDiff)">{{item.compDiff || '-'}}</text>
                        </view>
                    </view>
                </view>
                <view class="card-footer">
                    <view class="delete-btn" @click.stop="deleteRecord('starbucks', index)">
                        <text class="delete-text">删除</text>
                    </view>
                </view>
            </view>
        </template>

        <!-- Food Waste List -->
        <template v-else-if="currentTab === 'foodWaste'">
            <view class="empty-state" v-if="foodWasteHistory.length === 0">
                <text class="empty-text">暂无数据记录</text>
            </view>
            <view class="history-card" v-for="(item, index) in foodWasteHistory" :key="index" @click="viewDetails('foodWaste', index)">
                 <view class="card-header">
                    <text class="date-badge">{{item.date}}</text>
                    <text class="waste-rate-badge">{{item.wasteRate.toFixed(2)}}%</text>
                </view>
                <view class="card-body">
                    <view class="data-row">
                        <view class="data-item">
                            <text class="label">销售额</text>
                            <text class="value">¥{{item.foodSales}}</text>
                        </view>
                        <view class="data-item">
                            <text class="label">报废额</text>
                            <text class="value">¥{{item.scrapFoodPrice}}</text>
                        </view>
                    </view>
                </view>
                <view class="card-footer">
                    <view class="delete-btn" @click.stop="deleteRecord('foodWaste', index)">
                        <text class="delete-text">删除</text>
                    </view>
                </view>
            </view>
        </template>
    </view>
  </view>
</template>

<script>
  export default {
    data() {
      return {
        currentTab: 'starbucks',
        starbucksHistory: [],
        foodWasteHistory: []
      }
    },
    onShareAppMessage() {
      return {
        title: '历史记录 - 时流工具箱',
        path: '/pages/history/index',
        imageUrl: '/static/icon.svg'
      }
    },
    onShow() {
      this.loadHistory();
    },
    methods: {
      switchTab(tab) {
        this.currentTab = tab;
      },
      loadHistory() {
        const starbucksHistory = uni.getStorageSync('starbucksHistory') || [];
        // Data is already stored in reverse order in current logic? 
        // No, current logic pushes to array and splices.
        // Let's just reverse for display if it's chrono.
        // Actually earlier code reversed it on load.
        this.starbucksHistory = [...starbucksHistory].reverse();

        const foodWasteHistory = uni.getStorageSync('foodWasteHistory') || [];
        this.foodWasteHistory = [...foodWasteHistory].reverse();
      },
      getClass(val) {
          if (!val || val === 'N/A') return '';
          return parseFloat(val) >= 0 ? 'text-green' : 'text-red';
      },
      viewDetails(type, index) {
        if (type === 'starbucks') {
          const record = this.starbucksHistory[index];
          // Construct detail string with new fields
          let content = `日期: ${record.date}\n门店: ${record.store || '-'}\n`;
          content += `PSD: ${record.psd}\n`;
          content += `VS AOP: ${record.vsAop}\n`;
          content += `Comp Gap: ${record.compDiff}\n`;
          content += `AT: ${record.at || '-'}\n`;
          content += `Walk in ADT: ${record.walkInAdt || '-'}\n`;
          content += `全渠道Food UPT: ${record.allChannelFoodUpt || '-'}\n`;
          content += `店内Food UPT: ${record.inStoreFoodUpt || '-'}\n`;
          content += `店内SR UPT: ${record.inStoreSrUpt || '-'}`;
          
          uni.showModal({
            title: '业绩详情',
            content: content,
            showCancel: false,
            confirmText: '关闭'
          });
        } else if (type === 'foodWaste') {
          const record = this.foodWasteHistory[index];
          uni.showModal({
            title: '报废详情',
            content: `日期: ${record.date}\n报废率: ${record.wasteRate.toFixed(2)}%\n销售额: ${record.foodSales}\n报废额: ${record.scrapFoodPrice}`,
            showCancel: false,
            confirmText: '关闭'
          });
        }
      },
      deleteRecord(type, index) {
        uni.showModal({
          title: '确认删除',
          content: '该操作无法撤销',
          confirmColor: '#ff5252',
          success: (res) => {
            if (res.confirm) {
              if (type === 'starbucks') {
                // We are viewing reversed list.
                // To delete correctly from storage (which implies chrono order usually), we need to find the correct index in original array?
                // Or just modify the reversed array and save it back reversed?
                // Simplest: modify local array, then save it reversed (so storage is 'newest last'? No, storage is usually push ordered).
                // Let's assume storage is [old, ..., new].
                // this.starbucksHistory is [new, ..., old].
                // Deleting index i in reversed list corresponds to index (len - 1 - i) in original list.
                
                // Let's just modify the view list and save it reversed.
                this.starbucksHistory.splice(index, 1);
                uni.setStorageSync('starbucksHistory', [...this.starbucksHistory].reverse());
                
              } else if (type === 'foodWaste') {
                this.foodWasteHistory.splice(index, 1);
                uni.setStorageSync('foodWasteHistory', [...this.foodWasteHistory].reverse());
              }
              uni.showToast({ title: '已删除', icon: 'none' });
            }
          }
        });
      }
    }
  }
</script>

<style lang="scss">
  .container {
    padding: 20rpx;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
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

  .tab-control {
    display: flex;
    background: #eef1f6;
    padding: 8rpx;
    border-radius: 20rpx;
    margin-bottom: 30rpx;

    .tab-item {
      flex: 1;
      text-align: center;
      padding: 16rpx 0;
      border-radius: 16rpx;
      transition: all 0.3s ease;
      
      &.active {
        background: #fff;
        box-shadow: 0 4rpx 12rpx rgba(0,0,0,0.05);
        .tab-text {
            color: #2979ff;
            font-weight: 700;
        }
      }
      
      .tab-text {
        font-size: 28rpx;
        color: #7f8c8d;
        font-weight: 500;
      }
    }
  }

  .empty-state {
      padding: 100rpx 0;
      text-align: center;
      .empty-text {
          color: #b0bcc8;
          font-size: 28rpx;
      }
  }

  .history-card {
    background: #fff;
    border-radius: 24rpx;
    padding: 30rpx;
    margin-bottom: 24rpx;
    box-shadow: 0 4rpx 12rpx rgba(0,0,0,0.03);
    border: 1rpx solid rgba(0,0,0,0.02);
    
    &:active {
        background-color: #fafafa;
    }

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24rpx;
      padding-bottom: 20rpx;
      border-bottom: 1rpx solid #f5f7fa;

      .date-badge {
        font-size: 26rpx;
        color: #7f8c8d;
        background: #f8f9fc;
        padding: 6rpx 16rpx;
        border-radius: 10rpx;
      }

      .store-name {
        font-size: 28rpx;
        font-weight: 600;
        color: #2c3e50;
      }
      
      .waste-rate-badge {
          font-size: 32rpx;
          font-weight: 800;
          color: #ff5252;
      }
    }

    .card-body {
        margin-bottom: 24rpx;
        .data-row {
            display: flex;
            justify-content: space-between;
        }
        
        .data-item {
            display: flex;
            flex-direction: column;
            
            .label {
                font-size: 22rpx;
                color: #95a5a6;
                margin-bottom: 8rpx;
            }
            .value {
                font-size: 30rpx;
                font-weight: 700;
                color: #34495e;
            }
            .text-green { color: #19be6b; }
            .text-red { color: #ff5252; }
        }
    }

    .card-footer {
        display: flex;
        justify-content: flex-end;
        
        .delete-btn {
            padding: 8rpx 20rpx;
            background: #ffebee;
            border-radius: 30rpx;
            
            .delete-text {
                font-size: 24rpx;
                color: #ff5252;
                font-weight: 500;
            }
        }
    }
  }
</style>