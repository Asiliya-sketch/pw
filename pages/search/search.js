import api from '../../utils/api';

Page({
  data: {
    keyword: '',
    searchResults: []
  },
  
  onInput(e) {
    this.setData({ keyword: e.detail.value });
    if (e.detail.value.length > 0) {
      this.search();
    } else {
      this.setData({ searchResults: [] });
    }
  },
  
  search() {
    api.searchRecords(this.data.keyword).then(res => {
      if (res.statusCode === 200) {
        this.setData({ searchResults: res.data });
      }
    });
  }
});
