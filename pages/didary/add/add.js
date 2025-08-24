import api from '../../../utils/api';

Page({
  data: {
    id: null,          // 编辑时的ID
    title: '',         // 标题
    content: '',       // 内容
    time: ''           // 创建时间(编辑时显示)
  },

  onLoad(options) {
    // 如果有id参数，说明是编辑模式
    if (options.id) {
      this.setData({ id: options.id });
      this.fetchDiaryDetail();
    }
  },

  // 获取日记详情(编辑时使用)
  fetchDiaryDetail() {
    wx.showLoading({ title: '加载中...' });
    
    // 假设后端有获取单条记录的接口
    wx.request({
      url: `https://your-domain.com/api/diary/detail/${this.data.id}`,
      method: 'GET',
      success: (res) => {
        if (res.statusCode === 200) {
          this.setData({
            title: res.data.title,
            content: res.data.content,
            time: res.data.time || ''
          });
        } else {
          wx.showToast({ title: '加载失败', icon: 'none' });
          setTimeout(() => wx.navigateBack(), 1500);
        }
      },
      fail: () => {
        wx.showToast({ title: '网络错误', icon: 'none' });
        setTimeout(() => wx.navigateBack(), 1500);
      },
      complete: () => {
        wx.hideLoading();
      }
    });
  },

  // 标题输入变化
  onTitleChange(e) {
    this.setData({ title: e.detail.value });
  },

  // 内容输入变化
  onContentChange(e) {
    this.setData({ content: e.detail.value });
  },

  // 提交表单
  handleSubmit() {
    const { id, title, content } = this.data;
    
    // 简单验证
    if (!title.trim()) {
      wx.showToast({ title: '请输入标题', icon: 'none' });
      return;
    }
    
    if (!content.trim()) {
      wx.showToast({ title: '请输入内容', icon: 'none' });
      return;
    }
    
    const data = {
      title: title.trim(),
      content: content.trim(),
      time: new Date().toLocaleString() // 添加当前时间
    };
    
    wx.showLoading({ title: '保存中...' });
    
    if (id) {
      // 编辑模式 - 更新记录
      this.updateDiary(data);
    } else {
      // 新增模式 - 添加记录
      this.addDiary(data);
    }
  },

  // 添加新日记
  addDiary(data) {
    api.addRecord('diary', data).then(res => {
      wx.hideLoading();
      if (res.statusCode === 200) {
        wx.showToast({ title: '添加成功' });
        // 返回前刷新前页列表
        this.getPrevPage().then(prevPage => {
          if (prevPage && prevPage.fetchDiaryList) {
            prevPage.fetchDiaryList();
          }
          wx.navigateBack();
        });
      } else {
        wx.showToast({ title: '添加失败', icon: 'none' });
      }
    }).catch(() => {
      wx.hideLoading();
      wx.showToast({ title: '网络错误', icon: 'none' });
    });
  },

  // 更新日记
  updateDiary(data) {
    api.updateRecord('diary', this.data.id, data).then(res => {
      wx.hideLoading();
      if (res.statusCode === 200) {
        wx.showToast({ title: '修改成功' });
        // 返回前刷新前页列表
        this.getPrevPage().then(prevPage => {
          if (prevPage && prevPage.fetchDiaryList) {
            prevPage.fetchDiaryList();
          }
          wx.navigateBack();
        });
      } else {
        wx.showToast({ title: '修改失败', icon: 'none' });
      }
    }).catch(() => {
      wx.hideLoading();
      wx.showToast({ title: '网络错误', icon: 'none' });
    });
  },

  // 获取前一页实例(用于刷新列表)
  getPrevPage() {
    return new Promise((resolve) => {
      const pages = getCurrentPages();
      if (pages.length >= 2) {
        const prevPage = pages[pages.length - 2];
        resolve(prevPage);
      } else {
        resolve(null);
      }
    });
  }
});
