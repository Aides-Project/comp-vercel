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
