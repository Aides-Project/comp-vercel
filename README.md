# Vercel for Aides

## Overview

Use Vercel in Aides to review a project's deployments and investigate a failed build.
**Live access is disabled pending Vercel API approval.** The official catalog
contains version 1.0.0. You can explore the examples with synthetic data.

This branch describes the next revision. It limits checks to a team project
and replaces the domain list in 1.0.0 with a check for one selected domain.

## Features

- Verify the selected project and check whether Vercel has verified a domain.
- Review up to 20 deployments per page. Choose All, Production or Preview
  and a rolling UTC window of 24 hours, 7 days or 30 days.
- Select **Failures** for builds in the `ERROR` state. Canceled builds have
  a separate state. Custom and unknown environments remain distinct.
- Inspect up to 20 classified [build events](https://vercel.com/docs/rest-api/deployments/get-deployment-events)
  for one deployment. The host discards free text and commands. Withheld
  or missing events leave the cause unknown.

Neither a verified domain nor a `READY` build confirms that traffic is reaching
a deployment. The component cannot deploy code or change project settings.

### Chat preview in 1.1.0

In an isolated test workspace, ask “Which builds failed this week?” for a
single synthetic project. The read-only list uses an authorized deployment
result from this turn. It shows the project and environment, build status,
deployment ID and creation time in UTC. **These examples use synthetic data.**
The list does not fetch build events or enable live Chat access. Open the
bound View to check the project. After expiry or revocation, the preview
cannot refresh itself. A missing result does not mean there were no failures.

## Getting started

1. Install Vercel from the signed Aides catalog and add it to an Area.
2. Check Vercel in **Settings → Accounts**. If the host has no approved
   registration, stop here. Never enter a personal token, shared secret or
   custom endpoint.
3. Once approved, sign in through Vercel. The host verifies your identity.
   Bind one connection to one team and project in the current Area. For a
   domain check in the next revision, include the exact domain in the binding.
4. Open **Vercel deployments**, enter the entire bound value and select
   **Check project**. Verify the result before reading deployments.
   Stop if the identity changes, the selection is ambiguous or access is revoked.

## Examples

Try these checks in a disposable workspace with synthetic data.

- **Investigate a production failure.** With `team_A/prj_Example` selected,
  choose **Production**, **7 days** and **Failures**, then **Read deployments**.
  Copy one returned deployment ID into **Build diagnosis** and choose
  **Read classified events**. In the sample data, `dpl_Error` is the failed
  production build and `dpl_Ready` is a successful preview.
- **Check one domain in the next revision.** Select a separate binding for
  `team_A/prj_Example/sample.test`. Enter the full value and choose
  **Check verification**. The result gives verification status for that domain
  only. It contains no DNS records or challenge text.

Only deployment results in this revision support pagination. Use the returned
next cursor with the same binding and filters. Clear it for a new query and
stop if a cursor repeats. Report the scope and page limit for partial results.
Only an explicit empty result means no matches. If offline, restricted or
unavailable, recheck connectivity, selection and permissions before retrying.
For rate limits, wait at least the returned retry interval.

## Requirements

For the 1.1.0 candidate use Aides 0.8.3 or later clients and servers with the required
host v1 service support. Live reads require a reviewed Vercel OAuth
registration, a team account with access to the project and an approved
interactive View. Signing in again cannot enable an unapproved service.
See the [Vercel API Terms](https://vercel.com/legal/api-terms) before
considering registration, data use or distribution.

For the new team binding, the suffix of each team and project ID must contain
1–96 ASCII letters or digits. The optional domain uses lowercase ASCII DNS
labels and at most 253 bytes. Exclude wildcards, URLs, ports and trailing
dots. The entire selection can use up to 456 bytes. Use the exact team and
project IDs. A name, personal ID or another team's project cannot replace them.

## Permissions

Signing in grants no project access. The host checks team membership and
project ownership for each request to `https://api.vercel.com`. Grant each
additional permission on both the connection and the binding.

- Start with `project.read` to verify the selected project.
- Add `domains.read` and explicitly bind one domain for a verification check
  in the next revision. Existing project access cannot grant domain access.
- Add `deployments.read` to review builds. Diagnostics require both
  `deployments.read` and `events.read` and a specific deployment ID.
- Compare with GitHub only with separate authorization, using the repository
  and full commit. Missing commit details or durations are unknown.

Choose a new binding for another resource. Live reads from Chat, the Widget
and background rules are disabled. The component has no scripts, custom
origins or local dataset. Disconnect in **Accounts** and check the remote
revocation result. Revoking a binding or removing Vercel preserves Vercel
data, saved reports, chat history and host audit records.

## Development

Use Node.js 24.12 or later with a reviewed checkout of [components](https://github.com/Aides-Project/components) and read [AGENTS.md](AGENTS.md). The two reusable workflows share a full commit pin. Test host v1 only with compatible Aides 0.8.3 or newer clients and servers.

~~~sh
export AIDES_COMPONENT_CLI="$PWD/../components/cli/index.mts"
for check in inspect validate locales test
do
  node "$AIDES_COMPONENT_CLI" "$check" component || exit 1
done
for suite in test/fixtures/contracts*.json
do
  node "$AIDES_COMPONENT_CLI" test component "$suite" || exit 1
done
node --test test/*.test.mjs
node "$AIDES_COMPONENT_CLI" package component dist
node "$AIDES_COMPONENT_CLI" verify dist/*.zip dist/*.sha256
~~~

Test only in isolation using synthetic accounts. Before any authorized release, review the provider agreement and registered scopes, repeat the checks on a clean checkout and verify the ZIP and its digest. Production installations require the signed official catalog. GitHub Releases record version history only. Keep the previous installation
if an upgrade fails and recheck grants before restoring it. There is no
dataset to migrate.

### Isolated checks

Check that a second account or Area inherits no access. The Widget queries the
latest deployment and latest failure independently over seven days. The Chat
Skill uses synthetic failure examples. The fixture for `refresh` requires an
explicit test network rule for a bounded snapshot. These declarations do not
authorize live traffic, model access or background processing.

### Native preview

With an isolated debug executable in `AIDES_DESKTOP`, repeat for normal, empty, denied and error states. English is the default and final fallback. Add optional locales under component/locales without changing operation values or permissions.

~~~sh
node "$AIDES_COMPONENT_CLI" preview component views/panel.json normal - en
node "$AIDES_COMPONENT_CLI" preview component widgets/recent.json normal test/fixtures/recent.json zh-Hans
~~~

### 中文使用说明

Vercel API 尚未获准，真实连接保持禁用。仅登录无法获得业务权限。请在「设置 → 账户」查看可用状态，不要输入个人令牌、共享机密或自定义网址。下述单域名检查适用于开发版。获准启用后通过 Vercel 登录，在当前领域绑定一个团队项目，例如 `team_A/prj_Example`。项目读取会校验团队成员身份及项目归属。

查看域名验证状态需单独授权并绑定一个明确域名，例如 `team_A/prj_Example/sample.test`。每次查询都要沿用完整绑定值。旧项目授权不会自动获得域名权限。不能查询域名列表、翻页或读取 DNS 记录。部署查询另行授权，仅部署列表支持翻页。诊断还须取得事件权限并指定单条部署 ID。数据缺失、无权、断网和限流都不能按零处理。

1.1.0 候选版要求 Aides 0.8.3 或更高版本。在隔离测试工作区选定一个合成项目后，可询问“本周哪些构建失败了？”。聊天只读列表仅显示本轮获准结果中的项目与环境、构建状态、部署 ID 和 UTC 创建时间。预览注明为合成数据，不会读取构建事件。可打开同一绑定的组件页面核对项目。结果过期或撤权后不会自动重查。

真实查询仅限经批准的交互式组件页面。聊天、小组件与后台刷新仅供隔离合成测试。撤销授权后请停止查询，断开连接时核对平台撤销结果。卸载不会删除 Vercel 数据、已保存的报告、聊天或宿主审计记录。

## Contributing

Follow the [contribution guide](CONTRIBUTING.md) and [development checklist](AGENTS.md).
Include a synthetic regression case. Describe compatibility, permission changes
and the verified archive digest in your pull request. Keep generated archives
out of Git and record changes in the [changelog](CHANGELOG.md).

## License

[MIT](LICENSE). Retain the copyright and permission notice in copies.
