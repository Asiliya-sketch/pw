import api from '../../../utils/api';

Page({
  data: {
    id: null,                // 记录ID（编辑模式）
    title: '',               // 标题
    content: '',             // 内容
    createdAt: '',           // 创建时间
    createdTime: '',         // 格式化后的创建时间
    updatedTime: '',         // 格式化后的更新时间
    isSaving: false,         // 保存中状态
    isViewMode: false,       // 是否查看模式
    navTitle: '添加记事本'   // 导航栏标题
  },

  onLoad(options) {
    // 解析参数
    const { id, mode } = options;
    
    if (id) {
      // 编辑模式或查看模式
      this.setData({ 
        id,
        isViewMode: mode === 'view'
      });
      
      // 根据模式设置导航标题
      this.setData({
        navTitle: mode === 'view' ? '查看详情' : '编辑记事本'
      });
      
      // 加载记录详情
      this.loadRecordDetail();
    }
  },

  // 加载记录详情
  loadRecordDetail() {
    wx.showLoading({
      title: '加载中...',
      mask: true
    });
    
    api.getRecordDetail('notebook', this.data.id)
      .then(res => {
        wx.hideLoading();
        
        if (res.statusCode === 200) {
          const record = res.data;
          const createdDate = new Date(record.createdAt);
          const updatedDate = record.updatedAt ? new Date(record.updatedAt) : null;
          
          this.setData({
            title: record.title || '',
            content: record.content || '',
            createdTime: this.formatDateTime(createdDate),
            updatedTime: updatedDate ? this.formatDateTime(updatedDate) : ''
          });
        } else {
          wx.showToast({
            title: '记录加载失败',
            icon: 'none',
            duration: 2000
          });
          
          setTimeout(() => {
            wx.navigateBack();
          }, 1500);
        }
      })
      .catch(err => {
        wx.hideLoading();
        console.error('加载详情错误:', err);
        wx.showToast({
          title: '网络错误',
          icon: 'none',
          duration: 2000
        });
        
        setTimeout(() => {
          wx.navigateBack();
        }, 1500);
      });
  },

  // 格式化时间
  formatDateTime(date) {
    return `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')} ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
  },

  // 标题输入
  onTitleInput(e) {
    this.setData({
      title: e.detail.value
    });
  },

  // 内容输入
  onContentInput(e) {
    this.setData({
      content: e.detail.value
    });
  },

  // 处理保存
  handleSave() {
    const { title, content } = this.data;
    
    // 简单验证
    if (!title.trim()) {
      wx.showToast({
        title: '标题不能为空',
        icon: 'none',
        duration: 2000
      });
      return;
    }
    
    if (!content.trim()) {
      wx.showToast({
        title: '内容不能为空',
        icon: 'none',
        duration: 2000
      });
      return;
    }
    
    this.saveRecord();
  },

  // 保存记录
  saveRecord() {
    const { id, title, content } = this.data;
    const data = {
      title: title.trim(),
      content: content.trim()
    };
    
    this.setData({ isSaving: true });
    
    // 编辑模式
    if (id) {
      api.updateRecord('notebook', id, data)
        .then(res => this.handleSaveResult(res, '修改成功'))
        .catch(err => this.handleSaveError(err));
    } 
    // 添加模式
    else {
      api.addRecord('notebook', data)
        .then(res => this.handleSaveResult(res, '添加成功'))
        .catch(err => this.handleSaveError(err));
    }
  },

  // 处理保存结果
  handleSaveResult(res, successMsg) {
    this.setData({ isSaving: false });
    
    if (res.statusCode === 200) {
      wx.showToast({
        title: successMsg,
        icon: 'success',
        duration: 1500
      });
            
      // 返回列表并刷新
      const pages = getCurrentPages();
      if (pages.length >= 2) {
        const prevPage = pages[pages.length - 2];
        if (prevPage && prevPage.fetchNotebookList) {
          prevPage.fetchNotebookList();
        }
      }
      
      setTimeout(() => {
        wx.navigateBack();
      }, 1500);
    } else {
      wx.showToast({
        title: '保存失败，请重试',
        icon: 'none',
        duration: 2000
      });
    }
  },

  // 处理保存错误
  handleSaveError(err) {
    console.error('保存错误:', err);
    this.setData({ isSaving: false });
    
    wx.showToast({
      title: '网络错误',
      icon: 'none',
      duration: 2000
    });
  },

  // 返回列表
  goBack() {
    wx.navigateBack();
  }
});
