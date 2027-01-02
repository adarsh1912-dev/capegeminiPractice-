# Runner service image (Render free Docker web service, see render.yaml).
# Contains the compilers the Debugging round needs; the frontend is static
# and hosted separately (Vercel), so only runner-server.mjs ships here.
FROM node:22-bookworm-slim

RUN apt-get update \
 && apt-get install -y --no-install-recommends gcc g++ python3 default-jdk-headless \
 && rm -rf /var/lib/apt/lists/*

# Unprivileged user: submitted code must never run as root.
RUN useradd --create-home --uid 10001 runner
WORKDIR /app
COPY runner-server.mjs ./runner-server.mjs
RUN chown -R runner:runner /app
USER runner

ENV HOST=0.0.0.0
# PORT is injected by the platform (Render sets it); default 8787 matches local.
EXPOSE 8787

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||8787)+'/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "runner-server.mjs"]
