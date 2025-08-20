import 'react-native-url-polyfill/auto';
import { EventEmitter } from 'events';

// Polyfill for Node.js 'stream' module
global.Stream = {
  Readable: class Readable {
    constructor() {
      this._events = new EventEmitter();
    }
    on(event, listener) {
      this._events.on(event, listener);
      return this;
    }
    once(event, listener) {
      this._events.once(event, listener);
      return this;
    }
    emit(event, ...args) {
      return this._events.emit(event, ...args);
    }
  }
};

// Polyfill for Node.js 'events' module
global.events = {
  EventEmitter
};

// Polyfill for Node.js 'https' module
global.https = {
  request: () => ({
    on: () => {},
    write: () => {},
    end: () => {}
  })
}; 