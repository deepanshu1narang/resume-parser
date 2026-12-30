const fsp = require("fs/promises");
const path = require("path");

const SENSITIVE_KEYS = ["password", "token", "cookie", "authorization"];

// returns a copy with sensitive keys masked, at any depth
function redact(value) {
  if (Array.isArray(value)) return value.map(redact);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, val]) => [
        key,
        SENSITIVE_KEYS.includes(key.toLowerCase()) ? "[REDACTED]" : redact(val),
      ]),
    );
  }
  return value;
}

function loggerMiddleware(filename) {
  const logDir = path.dirname(filename);

  return (req, res, next) => {
    const startTime = Date.now();
    let responseBody;

    const originalJson = res.json.bind(res);
    res.json = (body) => {
      responseBody = body; // keep a copy for the log
      return originalJson(body); // then send it as usual
    };

    res.on("finish", async () => {
      const entry = {
        request: {
          method: req.method,
          url: req.originalUrl,
          query: req.query,
          headers: redact(req.headers),
          body: redact(req.body),
          ip: req.ip,
        },
        response: {
          statusCode: res.statusCode,
          body: redact(responseBody),
        },
        durationMs: Date.now() - startTime,
        time: new Date().toISOString(),
      };

      try {
        await fsp.mkdir(logDir, { recursive: true });
        await fsp.appendFile(
          filename,
          JSON.stringify(entry, null, 2) + "\n______________________________________________\n",
        );
      } catch (err) {
        console.error(`could not log ${req.method} ${req.originalUrl}`, err);
      }
    });

    next();
  };
}

module.exports = loggerMiddleware;