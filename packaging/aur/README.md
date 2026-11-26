# AUR packaging

This directory maintains the [`purecode-bin`](https://aur.archlinux.org/packages/purecode-bin) and
[`purecode-nightly-bin`](https://aur.archlinux.org/packages/purecode-nightly-bin) packages. Both
repackage the official x86_64 and ARM64 AppImages from GitHub Releases.

## Publishing

Run `packaging/aur/scripts/release.sh` on Arch Linux with `RELEASE_TAG` set to the GitHub release
tag. The script selects the stable or nightly package, updates both architectures' asset names
and checksums, builds for the host architecture, and regenerates `.SRCINFO`. Set
`AUR_SSH_PRIVATE_KEY` to publish the result.

To validate a release on Arch Linux:

```bash
sudo pacman -Syu --needed base-devel github-cli jq namcap
GH_TOKEN=$(gh auth token) RELEASE_TAG=v0.1.7 \
  packaging/aur/scripts/release.sh
```
