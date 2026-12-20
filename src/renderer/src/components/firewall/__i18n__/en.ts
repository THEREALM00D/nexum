export default {
  existingRules: {
    title: "Other rules on this PC",
    intro:
      "Rules already in Windows that Nexum did not create. You can keep them: only replace them to manage everything from Nexum.",
    none: "No other rule concerns this server",
    blockedAlert:
      "A Windows rule blocks this server: players can't join it, even if Nexum's rule is active. Replace it below.",
    replace: "Replace with Nexum's rules",
    delete: "Delete selection",
    selectMissing: "Select missing programs",
    otherCopies: "Other copies of the game",
    otherCopiesHelp:
      "Rules for the same game in another folder, outside your Nexum servers: old installations or servers managed by another tool.",
    allPorts: "all ports",
    allPrograms: "all programs on this PC",
    ruleCount: "{{count}} rule",
    ruleCount_other: "{{count}} rules",
    rulesChanged:
      "The Windows rules changed in the meantime. The list was read again: check your selection.",
    tooManyRules: "Too many rules selected: 200 at most at a time.",
    scanFailed: "Can't read the Windows firewall rules.",
    state: {
      open: "Already open",
      openBy: 'Opened by the rule "{{name}}"',
      blocked: "Blocked",
      blockedBy: 'Blocked by the rule "{{name}}"',
    },
    chips: {
      allow: "Allows",
      block: "Blocks",
      blocksServer: "Blocks this server",
      disabled: "Disabled",
      missing: "Program not found",
      windowsOnly: "Manage in Windows",
      windowsOnlyHelp:
        'Nexum can\'t safely delete this rule: delete it in "Windows Defender Firewall with Advanced Security".',
      usedBy: "Also used by {{servers}}",
      profiles: "{{profiles}} network only",
      profilesHelp:
        "This rule doesn't apply to every network this PC is connected to.",
      limited: "Limited access",
      limitedHelp:
        "This rule only applies to some addresses, interfaces or users.",
    },
    profiles: {
      domain: "Domain",
      private: "Private",
      public: "Public",
    },
    dialog: {
      replaceTitle: "Replace the existing rules?",
      deleteTitle: "Delete these rules?",
      deleted: "Windows rules to delete",
      created: "Nexum rules to create",
      uac: "Windows will ask you to confirm once.",
      permanent: "This can't be undone.",
      otherServers:
        "Some rules are also used by {{servers}}. After deleting them, apply Nexum's rules on that server's Network page.",
      otherPorts: "Some rules also open other ports, which Nexum won't open.",
      windowsPrompt:
        "Windows may ask for permission again the next time the server starts: accept it. Declining creates a rule that blocks the server.",
      programsExist:
        "Some of these programs still exist: a server started from their folder may no longer be reachable.",
      cancel: "Cancel",
      confirmReplace: "Replace",
      confirmDelete: "Delete",
      replaced: "Rules replaced with Nexum's",
      deletedDone: "{{count}} rule deleted",
      deletedDone_other: "{{count}} rules deleted",
    },
  },
};
