const util = require('../utils/util');

// Mock the wx global object used by WeChat Mini Programs
global.wx = {
  getStorageSync: jest.fn()
};

// Mock Page function used by WeChat Mini Programs
let pageConfig;
global.Page = jest.fn(config => {
  pageConfig = config;
});

// Load the logs page module (triggers the Page() call)
require('../pages/logs/logs');

describe('pages/logs/logs.js', () => {
  let mockSetData;

  beforeEach(() => {
    mockSetData = jest.fn();
    pageConfig.setData = mockSetData;
    jest.clearAllMocks();
  });

  describe('data', () => {
    it('should initialize with an empty logs array', () => {
      expect(pageConfig.data).toEqual({ logs: [] });
    });
  });

  describe('onLoad', () => {
    it('should format and set stored log timestamps', () => {
      const now = Date.now();
      const earlier = now - 60000;
      wx.getStorageSync.mockReturnValue([now, earlier]);

      pageConfig.onLoad.call({ setData: mockSetData });

      expect(wx.getStorageSync).toHaveBeenCalledWith('logs');
      expect(mockSetData).toHaveBeenCalledTimes(1);

      const { logs } = mockSetData.mock.calls[0][0];
      expect(logs).toHaveLength(2);
      expect(logs[0]).toBe(util.formatTime(new Date(now)));
      expect(logs[1]).toBe(util.formatTime(new Date(earlier)));
    });

    it('should handle empty storage gracefully', () => {
      wx.getStorageSync.mockReturnValue(null);

      pageConfig.onLoad.call({ setData: mockSetData });

      expect(mockSetData).toHaveBeenCalledWith({ logs: [] });
    });

    it('should handle an empty array from storage', () => {
      wx.getStorageSync.mockReturnValue([]);

      pageConfig.onLoad.call({ setData: mockSetData });

      expect(mockSetData).toHaveBeenCalledWith({ logs: [] });
    });

    it('should handle a single log entry', () => {
      const timestamp = new Date(2024, 5, 15, 10, 30, 0).getTime();
      wx.getStorageSync.mockReturnValue([timestamp]);

      pageConfig.onLoad.call({ setData: mockSetData });

      const { logs } = mockSetData.mock.calls[0][0];
      expect(logs).toHaveLength(1);
      expect(logs[0]).toBe('2024/06/15 10:30:00');
    });

    it('should format each log entry using util.formatTime', () => {
      const timestamps = [
        new Date(2024, 0, 1, 0, 0, 0).getTime(),
        new Date(2024, 11, 31, 23, 59, 59).getTime()
      ];
      wx.getStorageSync.mockReturnValue(timestamps);

      pageConfig.onLoad.call({ setData: mockSetData });

      const { logs } = mockSetData.mock.calls[0][0];
      expect(logs[0]).toBe('2024/01/01 00:00:00');
      expect(logs[1]).toBe('2024/12/31 23:59:59');
    });
  });
});
