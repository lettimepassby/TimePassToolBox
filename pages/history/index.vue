<template>
  <view class="container">
    <view class="header">
      <text class="title">历史记录</text>
    </view>

    <view class="tabs">
      <view class="tab-item" :class="{ 'active': currentTab === 'starbucks' }" @click="switchTab('starbucks')">
        <text class="tab-text">星巴克业绩</text>
      </view>
      <view class="tab-item" :class="{ 'active': currentTab === 'foodWaste' }" @click="switchTab('foodWaste')">
        <text class="tab-text">食品报废率</text>
      </view>
      <view class="tab-item" :class="{ 'active': currentTab === 'travelPlanner' }" @click="switchTab('travelPlanner')">
        <text class="tab-text">旅行规划</text>
      </view>
    </view>

    <view class="history-list" v-if="currentTab === 'starbucks'">
      <view class="empty-tip" v-if="starbucksHistory.length === 0">
        <text>暂无星巴克业绩记录</text>
      </view>
      <view class="history-item" v-for="(item, index) in starbucksHistory" :key="index" @click="viewDetails('starbucks', index)">
        <view class="history-item-header">
          <text class="history-date">{{item.date}}</text>
          <text class="history-store">{{item.store || '未命名门店'}}</text>
        </view>
        <view class="history-item-content">
          <text class="history-value">PSD: {{item.psd}}</text>
          <text class="history-value">AT: {{item.storeAt || 'N/A'}}</text>
          <text class="history-value">Mo%: {{item.moPercentage || 'N/A'}}%</text>
        </view>
        <view class="history-item-footer">
          <button class="delete-btn" @click.stop="deleteRecord('starbucks', index)">删除</button>
        </view>
      </view>
    </view>

    <view class="history-list" v-else-if="currentTab === 'foodWaste'">
      <view class="empty-tip" v-if="foodWasteHistory.length === 0">
        <text>暂无食品报废率记录</text>
      </view>
      <view class="history-item" v-for="(item, index) in foodWasteHistory" :key="index" @click="viewDetails('foodWaste', index)">
        <view class="history-item-header">
          <text class="history-date">{{item.date}}</text>
        </view>
        <view class="history-item-content">
          <text class="history-value">销售总价: {{item.foodSales}}元</text>
          <text class="history-value">报废售价: {{item.scrapFoodPrice}}元</text>
          <text class="history-value">报废率: {{item.wasteRate.toFixed(2)}}%</text>
        </view>
        <view class="history-item-footer">
          <button class="delete-btn" @click.stop="deleteRecord('foodWaste', index)">删除</button>
        </view>
      </view>
    </view>
    
    <view class="history-list" v-else-if="currentTab === 'travelPlanner'">
      <view class="empty-tip" v-if="travelPlannerHistory.length === 0">
        <text>暂无旅行规划记录</text>
      </view>
      <view class="history-item" v-for="(item, index) in travelPlannerHistory" :key="index" @click="viewDetails('travelPlanner', index)">
        <view class="history-item-header">
          <text class="history-date">{{item.date}}</text>
        </view>
        <view class="history-item-content">
          <text class="history-value">出发地: {{item.startPoint}}</text>
          <text class="history-value">目的地: {{item.endPoint}}</text>
          <text class="history-value">途径点: {{item.waypoints.length}}个</text>
        </view>
        <view class="history-item-footer">
          <button class="delete-btn" @click.stop="deleteRecord('travelPlanner', index)">删除</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
  export default {
    data() {
      return {
        currentTab: 'starbucks',
        starbucksHistory: [],
        foodWasteHistory: [],
        travelPlannerHistory: []
      }
    },
    // 分享到微信好友
    onShareAppMessage() {
      return {
        title: '历史记录 - 时流工具箱',
        path: '/pages/history/index',
        imageUrl: '/static/logo.png'
      }
    },
    // 分享到朋友圈
    onShareTimeline() {
      return {
        title: '历史记录 - 时流工具箱',
        path: '/pages/history/index',
        imageUrl: '/static/logo.png'
      }
    },
    onShow() {
      // 每次显示页面时加载历史记录
      this.loadHistory();
    },
    methods: {
      switchTab(tab) {
        this.currentTab = tab;
      },
      loadHistory() {
        // 加载星巴克业绩历史记录
        const starbucksHistory = uni.getStorageSync('starbucksHistory') || [];
        this.starbucksHistory = starbucksHistory.reverse(); // 按时间倒序排列

        // 加载食品报废率历史记录
        const foodWasteHistory = uni.getStorageSync('foodWasteHistory') || [];
        this.foodWasteHistory = foodWasteHistory.reverse(); // 按时间倒序排列
        
        // 加载旅行规划历史记录
        const travelPlannerHistory = uni.getStorageSync('travelPlannerHistory') || [];
        this.travelPlannerHistory = travelPlannerHistory.reverse(); // 按时间倒序排列
      },
      viewDetails(type, index) {
        // 这里可以实现查看详情的逻辑
        if (type === 'starbucks') {
          const record = this.starbucksHistory[index];
          uni.showModal({
            title: '星巴克业绩详情',
            content: `日期: ${record.date}\n门店: ${record.store || '未命名门店'}\nPSD: ${record.psd}\nPSD目标差距: ${record.psdDiff || 'N/A'}\nComp%差距: ${record.compDiff || 'N/A'}\n店内AT: ${record.storeAt || 'N/A'}\nFood UPT: ${record.foodUpt || 'N/A'}\nSR UPT: ${record.srUpt || 'N/A'}\nMer USD: ${record.merUsd || 'N/A'}\nMo%: ${record.moPercentage || 'N/A'}%`,
            showCancel: false
          });
        } else if (type === 'foodWaste') {
          const record = this.foodWasteHistory[index];
          uni.showModal({
            title: '食品报废率详情',
            content: `日期: ${record.date}\n销售食品总价: ${record.foodSales}元\n报废食品售价: ${record.scrapFoodPrice}元\n权重系数: ${record.weightCoefficient}\n报废率: ${record.wasteRate.toFixed(2)}%`,
            showCancel: false
          });
        } else if (type === 'travelPlanner') {
          const record = this.travelPlannerHistory[index];
          let waypointsText = '';
          if (record.waypoints && record.waypoints.length > 0) {
            waypointsText = record.waypoints.map((point, i) => `途径点${i+1}: ${point}`).join('\n');
          } else {
            waypointsText = '无途径点';
          }
          
          let routeText = '';
          if (record.optimizedRoute && record.optimizedRoute.length > 0) {
            routeText = '优化路线:\n' + record.optimizedRoute.join(' → ');
          } else {
            routeText = '无路线数据';
          }
          
          uni.showModal({
            title: '旅行规划详情',
            content: `日期: ${record.date}\n出发地: ${record.startPoint}\n${waypointsText}\n目的地: ${record.endPoint}\n${routeText}`,
            showCancel: false
          });
        }
      },
      deleteRecord(type, index) {
        uni.showModal({
          title: '确认删除',
          content: '确定要删除这条记录吗？',
          success: (res) => {
            if (res.confirm) {
              if (type === 'starbucks') {
                this.starbucksHistory.splice(index, 1);
                uni.setStorageSync('starbucksHistory', this.starbucksHistory.reverse());
              } else if (type === 'foodWaste') {
                this.foodWasteHistory.splice(index, 1);
                uni.setStorageSync('foodWasteHistory', this.foodWasteHistory.reverse());
              } else if (type === 'travelPlanner') {
                this.travelPlannerHistory.splice(index, 1);
                uni.setStorageSync('travelPlannerHistory', this.travelPlannerHistory.reverse());
              }
              uni.showToast({
                title: '删除成功',
                icon: 'success'
              });
            }
          }
        });
      }
    }
  }
</script>

<style scoped>
  .container {
    padding: 20px;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
    min-height: 100vh;
    background-color: #f5f5f5;
  }

  .header {
    text-align: center;
    margin-bottom: 20px;
  }

  .title {
    font-size: 24px;
    font-weight: bold;
    color: #333;
  }

  .tabs {
    display: flex;
    margin-bottom: 20px;
    background-color: #fff;
    border-radius: 10px;
    overflow: hidden;
  }

  .tab-item {
    flex: 1;
    text-align: center;
    padding: 15px 0;
    background-color: #f0f0f0;
  }

  .tab-item.active {
    background-color: #007aff;
  }

  .tab-text {
    font-size: 16px;
    color: #333;
  }

  .tab-item.active .tab-text {
    color: #fff;
    font-weight: bold;
  }

  .history-list {
    background-color: #fff;
    border-radius: 10px;
    overflow: hidden;
  }

  .empty-tip {
    text-align: center;
    padding: 40px 0;
    color: #999;
  }

  .history-item {
    padding: 15px;
    border-bottom: 1px solid #eee;
  }

  .history-item-header {
    display: flex;
    justify-content: space-between;
    margin-bottom: 10px;
  }

  .history-date {
    font-size: 16px;
    font-weight: bold;
    color: #333;
  }

  .history-store {
    font-size: 14px;
    color: #666;
  }

  .history-item-content {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin-bottom: 10px;
  }

  .history-value {
    font-size: 14px;
    color: #666;
    background-color: #f5f5f5;
    padding: 5px 10px;
    border-radius: 15px;
  }

  .history-item-footer {
    display: flex;
    justify-content: flex-end;
  }

  .delete-btn {
    font-size: 14px;
    color: #e64340;
    background-color: transparent;
    padding: 5px 10px;
  }
</style>