# npm trusted publishing

The package release workflow is `.github/workflows/publish.yml`. It uses GitHub Actions OIDC and does not require an npm access token.

Before the first release, configure the workflow as a trusted publisher for every `@designos/*` package on npmjs.com:

- Provider: GitHub Actions
- Organization or user: `relacloud`
- Repository: `design-os`
- Workflow filename: `publish.yml`
- Environment name: `npm-publish`
- Allow direct `npm publish`

The GitHub environment `npm-publish` should require approval from a package maintainer. The workflow is manually dispatched, builds and tests the package workspace, and then runs `pnpm changeset publish`. npm's OIDC trusted publishing supplies short-lived credentials and provenance; no `NPM_TOKEN` or `NODE_AUTH_TOKEN` secret is used.

For an initial release, create a Changeset describing the packages to release, run the versioning step locally or in a release PR, merge it to `main`, and then manually dispatch the publish workflow after reviewing the build and test results.
