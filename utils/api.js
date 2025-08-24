const baseUrl = 'https://yundream.top/api'; // 替换为你的真实域名

/**
 * 统一请求方法
 * @param {string} url 请求地址
 * @param {string} method 请求方法
 * @param {object} data 请求数据
 * @param {object} headers 请求头
 * @returns {Promise} 返回Promise对象
 */
const request = (url, method, data = {}, headers = {}) => {
  return new Promise((resolve, reject) => {
    wx.request({
      url,
      method,
      data,
      header: {
        'Content-Type': 'application/json',
        ...headers
      },
      success(res) {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(res.data);
        } else {
          reject(new Error(res.data.message || '请求失败'));
        }
      },
      fail(error) {
        reject(error);
      }
    });
  });
};

// API接口集合
export default {
  /**
   * 添加记录
   * @param {string} type 记录类型(diary/notebook/memo)
   * @param {object} data 记录数据
   * @returns {Promise} 
   */
  addRecord(type, data) {
    return request(`${baseUrl}/${type}/add`, 'POST', data);
  },
  
  /**
   * 获取记录列表
   * @param {string} type 记录类型(diary/notebook/memo)
   * @returns {Promise}
   */
  getRecords(type) {
    return request(`${baseUrl}/${type}/list`, 'GET');
  },
  
  /**
   * 更新记录
   * @param {string} type 记录类型
   * @param {string} id 记录ID
   * @param {object} data 更新数据
   * @returns {Promise}
   */
  updateRecord(type, id, data) {
    return request(`${baseUrl}/${type}/update/${id}`, 'PUT', data);
  },
  
  /**
   * 删除记录
   * @param {string} type 记录类型
   * @param {string} id 记录ID
   * @returns {Promise}
   */
  deleteRecord(type, id) {
    return request(`${baseUrl}/${type}/delete/${id}`, 'DELETE');
  },
  
  /**
   * 获取记录详情
   * @param {string} type 记录类型
   * @param {string} id 记录ID
   * @returns {Promise}
   */
  getRecordDetail(type, id) {
    return request(`${baseUrl}/${type}/detail/${id}`, 'GET');
  },
  
  /**
   * 搜索记录
   * @param {string} keyword 搜索关键词
   * @returns {Promise}
   */
  searchRecords(keyword) {
    return request(`${baseUrl}/search`, 'GET', { keyword });
  },
  
  /**
   * 获取记录统计
   * @returns {Promise}
   */
  getStatistics() {
    return request(`${baseUrl}/statistics`, 'GET');
  },
  
  /**
   * 批量删除记录
   * @param {string} type 记录类型
   * @param {array} ids 记录ID数组
   * @returns {Promise}
   */
  batchDeleteRecords(type, ids) {
    return request(`${baseUrl}/${type}/batch_delete`, 'POST', { ids });
  }
};
