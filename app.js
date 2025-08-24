App({
  globalData: {
    userInfo: null,
    systemInfo: null,
    isLogin: false,
    apiBaseUrl: 'https://your-api-domain.com/api',
    colorTheme: {
      notebook: '#06D6A0', // 记事本主题色
      memo: '#118AB2',     // 备忘录主题色
      diary: '#EF476F'     // 日记主题色
    }
  },

  onLaunch() {
    // 获取设备信息
    this.getSystemInfo();
    
    // 检查登录状态
    this.checkLoginStatus();
    
    // 设置全局样式变量
    this.setThemeVariables();
  },

  // 获取系统信息
  getSystemInfo() {
    try {
      const systemInfo = wx.getSystemInfoSync();
      this.globalData.systemInfo = systemInfo;
      
      // 设置自定义导航栏高度
      const menuButton = wx.getMenuButtonBoundingClientRect();
      const navBarHeight = (menuButton.top - systemInfo.statusBarHeight) * 2 + menuButton.height;
      this.globalData.navBarHeight = navBarHeight;
      this.globalData.statusBarHeight = systemInfo.statusBarHeight;
      this.globalData.menuRight = systemInfo.windowWidth - menuButton.right;
      this.globalData.menuHeight = menuButton.height;
      this.globalData.menuWidth = menuButton.width;
      
    } catch (e) {
      console.error('获取系统信息失败:', e);
    }
  },

  // 检查登录状态
  checkLoginStatus() {
    const token = wx.getStorageSync('token');
    if (token) {
      this.globalData.isLogin = true;
      this.getUserInfo();
    }
  },

  // 获取用户信息
  getUserInfo() {
    return new Promise((resolve, reject) => {
      if (this.globalData.userInfo) {
        resolve(this.globalData.userInfo);
      } else {
        wx.getSetting({
          success: res => {
            if (res.authSetting['scope.userInfo']) {
              wx.getUserInfo({
                success: res => {
                  this.globalData.userInfo = res.userInfo;
                  resolve(res.userInfo);
                },
                fail: reject
              });
            } else {
              reject(new Error('未授权用户信息'));
            }
          }
        });
      }
    });
  },
  
  // 用户登录
  userLogin() {
    return new Promise((resolve, reject) => {
      wx.login({
        success: async (res) => {
          if (res.code) {
            try {
              // 调用后端登录接口
              const loginRes = await wx.request({
                url: `${this.globalData.apiBaseUrl}/user/login`,
                method: 'POST',
                data: { code: res.code }
              });
              
              if (loginRes.statusCode === 200) {
                wx.setStorageSync('token', loginRes.data.token);
                this.globalData.isLogin = true;
                const userInfo = await this.getUserInfo();
                resolve(userInfo);
              } else {
                reject(new Error('登录失败'));
              }
            } catch (e) {
              reject(e);
            }
          } else {
            reject(new Error('获取登录凭证失败'));
          }
        },
        fail: reject
      });
    });
  },

  // 设置主题变量
  setThemeVariables() {
    const { colorTheme } = this.globalData;
    const themeVars = `
      --notebook-color: ${colorTheme.notebook};
      --memo-color: ${colorTheme.memo};
      --diary-color: ${colorTheme.diary};
      
      --notebook-light: ${this.lightenColor(colorTheme.notebook, 20)};
      --memo-light: ${this.lightenColor(colorTheme.memo, 20)};
      --diary-light: ${this.lightenColor(colorTheme.diary, 20)};
      
      --notebook-dark: ${this.darkenColor(colorTheme.notebook, 10)};
      --memo-dark: ${this.darkenColor(colorTheme.memo, 10)};
      --diary-dark: ${this.darkenColor(colorTheme.diary, 10)};
    `;
    
    wx.setStorageSync('themeVariables', themeVars);
  },

  // 颜色变亮
  lightenColor(color, percent) {
    const num = parseInt(color.replace('#', ''), 16);
    const amt = Math.round(2.55 * percent);
    const R = (num >> 16) + amt;
    const G = (num >> 8 & 0x00FF) + amt;
    const B = (num & 0x0000FF) + amt;
    
    return `#${(
      0x1000000 +
      (R < 255 ? (R < 1 ? 0 : R) : 255) * 0x10000 +
      (G < 255 ? (G < 1 ? 0 : G) : 255) * 0x100 +
      (B < 255 ? (B < 1 ? 0 : B) : 255)
    ).toString(16).slice(1)}`;
  },

  // 颜色变暗
  darkenColor(color, percent) {
    const num = parseInt(color.replace('#', ''), 16);
    const amt = Math.round(2.55 * percent);
    const R = (num >> 16) - amt;
    const G = (num >> 8 & 0x00FF) - amt;
    const B = (num & 0x0000FF) - amt;
    
    return `#${(
      0x1000000 +
      (R > 0 ? R : 0) * 0x10000 +
      (G > 0 ? G : 0) * 0x100 +
      (B > 0 ? B : 0)
    ).toString(16).slice(1)}`;
  },

  // 显示提示
  showToast(title, icon = 'none', duration = 2000) {
    wx.showToast({ title, icon, duration });
  },

  // 显示加载
  showLoading(title = '加载中...', mask = true) {
    wx.showLoading({ title, mask });
  },

  // 隐藏加载
  hideLoading() {
    wx.hideLoading();
  },

  // 全局错误处理
  handleError(error) {
    console.error('全局错误:', error);
    this.showToast(error.message || '发生错误');
  }
});
