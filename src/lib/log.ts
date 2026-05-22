type Fields = Record<string, unknown>;

function emit(level: "info" | "warn" | "error", event: string, fields?: Fields) {
  const line = { ts: new Date().toISOString(), level, event, ...fields };
  const out = level === "error" ? console.error : console.log;
  out(JSON.stringify(line));
}

export const logger = {
  info: (event: string, fields?: Fields) => emit("info", event, fields),
  warn: (event: string, fields?: Fields) => emit("warn", event, fields),
  error: (event: string, fields?: Fields) => emit("error", event, fields),
};

export function errFields(err: unknown): Fields {
  return err instanceof Error
    ? { message: err.message, stack: err.stack }
    : { message: String(err) };
}
