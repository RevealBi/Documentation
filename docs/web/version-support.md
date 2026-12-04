# Version Support

Bug fixes and improvements ship only in the latest release of the Reveal SDK. Fixes are not backported to earlier versions unless the issue is critical. To get a fix, upgrade to the release that contains it or a later one.

## Which Version Is the Latest

The Reveal SDK packages are released in groups, and each group has its own version numbers. The same version number in two groups doesn't mean the same release.

| Packages | Version numbers |
| :--- | :--- |
| `reveal-sdk` (npm), `Reveal.Sdk.AspNetCore` and the `Reveal.Sdk.Data.*` connector packages (NuGet) | Shared. These packages are released together with the same version. |
| `reveal-sdk-node` (npm) | Its own |
| `io.revealbi:reveal-sdk-servlet` (Maven) | Its own |

If your server uses the Node.js or Java SDK, check two versions: the latest version of your server package, and the latest `reveal-sdk` for the client.

## Preview Releases

Versions with a `-preview` suffix let you try features before they are released. They are not supported in production.

## Before You Report a Bug on an Earlier Version

1. Check the [release notes](https://help.revealbi.io/web/release-notes/) for a fix in a later version.
2. Try to reproduce the bug on the latest release.

If the bug doesn't reproduce on the latest release, upgrade to get the fix. If it does, [report it](https://github.com/RevealBi/Reveal.Sdk/issues/new?template=bug_report.yml) and include the version you tested.

## Support Terms

The terms of your support agreement are in the [Reveal Support Policies](https://www.revealbi.io/support-policies/).
