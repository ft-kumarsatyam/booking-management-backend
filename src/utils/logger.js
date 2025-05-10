import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const logDir = path.resolve(__dirname, '../../logs');

// Ensure logs folder exists
fs.mkdirSync(logDir, { recursive: true });

const getDateString = () => {
  const date = new Date();
  return date.toISOString().split('T')[0];
};

const getLogPaths = (source) => {
  const dateStr = getDateString();
  const paths = {
    combined: path.join(logDir, `combined-${dateStr}.log`),
    error: path.join(logDir, `error-${dateStr}.log`)
  };

  if (source == "webhook") {
    paths.webhook = path.join(logDir, `webhook-${dateStr}.log`);
  }
  if (source == "api") {
    paths.api = path.join(logDir, `api-${dateStr}.log`);
  }

  return paths;
};

class Logger {
  static logToFile(file, message) {
    if (!file) {
      console.error('Invalid log file path');
      return;
    }
    fs.appendFile(file, message + '\n', err => {
      if (err) console.error(`Write error: ${err.message}`);
    });
  }

  static log(level, message, context = {}) {
    const timestamp = new Date().toISOString();
    const ctxStr = Object.keys(context).length ? ` | ${JSON.stringify(context)}` : '';
    const logMsg = `[${timestamp}] [${level.toUpperCase()}] ${message}${ctxStr}`;

    const logPaths = getLogPaths(context.source);

    if (context.source == "webhook") {
      this.logToFile(logPaths.webhook, logMsg);
    } else if (context.source == "api") {
      this.logToFile(logPaths.api, logMsg);
    } else {
      this.logToFile(logPaths.combined, logMsg);
      if (level == 'error') {
        this.logToFile(logPaths.error, logMsg);
      }
    }
    // console[level === 'error' ? 'error' : level === 'warn' ? 'warn' : 'log'](logMsg);
  }

  static info(msg, ctx) { this.log('info', msg, ctx); }
  static warn(msg, ctx) { this.log('warn', msg, ctx); }
  static error(msg, ctx) { this.log('error', msg, ctx); }
  static request(msg, ctx) { this.log('request', msg, ctx); }
}

export default Logger;
