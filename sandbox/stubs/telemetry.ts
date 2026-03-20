// eslint-disable-next-line @typescript-eslint/no-unused-vars
const noop = (..._args: unknown[]) => {}

const loggerInstance = {
  error: noop,
  errorThrowable: noop,
  warn: noop,
  info: noop,
  debug: noop,
  withNamespace: () => loggerInstance,
}

export const logger = loggerInstance
