import { io } from 'socket.io-client';

class WebSocketService {
  constructor() {
    this.socket = io('http://your-backend-url:port'); // Replace with your backend URL
    this.callbacks = {};
  }

  on(event, callback) {
    this.socket.on(event, callback);
    this.callbacks[event] = callback;
  }

  off(event) {
    this.socket.off(event, this.callbacks[event]);
    delete this.callbacks[event];
  }

  disconnect() {
    this.socket.disconnect();
  }
}

export default new WebSocketService();

