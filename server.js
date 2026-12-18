const http = require("node:http");
const { URL } = require("node:url");

const port = Number(process.env.PORT) || 8787;
const maxTextLength = 300;
const maxAudioSeconds = 30;
const maxAudioBytes = 5 * 1024 * 1024;

const sendJson = (response, statusCode, payload) => {
  response.writeHead(statusCode, {
    "Content-Type": "application/json",
    "Cache-Control": "no-store",
  });
  response.end(JSON.stringify(payload));
};

const readBody = (request, limit) =>
  new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    let tooLarge = false;
    request.on("data", (chunk) => {
      if (tooLarge) return;
      size += chunk.length;
      if (size > limit) {
        tooLarge = true;
        reject(Object.assign(new Error("PAYLOAD_TOO_LARGE"), { statusCode: 413 }));
        return;
      }
      chunks.push(chunk);
    });
    request.on("end", () => {
      if (!tooLarge) resolve(Buffer.concat(chunks));
    });
    request.on("error", reject);
  });

const server = http.createServer(async (request, response) => {
  const url = new URL(request.url, `http://${request.headers.host || "localhost"}`);

  if (request.method === "POST" && url.pathname === "/commands/process") {
    const contentType = request.headers["content-type"] || "";

    try {
      if (contentType.includes("application/json")) {
        const body = await readBody(request, 64 * 1024);
        const parsed = JSON.parse(body.toString("utf8"));
        const text = typeof parsed.text === "string" ? parsed.text.trim() : "";

        if (!text) {
          sendJson(response, 400, { error: "O campo text é obrigatório." });
          return;
        }
        if (text.length > maxTextLength) {
          sendJson(response, 400, {
            error: `O texto excede ${maxTextLength} caracteres.`,
          });
          return;
        }

        sendJson(response, 202, {
          status: "PENDING_PROCESSING",
          inputType: "TEXT",
          message: "Comando válido. A transcrição/IA será conectada em seguida.",
        });
        return;
      }

      if (contentType.includes("multipart/form-data")) {
        const durationSeconds = Number(request.headers["x-audio-duration-seconds"]);
        if (
          !Number.isFinite(durationSeconds) ||
          durationSeconds <= 0 ||
          durationSeconds > maxAudioSeconds
        ) {
          sendJson(response, 400, {
            error: `O áudio deve durar até ${maxAudioSeconds} segundos.`,
          });
          return;
        }

        await readBody(request, maxAudioBytes);
        sendJson(response, 202, {
          status: "PENDING_TRANSCRIPTION",
          inputType: "AUDIO",
          durationSeconds,
          message: "Áudio válido. O Whisper será conectado em seguida.",
        });
        return;
      }

      sendJson(response, 415, {
        error: "Envie JSON ou multipart/form-data.",
      });
    } catch (error) {
      if (error.statusCode === 413) {
        sendJson(response, 413, { error: "Arquivo de áudio excede o limite." });
        return;
      }
      if (error instanceof SyntaxError) {
        sendJson(response, 400, { error: "JSON inválido." });
        return;
      }
      console.error("Falha no processamento do comando:", error);
      sendJson(response, 500, { error: "Não foi possível processar o comando." });
    }
    return;
  }

  sendJson(response, 404, { error: "Rota não encontrada." });
});

server.listen(port, "127.0.0.1", () => {
  console.log(`DS App API disponível em http://127.0.0.1:${port}`);
});
