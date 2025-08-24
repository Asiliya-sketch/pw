import api from '../../utils/api';

Page({
  data: {},
  
  onLoad() {
    // 可以在这里加载一些初始化数据
  },
  
  goToDiary() {
    wx.navigateTo({
      url: '/pages/diary/diary'
    });
  },
  
  goToNotebook() {
    wx.navigateTo({
      url: '/pages/notebook/notebook'
    });
  },
  
  goToMemo() {
    wx.navigateTo({
      url: '/pages/memo/memo'
    });
  },
  
  goToSearch() {
    wx.navigateTo({
      url: '/pages/search/search'
    });
  }
});
