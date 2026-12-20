# Network & firewall

🇬🇧 English | 🇫🇷 [Français](network.fr.md)

Managing Windows firewall rules to allow connections to the server.

## Why configure the firewall?

By default, Windows blocks inbound connections to the game server (`PalServer.exe`, `valheim_server.exe`…). Without a firewall rule:

- Players **cannot join** your server from outside
- On Palworld, the REST API and RCON are unreachable even from the local network

Nexum creates targeted `netsh` rules for the ports in use.

## Permissions

Nexum runs without administrator rights. When you add or remove a rule, Windows asks you to confirm (UAC prompt): **one** confirmation per action, including **Apply all**. If you decline, nothing is changed.

> Custom rule names can only contain letters, digits, spaces and `- _ . ( ) :` (80 characters max).

## Standard rules

Each server has its own rules: their name contains the port, so that several servers of the same game on the same PC each have their own.

> Rules created by an older version of Nexum (`Valheim Server - Game`, `Palworld Server - RCON`… without the port) are still recognized for the server whose port they open. **Apply all** replaces them with the new ones, **Remove all** removes them.

### Palworld

The game port gets one rule per protocol:

| Rule         | Port (default) | Protocol  | Purpose            |
| ------------ | -------------- | --------- | ------------------ |
| **Game**     | 8211           | UDP + TCP | Player connections |
| **RCON**     | 25575          | TCP       | Admin console      |
| **REST API** | 8212           | TCP       | Local HTTP API     |

Ports are read from `PalWorldSettings.ini` (`PublicPort`, `RCONPort`, `RESTAPIPort`). In the Windows firewall, these rules are named `Palworld Server - Game UDP (8211)`, `Palworld Server - Game TCP (8211)`, `Palworld Server - RCON (25575)` and `Palworld Server - REST API (8212)`, with your server's ports. After changing a port, remove the old rule (Windows Firewall) and click **Apply all** again.

### Valheim

Two UDP rules:

| Rule                              | Port (default) | Protocol | Purpose            |
| --------------------------------- | -------------- | -------- | ------------------ |
| **Valheim Server - Game (2456)**  | 2456           | UDP      | Player connections |
| **Valheim Server - Query (2457)** | 2457           | UDP      | Steam query        |

The game port comes from **Configuration**, the query port is the game port + 1. After changing the port, remove the old rule (Windows Firewall) and click **Apply all** again. Forward the ports shown on the **Join the server** card on your router for players outside your network.

### Astroneer

A single UDP rule:

| Rule                               | Port (default) | Protocol | Purpose            |
| ---------------------------------- | -------------- | -------- | ------------------ |
| **Astroneer Server - Game (8777)** | 8777           | UDP      | Player connections |

The port comes from **Configuration** (`Engine.ini`). After changing it, remove the old rule (Windows Firewall) and click **Apply all** again. Forward this port on your router for players outside your network. The console port (`ConsolePort`) gets no rule: never expose it.

### RuneScape: Dragonwilds

Two UDP rules, with the port in their name so that several Dragonwilds servers on the same PC each have their own:

| Rule                                   | Port (default) | Protocol | Purpose            |
| -------------------------------------- | -------------- | -------- | ------------------ |
| **Dragonwilds Server - Game (7777)**   | 7777           | UDP      | Player connections |
| **Dragonwilds Server - Beacon (8888)** | 8888           | UDP      | Beacon             |

Ports come from **Configuration → Network**. After changing a port, remove the old rule (Windows Firewall) and apply the new one. Forward both ports on your router for players outside your network. More in [RuneScape: Dragonwilds](dragonwilds.md).

### Enshrouded

A single UDP rule, with the port in its name so that several Enshrouded servers on the same PC each have their own:

| Rule                                  | Port (default) | Protocol | Use                |
| ------------------------------------- | -------------- | -------- | ------------------ |
| **Enshrouded Server - Query (15637)** | 15637          | UDP      | Player connections |

The port comes from **Configuration → Network**. After changing it, remove the old rule (Windows Firewall) and apply the new one. Forward this port on your router for players outside your network. More in [Enshrouded](enshrouded.md).

### ARK: Survival Ascended

A single UDP rule for the game port, with the port in its name so that several ARK servers on the same PC each have their own:

| Rule                         | Port (default) | Protocol | Use                |
| ---------------------------- | -------------- | -------- | ------------------ |
| **ARK Server - Game (7777)** | 7777           | UDP      | Player connections |

The query port (UDP 27015) and the RCON port (TCP 27020) are not opened: players don't use them, and Nexum connects to RCON from this PC. Forward only the game port on your router. More in [ARK: Survival Ascended](ark.md).

### Arma Reforger

Two UDP rules, with the port in their name so that several Arma Reforger servers on the same PC each have their own:

| Rule                                     | Port (default) | Protocol | Use                          |
| ---------------------------------------- | -------------- | -------- | ---------------------------- |
| **Arma Reforger Server - Game (2001)**   | 2001           | UDP      | Player connections           |
| **Arma Reforger Server - Query (17777)** | 17777          | UDP      | Steam queries (server lists) |

Ports come from **Configuration → Network**. After changing a port, remove the old rule (Windows Firewall) and apply the new one. Forward only the game port on your router: players don't need the query port to join. More in [Arma Reforger](arma-reforger.md).

## Available actions

### Toggle an individual rule

Each rule has an **Enable** / **Disable** button. Enabling creates the rule in the Windows firewall; disabling removes it.

### Apply all / Remove all

- **Apply all**: creates all the standard rules of the game at once
- **Remove all**: removes the standard rules of the game (custom rules are kept)

### Custom rules

To expose other ports (mods, third-party services):

1. Enter a **name**, a **port**, and choose the **protocol** (TCP or UDP)
2. Click **Create**
3. The rule appears in the list with a delete button

> A custom rule keeps the name you gave it in the Windows firewall, which makes it easy to find.

## Rules that already exist

Your PC may already have rules for the server: added by hand, by another tool, or by the Windows prompt shown the first time a server starts. Nexum reads them without administrator rights.

### State of each port

| State            | Meaning                                                                                                            |
| ---------------- | ------------------------------------------------------------------------------------------------------------------ |
| **Active**       | Nexum's rule opens the port. A rule disabled in Windows shows as **Inactive**: click **Enable** to create it again |
| **Already open** | Another rule opens the port (hover to see which one): Nexum's rule isn't needed                                    |
| **Blocked**      | A rule blocks the server. It always wins, even if Nexum's rule is active: remove it                                |
| **Inactive**     | No rule opens the port to everyone on the networks this PC is connected to                                         |

### Keep or replace

The **Other rules on this PC** card lists the rules Nexum did not create that cover one of the server's ports or target its program.

- **Keep them**: nothing to do.
- **Replace them**: check the rules, then click **Replace with Nexum's rules**. Nexum shows the exact list, then creates its own rules and deletes the checked ones, with a single Windows confirmation. If its rules can't be created, nothing is deleted. On Palworld, the RCON and REST API rules are only created if those ports were already open.

These rules are never checked for you:

- a rule **also used by another server** in Nexum (a port range, for example): deleting it may close that server's ports;
- a rule that **blocks something without keeping players out**: a banned address, or RCON closed on purpose;
- the rule that **allows the server's program**, usually created by Windows. If you delete it, Windows may ask again the next time the server starts. Accept: declining creates a rule that blocks the server.

A rule marked **Manage in Windows** has an identifier Nexum can't use safely. Delete it in **Windows Defender Firewall with Advanced Security**.

### Other copies of the game

This section, closed by default, lists the rules for the same game in folders that aren't Nexum servers: old installations, or servers managed by another tool. Nothing is checked. **Select missing programs** checks the rules whose program no longer exists; a program on an unplugged drive doesn't count as missing.

## Exposing the server to the Internet

The Windows firewall alone isn't enough — you also need to:

1. **Set up port forwarding** on your router
   - Forward the game's UDP ports (shown on the Dashboard's **Join the server** card; `PublicPort` on Palworld) to your machine's local IP
   - Enabling UPnP can do this automatically
2. **Know your public IP**: click **Show my public IP** on the Dashboard's **Join the server** card
3. **Share**: `PUBLIC_IP:8211` on Palworld

> ⚠️ **Never** expose the RCON and REST API ports to the Internet. They are designed for LAN use only, and exposing them would let anyone manipulate your server.

## Verification

To test that the rules are active:

```powershell
netsh advfirewall firewall show rule name=all | findstr /C:"Server - "
```

You should see the standard rules created by Nexum (`<Game> Server - …`). Custom rules keep the name you gave them.
