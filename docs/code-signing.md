# Code signing policy and privacy

🇬🇧 English | 🇫🇷 [Français](code-signing.fr.md)

## Code signing policy

> **Status:** Windows binaries are currently **not signed**, so Windows SmartScreen may warn about them. Each release lists the SHA256 of its files and their VirusTotal analysis links, so you can check your download. Code signing is planned; this page will be updated when it is in place.

When signing is enabled, it will follow these rules:

- Only binaries built by this repository's GitHub Actions workflows (`.github/workflows/release.yml` for stable versions, `.github/workflows/beta.yml` for beta versions), from the source code of this repository, are signed.
- Every release will be approved manually before it is signed.
- Signed binaries will carry the product name (Nexum) and version in their file metadata.

### Team roles

| Role                     | Members                                       |
| ------------------------ | --------------------------------------------- |
| Committers and reviewers | [THEREALM00D](https://github.com/THEREALM00D) |
| Approvers                | [THEREALM00D](https://github.com/THEREALM00D) |

All accounts use multi-factor authentication on GitHub.

## Privacy

Nexum has **no telemetry, no analytics and no account**. It does not collect or send any personal data.

It only connects to the following services, to provide the feature named next to each:

| Service                                                                         | When                                                                                                                                                                                                            | Why                                                                                                                                                                                                                     |
| ------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GitHub (`github.com`)                                                           | At startup, and when you click "Check for updates"                                                                                                                                                              | Check for a new Nexum version. Downloading and installing it is always your choice.                                                                                                                                     |
| Steam (`steamcdn-a.akamaihd.net` and Steam servers, through SteamCMD)           | When you install or update SteamCMD or a game server, when a server starts and, if the Schedule page asks for it, every few hours while it runs (checks whether a game update is available)                     | Download SteamCMD and the dedicated server files.                                                                                                                                                                       |
| Thunderstore (`thunderstore.io`) and Hexium (`hexium.gg`)                       | When you open the Valheim Mods page, browse, install or update mods (including reinstalling the mods of a server imported from another PC), and when a Valheim server with mods starts (checks for mod updates) | List, download and check mods, and show their icons.                                                                                                                                                                    |
| Thunderstore (`thunderstore.io`)                                                | Only when you click **Share modpack** on the Valheim Mods page                                                                                                                                                  | Upload the list of the server's active mods and versions (with the server name as profile name) to get a profile code for Gale / r2modman. Nothing else is sent.                                                        |
| CurseForge (`api.curseforge.com`, `forgecdn.net`)                               | When you open the ARK Mods page, add a mod there, or use its **Browse CurseForge** tab                                                                                                                          | Show the name and logo of the mods in the list, check that an added mod ID exists, and search mods. Only mod IDs, or the search text, sort and category, are sent.                                                      |
| Arma Reforger Workshop (`reforger.armaplatform.com`, `ar-gcp-cdn.bistudio.com`) | When you open the Arma Reforger Mods page (and when the server's status changes while it is open), add a mod or pin a version there, or use its **Browse the Workshop** tab                                     | Show the name, image, versions, dependencies and scenarios of the mods in the list, check that an added mod or a pinned version exists, and search mods. Only mod IDs, or the search text, sort and category, are sent. |
| ipify (`api.ipify.org`)                                                         | Only when you click **Show my public IP** on the Dashboard                                                                                                                                                      | Get your public IP address so you can share it with friends. ipify sees your IP address, as with any web request; nothing else is sent.                                                                                 |

Connections to `127.0.0.1` (the Palworld REST API, the Odin-Eye plugin, the RCON of ARK and Arma Reforger) stay on your computer.

The game servers that Nexum starts are separate programs: their own network traffic is governed by each game's publisher. For example, an ARK server downloads its CurseForge mods itself when it starts, and an Arma Reforger server its Workshop mods.
