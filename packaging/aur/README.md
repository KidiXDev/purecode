# AUR packaging

This directory contains local recipes for `purecode-bin` and `purecode-nightly-bin`. Both
repackage the official x86_64 and ARM64 AppImages from GitHub Releases.

## Local validation

Run `packaging/aur/scripts/release.sh` on Arch Linux with `RELEASE_TAG` set to the GitHub release
tag. The script selects the stable or nightly package, updates both architectures' asset names
and checksums, builds for the host architecture, and regenerates `.SRCINFO`.

To validate a release on Arch Linux:

```bash
sudo pacman -Syu --needed base-devel github-cli jq namcap
GH_TOKEN=$(gh auth token) RELEASE_TAG=v0.1.7 \
  packaging/aur/scripts/release.sh
```
