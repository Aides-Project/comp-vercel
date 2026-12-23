# Vercel for Aides

Read a selected project's identity and domain verification. **Live access is unavailable.** The host has no approved Vercel OAuth registration and refuses manual credentials. Never paste a token into Aides. See the [Vercel API Terms](https://vercel.com/legal/api-terms) before considering registration, data use or distribution.

## Scope and retention

In a disposable test host with a synthetic grant, enable this installation in one Area and bind its connector to a single selected account and project. A selector pairs an account or team ID and a project ID, such as `team_A/prj_Example`. Use the personal ID only for an individually owned project. Use the actual team ID for team projects. Names never authorize access. Bind another account separately. Stop on ambiguity or revocation.

- `project` requires `project.read`. Check the returned selector against the selection.
- `domains` adds `domains.read`. Each page has at most 20 names. Use only the returned next cursor within that selection. Stop on a repeated cursor or a scope change.

All service requests go through the host to https://api.vercel.com. No custom origin, scripts, mutations or package storage. Revoking a binding or removing this component does not delete Vercel data, saved reports, chat history or host audit records. There is no dataset to migrate. Preserve the previous installation on failed upgrade and recheck grants before restoring it.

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

## Deployment checks

- `deployments` adds `deployments.read`. Select all environments, Production or Preview and a rolling 1, 7 or 30 days in UTC. Filter failures with `ERROR`. Keep cancellations and custom or unknown environments distinct. A READY build does not prove live traffic.
- `events` adds `events.read`. For a chosen deployment ID only, request up to 20 recent [build events](https://vercel.com/docs/rest-api/deployments/get-deployment-events). The host checks membership first and classifies events. It discards free text and commands. Withheld or absent diagnostics cannot establish a cause.
- `refresh` requires the project and deployment scopes and an explicit host network rule. The host retains the last successful seven-day snapshot, at most 20 entries. Check its age after a failure. No event reads or writes run in the background.

Missing build duration or commit metadata means unknown. Compare GitHub only by repository and full commit with the user's separate authorization. Under partial coverage, state the observed scope and page limit. A restricted, offline, unavailable or rate-limited response is not an empty history. Wait at least the returned retry interval. Recheck selection and grants before retrying an interrupted read.
