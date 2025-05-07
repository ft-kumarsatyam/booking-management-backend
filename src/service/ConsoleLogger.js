export default class {
    info(message, meta = '') {
        console.log(`[INFO] ${new Date().toISOString()} - ${message}`, meta);
    }

    error(message, error = null, meta = {}) {
        console.error(`[ERROR] ${new Date().toISOString()} - ${message}`, {
            error: error?.message,
            stack: error?.stack,
            meta: meta,
        });
    }
    
    warn(message, meta = '') {
        console.warn(`[WARN] ${new Date().toISOString()} - ${message}`, meta);
    }
}