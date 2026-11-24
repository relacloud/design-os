# npm trusted publishing

The package release workflow is `.github/workflows/publish.yml`. It uses GitHub Actions OIDC and does not require an npm access token after the initial package bootstrap.

## One-time bootstrap

All `@designos/*` packages are currently unpublished. npm requires a package to exist before a trusted-publisher relationship can be configured, so the first version must be published once with an authenticated npm session. Use the temporary `.github/workflows/bootstrap-publish.yml` workflow with a granular token that has publish access and 2FA bypass. Store it only as the repository Actions secret `NPM_TOKEN`; never commit the credential or expose it in logs.

After the initial versions exist on npm, delete the bootstrap workflow and `NPM_TOKEN` secret, then configure the trusted publisher for every package:

- Provider: GitHub Actions
- Organization or user: `relacloud`
- Repository: `design-os`
- Workflow filename: `publish.yml`
- Environment name: `npm-publish`
- Allow direct `npm publish`

## Ongoing releases

The GitHub environment `npm-publish` should require approval from a package maintainer. The workflow is manually dispatched, builds and tests all packages, and then runs `pnpm changeset publish`. npm's OIDC trusted publishing supplies short-lived credentials and provenance; no `NPM_TOKEN` or `NODE_AUTH_TOKEN` secret is used.

For each subsequent release, create a Changeset describing the packages to release, run the versioning step in a release PR, merge it to `main`, and manually dispatch the publish workflow after reviewing the build and test results.
