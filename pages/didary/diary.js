import api from '../../utils/api';

Page({
  data: {
    diaryList: []
  },
  
  onLoad() {
    this.fetchDiaryList();
  },
  
  fetchDiaryList() {
    api.getRecords('diary').then(res => {
      if (res.statusCode === 200) {
        this.setData({ diaryList: res.data });
      } else {
        wx.showToast({
          title: '获取日记失败',
          icon: 'none'
        });
      }
    });
  },
  
  addDiary() {
    wx.navigateTo({
      url: '/pages/diary/add/add'
    });
  },
  // 跳转到编辑页面
  editDiary(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/diary/add/add?id=${id}`
    });
  },
  
  deleteDiary(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '提示',
      content: '确定删除这篇日记吗？',
      success: (res) => {
        if (res.confirm) {
          api.deleteRecord('diary', id).then(res => {
            if (res.statusCode === 200) {
              wx.showToast({
                title: '删除成功',
              });
              this.fetchDiaryList();
            }
          });
        }
      }
    });
  }
});
