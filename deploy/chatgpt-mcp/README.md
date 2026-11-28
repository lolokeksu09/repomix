# Repomix remote MCP — ChatGPT adapter

This fork-specific deployment uses the actual Repomix build and the existing
MCP SDK v2.4-compatible API. It does not expose the unrestricted upstream stdio
server. The public GitHub-only gateway offers pack_repository, read_pack and
search_pack. Each request requires a bearer key. Repository names must be in an
operator allowlist, and each pack requires the full commit SHA. No GitHub token,
host directory, arbitrary URL, remote executable config, regular expression or
skill generation is exposed. Packing uses an isolated temporary directory and a
fixed JSON config with Secretlint enabled. Secretlint is not a guarantee that a
public repo contains no secrets. Never use this deployment for private code.

Limits: one packing job, 90-second subprocess limit, 12 MiB per accepted output,
four cached packs, 15-minute TTL, 12,000-character read chunks, ten literal
search matches, 32 KiB requests, 120 authorized requests per minute. Cache is
shared by the single bearer-key owner and cleared on restart. Container has
bounded temporary storage, memory, CPU and processes; no host volumes or Docker
socket. Large repositories can be refused. Treat packed content as untrusted.

## Required validation before exposure

Run the dedicated workflow on the exact candidate revision; confirm the actual
pack/read/search round trip against the pinned public fixture and container
build. Fork Actions may be disabled. Review inherited publishing/automation
workflows before enabling Actions. Do not publish images or npm releases.

After successful CI, clone the verified commit onto the Linux deployment host.
From the repository root:

```sh
cd deploy/chatgpt-mcp
umask 077
test ! -e .env || { echo 'Existing configuration: do not overwrite'; exit 1; }
{
  printf 'REPOMIX_MCP_TOKEN='
  openssl rand -hex 32
  printf 'REPOMIX_ALLOWED_REPOSITORIES=lolokeksu09/repomix\n'
} > .env
docker compose up -d --build
curl --fail http://127.0.0.1:18081/healthz
```

The service binds on loopback only. Do not forward port 18081 publicly.
Add an explicitly reviewed HTTPS reverse proxy route for /mcp only, with no
request/authorization logging, to the loopback endpoint. If the proxy is itself
a container, use an isolated shared network instead; loopback inside that
container is not the host. Do not alter an existing site's proxy or TLS blindly.

The ChatGPT plugin needs the actual verified HTTPS MCP endpoint and API-key
bearer authentication. Use the host's supported remote MCP connection flow
and enter the generated key there, not in chat or a manifest. Verify initialize,
tools/list, a real pack and bounded read over HTTPS before declaring connected.
No live endpoint or installed ChatGPT plugin is claimed by this patch.

Upstream: https://github.com/yamadashy/repomix (MIT, retain LICENSE).
SDK: https://github.com/modelcontextprotocol/typescript-sdk/tree/v2.4.0

## Fork CI integrations

Local coverage generation and GitHub coverage/JUnit artifacts are always retained.
Codecov publication requires a configured `CODECOV_TOKEN` secret; with no token,
only the external upload steps are skipped. A configured upload failure remains a failure.
Claude jobs require `ENABLE_CLAUDE_CODE=true` as a repository Actions variable,
the Claude GitHub App installed on this fork, and a valid OAuth token secret.
Leave that variable unset unless the owner authorizes the external AI integration.
The bridge acceptance workflow and upstream test/build/security checks remain mandatory.
