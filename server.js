const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 3000;
const API_KEY = process.env.GEMINI_API_KEY;
const MODEL = "gemini-3.8-flash";

if (!API_KEY) {
  console.error("❌ GEMINI_API_KEY n'est pas définie.");
  console.error("Définis-la comme variable d'environnement avant de lancer le serveur.");
  process.exit(1);
}

function send(res, status, data, contentType = "application/json; charset=utf-8") {
  res.writeHead(status, {
    "Content-Type": contentType,
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "POST, GET, OPTIONS"
  });
  res.end(typeof data === "string" ? data : JSON.stringify(data));
}

const server = http.createServer(async (req, res) => {
  if (req.method === "OPTIONS") return send(res, 204, "");

  if (req.method === "GET" && (req.url === "/" || req.url === "/index.html")) {
    const file = fs.readFileSync(path.join(__dirname, "IdeaBoostReseaux.html"));
    return send(res, 200, file, "text/html; charset=utf-8");
  }

  if (req.method === "POST" && req.url === "/api/chat") {
    let body = "";
    req.on("data", chunk => body += chunk);
    req.on("end", async () => {
      try {
        const { message, platform = "YouTube" } = JSON.parse(body || "{}");
        if (!message || typeof message !== "string") {
          return send(res, 400, { error: "Message vide." });
        }

        const prompt = `
Tu es IdeaBoost AI, un assistant spécialisé dans la création de contenu pour les réseaux sociaux.
Plateforme choisie : ${platform}.

L'utilisateur te demande :
${message}

Réponds en français, de façon utile, créative et concise.
Donne des idées concrètes adaptées à ${platform}.
Si la demande concerne une vidéo, propose si pertinent : hook, structure, script court et CTA.
N'invente pas de statistiques ou de tendances précises si tu ne peux pas les vérifier.
`;

        const apiResponse = await fetch(
          "https://generativelanguage.googleapis.com/v1beta/interactions",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": API_KEY
            },
            body: JSON.stringify({
              model: MODEL,
              input: prompt
            })
          }
        );

        const data = await apiResponse.json();

        if (!apiResponse.ok) {
          console.error("Gemini:", data);
          return send(res, apiResponse.status, {
            error: data?.error?.message || "Erreur Gemini API."
          });
        }

        const reply = data.output_text ||
          data.outputs?.find(x => x.type === "text")?.text ||
          data.steps?.at(-1)?.content?.find(x => x.type === "text")?.text;

        if (!reply) {
          return send(res, 502, { error: "Gemini n'a pas renvoyé de texte." });
        }

        return send(res, 200, { reply });
      } catch (err) {
        console.error(err);
        return send(res, 500, { error: "Erreur interne du serveur." });
      }
    });
    return;
  }

  send(res, 404, { error: "Route inconnue." });
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`✅ IdeaBoostReseaux est disponible sur http://localhost:${PORT}`);
});
