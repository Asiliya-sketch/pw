import api from '../../utils/api';

Page({
  data: {
    notebookList: [],
    isLoading: true
  },

  onLoad() {
    this.fetchNotebookList();
  },

  onShow() {
    this.fetchNotebookList();
  },

  fetchNotebookList() {
    this.setData({ isLoading: true });
    
    wx.showLoading({
      title: '加载中...',
    });
    
    api.getRecords('notebook')
      .then(res => {
        wx.hideLoading();
        this.setData({ isLoading: false });
        
        if (res.statusCode === 200) {
          this.setData({
            notebookList: res.data.map(item => {
              // 格式化时间
              if (item.updatedAt) {
                item.time = this.formatDate(item.updatedAt);
              }
              return item;
            })
          });
        } else {
          wx.showToast({
            title: '加载失败，请重试',
            icon: 'none',
            duration: 2000
          });
        }
      })
      .catch(err => {
        wx.hideLoading();
        this.setData({ isLoading: false });
        console.error('加载记事本错误:', err);
        wx.showToast({
          title: '网络错误',
          icon: 'none',
          duration: 2000
        });
      });
  },

  formatDate(dateStr) {
    const date = new Date(dateStr);
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    
    return `${year}-${month}-${day} ${hours}:${minutes}`;
  },

  addItem() {
    wx.navigateTo({
      url: '/pages/notebook/add/add',
    });
  },

  editItem(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/notebook/add/add?id=${id}`,
    });
  },

  deleteItem(e) {
    const id = e.currentTarget.dataset.id;
    
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这条记录吗？删除后将无法恢复',
      confirmColor: '#e07a5f',
      success: (res) => {
        if (res.confirm) {
          this.deleteRecord(id);
        }
      }
    });
  },

  viewDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/notebook/add/add?id=${id}&mode=view`,
    });
  },

  deleteRecord(id) {
    wx.showLoading({
      title: '删除中...',
      mask: true
    });
    
    api.deleteRecord('notebook', id)
      .then(res => {
        wx.hideLoading();
        
        if (res.statusCode === 200) {
          wx.showToast({
            title: '已删除',
            icon: 'success',
            duration: 1500
          });
          
          // 刷新列表
          this.fetchNotebookList();
        } else {
          wx.showToast({
            title: '删除失败，请重试',
            icon: 'none',
            duration: 2000
          });
        }
      })
      .catch(err => {
        wx.hideLoading();
        console.error('删除错误:', err);
        wx.showToast({
          title: '网络错误',
          icon: 'none',
          duration: 2000
        });
      });
  },

  stopPropagation(e) {
    // 阻止冒泡，避免点击编辑/删除时触发查看详情
    return false;
  }
});
