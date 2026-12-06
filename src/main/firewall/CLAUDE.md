# Pare-feu et droits administrateur

- L'exe tourne **sans droits admin** (`requestedExecutionLevel: asInvoker`, `electron-builder.yml`) : SmartScreen + UAC à chaque lancement faisaient fuir les nouveaux utilisateurs. Seul le pare-feu (`netsh advfirewall`) en a besoin.
- `FirewallManager.runNetsh(cmds)` : déjà admin → exécution directe ; sinon **tout le lot** passe par un seul `Start-Process cmd.exe -Verb RunAs` (PowerShell `-EncodedCommand`, pour ne pas imbriquer les guillemets) → **une seule invite UAC** par action, « Tout appliquer » compris. La sortie d'un processus élevé n'est pas récupérable : `apply()` vérifie le résultat ensuite (`ruleExists()` / `checkNamedRules()`). Codes `FW_ERROR` (`UAC_CANCELLED`, `INVALID_RULE`, `NOT_APPLIED`) traduits par `firewallErrorMessage()` côté renderer.
- ⚠️ **Injection** : les noms de règles finissent dans une commande exécutée en admin → `SAFE_NAME` (lettres, chiffres, espace, `- _ . ( ) :`, 80 max) + port entier 1-65535 + protocole TCP/UDP, validés avant toute commande. Ne jamais assouplir sans échapper pour cmd.exe.
- `netsh` répond dans la langue de Windows : ne jamais tester son texte de sortie, `ruleExists()` s'appuie sur le code de sortie.
- `electron-store` est ESM pur : `await import()` (exemple dans `FirewallManager.ts`).

## Règles

- Opérations groupées : IPC `firewall:applyNamedRules` / `firewall:removeNamedRules`. Ne jamais boucler sur `applyNamedRules` en parallèle (une invite UAC par appel).
- Une règle seule passe aussi par `applyNamedRules([rule])` / `removeNamedRules([rule])`, pour tous les jeux, Palworld compris (`usePalworldFirewall`). Il n'y a plus d'IPC par clé (`game` / `rcon`…) ni de chemin propre à Palworld.
- **Le port dans le nom de chaque règle d'un jeu** (`Valheim Server - Game (2456)`) : `ruleExists` ne vérifie que le nom, deux serveurs du même jeu se partageaient donc une règle à nom fixe (la 2e s'affichait active, port fermé).
- ⚠️ **Anciennes règles sans port** (Palworld, Valheim, Astroneer) : `FirewallNamedRule.legacyName`. `checkNamedRules` ne la compte que si elle ouvre **ce** port, lu par PowerShell (`legacyRule.ts`, `Get-NetFirewallPortFilter`, un seul PowerShell pour le lot, ~2 à 4 s) parce que `netsh … show rule` n'a pas de filtre de port et répond dans la langue de Windows. PowerShell n'est lancé que si une règle à l'ancien nom existe. Application et suppression retirent l'ancienne règle par `delete rule … protocol=X localport=<port>` : celle d'un autre serveur (autre port) reste. Ne pas supprimer une ancienne règle par son seul nom.
- Règles perso : liste dans le store `firewall`, fonctions pures dans `customRules.ts`. Import des réglages (`mergeImportedRules`) : une règle locale de même nom et protocole n'est jamais modifiée ; avec un autre port, celle du fichier est ignorée (ni enregistrée ni appliquée), sinon Windows ouvrait un port que la page Réseau n'affichait pas.
- Renderer : `components/firewall/useNamedRulesFirewall.ts` partagé (les hooks des jeux ne font que lister leurs règles). `useNamedRulesFirewall(rules, ready)` ne vérifie rien tant que `ready` est faux (sinon 1re vérification sur les ports par défaut).
