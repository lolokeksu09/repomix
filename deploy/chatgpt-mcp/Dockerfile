FROM node:22-slim AS build
RUN apt-get update && apt-get install -y --no-install-recommends git ca-certificates && rm -rf /var/lib/apt/lists/*
WORKDIR /repomix
COPY . .
RUN npm ci && npm prune --omit=dev && npm cache clean --force

FROM node:22-slim
RUN apt-get update && apt-get install -y --no-install-recommends git ca-certificates && rm -rf /var/lib/apt/lists/*
WORKDIR /repomix
COPY --from=build /repomix/package.json ./package.json
COPY --from=build /repomix/node_modules ./node_modules
COPY --from=build /repomix/lib ./lib
COPY --from=build /repomix/bin ./bin
COPY --from=build /repomix/deploy/chatgpt-mcp ./deploy/chatgpt-mcp
USER node
ENV MCP_BIND=0.0.0.0 MCP_PORT=8080
EXPOSE 8080
CMD ["node", "deploy/chatgpt-mcp/server.mjs"]
