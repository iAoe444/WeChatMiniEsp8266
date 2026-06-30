import mqtt from '../../utils/mqtt.js';
var mqttHelpers = require('../../utils/mqtt-helpers.js');

//连接的服务器域名，注意格式！！！
const host = 'wxs://www.xuhong.com/mqtt';
Page({
  data: {
    client: null,
    //记录重连的次数
    reconnectCounts: 0,
    //MQTT连接的配置
    options: {
      protocolVersion: 4, //MQTT连接协议版本
      clientId: 'miniTest',
      clean: false,
      password: 'xuhong12346',
      username: 'admin',
      reconnectPeriod: 1000, //1000毫秒，两次重新连接之间的间隔
      connectTimeout: 30 * 1000, //1000毫秒，两次重新连接之间的间隔
      resubscribe: true //如果连接断开并重新连接，则会再次自动订阅已订阅的主题（默认true）
    }
  },
  onClick_connect: function() {
    var that = this;
    //开始连接
    this.data.client = mqtt.connect(host, this.data.options);
    this.data.client.on('connect', function() {
      mqttHelpers.showSuccess('连接成功');
    })

    //服务器下发消息的回调
    that.data.client.on("message", function(topic, payload) {
      console.log(" 收到 topic:" + topic + " , payload :" + payload)
      wx.showModal({
        content: " 收到topic:[" + topic + "], payload :[" + payload + "]",
        showCancel: false,
      });
    })

    //服务器连接异常的回调
    that.data.client.on("error", function(error) {
      console.log(" 服务器 error 的回调" + error)
    })

    //服务器重连连接异常的回调
    that.data.client.on("reconnect", function() {
      console.log(" 服务器 reconnect的回调")
    })

    //服务器连接异常的回调
    that.data.client.on("offline", function() {
      console.log(" 服务器offline的回调")
    })
  },
  onClick_SubOne: function() {
    mqttHelpers.subscribeWithFeedback(
      this.data.client,
      'Topic0',
      '订阅主题成功',
      '订阅主题失败'
    );
  },
  onClick_SubMany: function() {
    mqttHelpers.subscribeWithFeedback(
      this.data.client,
      { 'Topic1': { qos: 0 }, 'Topic2': { qos: 1 } },
      '订阅多主题成功',
      '订阅多主题失败'
    );
  },
  onClick_PubMsg: function() {
    mqttHelpers.publishWithFeedback(
      this.data.client,
      'hello',
      'i am  from wechat msg',
      '发布成功'
    );
  },
  onClick_unSubOne: function() {
    mqttHelpers.unsubscribeWithGuard(this.data.client, 'Topic1');
  },
  onClick_unSubMany: function() {
    mqttHelpers.unsubscribeWithGuard(this.data.client, ['Topic1', 'Topic2']);
  }
})
