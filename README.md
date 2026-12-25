# Vercel for Aides

**Live access is disabled pending API approval.** Signing in alone grants no project access. A reviewed host registration, an official installation and an explicit binding are required. Never enter a personal token, shared secret or custom endpoint. See the [Vercel API Terms](https://vercel.com/legal/api-terms) before considering registration, data use or distribution.

## Scope and retention

1. Check Vercel in **Settings → Accounts**. If the host has no approved registration, stop. When enabled, use the Vercel sign-in flow. The host verifies the user. Never supply an account ID as proof of identity.
2. In one Area, bind one connection to one exact team and project, such as `team_A/prj_Example`. For domain checks select one domain explicitly, such as `team_A/prj_Example/sample.test`. Use the entire bound value in the View for every check. Never substitute a name, personal ID or another team's project.
3. Start with `project.read`. The host verifies team membership and project ownership on each request. For `domains`, additionally grant `domains.read` and use a binding with a domain. The response shows verification for that single domain. There is no domain list, cursor, DNS record or challenge text. Verification alone cannot confirm live traffic.
4. Use only approved operations in the interactive View. Live calls from Chat, the Widget and background rules are disabled. Signing in again cannot bypass missing API approval. Stop on ambiguity, identity change or revocation.

Team and project ID suffixes contain 1–96 ASCII letters or digits. The optional domain consists of lowercase ASCII DNS labels, with a maximum of 253 bytes. No wildcards, URLs, ports or trailing dots. The full selection is at most 456 bytes. Select a new binding for another resource. Never convert a previous project-wide scope into a domain grant. Older clients without the reviewed host route cannot perform live reads.

Service reads go through the host to https://api.vercel.com. No custom origin, scripts, mutations or package storage. Disconnect in Accounts and check the remote revocation result. Revoking a binding or removing this component does not delete Vercel data, saved reports, chat history or host audit records. There is no dataset to migrate. Preserve the previous installation on failed upgrade and recheck grants before restoring it.

## Development

Use Node.js 24.12 or later with a reviewed checkout of [components](https://github.com/Aides-Project/components) and read [AGENTS.md](AGENTS.md). The two reusable workflows share a full commit pin. Test host v1 only with compatible Aides 0.8.0 or newer clients and servers.

~~~sh
export AIDES_COMPONENT_CLI="$PWD/../components/cli/index.mts"
for check in inspect validate locales test
do
  node "$AIDES_COMPONENT_CLI" "$check" component || exit 1
done
node "$AIDES_COMPONENT_CLI" test component test/fixtures/contracts.json
node --test test/*.test.mjs
node "$AIDES_COMPONENT_CLI" package component dist
node "$AIDES_COMPONENT_CLI" verify dist/*.zip dist/*.sha256
~~~

Test only in isolation using synthetic accounts. Before any authorized release, review the provider agreement and registered scopes, repeat the checks on a clean checkout and verify the ZIP and its digest. Production installations require the signed official catalog.

## Optional deployment checks

Each additional capability requires host approval and separate permission on the connection and binding.

- `deployments` adds `deployments.read`. Select all environments, Production or Preview and a rolling 1, 7 or 30 days in UTC. Filter failures with `ERROR`. Keep cancellations and custom or unknown environments distinct. A READY build does not prove live traffic.
- `events` requires both `deployments.read` and `events.read`. For a chosen deployment ID only, request up to 20 recent [build events](https://vercel.com/docs/rest-api/deployments/get-deployment-events). The host checks membership first and classifies events. It discards free text and commands. Withheld or absent diagnostics cannot establish a cause.
- Only deployment results support pagination. Use the returned next cursor with the same binding and filters. Clear the cursor for a new query and stop on a repeated cursor.

Missing build duration or commit metadata means unknown. Compare GitHub only by repository and full commit with the user's separate authorization. Under partial coverage, state the observed scope and page limit. A restricted, offline, unavailable or rate-limited response is not an empty history. Wait at least the returned retry interval. Recheck selection and grants before retrying an interrupted read.

## Isolated examples

In a disposable workspace with synthetic fixtures, check the bound team project, select Production, seven days and Failures, then read the deployments. Use the exact ID of one listed deployment for a separate diagnosis. Check that selecting a second account or Area does not inherit access.

The Widget, Chat Skill and `refresh` declarations remain for compatibility with isolated host tests only. The Widget queries the latest deployment and latest failure independently over seven days. The Skill uses synthetic failure examples. The fixture refresh uses an explicit test network rule for a bounded snapshot. These declarations do not authorize live traffic, models or background processing.

### 中文使用说明

Vercel API 尚未获准，真实连接保持禁用。仅登录无法获得业务权限。请在「设置 → 账户」查看可用状态，不要输入个人令牌、共享机密或自定义网址。启用后通过 Vercel 登录，在当前领域绑定一个团队项目，例如 `team_A/prj_Example`。项目读取会校验团队成员身份及项目归属。

查看域名验证状态需单独授权并绑定一个明确域名，例如 `team_A/prj_Example/sample.test`。每次查询都要沿用完整绑定值。旧项目授权不会自动获得域名权限。不能查询域名列表、翻页或读取 DNS 记录。部署查询另行授权，仅部署列表支持翻页。诊断还须取得事件权限并指定单条部署 ID。数据缺失、无权、断网和限流都不能按零处理。

真实查询仅限经批准的交互式组件页面。聊天、小组件与后台刷新仅供隔离合成测试。撤销授权后请停止查询，断开连接时核对平台撤销结果。卸载不会删除 Vercel 数据、已保存的报告、聊天或宿主审计记录。

### Native preview

With an isolated debug executable in `AIDES_DESKTOP`, repeat for normal, empty, denied and error states. English is the default and final fallback. Add optional locales under component/locales without changing operation values or permissions.

~~~sh
node "$AIDES_COMPONENT_CLI" preview component views/panel.json normal - en
node "$AIDES_COMPONENT_CLI" preview component widgets/recent.json normal test/fixtures/recent.json zh-Hans
~~~
