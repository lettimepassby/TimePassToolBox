<template>
  <view class="container">
    <view class="header">
      <text class="title">旅行规划</text>
      <view v-if="showApiKeyTip" class="api-key-tip">
        <text class="tip-text">请先配置腾讯地图API密钥和签名密钥才能使用地图功能</text>
        <button class="tip-button" @click="showApiKeyModal = true">配置密钥</button>
        <text class="tip-link" @click="showApiKeyGuide">如何获取密钥?</text>
      </view>
    </view>

    <view class="form-container">
      <!-- 出发地 -->
      <view class="form-item required">
        <text class="label">出发地 <text class="required-mark">*</text></text>
        <input class="input" type="text" v-model="startPoint" placeholder="请输入出发地" @blur="searchLocation('start', startPoint)" />
      </view>

      <!-- 途径地列表 -->
      <view class="waypoints-container">
        <text class="section-title">途径地</text>
        <view class="waypoint-item" v-for="(waypoint, index) in waypoints" :key="index">
          <input class="input waypoint-input" type="text" v-model="waypoints[index]" placeholder="请输入途径地" @blur="searchLocation('waypoint', waypoints[index], index)" />
          <button class="remove-btn" @click="removeWaypoint(index)">×</button>
        </view>
        <button class="add-btn" @click="addWaypoint">+ 添加途径地</button>
      </view>

      <!-- 目的地 -->
      <view class="form-item required">
        <text class="label">目的地 <text class="required-mark">*</text></text>
        <input class="input" type="text" v-model="endPoint" placeholder="请输入目的地" @blur="searchLocation('end', endPoint)" />
      </view>

      <button class="calculate-btn" @click="planRoute">规划路线</button>
    </view>

    <!-- 地图展示区域 -->
    <view class="map-container">
      <map 
        id="myMap"
        class="map"
        :latitude="mapCenter.latitude"
        :longitude="mapCenter.longitude"
        :markers="markers"
        :polyline="polylines"
        :scale="12"
        show-location
      ></map>
      <view v-if="showApiKeyTip" class="map-overlay">
        <view class="map-tip">
          <text class="map-tip-title">需要配置地图密钥</text>
          <text class="map-tip-content">请配置腾讯地图API密钥和签名密钥以启用地图功能</text>
          <button class="map-tip-button" @click="showApiKeyModal = true">配置密钥</button>
          <button class="map-tip-button secondary" @click="showApiKeyGuide">如何获取密钥</button>
        </view>
      </view>
    </view>

    <!-- 结果展示区域 -->
    <view class="result-container" v-if="showResult">
      <text class="result-title">最佳路线</text>
      <view class="route-list">
        <view class="route-item" v-for="(point, index) in optimizedRoute" :key="index">
          <view class="route-point">
            <view class="point-marker">{{index + 1}}</view>
            <text class="point-name">{{point}}</text>
          </view>
          <view class="route-arrow" v-if="index < optimizedRoute.length - 1">↓</view>
        </view>
      </view>
      <button class="share-btn" @click="shareRoute">分享路线</button>
    </view>
    
    <!-- API密钥配置弹窗 -->
    <view class="modal-overlay" v-if="showApiKeyModal" @click="showApiKeyModal = false">
      <view class="modal-content" @click.stop>
        <view class="modal-header">
          <text class="modal-title">配置腾讯地图API密钥</text>
          <text class="modal-close" @click="showApiKeyModal = false">×</text>
        </view>
        <view class="modal-body">
          <view class="form-item">
            <text class="label">API密钥 (Key)</text>
            <input class="input" type="text" v-model="apiKey" placeholder="请输入腾讯地图API密钥" />
          </view>
          <view class="form-item">
            <text class="label">签名密钥 (SK)</text>
            <input class="input" type="text" v-model="secretKey" placeholder="请输入腾讯地图签名密钥" />
          </view>
          <view class="modal-tips">
            <text class="tip-title">获取密钥步骤：</text>
            <text class="tip-item">1. 访问腾讯地图开放平台 (lbs.qq.com)</text>
            <text class="tip-item">2. 注册并登录开发者账号</text>
            <text class="tip-item">3. 创建应用获取API密钥</text>
            <text class="tip-item">4. 开启签名校验获取签名密钥</text>
          </view>
        </view>
        <view class="modal-footer">
          <button class="modal-btn cancel-btn" @click="showApiKeyModal = false">取消</button>
          <button class="modal-btn confirm-btn" @click="saveApiKeysAndClose">保存</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
  export default {
    data() {
      return {
        startPoint: '',
        waypoints: [''],
        endPoint: '',
        optimizedRoute: [],
        showResult: false,
        // 地图相关数据
        mapCenter: {
          latitude: 39.908823,  // 默认北京中心位置
          longitude: 116.397470
        },
        markers: [],
        polylines: [],
        locationCoordinates: {
          start: null,
          waypoints: [],
          end: null
        },
        showApiKeyTip: true, // 默认显示API密钥提示
        apiKey: '', // 腾讯地图API密钥
        secretKey: '', // 腾讯地图签名密钥
        showApiKeyModal: false // 显示API密钥配置弹窗
      }
    },
    
    onLoad() {
      // 从本地存储加载API密钥
      this.loadApiKeys();
      // 检查API密钥是否有效
      this.checkApiKey();
    },
    // 分享到微信好友
    onShareAppMessage() {
      if (this.showResult && this.optimizedRoute.length > 0) {
        return {
          title: `旅行规划：${this.startPoint} 到 ${this.endPoint}的最佳路线`,
          path: '/pages/travel-planner/index',
          imageUrl: '/static/logo.png'
        }
      }
      return {
        title: '旅行规划工具 - 时流工具箱',
        path: '/pages/travel-planner/index',
        imageUrl: '/static/logo.png'
      }
    },
    // 分享到朋友圈
    onShareTimeline() {
      if (this.showResult && this.optimizedRoute.length > 0) {
        return {
          title: `旅行规划：${this.startPoint} 到 ${this.endPoint}的最佳路线`,
          path: '/pages/travel-planner/index',
          imageUrl: '/static/logo.png'
        }
      }
      return {
        title: '旅行规划工具 - 时流工具箱',
        path: '/pages/travel-planner/index',
        imageUrl: '/static/logo.png'
      }
    },
    methods: {
      addWaypoint() {
        this.waypoints.push('');
      },
      removeWaypoint(index) {
        if (this.waypoints.length > 1) {
          this.waypoints.splice(index, 1);
        } else {
          // 如果只有一个途径地，则清空它而不是删除
          this.waypoints = [''];
        }
      },
      // 从本地存储加载API密钥
      loadApiKeys() {
        try {
          const apiKey = uni.getStorageSync('tencent_map_api_key');
          const secretKey = uni.getStorageSync('tencent_map_secret_key');
          
          if (apiKey) {
            this.apiKey = apiKey;
          }
          if (secretKey) {
            this.secretKey = secretKey;
          }
        } catch (e) {
          console.error('加载API密钥失败:', e);
        }
      },
      
      // 保存API密钥到本地存储
      saveApiKeys() {
        try {
          uni.setStorageSync('tencent_map_api_key', this.apiKey);
          uni.setStorageSync('tencent_map_secret_key', this.secretKey);
          uni.showToast({
            title: 'API密钥已保存',
            icon: 'success'
          });
        } catch (e) {
          console.error('保存API密钥失败:', e);
          uni.showToast({
            title: '保存失败，请重试',
            icon: 'none'
          });
        }
      },
       
       // 保存API密钥并关闭弹窗
       saveApiKeysAndClose() {
         if (!this.apiKey || this.apiKey.trim() === '' || !this.secretKey || this.secretKey.trim() === '') {
           uni.showToast({
             title: '请输入完整的API密钥和签名密钥',
             icon: 'none',
             duration: 2000
           });
           return;
         }
         
         // 保存密钥
         this.saveApiKeys();
         
         // 重新检查密钥
         this.checkApiKey();
         
         // 关闭弹窗
         this.showApiKeyModal = false;
       },
       
       // 检查API密钥是否有效
      checkApiKey() {
        // 检查密钥是否存在且非空
        if (!this.apiKey || this.apiKey.trim() === '' || !this.secretKey || this.secretKey.trim() === '') {
          this.showApiKeyTip = true;
          return false;
        }
        
        // 检查密钥格式是否合理（腾讯地图API密钥通常是特定格式）
        if (this.apiKey.length < 10 || this.secretKey.length < 10) {
          this.showApiKeyTip = true;
          return false;
        }
        
        // 测试签名计算功能
        console.log('开始测试签名计算功能...');
        const testResult = this.testSignatureCalculation();
        if (testResult) {
          console.log('✅ 签名计算功能正常');
        } else {
          console.log('❌ 签名计算功能异常，请检查MD5实现');
        }
        
        this.showApiKeyTip = false;
        return true;
      },
      
      // 测试签名计算（使用官方示例）
      testSignatureCalculation() {
        // 使用腾讯地图官方文档示例进行测试
        const testParams = {
          location: '28.7033487,115.8660847',
          key: '5Q5BZ-5EVWJ-SN5F3-K6QBZ-B3FAO-RVBWM'
        };
        const testUrl = '/ws/geocoder/v1';
        const testSecretKey = 'SWvT26ypwq5Nwb5RvS8cLi6NSoH8HlJX';
        
        // 按字典序排序参数，并对参数值进行URL编码
        const sortedParams = Object.keys(testParams).sort().map(key => {
          return `${key}=${encodeURIComponent(testParams[key])}`;
        }).join('&');
        
        const signStr = `${testUrl}?${sortedParams}${testSecretKey}`;
        const expectedSignStr = '/ws/geocoder/v1?key=5Q5BZ-5EVWJ-SN5F3-K6QBZ-B3FAO-RVBWM&location=28.7033487%2C115.8660847SWvT26ypwq5Nwb5RvS8cLi6NSoH8HlJX';
        const expectedSignature = '72c4e698362dc8ecb730a1f3386af544';
        
        console.log('=== 签名计算测试 ===');
        console.log('测试参数:', testParams);
        console.log('排序后参数:', sortedParams);
        console.log('计算的签名字符串:', signStr);
        console.log('期望的签名字符串:', expectedSignStr);
        console.log('字符串匹配:', signStr === expectedSignStr);
        
        const calculatedSignature = this.md5(signStr);
        console.log('计算的签名:', calculatedSignature);
        console.log('期望的签名:', expectedSignature);
        console.log('签名匹配:', calculatedSignature === expectedSignature);
        console.log('=== 测试结束 ===');
        
        return calculatedSignature === expectedSignature;
      },
      
      // 调试用户的签名问题
      debugUserSignature(address, params) {
        console.log('=== 用户签名调试 ===');
        console.log('输入地址:', address);
        console.log('用户API Key:', this.apiKey);
        console.log('用户Secret Key长度:', this.secretKey ? this.secretKey.length : 0);
        
        // 使用传入的参数（确保与实际请求完全相同）
        
        console.log('请求参数:', params);
        
        // 按字典序排序
        const sortedKeys = Object.keys(params).sort();
        console.log('排序后的键:', sortedKeys);
        
        const sortedParams = sortedKeys.map(key => {
          const value = params[key];
          const encodedValue = encodeURIComponent(value);
          console.log(`参数 ${key}: '${value}' -> '${encodedValue}' (类型: ${typeof value}, 长度: ${value.length})`);
          return `${key}=${encodedValue}`;
        }).join('&');
        
        console.log('排序后参数字符串:', sortedParams);
        
        const url = '/ws/geocoder/v1';
        const signStr = `${url}?${sortedParams}${this.secretKey}`;
        console.log('完整签名字符串:', signStr);
        console.log('签名字符串长度:', signStr.length);
        
        // 检查是否有特殊字符
        const hasSpecialChars = /[^\x00-\x7F]/.test(signStr);
        console.log('包含非ASCII字符:', hasSpecialChars);
        
        if (hasSpecialChars) {
          console.log('签名字符串的字节表示:');
          for (let i = 0; i < signStr.length; i++) {
            const char = signStr[i];
            const code = char.charCodeAt(0);
            if (code > 127) {
              console.log(`位置 ${i}: '${char}' (Unicode: ${code})`);
            }
          }
        }
        
        const signature = this.md5(signStr);
        console.log('计算的签名:', signature);
        console.log('=== 调试结束 ===');
        
        return signature;
      },
      
      // 计算腾讯地图API签名
      calculateSignature(url, params) {
        // 1. 将请求参数按字典序排序，使用原始参数值（不进行URL编码）
        // 根据腾讯官方文档：签名计算必须使用未编码的原始数据
        const sortedParams = Object.keys(params).sort().map(key => {
          return `${key}=${params[key]}`;
        }).join('&');
        
        // 2. 拼接URL路径、请求参数和SecretKey
        // 格式：请求路径 + "?" + 排序后的参数 + SecretKey
        const signStr = `${url}?${sortedParams}${this.secretKey}`;
        
        console.log('签名计算字符串:', signStr); // 调试日志
        console.log('参数详情:', params); // 调试参数
        console.log('排序后参数:', sortedParams); // 调试排序后参数
        console.log('SecretKey长度:', this.secretKey.length); // 调试SecretKey长度
        
        // 3. 计算MD5哈希值
        const signature = this.md5(signStr);
        console.log('计算得到的签名:', signature); // 调试日志
        
        return signature;
      },
      
      // MD5哈希函数
      md5(string) {
        function md5cycle(x, k) {
          let a = x[0], b = x[1], c = x[2], d = x[3];
          
          a = ff(a, b, c, d, k[0], 7, -680876936);
          d = ff(d, a, b, c, k[1], 12, -389564586);
          c = ff(c, d, a, b, k[2], 17, 606105819);
          b = ff(b, c, d, a, k[3], 22, -1044525330);
          a = ff(a, b, c, d, k[4], 7, -176418897);
          d = ff(d, a, b, c, k[5], 12, 1200080426);
          c = ff(c, d, a, b, k[6], 17, -1473231341);
          b = ff(b, c, d, a, k[7], 22, -45705983);
          a = ff(a, b, c, d, k[8], 7, 1770035416);
          d = ff(d, a, b, c, k[9], 12, -1958414417);
          c = ff(c, d, a, b, k[10], 17, -42063);
          b = ff(b, c, d, a, k[11], 22, -1990404162);
          a = ff(a, b, c, d, k[12], 7, 1804603682);
          d = ff(d, a, b, c, k[13], 12, -40341101);
          c = ff(c, d, a, b, k[14], 17, -1502002290);
          b = ff(b, c, d, a, k[15], 22, 1236535329);
          
          a = gg(a, b, c, d, k[1], 5, -165796510);
          d = gg(d, a, b, c, k[6], 9, -1069501632);
          c = gg(c, d, a, b, k[11], 14, 643717713);
          b = gg(b, c, d, a, k[0], 20, -373897302);
          a = gg(a, b, c, d, k[5], 5, -701558691);
          d = gg(d, a, b, c, k[10], 9, 38016083);
          c = gg(c, d, a, b, k[15], 14, -660478335);
          b = gg(b, c, d, a, k[4], 20, -405537848);
          a = gg(a, b, c, d, k[9], 5, 568446438);
          d = gg(d, a, b, c, k[14], 9, -1019803690);
          c = gg(c, d, a, b, k[3], 14, -187363961);
          b = gg(b, c, d, a, k[8], 20, 1163531501);
          a = gg(a, b, c, d, k[13], 5, -1444681467);
          d = gg(d, a, b, c, k[2], 9, -51403784);
          c = gg(c, d, a, b, k[7], 14, 1735328473);
          b = gg(b, c, d, a, k[12], 20, -1926607734);
          
          a = hh(a, b, c, d, k[5], 4, -378558);
          d = hh(d, a, b, c, k[8], 11, -2022574463);
          c = hh(c, d, a, b, k[11], 16, 1839030562);
          b = hh(b, c, d, a, k[14], 23, -35309556);
          a = hh(a, b, c, d, k[1], 4, -1530992060);
          d = hh(d, a, b, c, k[4], 11, 1272893353);
          c = hh(c, d, a, b, k[7], 16, -155497632);
          b = hh(b, c, d, a, k[10], 23, -1094730640);
          a = hh(a, b, c, d, k[13], 4, 681279174);
          d = hh(d, a, b, c, k[0], 11, -358537222);
          c = hh(c, d, a, b, k[3], 16, -722521979);
          b = hh(b, c, d, a, k[6], 23, 76029189);
          a = hh(a, b, c, d, k[9], 4, -640364487);
          d = hh(d, a, b, c, k[12], 11, -421815835);
          c = hh(c, d, a, b, k[15], 16, 530742520);
          b = hh(b, c, d, a, k[2], 23, -995338651);
          
          a = ii(a, b, c, d, k[0], 6, -198630844);
          d = ii(d, a, b, c, k[7], 10, 1126891415);
          c = ii(c, d, a, b, k[14], 15, -1416354905);
          b = ii(b, c, d, a, k[5], 21, -57434055);
          a = ii(a, b, c, d, k[12], 6, 1700485571);
          d = ii(d, a, b, c, k[3], 10, -1894986606);
          c = ii(c, d, a, b, k[10], 15, -1051523);
          b = ii(b, c, d, a, k[1], 21, -2054922799);
          a = ii(a, b, c, d, k[8], 6, 1873313359);
          d = ii(d, a, b, c, k[15], 10, -30611744);
          c = ii(c, d, a, b, k[6], 15, -1560198380);
          b = ii(b, c, d, a, k[13], 21, 1309151649);
          a = ii(a, b, c, d, k[4], 6, -145523070);
          d = ii(d, a, b, c, k[11], 10, -1120210379);
          c = ii(c, d, a, b, k[2], 15, 718787259);
          b = ii(b, c, d, a, k[9], 21, -343485551);
          
          x[0] = add32(a, x[0]);
          x[1] = add32(b, x[1]);
          x[2] = add32(c, x[2]);
          x[3] = add32(d, x[3]);
        }
        
        function cmn(q, a, b, x, s, t) {
          a = add32(add32(a, q), add32(x, t));
          return add32((a << s) | (a >>> (32 - s)), b);
        }
        
        function ff(a, b, c, d, x, s, t) {
          return cmn((b & c) | ((~b) & d), a, b, x, s, t);
        }
        
        function gg(a, b, c, d, x, s, t) {
          return cmn((b & d) | (c & (~d)), a, b, x, s, t);
        }
        
        function hh(a, b, c, d, x, s, t) {
          return cmn(b ^ c ^ d, a, b, x, s, t);
        }
        
        function ii(a, b, c, d, x, s, t) {
          return cmn(c ^ (b | (~d)), a, b, x, s, t);
        }
        
        function md51(s) {
          const n = s.length;
          const state = [1732584193, -271733879, -1732584194, 271733878];
          let i;
          for (i = 64; i <= s.length; i += 64) {
            md5cycle(state, md5blk(s.substring(i - 64, i)));
          }
          s = s.substring(i - 64);
          const tail = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
          for (i = 0; i < s.length; i++) {
            tail[i >> 2] |= s.charCodeAt(i) << ((i % 4) << 3);
          }
          tail[i >> 2] |= 0x80 << ((i % 4) << 3);
          if (i > 55) {
            md5cycle(state, tail);
            for (i = 0; i < 16; i++) tail[i] = 0;
          }
          tail[14] = n * 8;
          md5cycle(state, tail);
          return state;
        }
        
        function md5blk(s) {
          const md5blks = [];
          for (let i = 0; i < 64; i += 4) {
            md5blks[i >> 2] = s.charCodeAt(i) + (s.charCodeAt(i + 1) << 8) + (s.charCodeAt(i + 2) << 16) + (s.charCodeAt(i + 3) << 24);
          }
          return md5blks;
        }
        
        const hex_chr = '0123456789abcdef'.split('');
        
        function rhex(n) {
          let s = '';
          for (let j = 0; j < 4; j++) {
            s += hex_chr[(n >> (j * 8 + 4)) & 0x0F] + hex_chr[(n >> (j * 8)) & 0x0F];
          }
          return s;
        }
        
        function hex(x) {
          for (let i = 0; i < x.length; i++) {
            x[i] = rhex(x[i]);
          }
          return x.join('');
        }
        
        function add32(a, b) {
          return (a + b) & 0xFFFFFFFF;
        }
        
        return hex(md51(string));
      },
      
      // 搜索位置并获取坐标
      searchLocation(type, address, index) {
        if (!address || address.trim() === '') return;
        
        // 检查API密钥
        if (!this.checkApiKey()) {
          uni.showToast({
            title: '请先配置有效的腾讯地图API密钥和签名密钥',
            icon: 'none',
            duration: 3000
          });
          return;
        }
        
        // 检查运行环境
        // #ifdef H5
        this.searchLocationH5(type, address, index);
        // #endif
        // #ifndef H5
        this.searchLocationNative(type, address, index);
        // #endif
      },
      
      // H5环境下的位置搜索
      searchLocationH5(type, address, index) {
        
        // 检查是否有网络连接
        uni.getNetworkType({
          success: (res) => {
            const networkType = res.networkType;
            if (networkType === 'none') {
              uni.showToast({
                title: '无网络连接，请检查网络后重试',
                icon: 'none',
                duration: 3000
              });
              return;
            }
            
            // 继续执行搜索
            uni.showLoading({
              title: '搜索位置中...'
            });
            
            // 构建请求参数（使用签名验证方式）
            const params = {
              address: address,
              key: this.apiKey,
              output: 'jsonp',
              callback: 'callback_' + Math.floor(Date.now())
            };
            
            console.log('=== 腾讯地图API调用参数 ===');
            console.log('地址:', address);
            console.log('API Key:', this.apiKey);
            console.log('回调函数:', params.callback);
            
            // 计算签名
            const url = '/ws/geocoder/v1';
            const sig = this.calculateSignature(url, params);
            params.sig = sig;
            
            // 构建URL查询字符串
            // 注意：签名计算使用原始参数值，但URL构建时需要对参数值进行编码
            // 确保参数顺序与签名计算时一致（按字典序排序）
            const queryString = Object.keys(params).sort().map(key => {
              if (key === 'sig') {
                // 签名值不需要编码
                return `${key}=${params[key]}`;
              } else {
                return `${key}=${encodeURIComponent(params[key])}`;
              }
            }).join('&');
            
            // 创建JSONP请求
            const script = document.createElement('script');
            script.src = `https://apis.map.qq.com/ws/geocoder/v1/?${queryString}`;
            
            console.log('请求URL:', script.src);
            
            // 定义回调函数
            window[params.callback] = (res) => {
              // 删除脚本标签
              document.body.removeChild(script);
              
              // 处理响应
              console.log('位置搜索响应:', res);
              if (res && res.status === 0 && res.result) {
                const location = res.result.location;
                
                // 根据类型保存坐标
                this.saveLocationCoordinates(type, location, index);
                
                // 更新地图标记
                this.updateMapMarkers();
              } else {
                const errorMsg = res ? `错误(${res.status}): ${res.message}` : '位置搜索失败';
                console.error('位置搜索API错误:', res);
                uni.showToast({
                  title: errorMsg,
                  icon: 'none',
                  duration: 3000
                });
              }
              
              // 完成请求
              uni.hideLoading();
              
              // 删除回调函数
              delete window[params.callback];
            };
            
            // 添加错误处理
            script.onerror = () => {
              // 删除脚本标签
              document.body.removeChild(script);
              
              console.error('位置搜索请求失败');
              uni.showToast({
                title: '位置搜索请求失败: 网络错误',
                icon: 'none',
                duration: 3000
              });
              
              // 完成请求
              uni.hideLoading();
              
              // 删除回调函数
              delete window[params.callback];
            };
            
            // 添加脚本到页面
            document.body.appendChild(script);
          }
        });
      },
      
      // 原生环境下的位置搜索
      searchLocationNative(type, address, index) {
        uni.showLoading({
          title: '搜索位置中...'
        });
        
        // 构建请求参数
        const params = {
          address: address,
          key: this.apiKey
        };
        
        // 计算签名
        const url = '/ws/geocoder/v1';
        const sig = this.calculateSignature(url, params);
        params.sig = sig;
        
        // 使用uni.request进行请求
        uni.request({
          url: `https://apis.map.qq.com${url}`,
          data: params,
          method: 'GET',
          success: (res) => {
            console.log('位置搜索响应:', res.data);
            if (res.data && res.data.status === 0 && res.data.result) {
              const location = res.data.result.location;
              
              // 根据类型保存坐标
              this.saveLocationCoordinates(type, location, index);
              
              // 更新地图标记
              this.updateMapMarkers();
            } else {
              const errorMsg = res.data ? `错误(${res.data.status}): ${res.data.message}` : '位置搜索失败';
              console.error('位置搜索API错误:', res.data);
              uni.showToast({
                title: errorMsg,
                icon: 'none',
                duration: 3000
              });
            }
            
            // 完成请求
            uni.hideLoading();
          },
          fail: (err) => {
            console.error('位置搜索请求失败:', err);
            uni.showToast({
              title: '位置搜索请求失败: 网络错误',
              icon: 'none',
              duration: 3000
            });
            
            // 完成请求
            uni.hideLoading();
          }
        });
      },
      
      // 保存位置坐标的通用方法
      saveLocationCoordinates(type, location, index) {
        if (type === 'start') {
          this.locationCoordinates.start = {
            latitude: location.lat,
            longitude: location.lng
          };
          // 更新地图中心点
          this.mapCenter = {
            latitude: location.lat,
            longitude: location.lng
          };
        } else if (type === 'waypoint') {
          // 确保waypoints数组有足够的空间
          while (this.locationCoordinates.waypoints.length <= index) {
            this.locationCoordinates.waypoints.push(null);
          }
          this.locationCoordinates.waypoints[index] = {
            latitude: location.lat,
            longitude: location.lng
          };
        } else if (type === 'end') {
          this.locationCoordinates.end = {
            latitude: location.lat,
            longitude: location.lng
          };
        }
      },
      
      // 更新地图标记
      updateMapMarkers() {
        this.markers = [];
        
        // 添加起点标记
        if (this.locationCoordinates.start) {
          this.markers.push({
            id: 0,
            latitude: this.locationCoordinates.start.latitude,
            longitude: this.locationCoordinates.start.longitude,
            title: this.startPoint,
            // 使用默认图标，如果没有自定义图标
            iconPath: '/static/start-marker.png',
            width: 30,
            height: 30
          });
        }
        
        // 添加途径点标记
        this.locationCoordinates.waypoints.forEach((waypoint, index) => {
          if (waypoint) {
            this.markers.push({
              id: index + 1,
              latitude: waypoint.latitude,
              longitude: waypoint.longitude,
              title: this.waypoints[index],
              // 使用默认图标，如果没有自定义图标
              iconPath: '/static/waypoint-marker.png',
              width: 30,
              height: 30
            });
          }
        });
        
        // 添加终点标记
        if (this.locationCoordinates.end) {
          this.markers.push({
            id: this.markers.length,
            latitude: this.locationCoordinates.end.latitude,
            longitude: this.locationCoordinates.end.longitude,
            title: this.endPoint,
            // 使用默认图标，如果没有自定义图标
            iconPath: '/static/end-marker.png',
            width: 30,
            height: 30
          });
        }
        
        // 检查图标是否存在
        this.checkMarkerIcons();
      },
      
      // 检查地图标记图标是否存在
      checkMarkerIcons() {
        // 在实际应用中，这里可以添加检查图标文件是否存在的逻辑
        // 为简化，我们仅在控制台输出提示
        console.log('请确保以下图标文件存在于/static目录下:');
        console.log('- start-marker.png');
        console.log('- waypoint-marker.png');
        console.log('- end-marker.png');
      },
      
      planRoute() {
        // 验证必填项
        if (!this.startPoint || !this.endPoint) {
          uni.showToast({
            title: '出发地和目的地为必填项',
            icon: 'none'
          });
          return;
        }
        
        // 验证坐标是否已获取
        if (!this.locationCoordinates.start || !this.locationCoordinates.end) {
          uni.showToast({
            title: '请确保位置已正确搜索',
            icon: 'none'
          });
          return;
        }

        // 过滤掉空的途径地
        const validWaypoints = this.waypoints.filter((wp, index) => {
          return wp.trim() !== '' && this.locationCoordinates.waypoints[index];
        });

        // 如果没有有效的途径地，直接规划起点到终点的路线
        if (validWaypoints.length === 0) {
          this.directRoute();
          return;
        }

        // 实现路线优化算法
        this.optimizeRoute(validWaypoints);
      },
      
      // 直接规划起点到终点的路线
      directRoute() {
        uni.showLoading({
          title: '规划路线中...'
        });
        
        // 检查API密钥
        if (!this.checkApiKey()) {
          uni.showToast({
            title: '请先配置有效的腾讯地图API密钥',
            icon: 'none',
            duration: 3000
          });
          uni.hideLoading();
          return;
        }
        
        // 检查运行环境
        // #ifdef H5
        this.directRouteH5();
        // #endif
        // #ifndef H5
        this.directRouteNative();
        // #endif
      },
      
      // H5环境下的直接路线规划
      directRouteH5() {
        
        const from = `${this.locationCoordinates.start.latitude},${this.locationCoordinates.start.longitude}`;
        const to = `${this.locationCoordinates.end.latitude},${this.locationCoordinates.end.longitude}`;
        
        // 构建请求参数
        const params = {
          from: from,
          to: to,
          key: this.apiKey,
          output: 'jsonp',
          callback: 'callback_' + Math.floor(Date.now())
        };
        
        // 计算签名（所有参数都要参与签名计算，包括callback）
        const url = '/ws/direction/v1/driving';
        const sig = this.calculateSignature(url, params);
        params.sig = sig;
        
        // 构建完整URL
        // 注意：签名计算使用原始参数值，但URL构建时需要对参数值进行编码
        // 确保参数顺序与签名计算时一致（按字典序排序）
        const queryString = Object.keys(params).sort().map(key => {
          if (key === 'sig') {
            // 签名值不需要编码
            return `${key}=${params[key]}`;
          } else {
            return `${key}=${encodeURIComponent(params[key])}`;
          }
        }).join('&');
        
        // 创建JSONP请求
        const script = document.createElement('script');
        script.src = `https://apis.map.qq.com${url}?${queryString}`;
        
        // 定义回调函数
        window[params.callback] = (res) => {
          // 删除脚本标签
          document.body.removeChild(script);
          
          // 处理响应
          console.log('路线规划响应:', res);
          if (res && res.status === 0 && res.result) {
            const route = res.result.routes[0];
            
            // 绘制路线
            this.drawRoute(route);
            
            // 更新结果
            this.optimizedRoute = [this.startPoint, this.endPoint];
            this.showResult = true;
            
            // 保存到历史记录
            this.saveToHistory();
          } else {
            const errorMsg = res ? `错误(${res.status}): ${res.message}` : '路线规划失败';
            uni.showToast({
              title: errorMsg,
              icon: 'none',
              duration: 3000
            });
          }
          
          // 完成请求
          uni.hideLoading();
          
          // 删除回调函数
          delete window[params.callback];
        };
        
        // 添加错误处理
        script.onerror = () => {
          // 删除脚本标签
          document.body.removeChild(script);
          
          console.error('路线规划请求失败');
          uni.showToast({
            title: '路线规划请求失败: 网络错误',
            icon: 'none',
            duration: 3000
          });
          
          // 完成请求
          uni.hideLoading();
          
          // 删除回调函数
          delete window[params.callback];
        };
        
        // 添加脚本到页面
        document.body.appendChild(script);
      },
      
      // 原生环境下的直接路线规划
      directRouteNative() {
        const from = `${this.locationCoordinates.start.latitude},${this.locationCoordinates.start.longitude}`;
        const to = `${this.locationCoordinates.end.latitude},${this.locationCoordinates.end.longitude}`;
        
        // 构建请求参数
        const params = {
          from: from,
          to: to,
          key: this.apiKey
        };
        
        // 计算签名
        const url = '/ws/direction/v1/driving';
        const sig = this.calculateSignature(url, params);
        params.sig = sig;
        
        // 使用uni.request进行请求
        uni.request({
          url: `https://apis.map.qq.com${url}`,
          data: params,
          method: 'GET',
          success: (res) => {
            console.log('路线规划响应:', res.data);
            if (res.data && res.data.status === 0 && res.data.result) {
              const route = res.data.result.routes[0];
              
              // 绘制路线
              this.drawRoute(route);
              
              // 更新结果
              this.optimizedRoute = [this.startPoint, this.endPoint];
              this.showResult = true;
              
              // 保存到历史记录
              this.saveToHistory();
            } else {
              const errorMsg = res.data ? `错误(${res.data.status}): ${res.data.message}` : '路线规划失败';
              uni.showToast({
                title: errorMsg,
                icon: 'none',
                duration: 3000
              });
            }
            
            // 完成请求
            uni.hideLoading();
          },
          fail: (err) => {
            console.error('路线规划请求失败:', err);
            uni.showToast({
              title: '路线规划请求失败: 网络错误',
              icon: 'none',
              duration: 3000
            });
            
            // 完成请求
            uni.hideLoading();
          }
        });
      },
      
      optimizeRoute(validWaypoints) {
        uni.showLoading({
          title: '优化路线中...'
        });
        
        // 获取有效的途径点坐标
        const validWaypointCoords = validWaypoints.map((wp, index) => {
          const idx = this.waypoints.indexOf(wp);
          return this.locationCoordinates.waypoints[idx];
        });
        
        // 使用贪心算法优化路线
        const optimizedIndices = this.tspNearestNeighbor(
          this.locationCoordinates.start,
          validWaypointCoords,
          this.locationCoordinates.end
        );
        
        // 根据优化后的索引创建路线
        this.optimizedRoute = [this.startPoint];
        optimizedIndices.forEach(index => {
          this.optimizedRoute.push(validWaypoints[index]);
        });
        this.optimizedRoute.push(this.endPoint);
        
        // 规划优化后的路线
        this.planOptimizedRoute();
      },
      
      // 使用改进的最近邻算法解决TSP问题
      tspNearestNeighbor(start, waypoints, end) {
        // 如果途径点少于3个，使用暴力法找出最优解
        if (waypoints.length <= 3) {
          return this.tspBruteForce(start, waypoints, end);
        }
        
        // 否则使用改进的最近邻算法
        const result = [];
        const unvisited = [...Array(waypoints.length).keys()];
        
        let currentPoint = start;
        
        // 考虑起点到终点的方向，优先选择朝向终点方向的途径点
        const endDirection = {
          lat: end.latitude - start.latitude,
          lng: end.longitude - start.longitude
        };
        
        while (unvisited.length > 0) {
          let nearestIndex = -1;
          let bestScore = -Infinity; // 使用评分机制而不仅仅是距离
          
          for (let i = 0; i < unvisited.length; i++) {
            const wpIndex = unvisited[i];
            const wp = waypoints[wpIndex];
            
            // 计算当前点到候选点的距离
            const distance = this.calculateDistance(
              currentPoint.latitude,
              currentPoint.longitude,
              wp.latitude,
              wp.longitude
            );
            
            // 计算候选点到终点的方向
            const wpDirection = {
              lat: wp.latitude - currentPoint.latitude,
              lng: wp.longitude - currentPoint.longitude
            };
            
            // 计算方向相似度（点积）
            const directionSimilarity = 
              (wpDirection.lat * endDirection.lat + wpDirection.lng * endDirection.lng) / 
              (Math.sqrt(wpDirection.lat * wpDirection.lat + wpDirection.lng * wpDirection.lng) * 
               Math.sqrt(endDirection.lat * endDirection.lat + endDirection.lng * endDirection.lng));
            
            // 综合评分：距离的倒数（越近越好）+ 方向相似度（越相似越好）
            const score = (1 / distance) + directionSimilarity;
            
            if (score > bestScore) {
              bestScore = score;
              nearestIndex = i;
            }
          }
          
          const nextIndex = unvisited[nearestIndex];
          result.push(nextIndex);
          currentPoint = waypoints[nextIndex];
          unvisited.splice(nearestIndex, 1);
          
          // 如果剩余点较少，重新评估终点方向
          if (unvisited.length <= waypoints.length / 2) {
            endDirection.lat = end.latitude - currentPoint.latitude;
            endDirection.lng = end.longitude - currentPoint.longitude;
          }
        }
        
        return result;
      },
      
      // 使用暴力法解决小规模TSP问题
      tspBruteForce(start, waypoints, end) {
        // 生成所有可能的排列
        const permutations = this.generatePermutations([...Array(waypoints.length).keys()]);
        
        let bestPermutation = null;
        let minTotalDistance = Infinity;
        
        // 评估每种排列的总距离
        for (const perm of permutations) {
          let totalDistance = 0;
          
          // 计算起点到第一个途径点的距离
          totalDistance += this.calculateDistance(
            start.latitude,
            start.longitude,
            waypoints[perm[0]].latitude,
            waypoints[perm[0]].longitude
          );
          
          // 计算途径点之间的距离
          for (let i = 0; i < perm.length - 1; i++) {
            totalDistance += this.calculateDistance(
              waypoints[perm[i]].latitude,
              waypoints[perm[i]].longitude,
              waypoints[perm[i + 1]].latitude,
              waypoints[perm[i + 1]].longitude
            );
          }
          
          // 计算最后一个途径点到终点的距离
          totalDistance += this.calculateDistance(
            waypoints[perm[perm.length - 1]].latitude,
            waypoints[perm[perm.length - 1]].longitude,
            end.latitude,
            end.longitude
          );
          
          // 更新最佳排列
          if (totalDistance < minTotalDistance) {
            minTotalDistance = totalDistance;
            bestPermutation = perm;
          }
        }
        
        return bestPermutation;
      },
      
      // 生成数组的所有排列
      generatePermutations(arr) {
        const result = [];
        
        // 递归生成排列
        const permute = (arr, m = []) => {
          if (arr.length === 0) {
            result.push(m);
          } else {
            for (let i = 0; i < arr.length; i++) {
              const curr = arr.slice();
              const next = curr.splice(i, 1);
              permute(curr, m.concat(next));
            }
          }
        };
        
        permute(arr);
        return result;
      },
      
      // 计算两点之间的距离（使用Haversine公式）
      calculateDistance(lat1, lon1, lat2, lon2) {
        const R = 6371; // 地球半径，单位km
        const dLat = this.deg2rad(lat2 - lat1);
        const dLon = this.deg2rad(lon2 - lon1);
        const a = 
          Math.sin(dLat/2) * Math.sin(dLat/2) +
          Math.cos(this.deg2rad(lat1)) * Math.cos(this.deg2rad(lat2)) * 
          Math.sin(dLon/2) * Math.sin(dLon/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        return R * c; // 距离，单位km
      },
      
      deg2rad(deg) {
        return deg * (Math.PI/180);
      },
      // 规划优化后的路线
      planOptimizedRoute() {
        // 检查API密钥
        if (!this.checkApiKey()) {
          uni.showToast({
            title: '请先配置有效的腾讯地图API密钥和签名密钥',
            icon: 'none',
            duration: 3000
          });
          this.showApiKeyTip = true;
          return;
        } else {
          this.showApiKeyTip = false;
        }
        
        // 构建路线点数组
        const routePoints = [
          this.locationCoordinates.start,
          ...this.optimizedRoute.slice(1, -1).map(point => {
            const index = this.waypoints.indexOf(point);
            return this.locationCoordinates.waypoints[index];
          }),
          this.locationCoordinates.end
        ];
        
        // 绘制路线
        this.drawRouteBetweenPoints(routePoints);
        
        // 显示结果
        this.showResult = true;
        
        // 保存到历史记录
        this.saveToHistory();
      },
      
      // 绘制两点之间的路线
      drawRouteBetweenPoints(points) {
        if (points.length < 2) return;
        
        // 检查API密钥
        if (!this.checkApiKey()) {
          uni.showToast({
            title: '请先配置有效的腾讯地图API密钥和签名密钥',
            icon: 'none',
            duration: 3000
          });
          return;
        }
        
        // 创建路线点数组
        const polyline = {
          points: [],
          color: '#1989FA',
          width: 6,
          arrowLine: true
        };
        
        // 添加所有点到路线
        points.forEach(point => {
          polyline.points.push({
            latitude: point.latitude,
            longitude: point.longitude
          });
        });
        
        // 更新路线
        this.polylines = [polyline];
      },
      
      // 绘制路线
      drawRoute(route) {
        if (!route || !route.polyline) return;
        
        // 检查API密钥
        if (!this.checkApiKey()) {
          uni.showToast({
            title: '请先配置有效的腾讯地图API密钥和签名密钥',
            icon: 'none',
            duration: 3000
          });
          this.showApiKeyTip = true;
          return;
        } else {
          this.showApiKeyTip = false;
        }
        
        const coors = route.polyline;
        const points = [];
        
        // 解析腾讯地图返回的路线坐标
        for (let i = 2; i < coors.length; i += 2) {
          points.push({
            latitude: coors[i-1] / 1000000,
            longitude: coors[i] / 1000000
          });
        }
        
        // 创建路线
        const polyline = {
          points: points,
          color: '#1989FA',
          width: 6,
          arrowLine: true
        };
        
        // 更新路线
        this.polylines = [polyline];
      },
      
      saveToHistory() {
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');
        const currentDate = `${year}-${month}-${day}`;
        
        const record = {
          date: currentDate,
          startPoint: this.startPoint,
          waypoints: this.waypoints.filter(wp => wp.trim() !== ''),
          endPoint: this.endPoint,
          optimizedRoute: this.optimizedRoute,
          // 保存坐标信息，方便后续查看
          coordinates: {
            start: this.locationCoordinates.start,
            waypoints: this.locationCoordinates.waypoints.filter(wp => wp !== null),
            end: this.locationCoordinates.end
          }
        };
        
        try {
          // 获取现有历史记录
          const history = uni.getStorageSync('travelPlannerHistory') || [];
          history.push(record);
          
          // 仅保留最近5条记录
          if (history.length > 5) {
            history.splice(0, history.length - 5);
          }
          
          uni.setStorageSync('travelPlannerHistory', history);
          console.log('路线记录已保存到历史');
        } catch (e) {
          console.error('保存历史记录失败:', e);
          uni.showToast({
            title: '保存历史记录失败',
            icon: 'none',
            duration: 3000
          });
        }
      },
      shareRoute() {
        if (!this.showResult || this.optimizedRoute.length === 0) {
          uni.showToast({
            title: '请先规划路线',
            icon: 'none'
          });
          return;
        }
        
        // 格式化路线文本
        let routeText = `【旅行规划】\n`;
        routeText += `出发地：${this.startPoint}\n`;
        routeText += `目的地：${this.endPoint}\n`;
        routeText += `最佳路线：\n`;
        
        this.optimizedRoute.forEach((point, index) => {
          routeText += `${index + 1}. ${point}`;
          if (index < this.optimizedRoute.length - 1) {
            routeText += ` → `;
          }
        });
        
        // 复制到剪贴板
        uni.setClipboardData({
          data: routeText,
          success: () => {
            uni.showToast({
              title: '路线已复制，可粘贴分享',
              icon: 'success'
            });
          }
        });
      },
      
      // 显示API密钥获取指南
      showApiKeyGuide() {
        uni.showModal({
          title: '如何获取腾讯地图API密钥和签名密钥',
          content: '1. 访问腾讯地图开放平台官网(https://lbs.qq.com/)\n2. 注册并登录开发者账号\n3. 创建一个应用\n4. 获取应用的API密钥(key)\n5. 在密钥管理页面，开启签名校验，获取签名密钥(SK)\n6. 在代码中配置API密钥和签名密钥',
          showCancel: false,
          confirmText: '我知道了'
        });
      }
    }
  }
</script>

<style>
  .container {
    padding: 30rpx;
    box-sizing: border-box;
    min-height: 100vh;
    background-color: #f8f9fa;
  }

  .header {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 40rpx 0;
    margin-bottom: 40rpx;
    border-bottom: 2rpx solid #e9ecef;
    position: relative;
    flex-direction: column;
  }
  
  .api-key-tip {
    margin-top: 20rpx;
    background-color: #fff3cd;
    padding: 16rpx 24rpx;
    border-radius: 8rpx;
    display: flex;
    align-items: center;
    width: 90%;
  }
  
  .tip-text {
    font-size: 24rpx;
    color: #856404;
    flex: 1;
  }
  
  .tip-link {
    font-size: 24rpx;
    color: #0066cc;
    text-decoration: underline;
    margin-left: 20rpx;
  }

  .title {
    font-size: 44rpx;
    font-weight: bold;
    color: #343a40;
    text-align: center;
    position: relative;
  }
  
  .title::after {
    content: '';
    position: absolute;
    bottom: -10rpx;
    left: 50%;
    transform: translateX(-50%);
    width: 60rpx;
    height: 6rpx;
    background-color: #ff9800;
    border-radius: 3rpx;
  }

  .form-container {
    background-color: #fff;
    border-radius: 20rpx;
    padding: 40rpx;
    margin-bottom: 30rpx;
    box-shadow: 0 8rpx 30rpx rgba(0, 0, 0, 0.08);
  }
  
  .map-container {
    width: 100%;
    height: 550rpx;
    margin-bottom: 30rpx;
    border-radius: 20rpx;
    overflow: hidden;
    box-shadow: 0 8rpx 30rpx rgba(0, 0, 0, 0.08);
    position: relative;
  }
  
  .map {
    width: 100%;
    height: 100%;
  }
  
  .map-overlay {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: rgba(0, 0, 0, 0.5);
    display: flex;
    justify-content: center;
    align-items: center;
  }
  
  .map-tip {
    background-color: white;
    padding: 30rpx;
    border-radius: 12rpx;
    width: 80%;
    display: flex;
    flex-direction: column;
    align-items: center;
    box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.15);
  }
  
  .map-tip-title {
    font-size: 32rpx;
    font-weight: bold;
    color: #333;
    margin-bottom: 20rpx;
  }
  
  .map-tip-content {
    font-size: 28rpx;
    color: #666;
    text-align: center;
    margin-bottom: 30rpx;
  }
  
  .map-tip-button {
    background-color: #007aff;
    color: white;
    font-size: 28rpx;
    padding: 10rpx 30rpx;
    border-radius: 30rpx;
    border: none;
  }

  .form-item {
    margin-bottom: 36rpx;
  }

  .label {
    display: block;
    font-size: 30rpx;
    color: #495057;
    margin-bottom: 12rpx;
    font-weight: 500;
  }

  .required .label {
    font-weight: 600;
  }

  .required-mark {
    color: #ff4d4f;
    margin-left: 4rpx;
  }

  .input {
    width: 100%;
    height: 90rpx;
    border: 2rpx solid #dee2e6;
    border-radius: 12rpx;
    padding: 0 24rpx;
    font-size: 30rpx;
    box-sizing: border-box;
    transition: all 0.3s ease;
  }
  
  .input:focus {
    border-color: #ff9800;
    box-shadow: 0 0 0 2rpx rgba(255, 152, 0, 0.2);
  }

  .section-title {
    display: block;
    font-size: 30rpx;
    color: #495057;
    margin-bottom: 24rpx;
    font-weight: 500;
  }

  .waypoints-container {
    margin-bottom: 36rpx;
    background-color: #f8f9fa;
    padding: 24rpx;
    border-radius: 12rpx;
    border: 1rpx dashed #ced4da;
  }

  .waypoint-item {
    display: flex;
    align-items: center;
    margin-bottom: 20rpx;
    position: relative;
  }

  .waypoint-input {
    flex: 1;
  }

  .remove-btn {
    width: 60rpx;
    height: 60rpx;
    line-height: 54rpx;
    text-align: center;
    font-size: 40rpx;
    color: #dc3545;
    background: none;
    margin-left: 20rpx;
    padding: 0;
    border-radius: 30rpx;
    border: 2rpx solid #dc3545;
    transition: all 0.3s ease;
  }
  
  .remove-btn:active {
    background-color: #dc3545;
    color: #fff;
  }

  .add-btn {
    width: 100%;
    height: 80rpx;
    line-height: 80rpx;
    text-align: center;
    font-size: 30rpx;
    color: #28a745;
    background-color: rgba(40, 167, 69, 0.1);
    border-radius: 12rpx;
    margin-top: 16rpx;
    border: 1rpx dashed #28a745;
    transition: all 0.3s ease;
  }
  
  .add-btn:active {
    background-color: rgba(40, 167, 69, 0.2);
  }

  .calculate-btn {
    width: 100%;
    height: 100rpx;
    line-height: 100rpx;
    text-align: center;
    font-size: 34rpx;
    color: #fff;
    background: linear-gradient(135deg, #ff9800, #ff5722);
    border-radius: 50rpx;
    margin-top: 40rpx;
    box-shadow: 0 8rpx 16rpx rgba(255, 152, 0, 0.3);
    transition: all 0.3s ease;
  }
  
  .calculate-btn:active {
    transform: translateY(2rpx);
    box-shadow: 0 4rpx 8rpx rgba(255, 152, 0, 0.3);
  }

  .result-container {
    background-color: #fff;
    border-radius: 20rpx;
    padding: 40rpx;
    box-shadow: 0 8rpx 30rpx rgba(0, 0, 0, 0.08);
    position: relative;
    overflow: hidden;
  }
  
  .result-container::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 8rpx;
    height: 100%;
    background-color: #ff9800;
  }

  .result-title {
    font-size: 36rpx;
    font-weight: bold;
    color: #343a40;
    margin-bottom: 40rpx;
    display: block;
    position: relative;
    padding-left: 20rpx;
    text-align: center;
  }

  .route-list {
    margin-bottom: 40rpx;
    padding: 20rpx;
    background-color: #f8f9fa;
    border-radius: 16rpx;
    border: 1rpx dashed #dee2e6;
  }

  .route-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    margin-bottom: 16rpx;
  }

  .route-point {
    display: flex;
    align-items: center;
    width: 100%;
    padding: 16rpx;
    background-color: #fff;
    border-radius: 12rpx;
    box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.05);
    transition: all 0.3s ease;
    margin: 10rpx 0;
  }
  
  .route-point:active {
    transform: scale(0.98);
    box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.05);
  }

  .point-marker {
    width: 50rpx;
    height: 50rpx;
    border-radius: 50%;
    color: #fff;
    font-size: 26rpx;
    font-weight: bold;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-right: 24rpx;
    box-shadow: 0 4rpx 8rpx rgba(0, 0, 0, 0.1);
    text-align: center;
    line-height: 50rpx;
  }
  
  .route-point:nth-child(1) .point-marker {
    background-color: #4CAF50; /* 起点颜色 */
  }
  
  .route-point:last-child .point-marker {
    background-color: #F44336; /* 终点颜色 */
  }
  
  .route-point:not(:first-child):not(:last-child) .point-marker {
    background-color: #2196F3; /* 途径点颜色 */
  }

  .point-name {
    font-size: 30rpx;
    color: #495057;
    flex: 1;
  }

  .route-arrow {
    color: #adb5bd;
    font-size: 40rpx;
    margin: 12rpx 0;
    position: relative;
  }
  
  .route-arrow::before {
    content: '';
    position: absolute;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
    width: 2rpx;
    height: 30rpx;
    background-color: #dee2e6;
    z-index: -1;
  }

  .share-btn {
    width: 100%;
    height: 100rpx;
    line-height: 100rpx;
    text-align: center;
    font-size: 34rpx;
    color: #fff;
    background: linear-gradient(135deg, #4CAF50, #2E7D32);
    border-radius: 50rpx;
    box-shadow: 0 8rpx 16rpx rgba(76, 175, 80, 0.3);
    transition: all 0.3s ease;
  }
  
  .share-btn:active {
    transform: translateY(2rpx);
    box-shadow: 0 4rpx 8rpx rgba(76, 175, 80, 0.3);
  }
  
  /* API密钥提示按钮样式 */
  .tip-button {
    background-color: #007bff;
    color: #fff;
    border: none;
    border-radius: 6rpx;
    padding: 8rpx 16rpx;
    font-size: 24rpx;
    margin: 0 10rpx;
    cursor: pointer;
  }
  
  .tip-button:active {
    background-color: #0056b3;
  }
  
  /* 弹窗样式 */
  .modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
  }
  
  .modal-content {
    background-color: #fff;
    border-radius: 16rpx;
    width: 90%;
    max-width: 600rpx;
    max-height: 80vh;
    overflow-y: auto;
    box-shadow: 0 8rpx 32rpx rgba(0, 0, 0, 0.15);
  }
  
  .modal-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 32rpx;
    border-bottom: 2rpx solid #e9ecef;
  }
  
  .modal-title {
    font-size: 32rpx;
    font-weight: bold;
    color: #212529;
  }
  
  .modal-close {
    font-size: 48rpx;
    color: #6c757d;
    cursor: pointer;
    line-height: 1;
  }
  
  .modal-body {
    padding: 32rpx;
  }
  
  .modal-tips {
    margin-top: 24rpx;
    padding: 20rpx;
    background-color: #f8f9fa;
    border-radius: 8rpx;
  }
  
  .tip-title {
    font-size: 28rpx;
    font-weight: bold;
    color: #495057;
    margin-bottom: 12rpx;
    display: block;
  }
  
  .tip-item {
    font-size: 26rpx;
    color: #6c757d;
    margin-bottom: 8rpx;
    display: block;
  }
  
  .modal-footer {
    display: flex;
    justify-content: flex-end;
    gap: 16rpx;
    padding: 32rpx;
    border-top: 2rpx solid #e9ecef;
  }
  
  .modal-btn {
    padding: 16rpx 32rpx;
    border-radius: 8rpx;
    font-size: 28rpx;
    border: none;
    cursor: pointer;
    min-width: 120rpx;
  }
  
  .cancel-btn {
    background-color: #6c757d;
    color: #fff;
  }
  
  .cancel-btn:active {
    background-color: #545b62;
  }
  
  .confirm-btn {
    background-color: #007bff;
    color: #fff;
  }
  
  .confirm-btn:active {
    background-color: #0056b3;
  }
  
  /* 地图提示按钮样式 */
  .map-tip-button.secondary {
    background-color: #6c757d;
    margin-left: 16rpx;
  }
  
  .map-tip-button.secondary:active {
    background-color: #545b62;
  }
</style>