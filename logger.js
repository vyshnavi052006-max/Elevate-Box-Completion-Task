export const logger = {
  info(message, data) {
    log('info', message, data);
  },
  warn(message, data) {
    log('warn', message, data);
  },
  error(message, data) {
    log('error', message, data);
  }
};

function log(level, message, data) {
  const suffix = data ? ` ${JSON.stringify(data)}` : '';
  console.log(`[${new Date().toISOString()}] ${level.toUpperCase()} ${message}${suffix}`);
}
