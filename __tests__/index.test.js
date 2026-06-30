// Mock wx global before loading the module
global.wx = {
  showToast: jest.fn(),
  showModal: jest.fn()
};

// Mock mqtt module
const mockClient = {
  on: jest.fn(),
  subscribe: jest.fn(),
  unsubscribe: jest.fn(),
  publish: jest.fn(),
  connected: false
};

jest.mock('../utils/mqtt.js', () => ({
  connect: jest.fn(() => mockClient)
}));

const mqtt = require('../utils/mqtt.js');

// Mock Page function
let pageConfig;
global.Page = jest.fn(config => {
  pageConfig = config;
});

require('../pages/index/index');

describe('pages/index/index.js', () => {
  let pageInstance;

  beforeEach(() => {
    jest.clearAllMocks();
    mockClient.connected = false;
    mockClient.on.mockReset();
    mockClient.subscribe.mockReset();
    mockClient.unsubscribe.mockReset();
    mockClient.publish.mockReset();

    // Create a page instance that mimics WeChat's page behavior
    pageInstance = {
      data: JSON.parse(JSON.stringify(pageConfig.data)),
      setData: jest.fn(function (obj) {
        Object.assign(this.data, obj);
      })
    };
    // Bind all page methods to the instance
    Object.keys(pageConfig).forEach(key => {
      if (typeof pageConfig[key] === 'function') {
        pageInstance[key] = pageConfig[key].bind(pageInstance);
      }
    });
  });

  describe('initial data', () => {
    it('should have null client initially', () => {
      expect(pageConfig.data.client).toBeNull();
    });

    it('should have reconnectCounts initialized to 0', () => {
      expect(pageConfig.data.reconnectCounts).toBe(0);
    });

    it('should have correct MQTT options', () => {
      const opts = pageConfig.data.options;
      expect(opts.protocolVersion).toBe(4);
      expect(opts.clientId).toBe('miniTest');
      expect(opts.clean).toBe(false);
      expect(opts.reconnectPeriod).toBe(1000);
      expect(opts.connectTimeout).toBe(30000);
      expect(opts.resubscribe).toBe(true);
    });
  });

  describe('onClick_connect', () => {
    it('should call mqtt.connect with the correct host and options', () => {
      pageInstance.onClick_connect();

      expect(mqtt.connect).toHaveBeenCalledWith(
        'wxs://www.xuhong.com/mqtt',
        pageInstance.data.options
      );
    });

    it('should store the client instance in data', () => {
      pageInstance.onClick_connect();

      expect(pageInstance.data.client).toBe(mockClient);
    });

    it('should register event handlers on the client', () => {
      pageInstance.onClick_connect();

      const eventNames = mockClient.on.mock.calls.map(call => call[0]);
      expect(eventNames).toContain('connect');
      expect(eventNames).toContain('message');
      expect(eventNames).toContain('error');
      expect(eventNames).toContain('reconnect');
      expect(eventNames).toContain('offline');
    });

    it('should show a toast on successful connect event', () => {
      pageInstance.onClick_connect();

      const connectHandler = mockClient.on.mock.calls.find(
        call => call[0] === 'connect'
      )[1];
      connectHandler({});

      expect(wx.showToast).toHaveBeenCalledWith({ title: '连接成功' });
    });

    it('should log on error event', () => {
      const spy = jest.spyOn(console, 'log').mockImplementation();
      pageInstance.onClick_connect();

      const errorHandler = mockClient.on.mock.calls.find(
        call => call[0] === 'error'
      )[1];
      errorHandler('some error');

      expect(spy).toHaveBeenCalledWith(' 服务器 error 的回调some error');
      spy.mockRestore();
    });

    it('should log on reconnect event', () => {
      const spy = jest.spyOn(console, 'log').mockImplementation();
      pageInstance.onClick_connect();

      const reconnectHandler = mockClient.on.mock.calls.find(
        call => call[0] === 'reconnect'
      )[1];
      reconnectHandler();

      expect(spy).toHaveBeenCalledWith(' 服务器 reconnect的回调');
      spy.mockRestore();
    });

    it('should log on offline event', () => {
      const spy = jest.spyOn(console, 'log').mockImplementation();
      pageInstance.onClick_connect();

      const offlineHandler = mockClient.on.mock.calls.find(
        call => call[0] === 'offline'
      )[1];
      offlineHandler();

      expect(spy).toHaveBeenCalledWith(' 服务器offline的回调');
      spy.mockRestore();
    });

    it('should show a modal on message event with topic and payload', () => {
      pageInstance.onClick_connect();

      const messageHandler = mockClient.on.mock.calls.find(
        call => call[0] === 'message'
      )[1];
      messageHandler('testTopic', 'testPayload');

      expect(wx.showModal).toHaveBeenCalledWith({
        content: ' 收到topic:[testTopic], payload :[testPayload]',
        showCancel: false
      });
    });
  });

  describe('onClick_SubOne', () => {
    it('should show toast when not connected', () => {
      pageInstance.onClick_SubOne();

      expect(wx.showToast).toHaveBeenCalledWith({
        title: '请先连接服务器',
        icon: 'none',
        duration: 2000
      });
    });

    it('should subscribe to Topic0 when connected', () => {
      pageInstance.data.client = mockClient;
      mockClient.connected = true;

      pageInstance.onClick_SubOne();

      expect(mockClient.subscribe).toHaveBeenCalledWith(
        'Topic0',
        expect.any(Function)
      );
    });

    it('should show success toast when subscription succeeds', () => {
      pageInstance.data.client = mockClient;
      mockClient.connected = true;

      pageInstance.onClick_SubOne();

      const callback = mockClient.subscribe.mock.calls[0][1];
      callback(null, [{ topic: 'Topic0', qos: 0 }]);

      expect(wx.showToast).toHaveBeenCalledWith({ title: '订阅主题成功' });
    });

    it('should show failure toast when subscription fails', () => {
      pageInstance.data.client = mockClient;
      mockClient.connected = true;

      pageInstance.onClick_SubOne();

      const callback = mockClient.subscribe.mock.calls[0][1];
      callback(new Error('fail'));

      expect(wx.showToast).toHaveBeenCalledWith({
        title: '订阅主题失败',
        icon: 'fail',
        duration: 2000
      });
    });
  });

  describe('onClick_SubMany', () => {
    it('should show toast when not connected', () => {
      pageInstance.onClick_SubMany();

      expect(wx.showToast).toHaveBeenCalledWith({
        title: '请先连接服务器',
        icon: 'none',
        duration: 2000
      });
    });

    it('should subscribe to multiple topics when connected', () => {
      pageInstance.data.client = mockClient;
      mockClient.connected = true;

      pageInstance.onClick_SubMany();

      expect(mockClient.subscribe).toHaveBeenCalledWith(
        { 'Topic1': { qos: 0 }, 'Topic2': { qos: 1 } },
        expect.any(Function)
      );
    });

    it('should show success toast when multi-subscribe succeeds', () => {
      pageInstance.data.client = mockClient;
      mockClient.connected = true;

      pageInstance.onClick_SubMany();

      const callback = mockClient.subscribe.mock.calls[0][1];
      callback(null);

      expect(wx.showToast).toHaveBeenCalledWith({ title: '订阅多主题成功' });
    });

    it('should show failure toast when multi-subscribe fails', () => {
      pageInstance.data.client = mockClient;
      mockClient.connected = true;

      pageInstance.onClick_SubMany();

      const callback = mockClient.subscribe.mock.calls[0][1];
      callback(new Error('fail'));

      expect(wx.showToast).toHaveBeenCalledWith({
        title: '订阅多主题失败',
        icon: 'fail',
        duration: 2000
      });
    });
  });

  describe('onClick_PubMsg', () => {
    it('should show toast when not connected', () => {
      pageInstance.onClick_PubMsg();

      expect(wx.showToast).toHaveBeenCalledWith({
        title: '请先连接服务器',
        icon: 'none',
        duration: 2000
      });
    });

    it('should publish a message when connected', () => {
      pageInstance.data.client = mockClient;
      mockClient.connected = true;

      pageInstance.onClick_PubMsg();

      expect(mockClient.publish).toHaveBeenCalledWith(
        'hello',
        'i am  from wechat msg'
      );
    });

    it('should show success toast after publishing', () => {
      pageInstance.data.client = mockClient;
      mockClient.connected = true;

      pageInstance.onClick_PubMsg();

      expect(wx.showToast).toHaveBeenCalledWith({ title: '发布成功' });
    });
  });

  describe('onClick_unSubOne', () => {
    it('should show toast when not connected', () => {
      pageInstance.onClick_unSubOne();

      expect(wx.showToast).toHaveBeenCalledWith({
        title: '请先连接服务器',
        icon: 'none',
        duration: 2000
      });
    });

    it('should unsubscribe from Topic1 when connected', () => {
      pageInstance.data.client = mockClient;
      mockClient.connected = true;

      pageInstance.onClick_unSubOne();

      expect(mockClient.unsubscribe).toHaveBeenCalledWith('Topic1');
    });
  });

  describe('onClick_unSubMany', () => {
    it('should show toast when not connected', () => {
      pageInstance.onClick_unSubMany();

      expect(wx.showToast).toHaveBeenCalledWith({
        title: '请先连接服务器',
        icon: 'none',
        duration: 2000
      });
    });

    it('should unsubscribe from multiple topics when connected', () => {
      pageInstance.data.client = mockClient;
      mockClient.connected = true;

      pageInstance.onClick_unSubMany();

      expect(mockClient.unsubscribe).toHaveBeenCalledWith([
        'Topic1',
        'Topic2'
      ]);
    });
  });
});
