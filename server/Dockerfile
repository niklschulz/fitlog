# Container für den FitLog-Server (ADR 0056). Bauen aus dem Repo-Stamm:
#   docker build -f server/Dockerfile .
FROM node:24-bookworm-slim

WORKDIR /app
# Nur was zum Ausliefern und Betreiben nötig ist.
COPY package.json index.html manifest.json sw.js ./
COPY css ./css
COPY js ./js
COPY icons ./icons
COPY server/*.js ./server/
# Nur so viel von Git, wie für die Commit-Nummer nötig ist (ADR 0058). Die
# Klammern sorgen dafür, dass eine fehlende packed-refs den Bau nicht abbricht.
COPY .git/HEAD .git/packed-ref[s] ./.git/
COPY .git/refs ./.git/refs

# Befehl zum Verwalten der erlaubten Personen.
RUN printf '#!/bin/sh\nexec node /app/server/fitlog-user.js "$@"\n' > /usr/local/bin/fitlog-user \
  && chmod 755 /usr/local/bin/fitlog-user

ENV NODE_ENV=production FITLOG_DATA=/data HOST=0.0.0.0
USER 10001:10001
CMD ["node", "server/index.js"]
