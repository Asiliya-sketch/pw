import api from '../../../utils/api';

Page({
  data: {
    id: null,                // 记录ID（编辑模式）
    title: '',               // 标题
    content: '',             // 内容
    priority: 'normal',      // 优先级: high/normal/low
    priorityIndex: 1,        // 优先级选择索引
    priorityOptions: [       // 优先级选项
      { value: 'high', label: '高优先级', color: '#e06358' },
      { value: 'normal', label: '普通优先级', color: '#118AB2' },
      { value: 'low', label: '低优先级', color: '#06D6A0' }
    ],
    deadline: '',            // 截止日期
    minDate: '',             // 日期选择器最小日期
    maxDate: '',             // 日期选择器最大日期
    createdTime: '',         // 创建时间
    updatedTime: '',         // 更新时间
    isSaving: false,         // 保存中状态
    isViewMode: false,       // 是否查看模式
    navTitle: '添加备忘'     // 导航栏标题
  },

  onLoad(options) {
    this.initDatePicker();
    
    const { id, mode } = options;
    
    if (id) {
      // 编辑模式或查看模式
      this.setData({ 
        id,
        isViewMode: mode === 'view',
        navTitle: mode === 'view' ? '查看备忘' : '编辑备忘'
      });
      
      this.loadMemoDetail();
    }
  },

  // 初始化日期选择器范围
  initDatePicker() {
    const now = new Date();
    const year = now.getFullYear();
    const month = (now.getMonth() + 1).toString().padStart(2, '0');
    const day = now.getDate().toString().padStart(2, '0');
    
    const minDate = `${year}-${month}-${day}`;
    const maxDate = `${year + 5}-12-31`;
    
    this.setData({ 
      minDate,
      maxDate
    });
  },

  // 加载备忘详情
  loadMemoDetail() {
    wx.showLoading({ title: '加载中...', mask: true });
    
    api.getRecordDetail('memo', this.data.id)
      .then(res => {
        wx.hideLoading();
        
        if (res.data) {
          const memo = res.data;
          const createdDate = new Date(memo.createdAt);
          const updatedDate = new Date(memo.updatedAt || memo.createdAt);
          const priorityIndex = this.data.priorityOptions.findIndex(
            item => item.value === (memo.priority || 'normal')
          );
          
          this.setData({
            title: memo.title || '',
            content: memo.content || '',
            priority: memo.priority || 'normal',
            priorityIndex: priorityIndex >= 0 ? priorityIndex : 1,
            deadline: memo.deadline || '',
            createdTime: this.formatDateTime(createdDate),
            updatedTime: this.formatDateTime(updatedDate)
          });
        } else {
          wx.showToast({ title: '加载失败', icon: 'none' });
          setTimeout(() => wx.navigateBack(), 1500);
        }
      })
      .catch(err => {
        wx.hideLoading();
        console.error('加载备忘详情失败:', err);
        wx.showToast({ title: '网络错误', icon: 'none' });
        setTimeout(() => wx.navigateBack(), 1500);
      });
  },

  // 格式化日期时间
  formatDateTime(date) {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    
    return `${year}-${month}-${day} ${hours}:${minutes}`;
  },

  // 标题输入
  onTitleInput(e) {
    this.setData({ title: e.detail.value });
  },

  // 内容输入
  onContentInput(e) {
    this.setData({ content: e.detail.value });
  },

  // 优先级变化
  onPriorityChange(e) {
    const index = e.detail.value;
    this.setData({
      priorityIndex: index,
      priority: this.data.priorityOptions[index].value
    });
  },

  // 截止日期变化
  onDeadlineChange(e) {
    this.setData({ deadline: e.detail.value });
  },

  // 处理保存
  handleSave() {
    const { title, content, deadline, priority } = this.data;
    
    // 验证表单
    if (!title.trim()) {
      wx.showToast({ title: '请输入备忘标题', icon: 'none' });
      return;
    }
    
    if (!content.trim()) {
      wx.showToast({ title: '请输入备忘内容', icon: 'none' });
      return;
    }
    
    // 准备数据
    const memoData = {
      title: title.trim(),
      content: content.trim(),
      priority,
      deadline: deadline || null,
      updatedAt: new Date().toISOString()
    };
    
    this.saveMemo(memoData);
  },

  // 保存备忘
  saveMemo(data) {
    this.setData({ isSaving: true });
    
    const { id } = this.data;
    const savePromise = id 
      ? api.updateRecord('memo', id, data) 
      : api.addRecord('memo', data);
    
    savePromise
      .then(res => {
        if (res) {
          wx.showToast({
            title: id ? '修改成功' : '添加成功',
            icon: 'success',
            duration: 1500
          });
          
          // 刷新前一页列表
          this.getPrevPage().then(page => {
            if (page && page.loadMemoList) page.loadMemoList();
          });
          
          setTimeout(() => {
            wx.navigateBack({ delta: 1 });
          }, 1500);
        } else {
          throw new Error('保存失败');
        }
      })
      .catch(err => {
        console.error('保存错误:', err);
        wx.showToast({ 
          title: id ? '修改失败' : '添加失败',
          icon: 'none'
        });
      })
      .finally(() => {
        this.setData({ isSaving: false });
      });
  },

  // 获取前一页实例
  getPrevPage() {
    return new Promise(resolve => {
      const pages = getCurrentPages();
      if (pages.length >= 2) {
        resolve(pages[pages.length - 2]);
      } else {
        resolve(null);
      }
    });
  },

  // 返回列表
  goBack() {
    wx.navigateBack();
  }
});
