/**
 * Shared MQTT helper utilities to reduce code duplication
 * in WeChat Mini Program pages.
 */

/**
 * Check if the MQTT client is connected.
 * Shows a toast warning if not connected.
 * @param {Object} client - The MQTT client instance
 * @returns {boolean} true if connected, false otherwise
 */
function requireConnection(client) {
  if (client && client.connected) {
    return true;
  }
  wx.showToast({
    title: '请先连接服务器',
    icon: 'none',
    duration: 2000
  });
  return false;
}

/**
 * Show a success toast.
 * @param {string} title - Toast message
 */
function showSuccess(title) {
  wx.showToast({ title: title });
}

/**
 * Show an error/failure toast.
 * @param {string} title - Toast message
 */
function showError(title) {
  wx.showToast({
    title: title,
    icon: 'none',
    duration: 2000
  });
}

/**
 * Subscribe to topic(s) with standard success/failure feedback.
 * @param {Object} client - The MQTT client instance
 * @param {string|Object} topics - Topic string or object map {topic: {qos}}
 * @param {string} successMsg - Message to show on success
 * @param {string} errorMsg - Message to show on failure
 */
function subscribeWithFeedback(client, topics, successMsg, errorMsg) {
  if (!requireConnection(client)) {
    return;
  }
  client.subscribe(topics, function(err) {
    if (!err) {
      showSuccess(successMsg);
    } else {
      showError(errorMsg);
    }
  });
}

/**
 * Publish a message with standard success/failure feedback.
 * @param {Object} client - The MQTT client instance
 * @param {string} topic - Topic to publish to
 * @param {string} message - Message payload
 * @param {string} [successMsg] - Message to show on success
 */
function publishWithFeedback(client, topic, message, successMsg) {
  if (!requireConnection(client)) {
    return;
  }
  client.publish(topic, message);
  showSuccess(successMsg || '发布成功');
}

/**
 * Unsubscribe from topic(s) with connection guard.
 * @param {Object} client - The MQTT client instance
 * @param {string|Array} topics - Topic(s) to unsubscribe from
 */
function unsubscribeWithGuard(client, topics) {
  if (!requireConnection(client)) {
    return;
  }
  client.unsubscribe(topics);
}

module.exports = {
  requireConnection: requireConnection,
  showSuccess: showSuccess,
  showError: showError,
  subscribeWithFeedback: subscribeWithFeedback,
  publishWithFeedback: publishWithFeedback,
  unsubscribeWithGuard: unsubscribeWithGuard
};
