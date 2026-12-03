# repomix — карта репозитория

Упаковка репозиториев и удалённый MCP-адаптер Ventry. Карта охватывает основные точки входа ветки `main`.

## Где искать по задаче

| Задача | С чего начать |
|---|---|
| Упаковка репозитория | [packager.ts](src/core/packager.ts) → [output/](src/core/output) → [core/](tests/core) |
| CLI и MCP | [cli/](src/cli) → [mcp/](src/mcp) → [mcp/](tests/mcp) |
| Удалённый адаптер Ventry | [README.md](deploy/chatgpt-mcp/README.md) → [server.mjs](deploy/chatgpt-mcp/server.mjs) → [test.mjs](deploy/chatgpt-mcp/test.mjs) |

## Дерево ключевых файлов

- [.github/workflows/](.github/workflows)
- [CLAUDE.md](CLAUDE.md)
- [deploy/chatgpt-mcp/](deploy/chatgpt-mcp)
  - [README.md](deploy/chatgpt-mcp/README.md)
  - [server.mjs](deploy/chatgpt-mcp/server.mjs)
  - [test.mjs](deploy/chatgpt-mcp/test.mjs)
- [README.md](README.md)
- [src/](src)
  - [cli/](src/cli)
  - [core/](src/core)
    - [output/](src/core/output)
    - [packager.ts](src/core/packager.ts)
  - [mcp/](src/mcp)
- [tests/](tests)
  - [core/](tests/core)
  - [mcp/](tests/mcp)

## Как продолжить работу

Чтобы посмотреть остальные отслеживаемые файлы выбранной части проекта, выполните из корня:

```sh
git ls-files -- src/core
```

Структура сверена с коммитом `870abcaba863`. Чтобы найти добавленные, перенесённые и удалённые файлы после этой ревизии:

```sh
git diff --name-status --diff-filter=ADR -M 870abcaba863 HEAD
```

При переносе указанного файла или появлении нового основного модуля обновите его маршрут в карте вместе с изменением.
