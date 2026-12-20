const isDevelopment = import.meta.env.DEV;

type LogLevel = "debug" | "info" | "warn" | "error";

interface LogContext {
  [key: string]: unknown;
}

const shouldLog = (level: LogLevel) => isDevelopment || level === "error";

const writeLog = (
  level: LogLevel,
  scope: string,
  message: string,
  context?: LogContext
) => {
  if (!shouldLog(level)) return;

  const prefix = `[${scope}] ${message}`;
  const payload = context ? [prefix, context] : [prefix];
  const writer =
    level === "debug"
      ? console.debug
      : level === "info"
        ? console.info
        : level === "warn"
          ? console.warn
          : console.error;

  writer(...payload);
};

export const createLogger = (scope: string) => ({
  debug: (message: string, context?: LogContext) =>
    writeLog("debug", scope, message, context),
  info: (message: string, context?: LogContext) =>
    writeLog("info", scope, message, context),
  warn: (message: string, context?: LogContext) =>
    writeLog("warn", scope, message, context),
  error: (message: string, context?: LogContext) =>
    writeLog("error", scope, message, context),
});

export const appLogger = createLogger("app");
