import api from '../../utils/api';

Page({
  data: {
    memoList: [],
    isLoading: true,
    hasMore: true,
    page: 1,
    pageSize: 10
  },

  onLoad() {
    this.loadMemoList();
  },

  onReachBottom() {
    if (this.data.hasMore) {
      this.loadMemoList(true);
    }
  },

  onPullDownRefresh() {
    this.setData({
      page: 1,
      hasMore: true
    });
    this.loadMemoList(false, () => {
      wx.stopPullDownRefresh();
    });
  },

  loadMemoList(loadMore = false, callback = null) {
    if (!loadMore) {
      this.setData({ isLoading: true });
      wx.showLoading({
        title: '加载中...',
        mask: true
      });
    }

    const { page, pageSize } = this.data;
    
    api.getRecords('memo', { page, page_size: pageSize })
      .then(res => {
        const newList = loadMore ? [...this.data.memoList, ...res.data.list] : res.data.list;
        
        this.setData({
          memoList: this.processMemoList(newList),
          isLoading: false,
          hasMore: res.data.has_more,
          page: loadMore ? page + 1 : 1
        });
        
        if (callback) callback();
      })
      .catch(err => {
        console.error('加载备忘录错误:', err);
        wx.showToast({
          title: '加载失败，请重试',
          icon: 'none',
          duration: 2000
        });
        this.setData({ isLoading: false });
        if (callback) callback();
      })
      .finally(() => {
        wx.hideLoading();
      });
  },

  processMemoList(list) {
    return list.map(item => {
      return {
        ...item,
        deadline: item.deadline ? this.formatDate(item.deadline) : null,
        time: this.formatDate(item.updatedAt || item.createdAt)
      };
    });
  },

  formatDate(dateStr) {
    const date = new Date(dateStr);
    const now = new Date();
    const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      return '今天';
    } else if (diffDays === 1) {
      return '昨天';
    } else if (diffDays < 7) {
      return `${diffDays}天前`;
    } else {
      return `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}`;
    }
  },

  addItem() {
    wx.navigateTo({
      url: '/pages/memo/add/add',
    });
  },

  editItem(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/memo/add/add?id=${id}`,
    });
  },

  deleteItem(e) {
    const id = e.currentTarget.dataset.id;
    
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这条备忘吗？删除后将无法恢复',
      confirmColor: '#e06358',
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
      url: `/pages/memo/add/add?id=${id}&mode=view`,
    });
  },

  goToSearch() {
    wx.navigateTo({
      url: '/pages/search/search?type=memo',
    });
  },

  deleteRecord(id) {
    wx.showLoading({
      title: '删除中...',
      mask: true
    });
    
    api.deleteRecord('memo', id)
      .then(res => {
        wx.hideLoading();
        wx.showToast({
          title: '已删除',
          icon: 'success',
          duration: 1500
        });
        this.loadMemoList();
      })
      .catch(err => {
        wx.hideLoading();
        console.error('删除错误:', err);
        wx.showToast({
          title: '删除失败',
          icon: 'none',
          duration: 2000
        });
      });
  },

  stopPropagation(e) {
    return false;
  }
});
