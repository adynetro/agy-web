// Antigravity (agy) Web UI Application
class AgyApp {
  constructor() {
    this.conversations = [];
    this.activeConversationId = null;
    this.messages = [];
    this.models = [];
    this.channels = [];
    this.systemInfo = null;
    
    this.selectedModel = 'gemini-4-hydrogen-high';
    this.serverDefaultModel = 'gemini-4-hydrogen-high';
    this.selectedEffort = 'high';
    this.selectedMode = 'auto';
    this.selectedCwd = '';
    
    this.isGenerating = false;
    this.generatingSessions = new Set();
    this.selectedModel = localStorage.getItem('agy_model') || 'gemini-4-hydrogen-high';
    this.selectedEffort = localStorage.getItem('agy_effort') || 'high';
    this.selectedMode = localStorage.getItem('agy_mode') || 'auto';
    this.ws = null;
    this.currentAssistantMessage = null;
    this.autoScrollConsole = true;
    this.bannerTimerInterval = null;
    this.turnStartTime = null;

    // Model & Token Telemetry State
    this.telemetry = {
      modelName: 'Gemini 4 Hydrogen (High)',
      inputTokens: 0,
      outputTokens: 0,
      thinkingTokens: 0,
      cacheReadTokens: 0,
      totalTokens: 0,
      lastDuration: 0,
    };
    this.autoApprove = true;
    
    // DOM Elements
    this.dom = {
      sidebar: document.querySelector('.sidebar'),
      btnSidebarToggle: document.getElementById('btn-sidebar-toggle'),
      btnSidebarClose: document.getElementById('btn-sidebar-close'),
      sidebarBackdrop: document.getElementById('sidebar-backdrop'),
      convList: document.getElementById('conv-list'),
      chatScroll: document.getElementById('chat-scroll'),
      chatInner: document.getElementById('chat-inner'),
      welcomeView: document.getElementById('welcome-view'),
      promptInput: document.getElementById('prompt-input'),
      btnSend: document.getElementById('btn-send'),
      btnAbort: document.getElementById('btn-abort'),
      btnNewChat: document.getElementById('btn-new-chat'),
      modelSelect: document.getElementById('settings-model') || document.getElementById('model-select'),
      effortSelect: document.getElementById('settings-effort') || document.getElementById('effort-select'),
      modeSelect: document.getElementById('settings-mode') || document.getElementById('mode-select'),
      cwdInput: document.getElementById('cwd-input'),
      convTitle: document.getElementById('conv-title'),
      discordPill: document.getElementById('discord-pill'),
      discordStatusText: document.getElementById('discord-status-text'),
      discordIndicator: document.getElementById('discord-indicator'),
      settingsDiscordDot: document.getElementById('settings-discord-dot'),
      btnChannels: document.getElementById('btn-channels'),
      btnSettings: document.getElementById('btn-settings'),
      btnSystem: document.getElementById('btn-system'),
      btnRefreshSystem: document.getElementById('btn-refresh-system'),
      btnThemeToggle: document.getElementById('btn-theme-toggle'),
      themeIcon: document.getElementById('theme-icon'),
      themeLabel: document.getElementById('theme-label'),
      welcomeGreeting: document.getElementById('welcome-greeting'),
      
      // System Resources Elements (CPU, RAM, Storage)
      meterCpuVal: document.getElementById('meter-cpu-val'),
      meterCpuBar: document.getElementById('meter-cpu-bar'),
      meterRamVal: document.getElementById('meter-ram-val'),
      meterRamBar: document.getElementById('meter-ram-bar'),
      meterDiskVal: document.getElementById('meter-disk-val'),
      meterDiskBar: document.getElementById('meter-disk-bar'),
      microCpuAscii: document.getElementById('micro-cpu-ascii'),
      microRamAscii: document.getElementById('micro-ram-ascii'),
      btnToggleQuota: document.getElementById('btn-toggle-quota'),
      btnToggleAutoApprove: document.getElementById('btn-toggle-autoapprove'),
      deckChipAutoApprove: document.getElementById('deck-chip-autoapprove'),
      deckChipStop: document.getElementById('deck-chip-stop'),
      deckChipBtw: document.getElementById('deck-chip-btw'),
      sidebarSessionCount: document.getElementById('sidebar-session-count'),
      headerCpuVal: document.getElementById('header-cpu-val'),
      headerRamVal: document.getElementById('header-ram-val'),
      headerDiskVal: document.getElementById('header-disk-val'),

      // Quota Elements
      meterQuotaVal: document.getElementById('meter-quota-val'),
      meterQuotaSubVal: document.getElementById('meter-quota-sub-val'),
      meterQuotaBar: document.getElementById('meter-quota-bar'),
      meterQuotaReset: document.getElementById('meter-quota-reset'),
      meterWeeklyQuotaVal: document.getElementById('meter-weekly-quota-val'),
      meterWeeklyQuotaBar: document.getElementById('meter-weekly-quota-bar'),
      headerQuotaVal: document.getElementById('header-quota-val'),
      headerQuotaPill: document.getElementById('header-quota-pill'),
      btnRefreshQuota: document.getElementById('btn-refresh-quota'),

      // Usage Tabs & Panels
      tabBtnSystem: document.getElementById('tab-btn-system'),
      tabBtnQuota: document.getElementById('tab-btn-quota'),
      tabBtnBoth: document.getElementById('tab-btn-both'),
      panelSystem: document.getElementById('panel-system'),
      panelQuota: document.getElementById('panel-quota'),

      // Token Usage Telemetry Elements
      meterInputVal: document.getElementById('meter-input-val'),
      meterInputBar: document.getElementById('meter-input-bar'),
      meterOutputVal: document.getElementById('meter-output-val'),
      meterOutputBar: document.getElementById('meter-output-bar'),
      meterThinkingVal: document.getElementById('meter-thinking-val'),
      meterThinkingBar: document.getElementById('meter-thinking-bar'),
      meterCacheVal: document.getElementById('meter-cache-val'),
      meterCacheBar: document.getElementById('meter-cache-bar'),
      telemetryTotalVal: document.getElementById('telemetry-total-val'),
      headerTokensVal: document.getElementById('header-tokens-val'),
      headerLatencyVal: document.getElementById('header-latency-val'),

      // Live Action Status Banner Elements
      liveCliBanner: document.getElementById('live-cli-banner'),
      liveBannerAction: document.getElementById('live-banner-action'),
      liveBannerTimer: document.getElementById('live-banner-timer'),

      // Live CLI Console Drawer Elements
      btnHeaderCli: document.getElementById('btn-header-cli'),
      btnHeaderCommands: document.getElementById('btn-header-commands'),
      slashCommandMenu: document.getElementById('slash-command-menu'),
      cliConsoleDrawer: document.getElementById('cli-console-drawer'),
      cliConsoleHeader: document.getElementById('cli-console-header'),
      cliTitleText: document.getElementById('cli-title-text'),
      cliConsoleBody: document.getElementById('cli-console-body'),
      cliLiveIndicator: document.getElementById('cli-live-indicator'),
      cliStepIndicator: document.getElementById('cli-step-indicator'),
      btnCliResume: document.getElementById('btn-cli-resume'),
      btnCliToggle: document.getElementById('btn-cli-toggle'),
      btnCliAutoscroll: document.getElementById('btn-cli-autoscroll'),
      btnCliCopy: document.getElementById('btn-cli-copy'),
      btnCliClear: document.getElementById('btn-cli-clear'),

      // Modals
      modalSettings: document.getElementById('modal-settings'),
      modalChannels: document.getElementById('modal-settings'),
      modalSystem: document.getElementById('modal-settings'),

      // Process Manager & Output Modals
      btnHeaderProcesses: document.getElementById('btn-header-processes'),
      processesCountBadge: document.getElementById('processes-count-badge'),
      modalProcesses: document.getElementById('modal-processes'),
      btnRefreshProcesses: document.getElementById('btn-refresh-processes'),
      procAutoRefreshToggle: document.getElementById('proc-auto-refresh-toggle'),
      processesList: document.getElementById('processes-list'),
      procStatTotal: document.getElementById('proc-stat-total'),
      procStatActive: document.getElementById('proc-stat-active'),

      modalProcessOutput: document.getElementById('modal-process-output'),
      procOutputTitle: document.getElementById('proc-output-title'),
      procOutputSubtitle: document.getElementById('proc-output-subtitle'),
      procOutputTerminal: document.getElementById('proc-output-terminal'),
      btnProcOutputSteer: document.getElementById('btn-proc-output-steer'),
      btnProcOutputAttach: document.getElementById('btn-proc-output-attach'),
      btnProcOutputStop: document.getElementById('btn-proc-output-stop'),

      // /btw Steering Elements
      btnBtw: document.getElementById('btn-btw'),
      btnBannerBtw: document.getElementById('btn-banner-btw'),
      modalQuickBtw: document.getElementById('modal-quick-btw'),
      btwModalInput: document.getElementById('btw-modal-input'),
      btwInterruptToggle: document.getElementById('btw-interrupt-toggle'),
      btnSubmitBtw: document.getElementById('btn-submit-btw'),

      // Cron & Scheduled Automation Elements
      btnHeaderCron: document.getElementById('btn-header-cron'),
      cronCountBadge: document.getElementById('cron-count-badge'),
      modalCron: document.getElementById('modal-cron'),
      btnNewCronJob: document.getElementById('btn-new-cron-job'),
      btnRefreshCron: document.getElementById('btn-refresh-cron'),
      cronTabBtnJobs: document.getElementById('tab-btn-cron-jobs'),
      cronTabBtnHistory: document.getElementById('tab-btn-cron-history'),
      cronTabCount: document.getElementById('cron-tab-count'),
      cronJobsList: document.getElementById('cron-jobs-list'),
      cronHistoryList: document.getElementById('cron-history-list'),
      cronFooterSummary: document.getElementById('cron-footer-summary'),

      // Cron Editor Modal Elements
      modalCronEditor: document.getElementById('modal-cron-editor'),
      cronEditorTitle: document.getElementById('cron-editor-title'),
      cronEditorSubtitle: document.getElementById('cron-editor-subtitle'),
      cronEditorForm: document.getElementById('cron-editor-form'),
      cronEditJobId: document.getElementById('cron-edit-job-id'),
      cronEditName: document.getElementById('cron-edit-name'),
      cronEditDesc: document.getElementById('cron-edit-desc'),
      cronEditExpr: document.getElementById('cron-edit-expr'),
      cronExprPreview: document.getElementById('cron-expr-preview'),
      cronPreviewDesc: document.getElementById('cron-preview-desc'),
      cronEditPrompt: document.getElementById('cron-edit-prompt'),
      btnCronTemplates: document.getElementById('btn-cron-templates'),
      cronTemplatesMenu: document.getElementById('cron-templates-menu'),
      cronEditModel: document.getElementById('cron-edit-model'),
      cronEditMode: document.getElementById('cron-edit-mode'),
      cronEditTarget: document.getElementById('cron-edit-target'),
      cronEditTimeout: document.getElementById('cron-edit-timeout'),
      cronTargetConvGroup: document.getElementById('cron-target-conv-group'),
      cronEditTargetConv: document.getElementById('cron-edit-target-conv'),
      cronNotifyWeb: document.getElementById('cron-notify-web'),
      cronNotifyTelegram: document.getElementById('cron-notify-telegram'),
      cronNotifyDiscord: document.getElementById('cron-notify-discord'),
      cronEditEnabled: document.getElementById('cron-edit-enabled'),
      btnCloseCronEditor: document.getElementById('btn-close-cron-editor'),
      btnCancelCronEdit: document.getElementById('btn-cancel-cron-edit'),
      btnSaveCronJob: document.getElementById('btn-save-cron-job'),
    };

    this.processes = [];
    this.activeViewingPid = null;
    this.activeSteeringConvId = null;

    // Cron & Automation State
    this.cronJobs = [];
    this.cronRuns = [];
    this.activeCronTab = 'cron-tab-jobs';
    this.cronValidateDebounce = null;

    // Resilient WebSocket & Terminal Resume State
    this.reconnectTimer = null;
    this.reconnectAttempts = 0;
    this.isWsConnected = false;
    this.lastTerminalSeq = 0;

    this.branding = null;
    this.currentTheme = 'dark';
    this.slashMenuVisible = false;
    this.slashSelectedIndex = 0;
    this.filteredSlashCommands = [];
    this.slashCommands = [
      { cmd: '/processes', icon: '⚡', desc: 'Open Active Processes & Output Monitor', badge: 'Panel', type: 'action' },
      { cmd: '/terminal', icon: '💻', desc: 'Toggle Follow Terminal (Live CLI Logs)', badge: 'Panel', type: 'action' },
      { cmd: '/cron', icon: '⏰', desc: 'Open Scheduled Cron Jobs & Run History', badge: 'Panel', type: 'action' },
      { cmd: '/settings', icon: '⚙️', desc: 'Open General Settings & Model Selection', badge: 'Modal', type: 'action' },
      { cmd: '/channels', icon: '📡', desc: 'Configure Discord, Telegram, WhatsApp & Webhooks', badge: 'Modal', type: 'action' },
      { cmd: '/system', icon: '🖥️', desc: 'Inspect Host Hardware, CPU, RAM & Storage', badge: 'Modal', type: 'action' },
      { cmd: '/jarvis', icon: '🎙️', desc: 'Toggle J.A.R.V.I.S. Holographic Voice Mode', badge: 'Voice', type: 'action' },
      { cmd: '/voice', icon: '🔊', desc: 'Toggle Automatic TTS Voice Responses', badge: 'Audio', type: 'action' },
      { cmd: '/theme', icon: '🌓', desc: 'Switch between Dark Obsidian and Light Theme', badge: 'UI', type: 'action' },
      { cmd: '/autoapprove', icon: '🛡️', desc: 'Toggle Auto-Approve Tool Permissions', badge: 'Safety', type: 'action' },
      { cmd: '/new', icon: '✨', desc: 'Start a New Conversation Session', badge: 'Session', type: 'action' },
      { cmd: '/abort', icon: '■', desc: 'Abort Currently Executing Turn', badge: 'Control', type: 'action' },
      { cmd: '/btw', icon: '⚡', desc: 'Steer active running agent with a hint (/btw <hint>)', badge: 'Steer', type: 'insert' },
      { cmd: '/plan', icon: '🗺️', desc: 'Start a step-by-step planning prompt (/plan <task>)', badge: 'Prompt', type: 'insert' },
      { cmd: '/goal', icon: '🎯', desc: 'Run autonomous goal-oriented execution (/goal <task>)', badge: 'Prompt', type: 'insert' },
      { cmd: '/boost', icon: '🚀', desc: 'Deep reasoning and rigorous verification (/boost <task>)', badge: 'Prompt', type: 'insert' },
      { cmd: '/diff', icon: '🧾', desc: 'Inspect git diff and uncommitted workspace changes', badge: 'Prompt', type: 'action' },
      { cmd: '/undo', icon: '↩️', desc: 'Revert the last file edits in workspace', badge: 'Prompt', type: 'action' },
    ];
    this.init();
  }

  async init() {
    this.initTheme();
    this.updateGreeting();
    this.bindEvents();
    this.setupMarkdown();
    if (window.JarvisVoiceOverlay) {
      this.jarvis = new JarvisVoiceOverlay(this);
    }
    await this.fetchBranding();
    await this.fetchInitialSettings();
    await this.fetchModels();
    await this.fetchChannels();
    await this.fetchConversations();
    await this.fetchSystemMetrics();
    await this.fetchQuotaMetrics();
    await this.fetchProcesses();
    await this.fetchCronJobs();
    this.updateModelTelemetryUI();

    // Auto-enter most recent session or previously active session, scrolled to bottom!
    try {
      const savedConvId = localStorage.getItem('agy_active_conv_id');
      if (savedConvId && this.conversations.some(c => c.id === savedConvId)) {
        await this.loadConversation(savedConvId);
      } else if (this.conversations.length > 0 && !this.activeConversationId) {
        await this.loadConversation(this.conversations[0].id);
      }
    } catch (e) {
      console.warn('Error restoring active conversation:', e);
    }

    this.connectWebSocket(this.activeConversationId);
    
    // Auto-poll channels status every 20s (paused when tab is in background)
    setInterval(() => {
      if (document.hidden) return;
      this.fetchChannels();
    }, 20000);
    // Auto-poll system status every 8s (paused when tab is in background)
    setInterval(() => {
      if (document.hidden) return;
      this.fetchSystemMetrics();
    }, 8000);
    // Auto-poll quota limits every 60s (paused when tab is in background)
    setInterval(() => {
      if (document.hidden) return;
      this.fetchQuotaMetrics();
    }, 60000);
    // Auto-poll processes every 5s (paused when tab is in background)
    setInterval(() => {
      if (document.hidden) return;
      this.fetchProcesses();
      if (this.activeViewingPid && this.dom.modalProcessOutput && this.dom.modalProcessOutput.style.display === 'flex') {
        this.refreshProcessOutput(this.activeViewingPid);
      }
      if (!this.isGenerating && this.dom.cliConsoleDrawer && !this.dom.cliConsoleDrawer.classList.contains('collapsed') && this.processes.length > 0) {
        this.followActiveProcessOutput();
      }
    }, 5000);
    // Auto-poll cron status every 30s (paused when tab is in background)
    setInterval(() => {
      if (document.hidden) return;
      this.fetchCronJobs();
      if (this.dom.modalCron && this.dom.modalCron.style.display === 'flex' && this.activeCronTab === 'cron-tab-history') {
        this.fetchCronRuns();
      }
    }, 30000);
  }

  initTheme() {
    const saved = localStorage.getItem('agy_theme');
    const prefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
    const theme = saved || (prefersLight ? 'light' : 'dark');
    this.setTheme(theme);
  }

  setTheme(theme) {
    this.currentTheme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('agy_theme', theme);
    const themeColorMeta = document.getElementById('theme-color-meta');
    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', theme === 'light' ? '#f8f9fc' : '#0d0e12');
    }
    if (this.dom.themeIcon) {
      this.dom.themeIcon.textContent = theme === 'light' ? '🌙' : '☀️';
    }
    if (this.dom.themeLabel) {
      this.dom.themeLabel.textContent = theme === 'light' ? 'Dark' : 'Light';
    }
    if (this.dom.btnThemeToggle) {
      this.dom.btnThemeToggle.title = theme === 'light' ? 'Switch to Dark Theme (🌙)' : 'Switch to Light Theme (☀️)';
    }
  }

  toggleTheme() {
    const next = this.currentTheme === 'light' ? 'dark' : 'light';
    this.setTheme(next);
  }

  openSidebar() {
    if (this.dom.sidebar) this.dom.sidebar.classList.add('open');
    if (this.dom.sidebarBackdrop) this.dom.sidebarBackdrop.classList.add('active');
  }

  closeSidebar() {
    if (this.dom.sidebar) this.dom.sidebar.classList.remove('open');
    if (this.dom.sidebarBackdrop) this.dom.sidebarBackdrop.classList.remove('active');
  }

  toggleSidebar() {
    if (!this.dom.sidebar) return;
    if (this.dom.sidebar.classList.contains('open')) {
      this.closeSidebar();
    } else {
      this.openSidebar();
    }
  }

  updateGreeting() {
    if (!this.dom.welcomeGreeting) return;
    const hour = new Date().getHours();
    let greeting = 'Good evening';
    if (hour >= 5 && hour < 12) {
      greeting = 'Good morning';
    } else if (hour >= 12 && hour < 18) {
      greeting = 'Good afternoon';
    }
    this.dom.welcomeGreeting.textContent = greeting;
  }

  setupMarkdown() {
    if (window.marked) {
      marked.setOptions({
        breaks: true,
        gfm: true,
        highlight: function(code, lang) {
          if (window.hljs) {
            const language = hljs.getLanguage(lang) ? lang : 'plaintext';
            return hljs.highlight(code, { language }).value;
          }
          return code;
        }
      });
    }
  }

  bindEvents() {
    // Keyboard handling & interactive /command palette in prompt input
    this.dom.promptInput.addEventListener('keydown', (e) => {
      if (this.slashMenuVisible && this.filteredSlashCommands.length > 0) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          this.slashSelectedIndex = (this.slashSelectedIndex + 1) % this.filteredSlashCommands.length;
          this.renderSlashCommandMenu();
          return;
        }
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          this.slashSelectedIndex = (this.slashSelectedIndex - 1 + this.filteredSlashCommands.length) % this.filteredSlashCommands.length;
          this.renderSlashCommandMenu();
          return;
        }
        if (e.key === 'Tab' || (e.key === 'Enter' && !e.shiftKey)) {
          e.preventDefault();
          const chosen = this.filteredSlashCommands[this.slashSelectedIndex];
          if (chosen) {
            this.selectSlashCommand(chosen);
          }
          return;
        }
        if (e.key === 'Escape') {
          e.preventDefault();
          this.hideSlashMenu();
          return;
        }
      }

      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        this.sendMessage();
      }
    });

    // Auto-resize input & interactive /command menu filtering
    this.dom.promptInput.addEventListener('input', () => {
      this.dom.promptInput.style.height = 'auto';
      this.dom.promptInput.style.height = Math.min(180, Math.max(24, this.dom.promptInput.scrollHeight)) + 'px';
      this.updateSlashMenuFromInput();
    });

    if (this.dom.btnHeaderCommands) {
      this.dom.btnHeaderCommands.addEventListener('click', (e) => {
        e.stopPropagation();
        if (this.slashMenuVisible) {
          this.hideSlashMenu();
        } else {
          this.openSlashMenu();
        }
      });
    }

    document.addEventListener('click', (e) => {
      if (!this.slashMenuVisible) return;
      const menu = this.dom.slashCommandMenu;
      const btn = this.dom.btnHeaderCommands;
      if (menu && !menu.contains(e.target) && e.target !== this.dom.promptInput && (!btn || !btn.contains(e.target))) {
        this.hideSlashMenu();
      }
    });

    this.dom.btnSend.addEventListener('click', () => this.sendMessage());
    this.dom.btnAbort.addEventListener('click', () => this.abortTurn());
    this.dom.btnNewChat.addEventListener('click', () => this.startNewChat());

    // Command Deck Quick Action Chips
    document.querySelectorAll('.deck-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        const cmd = chip.getAttribute('data-cmd');
        if (cmd === '/diff') {
          this.dom.promptInput.value = 'Show git diff and uncommitted changes across the workspace';
          this.sendMessage();
        } else if (cmd === '/undo') {
          this.dom.promptInput.value = 'Revert the last file edits made in this workspace';
          this.sendMessage();
        } else if (cmd === '/goal') {
          this.dom.promptInput.value = '/goal ';
          this.dom.promptInput.focus();
        } else if (cmd === '/plan') {
          this.dom.promptInput.value = '/plan ';
          this.dom.promptInput.focus();
        } else if (cmd === '/stop') {
          this.abortTurn();
        }
      });
    });

    if (this.dom.deckChipAutoApprove) {
      this.dom.deckChipAutoApprove.addEventListener('click', () => this.toggleAutoApprove());
    }
    if (this.dom.btnToggleAutoApprove) {
      this.dom.btnToggleAutoApprove.addEventListener('click', () => this.toggleAutoApprove());
    }
    if (this.dom.deckChipBtw) {
      this.dom.deckChipBtw.addEventListener('click', () => this.openQuickBtwModal());
    }
    if (this.dom.btnToggleQuota) {
      if (localStorage.getItem('agy_quota_panel_open') === 'true' && this.dom.panelQuota) {
        this.dom.panelQuota.style.display = 'flex';
      }
      this.dom.btnToggleQuota.addEventListener('click', () => {
        const p = this.dom.panelQuota;
        if (p) {
          const isClosed = p.style.display === 'none' || !p.style.display;
          p.style.display = isClosed ? 'flex' : 'none';
          localStorage.setItem('agy_quota_panel_open', isClosed ? 'true' : 'false');
        }
      });
    }

    // Process Manager Button
    if (this.dom.btnHeaderProcesses) {
      this.dom.btnHeaderProcesses.addEventListener('click', () => {
        if (this.dom.modalProcesses && this.dom.modalProcesses.style.display === 'flex') {
          this.closeProcessesModal();
        } else {
          this.openProcessesModal();
        }
      });
    }
    if (this.dom.btnRefreshProcesses) {
      this.dom.btnRefreshProcesses.addEventListener('click', () => this.fetchProcesses());
    }

    // /btw Steering Buttons
    if (this.dom.btnBtw) {
      this.dom.btnBtw.addEventListener('click', () => this.openQuickBtwModal());
    }
    if (this.dom.btnBannerBtw) {
      this.dom.btnBannerBtw.addEventListener('click', () => this.openQuickBtwModal());
    }
    if (this.dom.btnSubmitBtw) {
      this.dom.btnSubmitBtw.addEventListener('click', () => this.submitQuickBtw());
    }

    // Process Output Modal Buttons
    if (this.dom.btnProcOutputSteer) {
      this.dom.btnProcOutputSteer.addEventListener('click', () => {
        this.openQuickBtwModal(null, this.activeViewingPid);
      });
    }
    if (this.dom.btnProcOutputAttach) {
      this.dom.btnProcOutputAttach.addEventListener('click', () => {
        if (this.activeViewingPid) {
          const proc = this.processes.find(p => p.pid === this.activeViewingPid);
          if (proc && proc.conversation_id) {
            this.attachToConversation(proc.conversation_id);
            this.dom.modalProcessOutput.style.display = 'none';
          }
        }
      });
    }
    if (this.dom.btnProcOutputStop) {
      this.dom.btnProcOutputStop.addEventListener('click', async () => {
        if (this.activeViewingPid && confirm(`Stop process PID ${this.activeViewingPid}?`)) {
          await this.stopProcess(this.activeViewingPid);
          this.dom.modalProcessOutput.style.display = 'none';
        }
      });
    }

    if (this.dom.modelSelect) {
      this.dom.modelSelect.addEventListener('change', (e) => {
        this.selectedModel = e.target.value;
        localStorage.setItem('agy_model', this.selectedModel);
        this.telemetry.modelName = e.target.options[e.target.selectedIndex]?.text || e.target.value;
        this.updateModelTelemetryUI();
      });
    }

    if (this.dom.effortSelect) {
      this.dom.effortSelect.addEventListener('change', (e) => {
        this.selectedEffort = e.target.value;
        localStorage.setItem('agy_effort', this.selectedEffort);
      });
    }

    if (this.dom.modeSelect) {
      this.dom.modeSelect.addEventListener('change', (e) => {
        this.selectedMode = e.target.value;
        localStorage.setItem('agy_mode', this.selectedMode);
      });
    }

    if (this.dom.cwdInput) {
      this.dom.cwdInput.addEventListener('change', (e) => {
        this.selectedCwd = e.target.value.trim();
      });
    }

    // Quick suggestion cards
    document.querySelectorAll('.suggestion-card').forEach(card => {
      card.addEventListener('click', () => {
        const prompt = card.getAttribute('data-prompt');
        if (prompt) {
          this.dom.promptInput.value = prompt;
          this.sendMessage();
        }
      });
    });

    // Theme toggle button
    if (this.dom.btnThemeToggle) {
      this.dom.btnThemeToggle.addEventListener('click', () => this.toggleTheme());
    }

    // CLI Console Controls
    if (this.dom.btnHeaderCli) {
      this.dom.btnHeaderCli.addEventListener('click', () => this.toggleCliConsole());
    }
    if (this.dom.btnCliToggle) {
      this.dom.btnCliToggle.addEventListener('click', () => this.toggleCliConsole());
    }
    if (this.dom.cliConsoleHeader) {
      this.dom.cliConsoleHeader.addEventListener('click', (e) => {
        if (!e.target.closest('.cli-console-actions')) {
          this.toggleCliConsole();
        }
      });
    }
    if (this.dom.btnCliAutoscroll) {
      this.dom.btnCliAutoscroll.addEventListener('click', () => this.toggleCliAutoScroll());
    }
    if (this.dom.btnCliCopy) {
      this.dom.btnCliCopy.addEventListener('click', () => this.copyCliConsole());
    }
    if (this.dom.btnCliResume) {
      this.dom.btnCliResume.addEventListener('click', () => this.resumeTerminalStream());
    }
    if (this.dom.btnCliClear) {
      this.dom.btnCliClear.addEventListener('click', () => this.clearCliConsole());
    }

    // Auto-reconnect and resume on network recovery or browser tab visibility
    window.addEventListener('online', () => {
      console.log('[Net] Network restored, re-establishing WebSocket...');
      if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
        this.reconnectAttempts = 0;
        this.connectWebSocket(this.activeConversationId);
      }
    });

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
          console.log('[Tab] Tab returned to foreground, syncing WebSocket stream...');
          this.connectWebSocket(this.activeConversationId);
        } else {
          this.fetchSystemMetrics();
          this.fetchProcesses();
        }
      }
    });

    // Usage Panel Tabs (System vs Quota & Tokens vs All)
    if (this.dom.tabBtnSystem && this.dom.tabBtnQuota && this.dom.tabBtnBoth) {
      this.dom.tabBtnSystem.addEventListener('click', () => {
        this.dom.tabBtnSystem.classList.add('active');
        this.dom.tabBtnQuota.classList.remove('active');
        this.dom.tabBtnBoth.classList.remove('active');
        if (this.dom.panelSystem) this.dom.panelSystem.style.display = 'flex';
        if (this.dom.panelQuota) this.dom.panelQuota.style.display = 'none';
      });

      this.dom.tabBtnQuota.addEventListener('click', () => {
        this.dom.tabBtnSystem.classList.remove('active');
        this.dom.tabBtnQuota.classList.add('active');
        this.dom.tabBtnBoth.classList.remove('active');
        if (this.dom.panelSystem) this.dom.panelSystem.style.display = 'none';
        if (this.dom.panelQuota) this.dom.panelQuota.style.display = 'flex';
      });

      this.dom.tabBtnBoth.addEventListener('click', () => {
        this.dom.tabBtnSystem.classList.remove('active');
        this.dom.tabBtnQuota.classList.remove('active');
        this.dom.tabBtnBoth.classList.add('active');
        if (this.dom.panelSystem) this.dom.panelSystem.style.display = 'flex';
        if (this.dom.panelQuota) this.dom.panelQuota.style.display = 'flex';
      });
    }

    // Quota Refresh Trigger
    if (this.dom.btnRefreshQuota) {
      this.dom.btnRefreshQuota.addEventListener('click', () => this.fetchQuotaMetrics(true));
    }
    if (this.dom.headerQuotaPill) {
      this.dom.headerQuotaPill.addEventListener('click', () => {
        this.fetchQuotaMetrics(true);
      });
    }

    // Settings Modal Tabs Switching
    const settingsTabs = document.querySelectorAll('.settings-tab-btn');
    settingsTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const targetTab = tab.getAttribute('data-tab');
        if (targetTab) this.switchSettingsTab(targetTab);
      });
    });

    if (this.dom.btnRefreshSystem) {
      this.dom.btnRefreshSystem.addEventListener('click', () => this.loadSystemInfoForm());
    }

    if (this.dom.btnSettings) {
      this.dom.btnSettings.addEventListener('click', () => this.openSettingsModal('tab-general'));
    }
    if (this.dom.btnChannels) {
      this.dom.btnChannels.addEventListener('click', () => this.openSettingsModal('tab-discord'));
    }
    if (this.dom.discordPill) {
      this.dom.discordPill.addEventListener('click', () => this.openSettingsModal('tab-discord'));
    }
    if (this.dom.btnSystem) {
      this.dom.btnSystem.addEventListener('click', () => this.openSettingsModal('tab-host'));
    }

    // Mobile Sidebar Drawer Controls
    if (this.dom.btnSidebarToggle) {
      this.dom.btnSidebarToggle.addEventListener('click', () => this.toggleSidebar());
    }
    if (this.dom.btnSidebarClose) {
      this.dom.btnSidebarClose.addEventListener('click', () => this.closeSidebar());
    }
    if (this.dom.sidebarBackdrop) {
      this.dom.sidebarBackdrop.addEventListener('click', () => this.closeSidebar());
    }

    // Touch swipe left on sidebar to dismiss drawer on mobile
    if (this.dom.sidebar) {
      let touchStartX = 0;
      let touchStartY = 0;
      this.dom.sidebar.addEventListener('touchstart', (e) => {
        if (e.touches && e.touches[0]) {
          touchStartX = e.touches[0].clientX;
          touchStartY = e.touches[0].clientY;
        }
      }, { passive: true });
      this.dom.sidebar.addEventListener('touchend', (e) => {
        if (e.changedTouches && e.changedTouches[0]) {
          const deltaX = touchStartX - e.changedTouches[0].clientX;
          const deltaY = Math.abs(touchStartY - e.changedTouches[0].clientY);
          // If swiped horizontally to the left by > 45px and not a vertical scroll
          if (deltaX > 45 && deltaY < 60) {
            this.closeSidebar();
          }
        }
      }, { passive: true });
    }

    // Global Escape key to dismiss sidebar drawer and modals
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this.closeSidebar();
        document.querySelectorAll('.modal-overlay').forEach(modal => {
          modal.style.display = 'none';
        });
      }
    });

    // Dismiss modal on backdrop overlay click
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
          overlay.style.display = 'none';
          if (overlay.id === 'modal-processes' && this.dom.btnHeaderProcesses) {
            this.dom.btnHeaderProcesses.classList.remove('modal-open');
          }
          if (overlay.id === 'modal-cron' && this.dom.btnHeaderCron) {
            this.dom.btnHeaderCron.classList.remove('modal-open');
          }
        }
      });
    });

    // Modal Close buttons
    document.querySelectorAll('.btn-close-modal, .btn-modal-cancel').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const modal = e.target.closest('.modal-overlay');
        if (modal) {
          modal.style.display = 'none';
          if (modal.id === 'modal-processes' && this.dom.btnHeaderProcesses) {
            this.dom.btnHeaderProcesses.classList.remove('modal-open');
          }
          if (modal.id === 'modal-cron' && this.dom.btnHeaderCron) {
            this.dom.btnHeaderCron.classList.remove('modal-open');
          }
        }
      });
    });

    // Cron & Automation Button & Controls
    if (this.dom.btnHeaderCron) {
      this.dom.btnHeaderCron.addEventListener('click', () => {
        if (this.dom.modalCron && this.dom.modalCron.style.display === 'flex') {
          this.closeCronModal();
        } else {
          this.openCronModal();
        }
      });
    }

    if (this.dom.btnRefreshCron) {
      this.dom.btnRefreshCron.addEventListener('click', () => {
        this.fetchCronJobs();
        if (this.activeCronTab === 'cron-tab-history') {
          this.fetchCronRuns();
        }
      });
    }

    if (this.dom.btnNewCronJob) {
      this.dom.btnNewCronJob.addEventListener('click', () => {
        this.openCronEditor();
      });
    }

    if (this.dom.cronTabBtnJobs) {
      this.dom.cronTabBtnJobs.addEventListener('click', () => this.switchCronTab('cron-tab-jobs'));
    }
    if (this.dom.cronTabBtnHistory) {
      this.dom.cronTabBtnHistory.addEventListener('click', () => this.switchCronTab('cron-tab-history'));
    }

    // Cron Presets
    document.querySelectorAll('.cron-preset-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        document.querySelectorAll('.cron-preset-pill').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        const cronExpr = pill.dataset.cron;
        if (this.dom.cronEditExpr) {
          this.dom.cronEditExpr.value = cronExpr;
          this.validateCronInput(cronExpr);
        }
      });
    });

    // Cron Expression Live Validation
    if (this.dom.cronEditExpr) {
      this.dom.cronEditExpr.addEventListener('input', (e) => {
        const val = e.target.value.trim();
        document.querySelectorAll('.cron-preset-pill').forEach(p => {
          if (p.dataset.cron === val) {
            p.classList.add('active');
          } else {
            p.classList.remove('active');
          }
        });
        clearTimeout(this.cronValidateDebounce);
        this.cronValidateDebounce = setTimeout(() => {
          this.validateCronInput(val);
        }, 250);
      });
    }

    // Cron Prompt Templates Dropdown
    if (this.dom.btnCronTemplates && this.dom.cronTemplatesMenu) {
      this.dom.btnCronTemplates.addEventListener('click', (e) => {
        e.stopPropagation();
        const isHidden = this.dom.cronTemplatesMenu.style.display === 'none';
        this.dom.cronTemplatesMenu.style.display = isHidden ? 'block' : 'none';
      });
    }
    document.querySelectorAll('.template-item').forEach(item => {
      item.addEventListener('click', () => {
        const prompt = item.dataset.template;
        if (this.dom.cronEditPrompt && prompt) {
          this.dom.cronEditPrompt.value = prompt;
        }
        if (this.dom.cronTemplatesMenu) {
          this.dom.cronTemplatesMenu.style.display = 'none';
        }
      });
    });
    document.addEventListener('click', (e) => {
      if (this.dom.cronTemplatesMenu && !e.target.closest('.dropdown-templates-wrap')) {
        this.dom.cronTemplatesMenu.style.display = 'none';
      }
    });

    // Target Session Dropdown
    if (this.dom.cronEditTarget && this.dom.cronTargetConvGroup) {
      this.dom.cronEditTarget.addEventListener('change', (e) => {
        this.dom.cronTargetConvGroup.style.display = e.target.value === 'existing' ? 'block' : 'none';
      });
    }

    // Cron Editor Save / Cancel
    if (this.dom.btnSaveCronJob) {
      this.dom.btnSaveCronJob.addEventListener('click', () => this.saveCronJob());
    }
    if (this.dom.btnCloseCronEditor) {
      this.dom.btnCloseCronEditor.addEventListener('click', () => this.closeCronEditor());
    }
    if (this.dom.btnCancelCronEdit) {
      this.dom.btnCancelCronEdit.addEventListener('click', () => this.closeCronEditor());
    }

    // Channel save buttons
    document.getElementById('btn-save-discord')?.addEventListener('click', () => this.saveDiscordConfig());
    document.getElementById('btn-save-telegram')?.addEventListener('click', () => this.saveTelegramConfig());
    document.getElementById('btn-save-whatsapp')?.addEventListener('click', () => this.saveWhatsAppConfig());
    document.getElementById('btn-save-imessage')?.addEventListener('click', () => this.saveiMessageConfig());
    document.getElementById('btn-save-webhook')?.addEventListener('click', () => this.saveWebhookConfig());
    document.getElementById('btn-regen-webhook-key')?.addEventListener('click', () => this.regenerateWebhookKey());
    document.getElementById('btn-toggle-webhook-key-vis')?.addEventListener('click', () => this.toggleWebhookKeyVisibility());

    // Channel Subtab switching
    document.querySelectorAll('.channel-sub-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const subtab = e.currentTarget.dataset.subtab || '';
        this.switchChannelSubTab(subtab.replace('channel-', ''));
      });
    });

    document.querySelectorAll('.channel-summary-card').forEach(card => {
      card.addEventListener('click', (e) => {
        const target = e.currentTarget.dataset.channelTarget || '';
        this.switchChannelSubTab(target);
      });
    });

    // WhatsApp mode selector
    document.getElementById('whatsapp-mode-select')?.addEventListener('change', (e) => {
      const isCloud = e.target.value === 'cloud_api';
      const cloudSec = document.getElementById('whatsapp-cloud-section');
      const gwSec = document.getElementById('whatsapp-gateway-section');
      if (cloudSec) cloudSec.style.display = isCloud ? 'block' : 'none';
      if (gwSec) gwSec.style.display = isCloud ? 'none' : 'block';
    });

    // Webhook Copy buttons
    const bindCopyBtn = (btnId, inputId) => {
      const btn = document.getElementById(btnId);
      const input = document.getElementById(inputId);
      if (btn && input) {
        btn.addEventListener('click', async () => {
          try {
            await navigator.clipboard.writeText(input.value);
            const orig = btn.textContent;
            btn.textContent = '✓ Copied!';
            setTimeout(() => { btn.textContent = orig; }, 1800);
          } catch (e) {
            input.select();
            document.execCommand('copy');
          }
        });
      }
    };
    bindCopyBtn('btn-copy-wa-webhook', 'whatsapp-webhook-url-display');
    bindCopyBtn('btn-copy-im-webhook', 'imessage-webhook-url-display');
    bindCopyBtn('btn-copy-webhook-url', 'webhook-trigger-url-display');
    bindCopyBtn('btn-copy-webhook-key', 'webhook-api-key-input');

    // Settings save button
    document.getElementById('btn-save-settings').addEventListener('click', () => this.saveSettings());

    // Custom Branding handlers
    document.getElementById('btn-save-branding')?.addEventListener('click', () => this.saveBranding());
    document.getElementById('btn-reset-branding')?.addEventListener('click', () => this.resetBranding());

    ['brand-prefix-input', 'brand-name-input', 'brand-badge-input', 'brand-title-input', 'brand-tagline-input', 'brand-logo-input'].forEach(id => {
      document.getElementById(id)?.addEventListener('input', () => this.updateBrandingPreview());
    });

    const colorPicker = document.getElementById('brand-color-picker');
    const colorHex = document.getElementById('brand-color-hex');
    if (colorPicker && colorHex) {
      colorPicker.addEventListener('input', (e) => {
        colorHex.value = e.target.value.toUpperCase();
        this.updateBrandingPreview();
      });
      colorHex.addEventListener('input', (e) => {
        if (/^#[0-9A-Fa-f]{6}$/.test(e.target.value)) {
          colorPicker.value = e.target.value;
          this.updateBrandingPreview();
        }
      });
    }

    document.querySelectorAll('.swatch-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const c = btn.getAttribute('data-color');
        if (colorPicker) colorPicker.value = c;
        if (colorHex) colorHex.value = c.toUpperCase();
        this.updateBrandingPreview();
      });
    });

    const logoFileInput = document.getElementById('brand-logo-file-input');
    if (logoFileInput) {
      logoFileInput.addEventListener('change', (e) => {
        if (e.target.files && e.target.files[0]) {
          this.uploadBrandingLogo(e.target.files[0]);
        }
      });
    }

    // J.A.R.V.I.S. Voice & Language Settings handlers
    document.getElementById('btn-save-jarvis-settings')?.addEventListener('click', () => this.saveJarvisSettings());
    document.getElementById('btn-test-jarvis-voice')?.addEventListener('click', () => this.testJarvisVoice());

    const jarvisRateSlider = document.getElementById('settings-jarvis-rate');
    const jarvisRateVal = document.getElementById('settings-jarvis-rate-val');
    if (jarvisRateSlider && jarvisRateVal) {
      jarvisRateSlider.addEventListener('input', (e) => {
        jarvisRateVal.textContent = parseFloat(e.target.value).toFixed(2) + 'x';
      });
    }

    const jarvisPitchSlider = document.getElementById('settings-jarvis-pitch');
    const jarvisPitchVal = document.getElementById('settings-jarvis-pitch-val');
    if (jarvisPitchSlider && jarvisPitchVal) {
      jarvisPitchSlider.addEventListener('input', (e) => {
        jarvisPitchVal.textContent = parseFloat(e.target.value).toFixed(2);
      });
    }

    const jarvisLangSelect = document.getElementById('settings-jarvis-lang');
    if (jarvisLangSelect) {
      jarvisLangSelect.addEventListener('change', (e) => {
        const greetingInput = document.getElementById('settings-jarvis-greeting');
        if (greetingInput) {
          greetingInput.placeholder = e.target.value.startsWith('ro')
            ? "Salutare Chef! Toate sistemele sunt online. Cu ce vă pot fi de folos?"
            : "Salute Chef! Systems online, how can I assist you today?";
        }
      });
    }
  }

  // --- API Calls ---

  async fetchInitialSettings() {
    try {
      const res = await fetch('/api/settings');
      if (res.ok) {
        const s = await res.json();
        const savedModel = localStorage.getItem('agy_model');
        const savedEffort = localStorage.getItem('agy_effort');
        const savedMode = localStorage.getItem('agy_mode');

        if (s.default_cwd) {
          this.selectedCwd = s.default_cwd;
          if (this.dom.cwdInput) this.dom.cwdInput.value = s.default_cwd;
        }

        this.serverDefaultModel = s.default_model || 'gemini-4-hydrogen-high';
        this.selectedModel = savedModel || this.serverDefaultModel;
        this.selectedEffort = savedEffort || s.default_effort || 'high';
        this.selectedMode = savedMode || s.default_mode || 'auto';

        const elModel = document.getElementById('settings-model') || this.dom.modelSelect;
        const elEffort = document.getElementById('settings-effort') || this.dom.effortSelect;
        const elMode = document.getElementById('settings-mode') || this.dom.modeSelect;

        if (elModel) elModel.value = this.selectedModel;
        if (elEffort) elEffort.value = this.selectedEffort;
        if (elMode) elMode.value = this.selectedMode;

        if (s.dangerously_skip_permissions !== undefined) {
          this.autoApprove = !!s.dangerously_skip_permissions;
          this.updateAutoApproveUI();
        }
      }
    } catch (e) {
      console.warn('Failed to load initial settings:', e);
    }
  }

  async fetchModels() {
    try {
      const res = await fetch('/api/models');
      this.models = await res.json();
      if (Array.isArray(this.models) && this.models.length > 0) {
        // Migrate obsolete or invalid localStorage model selections to an available model
        const isValid = this.models.some(m => m.id === this.selectedModel);
        if (!isValid) {
          const serverPreferred = this.models.find(m => m.id === this.serverDefaultModel);
          this.selectedModel = serverPreferred ? serverPreferred.id : this.models[0].id;
          localStorage.setItem('agy_model', this.selectedModel);
        }
        const matched = this.models.find(m => m.id === this.selectedModel);
        if (matched) {
          this.telemetry.modelName = matched.name;
        }
      }

      const elModel = document.getElementById('settings-model') || this.dom.modelSelect;
      if (elModel && Array.isArray(this.models) && this.models.length > 0) {
        elModel.innerHTML = '';
        this.models.forEach(m => {
          const opt = document.createElement('option');
          opt.value = m.id;
          opt.textContent = m.name;
          if (m.id === this.selectedModel) opt.selected = true;
          elModel.appendChild(opt);
        });
      }

      const elCronModel = document.getElementById('cron-edit-model');
      if (elCronModel && Array.isArray(this.models) && this.models.length > 0) {
        const prevVal = elCronModel.value;
        elCronModel.innerHTML = '<option value="">Default (Inherit / Global)</option>';
        this.models.forEach(m => {
          const opt = document.createElement('option');
          opt.value = m.id;
          opt.textContent = m.name;
          if (m.id === prevVal) opt.selected = true;
          elCronModel.appendChild(opt);
        });
      }
    } catch (e) {
      console.error('Failed to fetch models:', e);
    }
  }

  async fetchChannels() {
    try {
      const res = await fetch('/api/channels');
      this.channels = await res.json();

      const discord = this.channels.find(c => c.id === 'discord');
      const telegram = this.channels.find(c => c.id === 'telegram');
      const whatsapp = this.channels.find(c => c.id === 'whatsapp');
      const imessage = this.channels.find(c => c.id === 'imessage');
      const webhook = this.channels.find(c => c.id === 'webhook');

      // Update overview cards
      this.updateChannelCard('discord', discord);
      this.updateChannelCard('telegram', telegram);
      this.updateChannelCard('whatsapp', whatsapp);
      this.updateChannelCard('imessage', imessage);
      this.updateChannelCard('webhook', webhook);

      // Multi-channel sidebar status indicator
      const activeChannels = this.channels.filter(c => c.id !== 'web' && (c.status === 'online' || c.status === 'ready'));
      const onlineChannels = this.channels.filter(c => c.id !== 'web' && c.status === 'online');

      if (this.dom.discordStatusText) {
        if (onlineChannels.length > 0) {
          const names = onlineChannels.map(c => c.name.replace(' Bot', '')).join(', ');
          this.dom.discordStatusText.textContent = `Channels: ${onlineChannels.length} Online`;
          this.dom.discordStatusText.title = `Online: ${names}`;
        } else if (activeChannels.length > 0) {
          this.dom.discordStatusText.textContent = 'Channels: Ready';
          this.dom.discordStatusText.title = 'Configured channels in standby';
        } else {
          this.dom.discordStatusText.textContent = 'Channels: Standby';
          this.dom.discordStatusText.title = 'No external channels currently connected';
        }
      }
      if (this.dom.discordIndicator) {
        this.dom.discordIndicator.className = `status-indicator ${onlineChannels.length > 0 ? 'online' : (activeChannels.length > 0 ? 'connecting' : 'offline')}`;
      }
      const settingsDot = document.getElementById('settings-discord-dot');
      if (settingsDot) {
        settingsDot.className = `status-indicator ${onlineChannels.length > 0 ? 'online' : (activeChannels.length > 0 ? 'connecting' : 'offline')}`;
      }
    } catch (e) {
      console.error('Failed to fetch channels:', e);
    }
  }

  updateChannelCard(channelId, data) {
    const dot = document.getElementById(`sum-dot-${channelId}`);
    const sub = document.getElementById(`sum-sub-${channelId}`);
    if (!dot || !sub) return;

    if (!data) {
      dot.className = 'status-indicator offline';
      sub.textContent = 'Unavailable';
      return;
    }

    dot.className = `status-indicator ${data.status || 'offline'}`;
    if (channelId === 'discord') {
      sub.textContent = data.bot_user ? `@${data.bot_user}` : (data.status ? data.status.toUpperCase() : 'Offline');
    } else if (channelId === 'telegram') {
      sub.textContent = data.bot_user ? `@${data.bot_user}` : (data.status ? data.status.toUpperCase() : 'Offline');
    } else if (channelId === 'whatsapp') {
      sub.textContent = data.status === 'online' ? (data.mode === 'cloud_api' ? 'Cloud API' : 'Gateway') : (data.status ? data.status.toUpperCase() : 'Offline');
    } else if (channelId === 'imessage') {
      sub.textContent = data.status === 'online' ? 'BlueBubbles' : (data.status ? data.status.toUpperCase() : 'Offline');
    } else if (channelId === 'webhook') {
      if (!data || data.enabled === false || data.status === 'offline') {
        sub.textContent = 'Offline';
        dot.className = 'status-indicator offline';
      } else if (data.require_auth) {
        sub.textContent = 'Protected';
        dot.className = 'status-indicator online';
      } else {
        sub.textContent = 'Open (No Auth)';
        dot.className = 'status-indicator warning';
      }
    }
  }

  async fetchConversations() {
    try {
      const res = await fetch('/api/conversations');
      this.conversations = await res.json();
      this.renderConversationList();
    } catch (e) {
      console.error('Failed to fetch conversations:', e);
    }
  }

  async loadConversation(convId) {
    if (window.innerWidth <= 768) {
      this.closeSidebar();
    }
    this.hideSlashMenu();
    this.activeConversationId = convId;
    try {
      localStorage.setItem('agy_active_conv_id', convId);
    } catch (e) {}
    this.lastTerminalSeq = 0;

    const isGenerating = this.generatingSessions.has(convId);
    this.setGenerating(isGenerating);
    if (isGenerating) {
      this.startLiveBanner();
      this.updateDynamicActionButton('thinking');
      this.setTerminalIndicator('live', 'LIVE');
      if (this.dom.btnHeaderCli) this.dom.btnHeaderCli.classList.add('active');
    } else {
      this.stopLiveBanner();
      this.updateDynamicActionButton('idle');
      this.setTerminalIndicator('idle', 'IDLE');
      if (this.dom.btnHeaderCli) this.dom.btnHeaderCli.classList.remove('active');
    }

    this.renderConversationList();

    // Prepare terminal drawer for selected tab
    this.updateTerminalTitle();
    this.clearCliConsoleLogsOnly();
    if (this.dom.cliConsoleBody) {
      this.dom.cliConsoleBody.innerHTML = '<div class="cli-console-welcome">Syncing terminal output for selected session...</div>';
    }

    try {
      const res = await fetch(`/api/conversations/${convId}`);
      if (!res.ok) throw new Error('Not found');
      const data = await res.json();
      if (this.activeConversationId !== convId) return;
      
      if (this.dom.convTitle) this.dom.convTitle.textContent = data.title || 'Conversation';
      this.updateTerminalTitle(data.title);
      this.messages = data.messages || [];

      // If this session is currently generating/running, link currentAssistantMessage
      if (isGenerating) {
        const lastMsg = this.messages[this.messages.length - 1];
        if (lastMsg && lastMsg.role === 'assistant') {
          lastMsg.isStreaming = true;
          this.currentAssistantMessage = lastMsg;
        } else {
          this.currentAssistantMessage = {
            role: 'assistant',
            content: '',
            thinking: '',
            tool_calls: [],
            isStreaming: true,
            timestamp: new Date().toISOString()
          };
          this.messages.push(this.currentAssistantMessage);
        }
      } else {
        this.currentAssistantMessage = null;
      }

      this.renderChatMessages();
      this.scrollToBottom(false, true);

      // Synchronize live WebSocket & terminal output for selected tab
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify({
          type: 'subscribe',
          conversation_id: convId,
          last_seq: 0,
        }));
      } else {
        this.connectWebSocket(convId);
      }

      if (data.usage) {
        this.telemetry.inputTokens = data.usage.input_tokens || 0;
        this.telemetry.outputTokens = data.usage.output_tokens || 0;
        this.telemetry.thinkingTokens = data.usage.thinking_tokens || 0;
        this.telemetry.cacheReadTokens = data.usage.cache_read_tokens || 0;
        this.telemetry.totalTokens = data.usage.total_tokens || (this.telemetry.inputTokens + this.telemetry.outputTokens);
        this.updateModelTelemetryUI();
      } else {
        this.telemetry.inputTokens = 0;
        this.telemetry.outputTokens = 0;
        this.telemetry.thinkingTokens = 0;
        this.telemetry.cacheReadTokens = 0;
        this.telemetry.totalTokens = 0;
        this.updateModelTelemetryUI();
      }
    } catch (e) {
      console.error('Error loading conversation:', e);
    }
  }

  startNewChat() {
    if (window.innerWidth <= 768) {
      this.closeSidebar();
    }
    this.activeConversationId = null;
    try {
      localStorage.removeItem('agy_active_conv_id');
    } catch (e) {}
    this.currentAssistantMessage = null;
    this.setGenerating(false);
    this.updateDynamicActionButton('idle');
    this.stopLiveBanner();
    this.setTerminalIndicator('idle', 'IDLE');
    if (this.dom.btnHeaderCli) this.dom.btnHeaderCli.classList.remove('active');

    this.lastTerminalSeq = 0;
    this.messages = [];
    if (this.dom.convTitle) this.dom.convTitle.textContent = 'New Conversation';
    this.updateTerminalTitle('New Session');
    this.telemetry.inputTokens = 0;
    this.telemetry.outputTokens = 0;
    this.telemetry.thinkingTokens = 0;
    this.telemetry.cacheReadTokens = 0;
    this.telemetry.totalTokens = 0;
    this.telemetry.lastDuration = 0;
    this.updateModelTelemetryUI();
    this.renderConversationList();
    this.renderChatMessages();
    this.clearCliConsoleLogsOnly();
    if (this.dom.cliConsoleBody) {
      this.dom.cliConsoleBody.innerHTML = '<div class="cli-console-welcome">Google Antigravity CLI output stream ready. Real-time feedback, commands, and stderr will stream here live.</div>';
    }
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({
        type: 'subscribe',
        conversation_id: null,
        last_seq: 0,
      }));
    } else {
      this.connectWebSocket(null);
    }
  }

  async deleteConversation(convId, e) {
    if (e) e.stopPropagation();
    if (!confirm('Are you sure you want to delete this conversation?')) return;
    try {
      // Optimistically remove from state and UI immediately
      this.conversations = (this.conversations || []).filter(c => c.id !== convId);
      this.renderConversationList();
      if (this.activeConversationId === convId) {
        this.startNewChat();
      }

      await fetch(`/api/conversations/${convId}`, { method: 'DELETE' });
      await this.fetchConversations();
    } catch (err) {
      console.error('Failed to delete conversation:', err);
    }
  }

  // --- WebSocket & Turn Execution ---

  connectWebSocket(convId = null) {
    if (this.ws) {
      try {
        this.ws.onopen = null;
        this.ws.onmessage = null;
        this.ws.onerror = null;
        this.ws.onclose = null;
        this.ws.close();
      } catch(e) {}
    }

    const targetConvId = convId !== undefined ? convId : this.activeConversationId;
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const path = targetConvId ? `/ws/chat/${targetConvId}` : '/ws/chat';
    const wsUrl = `${proto}//${window.location.host}${path}`;

    this.ws = new WebSocket(wsUrl);

    this.ws.onopen = () => {
      this.isWsConnected = true;
      this.reconnectAttempts = 0;
      if (this.reconnectTimer) {
        clearTimeout(this.reconnectTimer);
        this.reconnectTimer = null;
      }
      this.setTerminalIndicator(this.isGenerating ? 'live' : 'idle', this.isGenerating ? 'LIVE' : 'IDLE');

      // Request synchronization state for currently selected tab
      if (this.activeConversationId) {
        try {
          this.ws.send(JSON.stringify({
            type: 'subscribe',
            conversation_id: this.activeConversationId,
            last_seq: this.lastTerminalSeq || 0,
          }));
        } catch (e) {}
      }
    };

    this.ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        this.handleStreamEvent(data);
      } catch (err) {
        console.error('WebSocket JSON parse error:', err);
      }
    };

    this.ws.onerror = (err) => {
      console.warn('WebSocket connection error:', err);
    };

    this.ws.onclose = () => {
      this.isWsConnected = false;
      this.setTerminalIndicator('reconnecting', 'RECONNECTING...');
      this.scheduleReconnect();
    };
  }

  scheduleReconnect() {
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    const delay = Math.min(1000 * Math.pow(1.5, Math.min(this.reconnectAttempts++, 6)), 8000);
    this.setTerminalIndicator('reconnecting', `RETRY IN ${Math.round(delay / 1000)}s...`);
    this.reconnectTimer = setTimeout(() => {
      console.log(`[WS] Reconnecting... (attempt ${this.reconnectAttempts})`);
      this.connectWebSocket(this.activeConversationId);
    }, delay);
  }

  resumeTerminalStream() {
    this.reconnectAttempts = 0;
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.setTerminalIndicator('reconnecting', 'SYNCING...');
      try {
        this.ws.send(JSON.stringify({
          type: 'subscribe',
          conversation_id: this.activeConversationId,
          last_seq: 0,
        }));
      } catch (e) {
        this.connectWebSocket(this.activeConversationId);
      }
    } else {
      this.connectWebSocket(this.activeConversationId);
    }
  }

  setTerminalIndicator(state, text) {
    if (!this.dom.cliLiveIndicator) return;
    this.dom.cliLiveIndicator.className = `cli-live-indicator ${state}`;
    this.dom.cliLiveIndicator.textContent = text;
  }

  updateTerminalTitle(title = null) {
    if (!this.dom.cliTitleText) return;
    const sessionLabel = title || (this.activeConversationId ? `Session ${this.activeConversationId.slice(0, 8)}` : 'Terminal');
    this.dom.cliTitleText.textContent = `Follow Terminal • ${sessionLabel}`;
  }

  clearCliConsoleLogsOnly() {
    if (this.dom.cliConsoleBody) {
      this.dom.cliConsoleBody.innerHTML = '';
    }
  }

  openSlashMenu(filterQuery = '') {
    const q = (filterQuery || '').toLowerCase();
    this.filteredSlashCommands = this.slashCommands.filter(item =>
      !q || item.cmd.toLowerCase().includes(q) || item.desc.toLowerCase().includes(q)
    );
    this.slashSelectedIndex = 0;
    this.slashMenuVisible = this.filteredSlashCommands.length > 0;
    this.renderSlashCommandMenu();
  }

  hideSlashMenu() {
    this.slashMenuVisible = false;
    if (this.dom.slashCommandMenu) {
      this.dom.slashCommandMenu.style.display = 'none';
    }
    if (this.dom.btnHeaderCommands) {
      this.dom.btnHeaderCommands.classList.remove('modal-open');
    }
  }

  updateSlashMenuFromInput() {
    const raw = this.dom.promptInput.value;
    // Open interactive palette when input begins with "/" and has no whitespace yet
    if (raw.startsWith('/') && !/\s/.test(raw)) {
      this.openSlashMenu(raw);
    } else if (this.slashMenuVisible) {
      this.hideSlashMenu();
    }
  }

  renderSlashCommandMenu() {
    const menu = this.dom.slashCommandMenu;
    if (!menu) return;
    if (!this.slashMenuVisible || this.filteredSlashCommands.length === 0) {
      menu.style.display = 'none';
      return;
    }

    menu.innerHTML = '';
    const header = document.createElement('div');
    header.className = 'slash-command-header';
    header.innerHTML = '<span>Interactive Commands</span><span>↑↓ Select · Enter Run · Esc Close</span>';
    menu.appendChild(header);

    const list = document.createElement('div');
    list.className = 'slash-command-list';

    this.filteredSlashCommands.forEach((item, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `slash-command-item${idx === this.slashSelectedIndex ? ' selected' : ''}`;
      btn.innerHTML = `
        <div class="slash-command-left">
          <span class="slash-command-icon">${item.icon}</span>
          <div class="slash-command-meta">
            <span class="slash-command-name">${this.escapeHtml(item.cmd)}</span>
            <span class="slash-command-desc">${this.escapeHtml(item.desc)}</span>
          </div>
        </div>
        <span class="slash-command-badge">${this.escapeHtml(item.badge)}</span>
      `;
      btn.addEventListener('mousedown', (e) => {
        e.preventDefault();
        this.selectSlashCommand(item);
      });
      list.appendChild(btn);
    });

    menu.appendChild(list);
    menu.style.display = 'block';
    if (this.dom.btnHeaderCommands) {
      this.dom.btnHeaderCommands.classList.add('modal-open');
    }
  }

  selectSlashCommand(item) {
    this.hideSlashMenu();
    if (item.type === 'insert') {
      this.dom.promptInput.value = `${item.cmd} `;
      this.dom.promptInput.focus();
      this.dom.promptInput.style.height = 'auto';
      this.dom.promptInput.style.height = Math.min(180, Math.max(24, this.dom.promptInput.scrollHeight)) + 'px';
      return;
    }
    this.dom.promptInput.value = '';
    this.dom.promptInput.style.height = 'auto';
    this.executeSlashAction(item.cmd);
  }

  executeSlashAction(cmd) {
    const clean = (cmd || '').trim().toLowerCase();
    if (clean === '/cron' || clean === '/schedule') {
      this.openCronModal();
      return true;
    }
    if (clean === '/processes' || clean === '/proc') {
      this.openProcessesModal();
      return true;
    }
    if (clean === '/terminal' || clean === '/logs' || clean === '/cli') {
      this.toggleCliConsole();
      return true;
    }
    if (clean === '/settings') {
      this.openSettingsModal('tab-general');
      return true;
    }
    if (clean === '/channels') {
      this.openSettingsModal('tab-discord');
      return true;
    }
    if (clean === '/system') {
      this.openSettingsModal('tab-host');
      return true;
    }
    if (clean === '/jarvis') {
      this.jarvis?.toggle();
      return true;
    }
    if (clean === '/voice') {
      this.jarvis?.toggleAutoSpeakChat();
      return true;
    }
    if (clean === '/theme') {
      this.toggleTheme();
      return true;
    }
    if (clean === '/autoapprove') {
      this.toggleAutoApprove();
      return true;
    }
    if (clean === '/new') {
      this.startNewChat();
      return true;
    }
    if (clean === '/abort' || clean === '/stop') {
      this.abortTurn();
      return true;
    }
    if (clean === '/diff') {
      this.dom.promptInput.value = 'Show git diff and uncommitted changes across the workspace';
      this.sendMessage();
      return true;
    }
    if (clean === '/undo') {
      this.dom.promptInput.value = 'Revert the last file edits made in this workspace';
      this.sendMessage();
      return true;
    }
    return false;
  }

  sendMessage() {
    this.hideSlashMenu();
    const prompt = this.dom.promptInput.value.trim();
    if (!prompt) return;

    // Handle local interactive UI slash commands immediately
    if (!prompt.includes(' ') && this.executeSlashAction(prompt)) {
      this.dom.promptInput.value = '';
      this.dom.promptInput.style.height = 'auto';
      return;
    }

    const isCurrentTabRunning = Boolean(
      this.activeConversationId && this.generatingSessions.has(this.activeConversationId)
    );

    // Clear stale generating state if switched to an idle tab
    if (this.isGenerating && !isCurrentTabRunning) {
      this.setGenerating(false);
    }

    if (prompt.startsWith('/btw')) {
      const cleanBtw = prompt.replace(/^\/btw\s*/, '').trim();
      if (!isCurrentTabRunning) {
        alert('This conversation is currently idle (not executing a turn). Send a normal prompt or switch to an active running session.');
        return;
      }
      if (cleanBtw) {
        this.sendBtwSteering(cleanBtw);
      }
      this.dom.promptInput.value = '';
      this.dom.promptInput.style.height = 'auto';
      return;
    }

    if (this.isGenerating && isCurrentTabRunning) {
      this.sendBtwSteering(prompt);
      this.dom.promptInput.value = '';
      this.dom.promptInput.style.height = 'auto';
      return;
    }

    this.dom.promptInput.value = '';
    this.dom.promptInput.style.height = 'auto';

    // Add User message immediately to UI
    this.messages.push({
      role: 'user',
      content: prompt,
      timestamp: new Date().toISOString()
    });

    // Create placeholder for Assistant message
    this.currentAssistantMessage = {
      role: 'assistant',
      content: '',
      thinking: '',
      tool_calls: [],
      isStreaming: true,
      timestamp: new Date().toISOString()
    };
    this.messages.push(this.currentAssistantMessage);

    if (this.activeConversationId) {
      this.generatingSessions.add(this.activeConversationId);
    }
    this.renderConversationList();
    this.renderChatMessages();
    this.setGenerating(true);
    this.updateDynamicActionButton('thinking');
    this.scrollToBottom(false, true);

    this.appendCliLog({
      level: 'info',
      message: `[USER] > ${prompt}`,
      timestamp: Date.now() / 1000
    });

    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      this.connectWebSocket(this.activeConversationId);
      this.ws.onopen = () => this.sendPromptPayload(prompt);
    } else {
      this.sendPromptPayload(prompt);
    }
  }

  sendPromptPayload(prompt) {
    const payload = {
      type: 'prompt',
      prompt: prompt,
      conversation_id: this.activeConversationId,
      model: this.selectedModel,
      effort: this.selectedEffort,
      mode: this.selectedMode,
      cwd: this.selectedCwd,
    };
    try {
      this.ws.send(JSON.stringify(payload));
    } catch (e) {
      console.warn('Error sending prompt payload:', e);
    }
  }

  handleStreamEvent(data) {
    const type = data.type || data.event;

    if (type === 'cron_job_started' || type === 'cron_job_finished' || type === 'cron_job_created' || type === 'cron_job_updated' || type === 'cron_job_deleted') {
      this.handleCronWsEvent(data);
      return;
    }

    if (type === 'session_state') {
      const convId = data.conversation_id;
      if (convId) {
        if (data.is_generating || data.status === 'running') {
          this.generatingSessions.add(convId);
        } else {
          this.generatingSessions.delete(convId);
        }
        this.renderConversationList();
      }

      if (convId && convId !== this.activeConversationId) {
        return;
      }

      const isGen = Boolean(data.is_generating || data.status === 'running');
      this.setGenerating(isGen);
      if (isGen) {
        this.startLiveBanner();
        const snippet = data.prompt ? `"${data.prompt.slice(0, 35)}..."` : 'Turn in progress';
        this.updateLiveBannerAction(`⚡ Executing: ${snippet}`);
        this.updateDynamicActionButton('thinking');
        this.setTerminalIndicator('live', data.pid ? `LIVE (PID ${data.pid})` : 'LIVE');
        if (this.dom.btnHeaderCli) {
          this.dom.btnHeaderCli.classList.add('active');
        }
      } else {
        this.stopLiveBanner();
        this.setTerminalIndicator('idle', 'IDLE');
        this.updateDynamicActionButton('idle');
        if (this.dom.btnHeaderCli) {
          this.dom.btnHeaderCli.classList.remove('active');
        }
      }

      // Render terminal logs for this selected tab
      if (Array.isArray(data.terminal_logs)) {
        if (data.last_seq === 0 || !this.lastTerminalSeq) {
          this.clearCliConsoleLogsOnly();
          data.terminal_logs.forEach(log => this.appendCliLog(log));
        } else {
          data.terminal_logs.forEach(log => {
            if (!log.seq || log.seq > this.lastTerminalSeq) {
              this.appendCliLog(log);
            }
          });
        }
      }

      if (data.last_seq) {
        this.lastTerminalSeq = Math.max(this.lastTerminalSeq, data.last_seq);
      }
      return;
    }

    if (type === 'terminal_history') {
      if (data.conversation_id && this.activeConversationId && data.conversation_id !== this.activeConversationId) {
        return;
      }
      this.clearCliConsoleLogsOnly();
      if (Array.isArray(data.lines) && data.lines.length > 0) {
        data.lines.forEach(line => this.appendCliLog(line));
      } else {
        if (this.dom.cliConsoleBody) {
          this.dom.cliConsoleBody.innerHTML = '<div class="cli-console-welcome">No terminal output recorded for this session yet.</div>';
        }
      }
      return;
    }

    if (type === 'prompt_ack') {
      if (data.conversation_id) {
        this.generatingSessions.add(data.conversation_id);
        if (!this.activeConversationId) {
          this.activeConversationId = data.conversation_id;
          this.updateTerminalTitle();
        }
      }
      this.renderConversationList();
      if (!data.conversation_id || data.conversation_id === this.activeConversationId) {
        this.setGenerating(true);
        this.startLiveBanner();
        this.updateDynamicActionButton('thinking');
        this.setTerminalIndicator('live', 'LIVE');
      }
      return;
    }

    if (type === 'btw_ack' || type === 'btw_injected') {
      const steerMsg = data.message || 'Steering hint sent to agent';
      this.appendBtwMessage(steerMsg, data.interrupted);
      this.updateLiveBannerAction(`⚡ /btw steered: "${steerMsg.slice(0, 38)}..."`);
      this.appendCliLog({
        level: 'warn',
        message: `[STEER /btw] > ${steerMsg}${data.interrupted ? ' (SIGINT issued to stuck tool)' : ''}`,
        timestamp: Date.now() / 1000
      });
      return;
    }

    if (type === 'init') {
      if (data.conversation_id) {
        this.activeConversationId = data.conversation_id;
        this.updateTerminalTitle();
        this.fetchConversations();
      }
      if (data.model) {
        this.telemetry.modelName = data.model;
        this.updateModelTelemetryUI();
      }
      return;
    }

    if (type === 'cli_log') {
      if (data.conversation_id && this.activeConversationId && data.conversation_id !== this.activeConversationId) {
        return;
      }
      this.appendCliLog(data);
      if (data.seq) {
        this.lastTerminalSeq = Math.max(this.lastTerminalSeq, data.seq);
      }
      return;
    }

    // Ignore events for other conversations
    if (data.conversation_id && this.activeConversationId && data.conversation_id !== this.activeConversationId) {
      return;
    }

    if (type === 'token' || type === 'agent_response') {
      if (data.usage) {
        this.telemetry.inputTokens = data.usage.input_tokens || this.telemetry.inputTokens;
        this.telemetry.outputTokens = data.usage.output_tokens || this.telemetry.outputTokens;
        this.telemetry.thinkingTokens = data.usage.thinking_tokens || this.telemetry.thinkingTokens;
        this.telemetry.cacheReadTokens = data.usage.cache_read_tokens || this.telemetry.cacheReadTokens;
        this.telemetry.totalTokens = data.usage.total_tokens || (this.telemetry.inputTokens + this.telemetry.outputTokens);
        this.updateModelTelemetryUI();
      }
      if (data.delta) {
        this.updateLiveBannerAction('✍ Generating response...');
      }
      if (this.currentAssistantMessage) {
        this.currentAssistantMessage.content += (data.delta || '');
        this.updateStreamingMessageUI();
      }
    } else if (type === 'tool') {
      this.jarvis?.onTool(data);
      if (data.state === 'ACTIVE') {
        const actionText = data.summary ? `⚡ ${data.tool_name} › ${data.summary}` : `⚡ Running ${data.tool_name}...`;
        this.updateLiveBannerAction(actionText);
        this.updateDynamicActionButton('executing', data.tool_name);
      } else if (data.state === 'DONE') {
        const dur = data.duration_seconds ? ` in ${data.duration_seconds.toFixed(2)}s` : '';
        this.updateLiveBannerAction(`✔ Completed ${data.tool_name}${dur}`);
        this.updateDynamicActionButton('thinking');
      }

      if (this.currentAssistantMessage) {
        const existing = this.currentAssistantMessage.tool_calls.find(
          t => t.name === data.tool_name && t.state === 'ACTIVE'
        );
        if (existing) {
          existing.state = data.state;
          if (data.tool_info && data.tool_info.output) {
            existing.output = data.tool_info.output;
          }
          if (data.summary) existing.summary = data.summary;
          if (data.duration_seconds) existing.duration_seconds = data.duration_seconds;
        } else {
          this.currentAssistantMessage.tool_calls.push({
            name: data.tool_name,
            summary: data.summary,
            args: data.tool_info ? data.tool_info.parameters : {},
            output: data.tool_info ? data.tool_info.output : null,
            state: data.state || 'ACTIVE',
            duration_seconds: data.duration_seconds,
          });
        }
        this.updateStreamingMessageUI();
      }
    } else if (type === 'result') {
      if (data.conversation_id) {
        this.generatingSessions.delete(data.conversation_id);
      }
      this.renderConversationList();

      if (data.conversation_id && this.activeConversationId && data.conversation_id !== this.activeConversationId) {
        return;
      }

      this.stopLiveBanner();
      if (data.usage) {
        this.telemetry.inputTokens = data.usage.input_tokens || this.telemetry.inputTokens;
        this.telemetry.outputTokens = data.usage.output_tokens || this.telemetry.outputTokens;
        this.telemetry.thinkingTokens = data.usage.thinking_tokens || this.telemetry.thinkingTokens;
        this.telemetry.cacheReadTokens = data.usage.cache_read_tokens || this.telemetry.cacheReadTokens;
        this.telemetry.totalTokens = data.usage.total_tokens || (this.telemetry.inputTokens + this.telemetry.outputTokens);
      }
      if (data.duration_seconds) {
        this.telemetry.lastDuration = data.duration_seconds;
      }
      this.updateModelTelemetryUI();

      if (this.currentAssistantMessage) {
        this.currentAssistantMessage.isStreaming = false;
        if (data.status === 'ERROR' || data.error) {
          const errText = data.error || 'Agent execution failed.';
          this.currentAssistantMessage.content += (this.currentAssistantMessage.content ? '\n\n' : '') + `⚠️ **Error:** ${errText}`;
        } else if (data.response && !this.currentAssistantMessage.content) {
          this.currentAssistantMessage.content = data.response;
        }
        this.currentAssistantMessage.usage = data.usage;
        this.currentAssistantMessage.duration_seconds = data.duration_seconds;
      }
      if ((data.status === 'ERROR' || data.error) && this.activeConversationId && this.activeConversationId.startsWith('temp_')) {
        this.activeConversationId = null;
      }
      this.setGenerating(false);
      this.updateDynamicActionButton('idle');
      this.renderChatMessages();
      this.fetchConversations();
      this.fetchQuotaMetrics(true);
      this.fetchSystemMetrics();

      if (data.status === 'ERROR' || data.error) {
        this.jarvis?.onError(data.error || 'Agent execution failed.');
      } else {
        const finalResponse = (data.response || (this.currentAssistantMessage ? this.currentAssistantMessage.content : '')).trim();
        this.jarvis?.onResult(finalResponse);
      }
    } else if (type === 'error') {
      if (data.conversation_id) {
        this.generatingSessions.delete(data.conversation_id);
      }
      this.renderConversationList();

      if (data.conversation_id && this.activeConversationId && data.conversation_id !== this.activeConversationId) {
        return;
      }

      this.stopLiveBanner();
      if (this.currentAssistantMessage) {
        this.currentAssistantMessage.isStreaming = false;
        this.currentAssistantMessage.content += `\n\n⚠️ **Error:** ${data.error}`;
      }
      if (this.activeConversationId && this.activeConversationId.startsWith('temp_')) {
        this.activeConversationId = null;
      }
      this.setGenerating(false);
      this.updateDynamicActionButton('idle');
      this.renderChatMessages();
      this.jarvis?.onError(data.error);
    } else if (type === 'aborted') {
      if (data.conversation_id) {
        this.generatingSessions.delete(data.conversation_id);
      }
      this.renderConversationList();

      if (data.conversation_id && this.activeConversationId && data.conversation_id !== this.activeConversationId) {
        return;
      }

      this.stopLiveBanner();
      if (this.currentAssistantMessage) {
        this.currentAssistantMessage.isStreaming = false;
        this.currentAssistantMessage.content += `\n\n*(Execution aborted)*`;
      }
      this.setGenerating(false);
      this.updateDynamicActionButton('idle');
      this.renderChatMessages();
      this.jarvis?.stopSpeaking();
    }
  }

  async abortTurn() {
    this.stopLiveBanner();
    this.jarvis?.stopSpeaking();
    if (!this.isGenerating || !this.activeConversationId) return;
    try {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify({ type: 'abort' }));
      } else {
        await fetch(`/api/abort/${this.activeConversationId}`, { method: 'POST' });
      }
    } catch (e) {
      console.error('Failed to abort:', e);
    }
  }

  setGenerating(val) {
    this.isGenerating = val;
    this.dom.btnSend.style.display = val ? 'none' : 'flex';
    this.dom.btnAbort.style.display = val ? 'flex' : 'none';
    if (this.dom.btnBtw) {
      this.dom.btnBtw.style.display = val ? 'inline-flex' : 'none';
    }
    // Always keep prompt input interactive so user can type /btw
    this.dom.promptInput.disabled = false;
    if (val) {
      this.dom.promptInput.placeholder = 'Model is executing... Type /btw <hint> or press Enter to steer';
    } else {
      this.dom.promptInput.placeholder = 'Type instructions or prompts...';
      this.currentAssistantMessage = null;
      this.dom.promptInput.focus();
    }
  }

  // --- Rendering UI ---

  formatRelativeTime(dateInput) {
    if (!dateInput) return '';
    const d = new Date(dateInput);
    if (isNaN(d.getTime())) return '';
    const diffSec = Math.floor((Date.now() - d.getTime()) / 1000);
    if (diffSec < 60) return 'just now';
    if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
    if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
    if (diffSec < 172800) return 'yesterday';
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  }

  formatAsciiMeter(percent, slots = 8) {
    const clamped = Math.max(0, Math.min(100, percent || 0));
    const filled = Math.round((clamped / 100) * slots);
    const empty = slots - filled;
    return `[ ${'▰'.repeat(filled)}${'▱'.repeat(empty)} ]`;
  }

  async toggleAutoApprove() {
    this.autoApprove = !this.autoApprove;
    this.updateAutoApproveUI();
    try {
      await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dangerously_skip_permissions: this.autoApprove })
      });
    } catch (e) {
      console.warn('Failed to persist auto-approve setting:', e);
    }
  }

  updateAutoApproveUI() {
    const chip = document.getElementById('deck-chip-autoapprove');
    const pill = document.getElementById('btn-toggle-autoapprove');
    if (chip) {
      chip.classList.toggle('active', this.autoApprove);
      const label = chip.querySelector('.chip-label');
      if (label) label.textContent = this.autoApprove ? 'Auto-Approve' : 'Manual Approval';
    }
    if (pill) {
      pill.classList.toggle('active', this.autoApprove);
      const text = pill.querySelector('.pill-text');
      if (text) text.textContent = `Auto-Approve: ${this.autoApprove ? 'ON' : 'OFF'}`;
    }
  }

  updateDynamicActionButton(state, toolName = '') {
    if (!this.dom.btnSend) return;
    const label = this.dom.btnSend.querySelector('.action-text');
    const spinner = this.dom.btnSend.querySelector('.action-spinner');
    const icon = this.dom.btnSend.querySelector('.send-icon');

    this.dom.btnSend.className = 'btn-send dynamic-action-btn';

    if (state === 'thinking') {
      this.dom.btnSend.classList.add('btn-thinking');
      if (label) label.textContent = 'Thinking...';
      if (spinner) spinner.style.display = 'inline-block';
      if (icon) icon.style.display = 'none';
    } else if (state === 'executing') {
      this.dom.btnSend.classList.add('btn-executing');
      const cleanName = (toolName || 'tool').replace(/_/g, ' ');
      if (label) label.textContent = `Executing ${cleanName}...`;
      if (spinner) spinner.style.display = 'inline-block';
      if (icon) icon.style.display = 'none';
    } else {
      if (label) label.textContent = 'Send';
      if (spinner) spinner.style.display = 'none';
      if (icon) { icon.style.display = 'inline'; icon.textContent = '↑'; }
    }
  }

  renderConversationList() {
    this.dom.convList.innerHTML = '';
    const countBadge = document.getElementById('sidebar-session-count');
    if (countBadge) countBadge.textContent = this.conversations.length;

    if (this.conversations.length === 0) {
      this.dom.convList.innerHTML = '<div style="padding: 12px; font-size: 12px; color: var(--text-muted); text-align: center;">No active sessions</div>';
      return;
    }

    this.conversations.forEach(conv => {
      const isRunning = (this.isGenerating && conv.id === this.activeConversationId) ||
        this.generatingSessions.has(conv.id) ||
        (this.processes || []).some(p => p.conversation_id === conv.id && (p.state === 'R' || p.is_engine_managed));

      const item = document.createElement('div');
      item.className = 'conv-item' + (conv.id === this.activeConversationId ? ' active' : '') + (isRunning ? ' running' : '');
      item.onclick = () => this.loadConversation(conv.id);

      const content = document.createElement('div');
      content.className = 'conv-item-content';

      const title = document.createElement('div');
      title.className = 'conv-item-title';
      if (isRunning) {
        title.innerHTML = `<span class="conv-running-dot" title="Executing in background"></span>${this.escapeHtml(conv.title || 'Conversation Session')}`;
      } else {
        title.textContent = conv.title || 'Conversation Session';
      }

      const tagsRow = document.createElement('div');
      tagsRow.className = 'session-tags-row';

      const branchTag = document.createElement('span');
      branchTag.className = 'session-branch-tag';
      branchTag.innerHTML = `<span>⑂</span> <span>${this.escapeHtml(conv.branch || 'main')}</span>`;

      const relTime = document.createElement('span');
      relTime.className = 'session-relative-time';
      relTime.textContent = this.formatRelativeTime(conv.updated_at);

      const turnsTag = document.createElement('span');
      turnsTag.className = 'session-relative-time';
      turnsTag.textContent = `• ${conv.step_count || 0} turns`;

      tagsRow.appendChild(branchTag);
      tagsRow.appendChild(relTime);
      tagsRow.appendChild(turnsTag);

      content.appendChild(title);
      content.appendChild(tagsRow);

      const delBtn = document.createElement('button');
      delBtn.className = 'conv-item-delete';
      delBtn.title = 'Delete Conversation';
      delBtn.innerHTML = '✕';
      delBtn.onclick = (e) => this.deleteConversation(conv.id, e);

      item.appendChild(content);
      item.appendChild(delBtn);
      this.dom.convList.appendChild(item);
    });
  }

  renderChatMessages() {
    if (this.messages.length === 0) {
      this.dom.welcomeView.style.display = 'flex';
      this.dom.chatInner.querySelectorAll('.message-row, .message-row-btw').forEach(e => e.remove());
      return;
    }

    this.dom.welcomeView.style.display = 'none';
    this.dom.chatInner.querySelectorAll('.message-row, .message-row-btw').forEach(e => e.remove());

    this.messages.forEach(msg => {
      const row = this.createMessageRowElement(msg);
      this.dom.chatInner.appendChild(row);
    });

    // Handle any images loading asynchronously so scroll is kept pinned
    this.dom.chatInner.querySelectorAll('img').forEach(img => {
      if (!img.complete) {
        img.addEventListener('load', () => this.scrollToBottom(false, false), { once: true });
        img.addEventListener('error', () => this.scrollToBottom(false, false), { once: true });
      }
    });

    this.scrollToBottom(false, true);
  }

  isReadTool(name) {
    if (!name) return false;
    const n = name.toLowerCase();
    return n.includes('read_') || n.includes('view_file') || n.includes('list_dir') ||
           n.includes('search_files') || n.includes('cat') || n.includes('grep') ||
           n.includes('head') || n.includes('tail') || n.includes('file_search');
  }

  isWriteTool(name) {
    if (!name) return false;
    const n = name.toLowerCase();
    return n.includes('write_') || n.includes('edit_') || n.includes('replace_') ||
           n.includes('patch') || n.includes('sed_') || n.includes('save_file');
  }

  isCommandTool(name) {
    if (!name) return false;
    const n = name.toLowerCase();
    return n.includes('run_command') || n.includes('exec') || n.includes('shell') || n.includes('terminal');
  }

  groupToolCalls(toolCalls) {
    const groups = [];
    let currentBatch = [];

    const flushBatch = () => {
      if (currentBatch.length === 1) {
        groups.push({ type: 'single', tool: currentBatch[0] });
      } else if (currentBatch.length > 1) {
        groups.push({ type: 'batch_reads', tools: [...currentBatch] });
      }
      currentBatch = [];
    };

    toolCalls.forEach(tc => {
      if (this.isReadTool(tc.name)) {
        currentBatch.push(tc);
      } else {
        flushBatch();
        groups.push({ type: 'single', tool: tc });
      }
    });
    flushBatch();
    return groups;
  }

  createReasoningBlockElement(thinking, duration, usage) {
    const block = document.createElement('div');
    block.className = 'reasoning-block';

    const durText = duration ? ` • ${duration.toFixed(1)}s` : '';
    const tokText = (usage && usage.thinking_tokens) ? ` (${usage.thinking_tokens.toLocaleString()} tokens)` : '';

    const header = document.createElement('div');
    header.className = 'reasoning-header';
    header.innerHTML = `
      <div class="reasoning-title-group">
        <span class="reasoning-icon">💭</span>
        <span>Reasoning Chain${durText}${tokText}</span>
      </div>
      <span class="reasoning-toggle-arrow">▼</span>
    `;

    const body = document.createElement('div');
    body.className = 'reasoning-body';
    body.style.display = 'none';
    body.textContent = thinking;

    header.onclick = () => {
      const isClosed = body.style.display === 'none';
      body.style.display = isClosed ? 'block' : 'none';
      block.classList.toggle('open', isClosed);
    };

    block.appendChild(header);
    block.appendChild(body);
    return block;
  }

  createBatchReadsElement(tools) {
    const card = document.createElement('div');
    card.className = 'batch-reads-card';

    let totalDur = 0;
    tools.forEach(t => {
      if (t.duration_seconds) totalDur += t.duration_seconds;
    });
    const durStr = totalDur > 0 ? ` • ${Math.round(totalDur * 1000)}ms` : '';

    const header = document.createElement('div');
    header.className = 'batch-reads-header';
    header.innerHTML = `
      <div class="batch-reads-title">
        <span class="batch-arrow">▸</span>
        <span>Analyzed ${tools.length} context files (click to expand)${durStr}</span>
      </div>
      <span class="batch-reads-badge">${tools.length} READS</span>
    `;

    const list = document.createElement('div');
    list.className = 'batch-checklist';
    list.style.display = 'none';

    tools.forEach((t) => {
      const row = document.createElement('div');
      row.className = 'batch-check-row';

      const path = (t.args && (t.args.Path || t.args.AbsolutePath || t.args.TargetFile)) || t.summary || 'context file';
      const lines = (t.args && t.args.StartLine && t.args.EndLine) ? `#L${t.args.StartLine}-${t.args.EndLine}` : '';
      const dur = t.duration_seconds ? `${Math.round(t.duration_seconds * 1000)}ms` : 'done';

      row.innerHTML = `
        <div class="batch-check-left">
          <span class="batch-check-icon">✔</span>
          <span class="batch-file-path" title="${this.escapeHtml(path)}">${this.escapeHtml(path)}</span>
          ${lines ? `<span class="batch-line-range">${lines}</span>` : ''}
        </div>
        <div style="display: flex; align-items: center; gap: 8px;">
          <span class="action-duration">${dur}</span>
          <button class="batch-peek-btn" title="Peek content">Inspect</button>
        </div>
      `;

      const peekBtn = row.querySelector('.batch-peek-btn');
      const peekBox = document.createElement('div');
      peekBox.className = 'batch-file-peek-content';
      peekBox.style.display = 'none';
      peekBox.textContent = t.output || '(File read completed with empty output)';

      peekBtn.onclick = (e) => {
        e.stopPropagation();
        const open = peekBox.style.display !== 'none';
        peekBox.style.display = open ? 'none' : 'block';
        peekBtn.textContent = open ? 'Inspect' : 'Hide';
      };

      list.appendChild(row);
      list.appendChild(peekBox);
    });

    header.onclick = () => {
      const isOpen = list.style.display !== 'none';
      list.style.display = isOpen ? 'none' : 'flex';
      card.classList.toggle('open', !isOpen);
    };

    card.appendChild(header);
    card.appendChild(list);
    return card;
  }

  createDiffViewer(path, args, output) {
    const container = document.createElement('div');
    container.className = 'diff-view-container';

    let target = (args && args.Target) || '';
    let replacement = (args && args.Replacement) || '';
    if (!target && args && args.Content) {
      replacement = args.Content;
    }

    const targetLines = target ? target.split('\n') : [];
    const repLines = replacement ? replacement.split('\n') : [];

    const delCount = targetLines.length;
    const addCount = repLines.length;

    let tableHtml = '<div class="diff-table">';
    tableHtml += `
      <div class="diff-line line-chunk">
        <span class="diff-marker">@@</span>
        <span class="diff-content">@@ -1,${delCount || 1} +1,${addCount || 1} @@ ${this.escapeHtml(path)}</span>
      </div>
    `;

    targetLines.forEach((line, i) => {
      tableHtml += `
        <div class="diff-line line-del">
          <span class="diff-gutter">${i + 1}</span>
          <span class="diff-marker">-</span>
          <span class="diff-content">${this.escapeHtml(line)}</span>
        </div>
      `;
    });

    repLines.forEach((line, i) => {
      tableHtml += `
        <div class="diff-line line-add">
          <span class="diff-gutter">${i + 1}</span>
          <span class="diff-marker">+</span>
          <span class="diff-content">${this.escapeHtml(line)}</span>
        </div>
      `;
    });

    tableHtml += '</div>';

    container.innerHTML = `
      <div class="diff-toolbar">
        <span class="diff-path">${this.escapeHtml(path || 'file')}</span>
        <div class="diff-stats">
          ${addCount ? `<span class="diff-stat-add">+${addCount}</span>` : ''}
          ${delCount ? `<span class="diff-stat-del">-${delCount}</span>` : ''}
        </div>
      </div>
      ${tableHtml}
    `;

    return container;
  }

  createTerminalOutput(cmd, output, isDone, duration) {
    const container = document.createElement('div');
    container.className = 'terminal-card-output';

    const outputStr = output || '';
    const isError = outputStr && (outputStr.includes('Command exited with code 1') || outputStr.includes('exit status 1') || outputStr.includes('FAILED') || outputStr.includes('Error:'));
    const exitBadge = isDone ?
      (isError ? '<span class="action-status-pill status-error">✕ exit 1</span>' : '<span class="action-status-pill status-success">✔ exit 0</span>') :
      '<span class="action-status-pill status-running">⚡ running</span>';

    const displayOutput = outputStr.trim() ? outputStr : (isDone ? '(Command completed with no stdout/stderr)' : '(executing command...)');

    container.innerHTML = `
      <div class="terminal-titlebar">
        <div style="display: flex; align-items: center; gap: 10px; overflow: hidden; flex: 1;">
          <div class="terminal-dots">
            <span class="terminal-dot dot-red"></span>
            <span class="terminal-dot dot-yellow"></span>
            <span class="terminal-dot dot-green"></span>
          </div>
          <span class="terminal-cmd-display" title="$ ${this.escapeHtml(cmd)}">$ ${this.escapeHtml(cmd)}</span>
        </div>
        <div style="display: flex; align-items: center; gap: 8px; flex-shrink: 0;">
          ${exitBadge}
          <button class="batch-peek-btn btn-copy-terminal" title="Copy output">Copy</button>
        </div>
      </div>
      <pre class="terminal-text-block"><code>${this.escapeHtml(displayOutput)}</code></pre>
    `;

    const copyBtn = container.querySelector('.btn-copy-terminal');
    if (copyBtn) {
      copyBtn.onclick = (e) => {
        e.stopPropagation();
        navigator.clipboard.writeText(outputStr || cmd).then(() => {
          copyBtn.textContent = 'Copied!';
          setTimeout(() => copyBtn.textContent = 'Copy', 1500);
        });
      };
    }

    return container;
  }

  createChatThinkingElement(msg) {
    const card = document.createElement('div');
    card.className = 'chat-thinking-center-card';

    let activeTool = null;
    let activeSummary = null;
    if (msg && msg.tool_calls && msg.tool_calls.length > 0) {
      const active = msg.tool_calls.find(t => t.state === 'ACTIVE');
      if (active) {
        activeTool = active.name;
        activeSummary = active.summary || (active.args && (active.args.CommandLine || active.args.command || active.args.cmd || active.args.Path));
      }
    }

    const title = activeTool ? `Executing ${activeTool.replace(/_/g, ' ')}...` : 'Antigravity is thinking...';
    const subtitle = activeSummary ? activeSummary : (activeTool ? 'Running homelab action in background' : 'Synthesizing response and evaluating instructions');

    card.innerHTML = `
      <div class="thinking-orbital-container">
        <div class="thinking-orbital-glow"></div>
        <div class="thinking-orbital-ring ring-outer"></div>
        <div class="thinking-orbital-ring ring-middle"></div>
        <div class="thinking-orbital-core">
          <svg viewBox="0 0 112 115" class="thinking-mark-svg" fill="none">
            <path d="M89.6992 93.695C94.3659 97.195 101.366 94.8617 94.9492 88.445C75.6992 69.7783 79.7825 18.445 55.8659 18.445C31.9492 18.445 36.0325 69.7783 16.7825 88.445C9.78251 95.445 17.3658 97.195 22.0325 93.695C40.1159 81.445 38.9492 59.8617 55.8659 59.8617C72.7825 59.8617 71.6159 81.445 89.6992 93.695Z" fill="#3186FF" />
          </svg>
        </div>
      </div>
      <div class="thinking-label-group">
        <div class="thinking-label-primary">${this.escapeHtml(title)}</div>
        <div class="thinking-label-secondary" title="${this.escapeHtml(subtitle)}">${this.escapeHtml(subtitle)}</div>
      </div>
    `;
    return card;
  }

  createActionCardElement(tc) {
    const card = document.createElement('div');
    const isDone = tc.state === 'DONE' || tc.output !== null;

    let category = 'cat-read';
    let iconSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>'; // FileSearch default

    if (this.isWriteTool(tc.name)) {
      category = 'cat-write';
      iconSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>'; // FileDiff
    } else if (this.isCommandTool(tc.name)) {
      category = 'cat-cmd';
      iconSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="4 17 10 11 4 5"></polyline><line x1="12" y1="19" x2="20" y2="19"></line></svg>'; // Terminal
    }

    card.className = `action-card ${category}`;

    const durMs = tc.duration_seconds ?
      (tc.duration_seconds < 1 ? `${Math.round(tc.duration_seconds * 1000)}ms` : `${tc.duration_seconds.toFixed(2)}s`) :
      (isDone ? 'done' : 'active');

    // Status pill determination
    let statusPill = '';
    const outputStr = tc.output || '';
    const isExitErr = outputStr.includes('Command exited with code 1') || outputStr.includes('exit status 1') || tc.state === 'ERROR';

    if (this.isCommandTool(tc.name)) {
      if (!isDone) {
        statusPill = '<span class="action-status-pill status-running">⚡ running</span>';
      } else if (isExitErr) {
        statusPill = '<span class="action-status-pill status-error">✕ exit 1</span>';
      } else {
        statusPill = '<span class="action-status-pill status-success">✔ exit 0</span>';
      }
    } else {
      if (!isDone) {
        statusPill = '<span class="action-status-pill status-running">⚡ running</span>';
      } else {
        statusPill = '<span class="action-status-pill status-success">✔ done</span>';
      }
    }

    const targetDesc = (tc.args && (tc.args.Path || tc.args.AbsolutePath || tc.args.CommandLine || tc.args.command || tc.args.cmd || tc.args.TargetFile)) || tc.summary || '';

    const header = document.createElement('div');
    header.className = 'action-header';
    header.innerHTML = `
      <div class="action-title-group">
        <span class="action-icon">${iconSvg}</span>
        <span class="action-name">${this.escapeHtml(tc.name)}</span>
        ${targetDesc ? `<span class="action-target" title="${this.escapeHtml(targetDesc)}">${this.escapeHtml(targetDesc)}</span>` : ''}
      </div>
      <div class="action-meta-right">
        <span class="action-duration">${durMs}</span>
        ${statusPill}
      </div>
    `;

    const body = document.createElement('div');
    body.className = 'action-body';

    // For run_command, ALWAYS keep visible and open by default so the user sees command contents!
    const isCommand = this.isCommandTool(tc.name);
    if (isCommand) {
      body.style.display = 'block';
      card.classList.add('open');
    } else {
      body.style.display = isDone ? 'none' : 'block';
    }

    if (this.isWriteTool(tc.name)) {
      body.appendChild(this.createDiffViewer(targetDesc, tc.args, tc.output));
    } else if (isCommand) {
      const cmd = (tc.args && (tc.args.CommandLine || tc.args.command || tc.args.cmd)) || targetDesc || 'run_command';
      body.appendChild(this.createTerminalOutput(cmd, tc.output, isDone, durMs));
    } else {
      const pre = document.createElement('pre');
      pre.className = 'terminal-text-block';
      pre.textContent = tc.output || (isDone ? '(Completed with empty output)' : '(Reading file...)');
      body.appendChild(pre);
    }

    header.onclick = () => {
      const isOpen = body.style.display !== 'none';
      body.style.display = isOpen ? 'none' : 'block';
      card.classList.toggle('open', !isOpen);
    };

    card.appendChild(header);
    card.appendChild(body);
    return card;
  }

  createMessageRowElement(msg) {
    if (msg.role === 'btw') {
      const row = document.createElement('div');
      row.className = 'message-row-btw';
      const interruptBadge = msg.interrupt ? '<span class="btw-badge-tag" style="border-color: #ef4444; color: #f87171;">INTERRUPTED</span>' : '';
      row.innerHTML = `
        <div class="btw-card">
          <div class="btw-header">
            <span class="btw-glow">⚡</span>
            <span>/btw Steering Instruction</span>
            <span class="btw-badge-tag">DELIVERED</span>
            ${interruptBadge}
            <span style="margin-left: auto; font-size: 10px; font-weight: normal; color: rgba(251, 191, 36, 0.7);">${new Date(msg.timestamp || Date.now()).toLocaleTimeString()}</span>
          </div>
          <div class="btw-body">${this.escapeHtml(msg.content)}</div>
        </div>
      `;
      return row;
    }

    const row = document.createElement('div');
    row.className = `message-row ${msg.role}`;

    const avatar = document.createElement('div');
    avatar.className = `avatar ${msg.role}`;
    if (msg.role === 'user') {
      avatar.textContent = '👤';
    } else {
      avatar.innerHTML = '<img src="/static/assets/antigravity-mark.svg?v=2" class="avatar-antigravity-img" alt="AGY" />';
    }

    const bubble = document.createElement('div');
    bubble.className = 'message-bubble';

    // Agent Reasoning Block (Chain of thought with quote style)
    if (msg.thinking && msg.thinking.trim()) {
      bubble.appendChild(this.createReasoningBlockElement(msg.thinking, msg.duration_seconds, msg.usage));
    }

    // Tool Calls with Smart Batch Aggregation & Semantic Categorization
    if (msg.tool_calls && msg.tool_calls.length > 0) {
      const toolGroups = this.groupToolCalls(msg.tool_calls);
      toolGroups.forEach(group => {
        if (group.type === 'batch_reads') {
          bubble.appendChild(this.createBatchReadsElement(group.tools));
        } else if (group.type === 'single') {
          bubble.appendChild(this.createActionCardElement(group.tool));
        }
      });
    }

    // Message text
    if (msg.role === 'user') {
      const textEl = document.createElement('div');
      textEl.className = 'message-text markdown-body';
      textEl.textContent = msg.content;
      bubble.appendChild(textEl);
    } else {
      const hasText = msg.content && msg.content.trim().length > 0;
      if (hasText) {
        const textEl = document.createElement('div');
        textEl.className = 'message-text markdown-body';
        try {
          textEl.innerHTML = marked.parse(msg.content);
          this.attachCopyCodeButtons(textEl);
        } catch (e) {
          textEl.textContent = msg.content;
        }
        if (msg.isStreaming) {
          const pulse = document.createElement('span');
          pulse.className = 'streaming-pulse';
          textEl.appendChild(pulse);
        }
        bubble.appendChild(textEl);
      }

      // If streaming, and content is empty OR an active tool is executing, show the Antigravity spinner
      const hasActiveTool = msg.tool_calls && msg.tool_calls.some(t => t.state === 'ACTIVE');
      if (msg.isStreaming && (!hasText || hasActiveTool)) {
        bubble.appendChild(this.createChatThinkingElement(msg));
      }
    }

    // Message Action Bar (Speak / Listen) for assistant messages
    if (msg.role === 'assistant' && msg.content && !msg.isStreaming) {
      const actionsEl = document.createElement('div');
      actionsEl.className = 'message-actions-bar';
      const speakBtn = document.createElement('button');
      speakBtn.className = 'btn-msg-action btn-msg-speak';
      speakBtn.title = 'Citește răspunsul cu voce tare (TTS)';
      speakBtn.innerHTML = '<span>🔊</span> Vorbește';
      speakBtn.onclick = (e) => {
        e.stopPropagation();
        if (this.jarvis) {
          if (this.jarvis.isSpeaking) {
            this.jarvis.stopSpeaking();
          } else {
            this.jarvis.speak(msg.content);
            speakBtn.classList.add('speaking');
            speakBtn.innerHTML = '<span>⏹</span> Oprește';
          }
        }
      };
      actionsEl.appendChild(speakBtn);
      bubble.appendChild(actionsEl);
    }

    // Metadata footer
    if (msg.usage || msg.duration_seconds) {
      const metaEl = document.createElement('div');
      metaEl.className = 'message-meta';
      const duration = msg.duration_seconds ? `${msg.duration_seconds.toFixed(1)}s` : '';
      const tokens = msg.usage ? `${msg.usage.output_tokens || 0} tokens` : '';
      metaEl.textContent = [duration, tokens].filter(Boolean).join(' • ');
      bubble.appendChild(metaEl);
    }

    row.appendChild(avatar);
    row.appendChild(bubble);
    return row;
  }

  updateStreamingMessageUI() {
    // Only update the last message row
    const rows = this.dom.chatInner.querySelectorAll('.message-row.assistant');
    if (rows.length === 0) return;
    const lastRow = rows[rows.length - 1];

    if (this.currentAssistantMessage) {
      const replacement = this.createMessageRowElement(this.currentAssistantMessage);
      lastRow.replaceWith(replacement);
      this.scrollToBottom(false, false);
    }
  }

  onJarvisSpeechEnded() {
    if (this.dom.chatInner) {
      this.dom.chatInner.querySelectorAll('.btn-msg-speak').forEach(btn => {
        btn.classList.remove('speaking');
        btn.innerHTML = '<span>🔊</span> Vorbește';
      });
    }
    this.jarvis?.updateVoiceToggleUI();
  }

  attachCopyCodeButtons(container) {
    container.querySelectorAll('pre').forEach(pre => {
      if (pre.querySelector('.btn-copy-code')) return;
      const btn = document.createElement('button');
      btn.className = 'btn-copy-code';
      btn.textContent = 'Copy';
      btn.onclick = () => {
        const code = pre.querySelector('code');
        navigator.clipboard.writeText(code ? code.innerText : pre.innerText).then(() => {
          btn.textContent = 'Copied!';
          setTimeout(() => btn.textContent = 'Copy', 2000);
        });
      };
      pre.appendChild(btn);
    });
  }

  scrollToBottom(smooth = false, scheduleRetries = true) {
    if (!this.dom.chatScroll) return;

    const performScroll = () => {
      const el = this.dom.chatScroll;
      if (!el) return;
      el.scrollTop = el.scrollHeight + 10000;
      const last = this.dom.chatInner ? this.dom.chatInner.lastElementChild : null;
      if (last && typeof last.scrollIntoView === 'function') {
        try {
          last.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'end' });
        } catch (e) {
          el.scrollTop = el.scrollHeight + 10000;
        }
      }
    };

    performScroll();
    requestAnimationFrame(performScroll);

    if (scheduleRetries) {
      setTimeout(performScroll, 50);
      setTimeout(performScroll, 150);
      setTimeout(performScroll, 300);
      setTimeout(performScroll, 500);
      setTimeout(performScroll, 800);
    }
  }

  escapeHtml(str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // --- Unified Settings, Discord & Host Specs Modal Logic ---

  switchSettingsTab(tabId) {
    const tabs = document.querySelectorAll('.settings-tab-btn');
    const contents = document.querySelectorAll('.settings-tab-content');
    tabs.forEach(t => {
      if (t.getAttribute('data-tab') === tabId) {
        t.classList.add('active');
      } else {
        t.classList.remove('active');
      }
    });
    contents.forEach(c => {
      if (c.id === tabId) {
        c.classList.add('active');
      } else {
        c.classList.remove('active');
      }
    });
    if (tabId === 'tab-host') {
      this.loadSystemInfoForm();
    } else if (tabId === 'tab-branding') {
      this.loadBrandingForm();
    } else if (tabId === 'tab-discord') {
      this.loadChannelsForm();
    } else if (tabId === 'tab-jarvis') {
      this.loadJarvisSettingsForm();
    }
  }

  async openSettingsModal(activeTab = 'tab-general') {
    this.closeSidebar();
    if (this.dom.modalSettings) {
      this.dom.modalSettings.style.display = 'flex';
      this.switchSettingsTab(activeTab);
    }
    await Promise.all([
      this.loadSettingsForm(),
      this.loadChannelsForm(),
      this.loadBrandingForm(),
      this.loadSystemInfoForm(),
      this.loadJarvisSettingsForm()
    ]);
  }

  async openChannelsModal() {
    this.openSettingsModal('tab-discord');
  }

  async openSystemModal() {
    this.openSettingsModal('tab-host');
  }

  async loadSettingsForm() {
    try {
      const res = await fetch('/api/settings');
      const s = await res.json();
      const elModel = document.getElementById('settings-model');
      const elEffort = document.getElementById('settings-effort');
      const elMode = document.getElementById('settings-mode');
      const elCwd = document.getElementById('settings-cwd');
      const elSkip = document.getElementById('settings-skip-permissions');

      if (elModel && s.default_model !== undefined) elModel.value = s.default_model;
      if (elEffort && s.default_effort !== undefined) elEffort.value = s.default_effort;
      if (elMode && s.default_mode !== undefined) elMode.value = s.default_mode;
      if (elCwd && s.default_cwd !== undefined) elCwd.value = s.default_cwd;
      if (elSkip && s.dangerously_skip_permissions !== undefined) elSkip.checked = s.dangerously_skip_permissions;
    } catch (e) {
      console.error('Failed to load settings:', e);
    }
  }

  switchChannelSubTab(channelKey) {
    document.querySelectorAll('.channel-sub-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.subtab === `channel-${channelKey}`);
    });
    document.querySelectorAll('.channel-summary-card').forEach(card => {
      card.classList.toggle('active', card.dataset.channelTarget === channelKey);
    });
    document.querySelectorAll('.channel-sub-content').forEach(sec => {
      sec.classList.toggle('active', sec.id === `subtab-channel-${channelKey}`);
    });
  }

  async loadChannelsForm() {
    try {
      const [settingsRes, chRes, keyRes] = await Promise.all([
        fetch('/api/settings'),
        fetch('/api/channels'),
        fetch('/api/channels/webhook/key').catch(() => null)
      ]);
      const s = await settingsRes.json();
      const channels = await chRes.json();
      const keyData = keyRes && keyRes.ok ? await keyRes.json() : null;

      // Populate Webhook URLs with current origin
      const origin = window.location.origin;
      const elWaWebhook = document.getElementById('whatsapp-webhook-url-display');
      if (elWaWebhook) elWaWebhook.value = `${origin}/api/channels/whatsapp/webhook`;

      const elImWebhook = document.getElementById('imessage-webhook-url-display');
      if (elImWebhook) elImWebhook.value = `${origin}/api/channels/imessage/webhook`;

      const elTrigger = document.getElementById('webhook-trigger-url-display');
      if (elTrigger) elTrigger.value = `${origin}/api/channels/webhook/trigger`;

      this.populateDiscordForm(s, channels.find(c => c.id === 'discord'));
      this.populateTelegramForm(s, channels.find(c => c.id === 'telegram'));
      this.populateWhatsAppForm(s, channels.find(c => c.id === 'whatsapp'));
      this.populateiMessageForm(s, channels.find(c => c.id === 'imessage'));
      this.populateWebhookForm(s, channels.find(c => c.id === 'webhook'), keyData);
    } catch (e) {
      console.error('Failed to load channels info:', e);
    }
  }

  populateDiscordForm(s, discord) {
    const elToggle = document.getElementById('discord-enable-toggle');
    const elToken = document.getElementById('discord-token-input');
    const elPrefix = document.getElementById('discord-prefix-input');
    const elChannels = document.getElementById('discord-channels-input');
    const elAutothread = document.getElementById('discord-autothread-toggle');
    const elTools = document.getElementById('discord-tools-toggle');

    if (elToggle) elToggle.checked = !!s.discord_enabled;
    if (elToken) {
      elToken.placeholder = s.discord_bot_token_set ? `Configured (${s.discord_bot_token_masked})` : 'Enter Discord Bot Token';
      elToken.value = '';
    }
    if (elPrefix) elPrefix.value = s.discord_prefix || '!agy';
    if (elChannels) elChannels.value = (s.discord_allowed_channels || []).join(', ');
    if (elAutothread) elAutothread.checked = !!s.discord_auto_thread;
    if (elTools) elTools.checked = s.discord_show_tools !== false;

    const statusBox = document.getElementById('discord-live-status');
    if (discord && statusBox) {
      statusBox.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
          <div>
            <span class="status-indicator ${discord.status}"></span>
            <strong>Discord Bot:</strong> <span style="text-transform:uppercase; font-weight:700;">${discord.status}</span>
          </div>
          ${discord.status === 'online' ? '<span class="brand-badge" style="background:rgba(0,185,92,0.15); color:var(--success);">ACTIVE</span>' : '<span class="brand-badge" style="background:rgba(252,65,61,0.15); color:var(--danger);">STOPPED</span>'}
        </div>
        <div style="font-size:13px; line-height:1.6; color:var(--text-secondary);">
          <strong>Bot User:</strong> ${discord.bot_user ? '@' + discord.bot_user : 'None'}<br>
          <strong>Connected Servers:</strong> ${discord.guilds || 0}<br>
          <strong>Tracked Threads:</strong> ${discord.tracked_threads || 0}
          ${discord.last_error ? `<br><span style="color:var(--danger)"><strong>Error:</strong> ${this.escapeHtml(discord.last_error)}</span>` : ''}
        </div>
      `;
    }
  }

  populateTelegramForm(s, telegram) {
    const elToggle = document.getElementById('telegram-enable-toggle');
    const elToken = document.getElementById('telegram-token-input');
    const elUsers = document.getElementById('telegram-users-input');
    const elTools = document.getElementById('telegram-tools-toggle');

    if (elToggle) elToggle.checked = !!s.telegram_enabled;
    if (elToken) {
      elToken.placeholder = s.telegram_bot_token_set ? `Configured (${s.telegram_bot_token_masked})` : 'e.g. 123456789:ABCdefGhIJKlmNoPQRsTUVwxyZ';
      elToken.value = '';
    }
    if (elUsers) elUsers.value = (s.telegram_allowed_users || []).join(', ');
    if (elTools) elTools.checked = s.telegram_show_tools !== false;

    const statusBox = document.getElementById('telegram-live-status');
    if (telegram && statusBox) {
      statusBox.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
          <div>
            <span class="status-indicator ${telegram.status}"></span>
            <strong>Telegram Bot:</strong> <span style="text-transform:uppercase; font-weight:700;">${telegram.status}</span>
          </div>
          ${telegram.status === 'online' ? '<span class="brand-badge" style="background:rgba(0,185,92,0.15); color:var(--success);">ACTIVE</span>' : '<span class="brand-badge" style="background:rgba(252,65,61,0.15); color:var(--danger);">STOPPED</span>'}
        </div>
        <div style="font-size:13px; line-height:1.6; color:var(--text-secondary);">
          <strong>Bot User:</strong> ${telegram.bot_user ? '@' + telegram.bot_user : 'None'}<br>
          <strong>Connection:</strong> HTTPS Long-Polling (Sub-50ms)<br>
          <strong>Tracked Chats:</strong> ${telegram.tracked_chats || 0}
          ${telegram.last_error ? `<br><span style="color:var(--danger)"><strong>Error:</strong> ${this.escapeHtml(telegram.last_error)}</span>` : ''}
        </div>
      `;
    }
  }

  populateWhatsAppForm(s, whatsapp) {
    const elToggle = document.getElementById('whatsapp-enable-toggle');
    const elMode = document.getElementById('whatsapp-mode-select');
    const elPhoneId = document.getElementById('whatsapp-phone-id-input');
    const elToken = document.getElementById('whatsapp-token-input');
    const elVerifyToken = document.getElementById('whatsapp-verify-token-input');
    const elGatewayUrl = document.getElementById('whatsapp-gateway-url-input');
    const elGatewayToken = document.getElementById('whatsapp-gateway-token-input');
    const elNumbers = document.getElementById('whatsapp-numbers-input');
    const elTools = document.getElementById('whatsapp-tools-toggle');

    if (elToggle) elToggle.checked = !!s.whatsapp_enabled;
    const mode = s.whatsapp_mode || 'cloud_api';
    if (elMode) elMode.value = mode;

    const cloudSec = document.getElementById('whatsapp-cloud-section');
    const gwSec = document.getElementById('whatsapp-gateway-section');
    if (cloudSec) cloudSec.style.display = mode === 'cloud_api' ? 'block' : 'none';
    if (gwSec) gwSec.style.display = mode === 'gateway' ? 'block' : 'none';

    if (elPhoneId) elPhoneId.value = s.whatsapp_phone_number_id || '';
    if (elToken) {
      elToken.placeholder = s.whatsapp_access_token_set ? `Configured (${s.whatsapp_access_token_masked})` : 'Enter Meta Access Token';
      elToken.value = '';
    }
    if (elVerifyToken) elVerifyToken.value = s.whatsapp_verify_token || 'agy-verify-secret';

    if (elGatewayUrl) elGatewayUrl.value = s.whatsapp_gateway_url || '';
    if (elGatewayToken) {
      elGatewayToken.placeholder = s.whatsapp_gateway_token_set ? `Configured (${s.whatsapp_gateway_token_masked})` : 'Enter Gateway API Key';
      elGatewayToken.value = '';
    }
    if (elNumbers) elNumbers.value = (s.whatsapp_allowed_numbers || []).join(', ');
    if (elTools) elTools.checked = !!s.whatsapp_show_tools;

    const statusBox = document.getElementById('whatsapp-live-status');
    if (whatsapp && statusBox) {
      statusBox.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
          <div>
            <span class="status-indicator ${whatsapp.status}"></span>
            <strong>WhatsApp:</strong> <span style="text-transform:uppercase; font-weight:700;">${whatsapp.status}</span>
          </div>
          ${whatsapp.status === 'online' ? '<span class="brand-badge" style="background:rgba(0,185,92,0.15); color:var(--success);">ACTIVE</span>' : (whatsapp.configured ? '<span class="brand-badge" style="background:rgba(49,134,255,0.15); color:var(--accent-primary);">READY</span>' : '<span class="brand-badge" style="background:rgba(252,65,61,0.15); color:var(--danger);">STOPPED</span>')}
        </div>
        <div style="font-size:13px; line-height:1.6; color:var(--text-secondary);">
          <strong>Mode:</strong> ${whatsapp.mode === 'cloud_api' ? 'Meta Cloud API' : 'Gateway Bridge'}<br>
          <strong>Tracked Contacts:</strong> ${whatsapp.tracked_contacts || 0}
          ${whatsapp.last_error ? `<br><span style="color:var(--danger)"><strong>Error:</strong> ${this.escapeHtml(whatsapp.last_error)}</span>` : ''}
        </div>
      `;
    }
  }

  populateiMessageForm(s, imessage) {
    const elToggle = document.getElementById('imessage-enable-toggle');
    const elServerUrl = document.getElementById('imessage-server-url-input');
    const elPassword = document.getElementById('imessage-password-input');
    const elSenders = document.getElementById('imessage-senders-input');
    const elTools = document.getElementById('imessage-tools-toggle');

    if (elToggle) elToggle.checked = !!s.imessage_enabled;
    if (elServerUrl) elServerUrl.value = s.imessage_server_url || '';
    if (elPassword) {
      elPassword.placeholder = s.imessage_password_set ? `Configured (${s.imessage_password_masked})` : 'Enter BlueBubbles Password';
      elPassword.value = '';
    }
    if (elSenders) elSenders.value = (s.imessage_allowed_senders || []).join(', ');
    if (elTools) elTools.checked = !!s.imessage_show_tools;

    const statusBox = document.getElementById('imessage-live-status');
    if (imessage && statusBox) {
      statusBox.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
          <div>
            <span class="status-indicator ${imessage.status}"></span>
            <strong>Apple iMessage:</strong> <span style="text-transform:uppercase; font-weight:700;">${imessage.status}</span>
          </div>
          ${imessage.status === 'online' ? '<span class="brand-badge" style="background:rgba(0,185,92,0.15); color:var(--success);">CONNECTED</span>' : (imessage.configured ? '<span class="brand-badge" style="background:rgba(49,134,255,0.15); color:var(--accent-primary);">READY</span>' : '<span class="brand-badge" style="background:rgba(252,65,61,0.15); color:var(--danger);">STOPPED</span>')}
        </div>
        <div style="font-size:13px; line-height:1.6; color:var(--text-secondary);">
          <strong>Server URL:</strong> ${imessage.server_url || 'Not configured'}<br>
          <strong>Tracked Chats:</strong> ${imessage.tracked_chats || 0}
          ${imessage.last_error ? `<br><span style="color:var(--danger)"><strong>Error:</strong> ${this.escapeHtml(imessage.last_error)}</span>` : ''}
        </div>
      `;
    }
  }

  async loadSystemInfoForm() {
    const content = document.getElementById('system-info-content');
    if (!content) return;
    try {
      const res = await fetch('/api/system');
      const sys = await res.json();
      const cpuPct = sys.cpu ? sys.cpu.percent.toFixed(1) : 'N/A';
      const load1 = sys.cpu ? sys.cpu.load_1m : 'N/A';
      const load5 = sys.cpu ? sys.cpu.load_5m : 'N/A';
      const load15 = sys.cpu ? sys.cpu.load_15m : 'N/A';
      const memPct = sys.memory ? sys.memory.percent : 'N/A';
      const diskPct = sys.disk ? sys.disk.percent : 'N/A';

      content.innerHTML = `
        <div style="font-family: var(--font-mono); font-size: 13.5px; line-height: 1.8;">
          <strong>⚡ CPU Usage:</strong> ${cpuPct}% (${sys.cores} cores, Load: ${load1}, ${load5}, ${load15})<br>
          <strong>🧠 Memory (RAM):</strong> ${memPct}% (${sys.memory ? sys.memory.used_mb : 0} MB used of ${sys.memory ? sys.memory.total_mb : 0} MB)<br>
          <strong>💾 Disk Storage:</strong> ${diskPct}% (${sys.disk ? sys.disk.used_gb : 0} GB used of ${sys.disk ? sys.disk.total_gb : 0} GB)<br>
          <hr style="border: 0; border-top: 1px solid var(--border-color); margin: 8px 0;">
          <strong>Host OS:</strong> ${sys.os || 'Linux'}<br>
          <strong>Python:</strong> ${sys.python || 'N/A'}<br>
          <strong>Antigravity Binary:</strong> ${sys.agy_bin || 'N/A'}<br>
        </div>
      `;
    } catch (e) {
      content.innerHTML = `<span style="color:var(--danger)">Error loading system specs: ${this.escapeHtml(String(e))}</span>`;
    }
  }

  async saveDiscordConfig() {
    const elToggle = document.getElementById('discord-enable-toggle');
    const elToken = document.getElementById('discord-token-input');
    const elPrefix = document.getElementById('discord-prefix-input');
    const elChannels = document.getElementById('discord-channels-input');
    const elAutothread = document.getElementById('discord-autothread-toggle');
    const elTools = document.getElementById('discord-tools-toggle');

    const enabled = elToggle ? elToggle.checked : false;
    const token = elToken ? elToken.value.trim() : '';
    const prefix = elPrefix ? elPrefix.value.trim() : '';
    const channelsStr = elChannels ? elChannels.value.trim() : '';
    const autoThread = elAutothread ? elAutothread.checked : false;
    const showTools = elTools ? elTools.checked : true;

    const allowed_channels = channelsStr ? channelsStr.split(',').map(s => s.trim()).filter(Boolean) : [];

    const payload = {
      enabled,
      prefix: prefix || '!agy',
      allowed_channels,
      auto_thread: autoThread,
      show_tools: showTools,
    };
    if (token) payload.token = token;

    try {
      const res = await fetch('/api/channels/discord/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        alert('Discord configuration updated successfully!');
        this.fetchChannels();
        this.loadChannelsForm();
      }
    } catch (e) {
      alert('Error updating Discord config: ' + e);
    }
  }

  async saveTelegramConfig() {
    const elToggle = document.getElementById('telegram-enable-toggle');
    const elToken = document.getElementById('telegram-token-input');
    const elUsers = document.getElementById('telegram-users-input');
    const elTools = document.getElementById('telegram-tools-toggle');

    const enabled = elToggle ? elToggle.checked : false;
    const token = elToken ? elToken.value.trim() : '';
    const usersStr = elUsers ? elUsers.value.trim() : '';
    const showTools = elTools ? elTools.checked : true;

    const allowed_users = usersStr ? usersStr.split(',').map(s => s.trim()).filter(Boolean) : [];

    const payload = {
      enabled,
      allowed_users,
      show_tools: showTools,
    };
    if (token) payload.token = token;

    try {
      const res = await fetch('/api/channels/telegram/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        alert('Telegram bot configuration updated successfully!');
        this.fetchChannels();
        this.loadChannelsForm();
      }
    } catch (e) {
      alert('Error updating Telegram config: ' + e);
    }
  }

  async saveWhatsAppConfig() {
    const elToggle = document.getElementById('whatsapp-enable-toggle');
    const elMode = document.getElementById('whatsapp-mode-select');
    const elPhoneId = document.getElementById('whatsapp-phone-id-input');
    const elToken = document.getElementById('whatsapp-token-input');
    const elVerifyToken = document.getElementById('whatsapp-verify-token-input');
    const elGatewayUrl = document.getElementById('whatsapp-gateway-url-input');
    const elGatewayToken = document.getElementById('whatsapp-gateway-token-input');
    const elNumbers = document.getElementById('whatsapp-numbers-input');
    const elTools = document.getElementById('whatsapp-tools-toggle');

    const enabled = elToggle ? elToggle.checked : false;
    const mode = elMode ? elMode.value : 'cloud_api';
    const phoneId = elPhoneId ? elPhoneId.value.trim() : '';
    const token = elToken ? elToken.value.trim() : '';
    const verifyToken = elVerifyToken ? elVerifyToken.value.trim() : '';
    const gatewayUrl = elGatewayUrl ? elGatewayUrl.value.trim() : '';
    const gatewayToken = elGatewayToken ? elGatewayToken.value.trim() : '';
    const numbersStr = elNumbers ? elNumbers.value.trim() : '';
    const showTools = elTools ? elTools.checked : false;

    const allowed_numbers = numbersStr ? numbersStr.split(',').map(s => s.trim()).filter(Boolean) : [];

    const payload = {
      enabled,
      mode,
      phone_number_id: phoneId,
      verify_token: verifyToken,
      gateway_url: gatewayUrl,
      allowed_numbers,
      show_tools: showTools,
    };
    if (token) payload.access_token = token;
    if (gatewayToken) payload.gateway_token = gatewayToken;

    try {
      const res = await fetch('/api/channels/whatsapp/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        alert('WhatsApp configuration updated successfully!');
        this.fetchChannels();
        this.loadChannelsForm();
      }
    } catch (e) {
      alert('Error updating WhatsApp config: ' + e);
    }
  }

  async saveiMessageConfig() {
    const elToggle = document.getElementById('imessage-enable-toggle');
    const elServerUrl = document.getElementById('imessage-server-url-input');
    const elPassword = document.getElementById('imessage-password-input');
    const elSenders = document.getElementById('imessage-senders-input');
    const elTools = document.getElementById('imessage-tools-toggle');

    const enabled = elToggle ? elToggle.checked : false;
    const serverUrl = elServerUrl ? elServerUrl.value.trim() : '';
    const password = elPassword ? elPassword.value.trim() : '';
    const sendersStr = elSenders ? elSenders.value.trim() : '';
    const showTools = elTools ? elTools.checked : false;

    const allowed_senders = sendersStr ? sendersStr.split(',').map(s => s.trim()).filter(Boolean) : [];

    const payload = {
      enabled,
      server_url: serverUrl,
      allowed_senders,
      show_tools: showTools,
    };
    if (password) payload.password = password;

    try {
      const res = await fetch('/api/channels/imessage/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        alert('iMessage configuration updated successfully!');
        this.fetchChannels();
        this.loadChannelsForm();
      }
    } catch (e) {
      alert('Error updating iMessage config: ' + e);
    }
  }

  populateWebhookForm(s, webhook, keyData) {
    const elToggle = document.getElementById('webhook-enable-toggle');
    const elRequireAuth = document.getElementById('webhook-require-auth-toggle');
    const elKeyInput = document.getElementById('webhook-api-key-input');
    const elAllowedIps = document.getElementById('webhook-allowed-ips-input');
    const elLiveDot = document.getElementById('webhook-live-dot');
    const elLiveText = document.getElementById('webhook-live-status-text');
    const elBadge = document.getElementById('webhook-security-badge');

    const enabled = s.webhook_enabled !== undefined ? !!s.webhook_enabled : true;
    const requireAuth = s.webhook_require_auth !== undefined ? !!s.webhook_require_auth : true;
    const apiKey = (keyData && keyData.api_key) || s.webhook_api_key || '';
    const allowedIps = (keyData && keyData.allowed_ips) || s.webhook_allowed_ips || [];

    if (elToggle) elToggle.checked = enabled;
    if (elRequireAuth) elRequireAuth.checked = requireAuth;
    if (elKeyInput) elKeyInput.value = apiKey;
    if (elAllowedIps) elAllowedIps.value = Array.isArray(allowedIps) ? allowedIps.join(', ') : '';

    if (elLiveDot && elLiveText && elBadge) {
      if (!enabled) {
        elLiveDot.className = 'status-indicator offline';
        elLiveText.textContent = 'OFFLINE';
        elBadge.style.background = 'rgba(239, 68, 68, 0.15)';
        elBadge.style.color = 'var(--danger)';
        elBadge.textContent = 'DISABLED';
      } else if (requireAuth) {
        elLiveDot.className = 'status-indicator online';
        elLiveText.textContent = 'ONLINE';
        elBadge.style.background = 'rgba(0, 185, 92, 0.15)';
        elBadge.style.color = 'var(--success)';
        elBadge.textContent = '🔒 PROTECTED';
      } else {
        elLiveDot.className = 'status-indicator warning';
        elLiveText.textContent = 'ONLINE (UNPROTECTED)';
        elBadge.style.background = 'rgba(245, 158, 11, 0.15)';
        elBadge.style.color = 'var(--warning)';
        elBadge.textContent = '⚠️ NO AUTH';
      }
    }

    // Update curl snippet with current URL and key
    const origin = window.location.origin;
    const triggerUrl = `${origin}/api/channels/webhook/trigger`;
    document.querySelectorAll('.webhook-display-url').forEach(el => el.textContent = triggerUrl);
    document.querySelectorAll('.webhook-display-key').forEach(el => el.textContent = apiKey ? apiKey : '<YOUR_API_KEY>');
  }

  toggleWebhookKeyVisibility() {
    const input = document.getElementById('webhook-api-key-input');
    const btn = document.getElementById('btn-toggle-webhook-key-vis');
    if (!input) return;
    if (input.type === 'password') {
      input.type = 'text';
      if (btn) btn.textContent = '🙈';
    } else {
      input.type = 'password';
      if (btn) btn.textContent = '👁️';
    }
  }

  async regenerateWebhookKey() {
    if (!confirm('Are you sure you want to regenerate the Webhook API Key? Any external systems, Home Assistant automations, or CI/CD pipelines using the current key will be rejected until updated with the new key.')) {
      return;
    }
    try {
      const res = await fetch('/api/channels/webhook/regenerate-token', { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        const input = document.getElementById('webhook-api-key-input');
        if (input) input.value = data.api_key;
        document.querySelectorAll('.webhook-display-key').forEach(el => el.textContent = data.api_key);
        alert('New Webhook API Key generated and saved successfully! Please copy it and update your external callers.');
        this.fetchChannels();
        this.loadChannelsForm();
      } else {
        alert('Failed to regenerate token.');
      }
    } catch (e) {
      alert('Error regenerating token: ' + e);
    }
  }

  async saveWebhookConfig() {
    const elToggle = document.getElementById('webhook-enable-toggle');
    const elRequireAuth = document.getElementById('webhook-require-auth-toggle');
    const elKeyInput = document.getElementById('webhook-api-key-input');
    const elAllowedIps = document.getElementById('webhook-allowed-ips-input');

    const enabled = elToggle ? elToggle.checked : true;
    const requireAuth = elRequireAuth ? elRequireAuth.checked : true;
    const apiKey = elKeyInput ? elKeyInput.value.trim() : '';
    const ipsStr = elAllowedIps ? elAllowedIps.value.trim() : '';
    const allowedIps = ipsStr ? ipsStr.split(',').map(s => s.trim()).filter(Boolean) : [];

    const payload = {
      enabled,
      require_auth: requireAuth,
      allowed_ips: allowedIps,
    };
    if (apiKey) payload.api_key = apiKey;

    try {
      const res = await fetch('/api/channels/webhook/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        alert('Webhook security settings saved successfully!');
        this.fetchChannels();
        this.loadChannelsForm();
      } else {
        const err = await res.json();
        alert('Failed to save webhook settings: ' + (err.detail || 'Unknown error'));
      }
    } catch (e) {
      alert('Error saving webhook config: ' + e);
    }
  }

  async saveSettings() {
    const elModel = document.getElementById('settings-model');
    const elEffort = document.getElementById('settings-effort');
    const elMode = document.getElementById('settings-mode');
    const elCwd = document.getElementById('settings-cwd');
    const elSkip = document.getElementById('settings-skip-permissions');

    const payload = {
      default_model: elModel ? elModel.value : (this.serverDefaultModel || 'gemini-4-hydrogen-high'),
      default_effort: elEffort ? elEffort.value : 'high',
      default_mode: elMode ? elMode.value : 'auto',
      default_cwd: elCwd ? elCwd.value : '',
      dangerously_skip_permissions: elSkip ? elSkip.checked : true,
    };
    try {
      await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      this.selectedModel = payload.default_model;
      this.selectedEffort = payload.default_effort;
      this.selectedMode = payload.default_mode;
      if (payload.default_cwd) this.selectedCwd = payload.default_cwd;
      localStorage.setItem('agy_model', this.selectedModel);
      localStorage.setItem('agy_effort', this.selectedEffort);
      localStorage.setItem('agy_mode', this.selectedMode);
      if (elModel && elModel.options && elModel.selectedIndex >= 0) {
        this.telemetry.modelName = elModel.options[elModel.selectedIndex].text;
      } else {
        this.telemetry.modelName = this.selectedModel;
      }
      this.updateModelTelemetryUI();
      if (this.dom.modalSettings) this.dom.modalSettings.style.display = 'none';
    } catch (e) {
      alert('Error saving settings: ' + e);
    }
  }

  // --- Custom Branding System ---

  hexToRgba(hex, alpha = 1) {
    if (!hex) return `rgba(49, 134, 255, ${alpha})`;
    let c = hex.replace('#', '');
    if (c.length === 3) {
      c = c.split('').map(x => x + x).join('');
    }
    const num = parseInt(c, 16);
    if (isNaN(num)) return `rgba(49, 134, 255, ${alpha})`;
    const r = (num >> 16) & 255;
    const g = (num >> 8) & 255;
    const b = num & 255;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  async fetchBranding() {
    try {
      const res = await fetch('/api/branding');
      if (res.ok) {
        const data = await res.json();
        this.branding = data;
        this.applyBranding(data);
        return;
      }
    } catch (e) {
      console.warn('Failed to fetch /api/branding, checking settings fallback:', e);
    }

    try {
      const res = await fetch('/api/settings');
      if (res.ok) {
        const s = await res.json();
        this.branding = {
          brand_prefix: s.brand_prefix !== undefined ? s.brand_prefix : 'Google',
          brand_name: s.brand_name !== undefined ? s.brand_name : 'Antigravity',
          brand_badge: s.brand_badge !== undefined ? s.brand_badge : 'AGY 2.0',
          brand_title: s.brand_title !== undefined ? s.brand_title : 'Google Antigravity (agy)',
          brand_tagline: s.brand_tagline !== undefined ? s.brand_tagline : 'Next-generation AI agent development platform. Orchestrate, build, and deploy with Google Antigravity.',
          brand_accent_color: s.brand_accent_color || '#3186FF',
          brand_accent_secondary: s.brand_accent_secondary || '#FFE432',
          brand_logo_url: s.brand_logo_url || '',
          brand_favicon_url: s.brand_favicon_url || '/static/assets/favicon.svg',
        };
        this.applyBranding(this.branding);
      }
    } catch (e) {
      console.warn('Failed to fetch fallback settings:', e);
    }
  }

  applyBranding(b) {
    if (!b) return;
    this.branding = b;

    // Document title
    if (b.brand_title) {
      document.title = b.brand_title;
    }

    // Favicon
    if (b.brand_favicon_url) {
      const fav = document.getElementById('app-favicon');
      if (fav) fav.href = b.brand_favicon_url;
    }

    // Sidebar Identity
    const elPrefix = document.getElementById('brand-prefix-text');
    if (elPrefix) elPrefix.textContent = b.brand_prefix || '';

    const elName = document.getElementById('brand-name-text');
    if (elName) elName.textContent = b.brand_name || 'Antigravity';

    const elBadge = document.getElementById('brand-badge-pill');
    if (elBadge) elBadge.textContent = b.brand_badge || 'AGY 2.0';

    // Logos in Sidebar & Header
    const customLogoImg = document.getElementById('sidebar-brand-custom-logo');
    const svgMark = document.getElementById('brand-svg-mark');
    const brandMarkWrapper = document.getElementById('brand-mark-wrapper');
    const headerMiniCustomLogo = document.getElementById('header-mini-custom-logo');
    const headerMiniSvg = document.getElementById('header-mini-svg-mark');
    const welcomeHeroSvg = document.getElementById('welcome-svg-mark');
    const welcomeHeroCustom = document.getElementById('welcome-hero-custom-logo');

    if (b.brand_logo_url) {
      if (brandMarkWrapper) brandMarkWrapper.classList.add('has-custom-logo');
      if (customLogoImg) {
        customLogoImg.src = b.brand_logo_url;
        customLogoImg.style.display = 'block';
      }
      if (svgMark) svgMark.style.display = 'none';
      if (headerMiniCustomLogo) {
        headerMiniCustomLogo.src = b.brand_logo_url;
        headerMiniCustomLogo.style.display = 'block';
      }
      if (headerMiniSvg) headerMiniSvg.style.display = 'none';
      if (welcomeHeroCustom) {
        welcomeHeroCustom.src = b.brand_logo_url;
        welcomeHeroCustom.style.display = 'block';
      }
      if (welcomeHeroSvg) welcomeHeroSvg.style.display = 'none';
    } else {
      if (brandMarkWrapper) brandMarkWrapper.classList.remove('has-custom-logo');
      if (customLogoImg) customLogoImg.style.display = 'none';
      if (svgMark) svgMark.style.display = 'block';
      if (headerMiniCustomLogo) headerMiniCustomLogo.style.display = 'none';
      if (headerMiniSvg) headerMiniSvg.style.display = 'block';
      if (welcomeHeroCustom) welcomeHeroCustom.style.display = 'none';
      if (welcomeHeroSvg) welcomeHeroSvg.style.display = 'block';
    }

    // Welcome Screen Brand Header
    const isDefaultBrand = (!b.brand_prefix || b.brand_prefix === 'Google') && (!b.brand_name || b.brand_name === 'Antigravity');
    const welcomeDark = document.getElementById('welcome-logo-dark');
    const welcomeLight = document.getElementById('welcome-logo-light');
    const welcomeCustom = document.getElementById('welcome-custom-brand');
    const welcomePrefix = document.getElementById('welcome-custom-prefix');
    const welcomeName = document.getElementById('welcome-custom-name');

    if (isDefaultBrand && !b.brand_logo_url) {
      if (welcomeDark) welcomeDark.style.display = '';
      if (welcomeLight) welcomeLight.style.display = '';
      if (welcomeCustom) welcomeCustom.style.display = 'none';
    } else {
      if (welcomeDark) welcomeDark.style.display = 'none';
      if (welcomeLight) welcomeLight.style.display = 'none';
      if (welcomeCustom) {
        welcomeCustom.style.display = 'flex';
        if (welcomePrefix) welcomePrefix.textContent = b.brand_prefix || '';
        if (welcomeName) welcomeName.textContent = b.brand_name || 'Antigravity';
      }
    }

    // Welcome Subtitle / Tagline
    if (b.brand_tagline) {
      const elSubtitle = document.getElementById('welcome-subtitle');
      if (elSubtitle) elSubtitle.textContent = b.brand_tagline;
    }

    // Dynamic Theme Accent Colors
    if (b.brand_accent_color) {
      const color = b.brand_accent_color;
      const root = document.documentElement;
      root.style.setProperty('--accent-primary', color);
      root.style.setProperty('--accent-cyan', color);
      root.style.setProperty('--google-blue', color);
      root.style.setProperty('--border-glow', this.hexToRgba(color, 0.28));
      root.style.setProperty('--accent-light', this.hexToRgba(color, 0.12));
      root.style.setProperty('--accent-glow', `0 0 20px ${this.hexToRgba(color, 0.35)}`);
      root.style.setProperty('--accent-gradient', `linear-gradient(135deg, ${color} 0%, ${this.hexToRgba(color, 0.85)} 100%)`);
    }

    if (b.brand_accent_secondary) {
      document.documentElement.style.setProperty('--google-yellow', b.brand_accent_secondary);
    }
  }

  async loadBrandingForm() {
    try {
      if (!this.branding) {
        const res = await fetch('/api/branding');
        if (res.ok) this.branding = await res.json();
      }
      const b = this.branding || {
        brand_prefix: 'Google',
        brand_name: 'Antigravity',
        brand_badge: 'AGY 2.0',
        brand_title: 'Google Antigravity (agy)',
        brand_tagline: 'Next-generation AI agent development platform. Orchestrate, build, and deploy with Google Antigravity.',
        brand_accent_color: '#3186FF',
        brand_accent_secondary: '#FFE432',
        brand_logo_url: '',
        brand_favicon_url: '/static/assets/favicon.svg',
      };

      const setVal = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.value = val !== undefined && val !== null ? val : '';
      };

      setVal('brand-prefix-input', b.brand_prefix);
      setVal('brand-name-input', b.brand_name);
      setVal('brand-badge-input', b.brand_badge);
      setVal('brand-title-input', b.brand_title);
      setVal('brand-tagline-input', b.brand_tagline);
      setVal('brand-color-picker', b.brand_accent_color || '#3186FF');
      setVal('brand-color-hex', b.brand_accent_color || '#3186FF');
      setVal('brand-logo-input', b.brand_logo_url || '');
      setVal('brand-favicon-input', b.brand_favicon_url || '/static/assets/favicon.svg');

      this.updateBrandingPreview();
    } catch (e) {
      console.error('Failed to load branding form:', e);
    }
  }

  updateBrandingPreview() {
    const prefix = document.getElementById('brand-prefix-input')?.value || '';
    const name = document.getElementById('brand-name-input')?.value || 'Antigravity';
    const badge = document.getElementById('brand-badge-input')?.value || 'AGY 2.0';
    const tagline = document.getElementById('brand-tagline-input')?.value || '';
    const color = document.getElementById('brand-color-hex')?.value || '#3186FF';
    const logoUrl = document.getElementById('brand-logo-input')?.value || '';

    const elPrefix = document.getElementById('preview-prefix-display');
    const elName = document.getElementById('preview-name-display');
    const elBadge = document.getElementById('preview-badge-display');
    const elTagline = document.getElementById('preview-tagline-display');
    const iconBox = document.getElementById('preview-brand-icon-box');
    const svgMark = document.getElementById('preview-svg-mark');
    const customImg = document.getElementById('preview-custom-img');

    if (elPrefix) elPrefix.textContent = prefix;
    if (elName) elName.textContent = name;
    if (elBadge) elBadge.textContent = badge;
    if (elTagline) elTagline.textContent = tagline;

    if (iconBox) {
      iconBox.style.background = this.hexToRgba(color, 0.12);
      iconBox.style.borderColor = this.hexToRgba(color, 0.35);
      iconBox.style.boxShadow = 'none';
    }

    if (logoUrl) {
      if (customImg) {
        customImg.src = logoUrl;
        customImg.style.display = 'block';
      }
      if (svgMark) svgMark.style.display = 'none';
    } else {
      if (customImg) customImg.style.display = 'none';
      if (svgMark) svgMark.style.display = 'block';
      const path = svgMark?.querySelector('path');
      if (path) path.setAttribute('fill', color);
    }

    // Active state on preset swatches
    document.querySelectorAll('.swatch-btn').forEach(btn => {
      const btnColor = btn.getAttribute('data-color');
      if (btnColor && btnColor.toLowerCase() === color.toLowerCase()) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });
  }

  async saveBranding() {
    const payload = {
      brand_prefix: document.getElementById('brand-prefix-input')?.value || '',
      brand_name: document.getElementById('brand-name-input')?.value || 'Antigravity',
      brand_badge: document.getElementById('brand-badge-input')?.value || 'AGY 2.0',
      brand_title: document.getElementById('brand-title-input')?.value || 'Google Antigravity (agy)',
      brand_tagline: document.getElementById('brand-tagline-input')?.value || '',
      brand_accent_color: document.getElementById('brand-color-hex')?.value || '#3186FF',
      brand_logo_url: document.getElementById('brand-logo-input')?.value || '',
      brand_favicon_url: document.getElementById('brand-favicon-input')?.value || '/static/assets/favicon.svg',
    };

    try {
      let res = await fetch('/api/branding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) {
        // Seamless fallback to /api/settings if server hasn't restarted yet
        res = await fetch('/api/settings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      }
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      this.applyBranding(data.branding || payload);
      alert('Custom branding saved and applied successfully!');
      if (this.dom.modalSettings) this.dom.modalSettings.style.display = 'none';
    } catch (e) {
      alert('Error saving branding: ' + e);
    }
  }

  resetBranding() {
    const defaults = {
      brand_prefix: 'Google',
      brand_name: 'Antigravity',
      brand_badge: 'AGY 2.0',
      brand_title: 'Google Antigravity (agy)',
      brand_tagline: 'Next-generation AI agent development platform. Orchestrate, build, and deploy with Google Antigravity.',
      brand_accent_color: '#3186FF',
      brand_accent_secondary: '#FFE432',
      brand_logo_url: '',
      brand_favicon_url: '/static/assets/favicon.svg',
    };

    const setVal = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.value = val || '';
    };

    setVal('brand-prefix-input', defaults.brand_prefix);
    setVal('brand-name-input', defaults.brand_name);
    setVal('brand-badge-input', defaults.brand_badge);
    setVal('brand-title-input', defaults.brand_title);
    setVal('brand-tagline-input', defaults.brand_tagline);
    setVal('brand-color-picker', defaults.brand_accent_color);
    setVal('brand-color-hex', defaults.brand_accent_color);
    setVal('brand-logo-input', defaults.brand_logo_url);
    setVal('brand-favicon-input', defaults.brand_favicon_url);

    this.updateBrandingPreview();
  }

  async uploadBrandingLogo(file) {
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/branding/logo', {
        method: 'POST',
        body: formData,
      });
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      if (data.brand_logo_url) {
        const logoInput = document.getElementById('brand-logo-input');
        if (logoInput) logoInput.value = data.brand_logo_url;
        this.updateBrandingPreview();
        if (this.branding) this.branding.brand_logo_url = data.brand_logo_url;
        this.applyBranding(this.branding);
      }
    } catch (e) {
      alert('Failed to upload logo: ' + e);
    }
  }

  // --- J.A.R.V.I.S. Voice & Language Settings Logic ---

  loadJarvisSettingsForm() {
    const langSelect = document.getElementById('settings-jarvis-lang');
    const engineSelect = document.getElementById('settings-jarvis-engine');
    const voiceSelect = document.getElementById('settings-jarvis-voice');
    const rateSlider = document.getElementById('settings-jarvis-rate');
    const rateVal = document.getElementById('settings-jarvis-rate-val');
    const pitchSlider = document.getElementById('settings-jarvis-pitch');
    const pitchVal = document.getElementById('settings-jarvis-pitch-val');
    const autoSpeakCheckbox = document.getElementById('settings-jarvis-auto-speak');
    const contCheckbox = document.getElementById('settings-jarvis-continuous');
    const micTimeoutSelect = document.getElementById('settings-jarvis-mic-timeout');
    const greetingInput = document.getElementById('settings-jarvis-greeting');

    const curLang = localStorage.getItem('jarvis_rec_lang') || 'ro-RO';
    const curEngine = localStorage.getItem('jarvis_tts_engine') || 'auto';
    const curRate = parseFloat(localStorage.getItem('jarvis_rate')) || 1.05;
    const curPitch = parseFloat(localStorage.getItem('jarvis_pitch')) || 0.94;
    const curAutoSpeak = localStorage.getItem('jarvis_auto_speak_chat') !== 'false';
    const curCont = localStorage.getItem('jarvis_continuous') !== 'false';
    const curMicTimeout = localStorage.getItem('jarvis_mic_timeout') ?? '30';
    const curGreeting = localStorage.getItem('jarvis_greeting') || '';
    const curVoiceName = localStorage.getItem('jarvis_voice_name') || '';

    if (langSelect) langSelect.value = curLang;
    if (engineSelect) engineSelect.value = curEngine;
    if (rateSlider) rateSlider.value = curRate;
    if (rateVal) rateVal.textContent = curRate.toFixed(2) + 'x';
    if (pitchSlider) pitchSlider.value = curPitch;
    if (pitchVal) pitchVal.textContent = curPitch.toFixed(2);
    if (autoSpeakCheckbox) autoSpeakCheckbox.checked = curAutoSpeak;
    if (contCheckbox) contCheckbox.checked = curCont;
    if (micTimeoutSelect) micTimeoutSelect.value = curMicTimeout;
    if (greetingInput) {
      greetingInput.value = curGreeting;
      greetingInput.placeholder = curLang.startsWith('ro')
        ? "Salutare Chef! Toate sistemele sunt online. Cu ce vă pot fi de folos?"
        : "Salute Chef! Systems online, how can I assist you today?";
    }

    // Populate browser voices
    if (voiceSelect && window.speechSynthesis) {
      const populate = () => {
        const voices = window.speechSynthesis.getVoices() || [];
        voiceSelect.innerHTML = '<option value="">-- Optimal Automatic Voice --</option>';
        voices.forEach(voice => {
          const opt = document.createElement('option');
          opt.value = voice.name;
          opt.textContent = `${voice.name} (${voice.lang})${voice.default ? ' [Default]' : ''}`;
          if (curVoiceName === voice.name) {
            opt.selected = true;
          }
          voiceSelect.appendChild(opt);
        });
      };
      populate();
      if (window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged = populate;
      }
    }
  }

  saveJarvisSettings() {
    const langSelect = document.getElementById('settings-jarvis-lang');
    const engineSelect = document.getElementById('settings-jarvis-engine');
    const voiceSelect = document.getElementById('settings-jarvis-voice');
    const rateSlider = document.getElementById('settings-jarvis-rate');
    const pitchSlider = document.getElementById('settings-jarvis-pitch');
    const autoSpeakCheckbox = document.getElementById('settings-jarvis-auto-speak');
    const contCheckbox = document.getElementById('settings-jarvis-continuous');
    const micTimeoutSelect = document.getElementById('settings-jarvis-mic-timeout');
    const greetingInput = document.getElementById('settings-jarvis-greeting');

    const s = {
      language: langSelect ? langSelect.value : 'ro-RO',
      ttsEngine: engineSelect ? engineSelect.value : 'auto',
      voiceName: voiceSelect ? voiceSelect.value : '',
      rate: rateSlider ? parseFloat(rateSlider.value) : 1.05,
      pitch: pitchSlider ? parseFloat(pitchSlider.value) : 0.94,
      autoSpeak: autoSpeakCheckbox ? autoSpeakCheckbox.checked : true,
      continuous: contCheckbox ? contCheckbox.checked : true,
      micTimeout: micTimeoutSelect ? parseInt(micTimeoutSelect.value, 10) : 30,
      greeting: greetingInput ? greetingInput.value.trim() : ''
    };

    localStorage.setItem('jarvis_rec_lang', s.language);
    localStorage.setItem('jarvis_tts_engine', s.ttsEngine);
    localStorage.setItem('jarvis_voice_name', s.voiceName);
    localStorage.setItem('jarvis_rate', s.rate);
    localStorage.setItem('jarvis_pitch', s.pitch);
    localStorage.setItem('jarvis_auto_speak_chat', s.autoSpeak);
    localStorage.setItem('jarvis_continuous', s.continuous);
    localStorage.setItem('jarvis_mic_timeout', String(s.micTimeout));
    localStorage.setItem('jarvis_greeting', s.greeting);

    if (this.jarvis) {
      this.jarvis.applySettings(s);
    }

    const btn = document.getElementById('btn-save-jarvis-settings');
    if (btn) {
      const orig = btn.innerHTML;
      btn.innerHTML = '<span>✓</span> Settings Saved!';
      btn.classList.add('btn-success');
      setTimeout(() => {
        btn.innerHTML = orig;
        btn.classList.remove('btn-success');
      }, 2000);
    }
  }

  testJarvisVoice() {
    if (!this.jarvis) return;
    this.jarvis.unlockAudio();
    const langSelect = document.getElementById('settings-jarvis-lang');
    const engineSelect = document.getElementById('settings-jarvis-engine');
    const voiceSelect = document.getElementById('settings-jarvis-voice');
    const rateSlider = document.getElementById('settings-jarvis-rate');
    const pitchSlider = document.getElementById('settings-jarvis-pitch');

    this.jarvis.applySettings({
      language: langSelect ? langSelect.value : 'ro-RO',
      ttsEngine: engineSelect ? engineSelect.value : 'auto',
      voiceName: voiceSelect ? voiceSelect.value : '',
      rate: rateSlider ? parseFloat(rateSlider.value) : 1.05,
      pitch: pitchSlider ? parseFloat(pitchSlider.value) : 0.94
    });

    const isRo = this.jarvis.recognitionLanguage && this.jarvis.recognitionLanguage.startsWith('ro');
    const sample = isRo
      ? "Salutare Chef! Verificarea sistemului audio J.A.R.V.I.S. în limba română a fost realizată cu succes."
      : "Salute Chef! J.A.R.V.I.S. voice audio subsystem test completed successfully.";

    this.jarvis.speak(sample);
  }

  async fetchSystemMetrics() {
    try {
      const res = await fetch('/api/system');
      if (!res.ok) return;
      const data = await res.json();
      this.systemInfo = data;
      this.updateUsageMetersUI(data);
    } catch (e) {
      console.warn('Telemetry fetch error:', e);
    }
  }

  updateUsageMetersUI(data) {
    if (!data) return;

    // CPU Meter
    if (data.cpu) {
      const cpuPct = Math.max(0, Math.min(100, data.cpu.percent || 0));
      const cpuAscii = this.formatAsciiMeter(cpuPct, 8);
      if (this.dom.microCpuAscii) {
        this.dom.microCpuAscii.textContent = cpuAscii;
      }
      if (this.dom.meterCpuVal) {
        this.dom.meterCpuVal.textContent = `${Math.round(cpuPct)}%`;
      }
      if (this.dom.meterCpuBar) {
        this.dom.meterCpuBar.style.width = `${cpuPct}%`;
      }
      if (this.dom.headerCpuVal) {
        this.dom.headerCpuVal.textContent = `${Math.round(cpuPct)}%`;
      }
    }

    // RAM Meter
    if (data.memory) {
      const memPct = Math.max(0, Math.min(100, data.memory.percent || 0));
      const usedMb = data.memory.used_mb || 0;
      const totalMb = data.memory.total_mb || 1;
      const usedStr = usedMb >= 1024 ? (usedMb / 1024).toFixed(1) + ' GB' : Math.round(usedMb) + ' MB';
      const totalStr = totalMb >= 1024 ? (totalMb / 1024).toFixed(1) + ' GB' : Math.round(totalMb) + ' MB';
      const ramAscii = this.formatAsciiMeter(memPct, 8);

      if (this.dom.microRamAscii) {
        this.dom.microRamAscii.textContent = ramAscii;
      }
      if (this.dom.meterRamVal) {
        this.dom.meterRamVal.textContent = `${usedStr} / ${totalStr}`;
      }
      if (this.dom.meterRamBar) {
        this.dom.meterRamBar.style.width = `${memPct}%`;
      }
      if (this.dom.headerRamVal) {
        this.dom.headerRamVal.textContent = `${Math.round(memPct)}%`;
      }
    }

    // Disk Meter
    if (data.disk) {
      const diskPct = Math.max(0, Math.min(100, data.disk.percent || 0));
      const usedGb = data.disk.used_gb || 0;
      const totalGb = data.disk.total_gb || 1;

      if (this.dom.meterDiskVal) {
        this.dom.meterDiskVal.textContent = `${usedGb} / ${totalGb} GB (${Math.round(diskPct)}%)`;
      }
      if (this.dom.meterDiskBar) {
        this.dom.meterDiskBar.style.width = `${diskPct}%`;
      }
      if (this.dom.headerDiskVal) {
        this.dom.headerDiskVal.textContent = `${Math.round(diskPct)}%`;
      }
    }
  }

  // --- Quota & Telemetry Methods ---

  async fetchQuotaMetrics(force = false) {
    try {
      const url = force ? '/api/quota?refresh=true' : '/api/quota';
      const res = await fetch(url);
      if (!res.ok) return;
      const data = await res.json();
      this.updateQuotaUI(data);
    } catch (e) {
      console.warn('Quota fetch error:', e);
    }
  }

  updateQuotaUI(data) {
    if (!data) return;
    const g5h = data.gemini_5h_percent;
    const gWeekly = data.gemini_weekly_percent;

    // Header Quota Pill
    if (this.dom.headerQuotaVal) {
      this.dom.headerQuotaVal.textContent = typeof g5h === 'number' ? `${g5h}%` : '--%';
    }

    if (this.dom.headerQuotaPill) {
      let title = 'Gemini Quota Remaining';
      if (typeof g5h === 'number') title += ` • 5-Hour: ${g5h}%`;
      if (data.gemini_5h_reset) title += ` (Resets: ${data.gemini_5h_reset})`;
      if (typeof gWeekly === 'number') title += ` • Weekly: ${gWeekly}%`;
      this.dom.headerQuotaPill.title = title;
    }

    // Sidebar 5-Hour Quota Meter Peek & Detail
    if (this.dom.meterQuotaVal) {
      this.dom.meterQuotaVal.textContent = typeof g5h === 'number' ? `${g5h}%` : '--%';
    }
    if (this.dom.meterQuotaSubVal) {
      this.dom.meterQuotaSubVal.textContent = typeof g5h === 'number' ? `${g5h}%` : '--%';
    }
    if (this.dom.meterQuotaBar) {
      const pct = typeof g5h === 'number' ? Math.max(0, Math.min(100, g5h)) : 0;
      this.dom.meterQuotaBar.style.width = `${pct}%`;
      this.dom.meterQuotaBar.classList.remove('meter-bar-high', 'meter-bar-med', 'meter-bar-low');
      if (pct > 50) {
        this.dom.meterQuotaBar.classList.add('meter-bar-low');
      } else if (pct > 20) {
        this.dom.meterQuotaBar.classList.add('meter-bar-med');
      } else {
        this.dom.meterQuotaBar.classList.add('meter-bar-high');
      }
    }
    if (this.dom.meterQuotaReset) {
      if (data.gemini_5h_reset) {
        let resetStr = data.gemini_5h_reset;
        try {
          const d = new Date(resetStr);
          if (!isNaN(d.getTime())) {
            resetStr = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', timeZoneName: 'short' });
          }
        } catch (_) {}
        this.dom.meterQuotaReset.textContent = `Resets at ${resetStr}`;
      } else {
        this.dom.meterQuotaReset.textContent = '';
      }
    }

    // Sidebar Weekly Quota Meter
    if (this.dom.meterWeeklyQuotaVal) {
      this.dom.meterWeeklyQuotaVal.textContent = typeof gWeekly === 'number' ? `${gWeekly}%` : '--%';
    }
    if (this.dom.meterWeeklyQuotaBar) {
      const wpct = typeof gWeekly === 'number' ? Math.max(0, Math.min(100, gWeekly)) : 0;
      this.dom.meterWeeklyQuotaBar.style.width = `${wpct}%`;
    }
  }

  updateModelTelemetryUI() {
    const t = this.telemetry;
    const maxTokensRef = 100000;

    if (this.dom.meterInputVal) {
      this.dom.meterInputVal.textContent = `${t.inputTokens.toLocaleString()} tokens`;
    }
    if (this.dom.meterInputBar) {
      const pct = Math.min(100, Math.max(0, (t.inputTokens / maxTokensRef) * 100));
      this.dom.meterInputBar.style.width = `${pct}%`;
    }

    if (this.dom.meterOutputVal) {
      this.dom.meterOutputVal.textContent = `${t.outputTokens.toLocaleString()} tokens`;
    }
    if (this.dom.meterOutputBar) {
      const pct = Math.min(100, Math.max(0, (t.outputTokens / 8192) * 100));
      this.dom.meterOutputBar.style.width = `${pct}%`;
    }

    if (this.dom.meterThinkingVal) {
      this.dom.meterThinkingVal.textContent = `${t.thinkingTokens.toLocaleString()} tokens`;
    }
    if (this.dom.meterThinkingBar) {
      const pct = Math.min(100, Math.max(0, (t.thinkingTokens / 4096) * 100));
      this.dom.meterThinkingBar.style.width = `${pct}%`;
    }

    if (this.dom.meterCacheVal) {
      this.dom.meterCacheVal.textContent = `${t.cacheReadTokens.toLocaleString()} tokens`;
    }
    if (this.dom.meterCacheBar) {
      const pct = Math.min(100, Math.max(0, (t.cacheReadTokens / maxTokensRef) * 100));
      this.dom.meterCacheBar.style.width = `${pct}%`;
    }

    const total = t.totalTokens || (t.inputTokens + t.outputTokens);
    if (this.dom.telemetryTotalVal) {
      this.dom.telemetryTotalVal.textContent = `${total.toLocaleString()} tokens`;
    }
    if (this.dom.headerTokensVal) {
      const kVal = total >= 1000 ? `${(total / 1000).toFixed(1)}k` : `${total}`;
      this.dom.headerTokensVal.textContent = kVal;
    }

    if (this.dom.headerLatencyVal) {
      this.dom.headerLatencyVal.textContent = t.lastDuration > 0 ? `${t.lastDuration.toFixed(1)}s` : '--';
    }
  }

  // --- Live Action Status Banner (Popup removed per user preference; only centered Antigravity spinner is used) ---

  startLiveBanner() {
    this.turnStartTime = Date.now();
    if (this.dom.liveCliBanner) {
      this.dom.liveCliBanner.style.display = 'none';
    }
    if (this.dom.cliLiveIndicator) {
      this.dom.cliLiveIndicator.className = 'cli-live-indicator live';
      this.dom.cliLiveIndicator.textContent = 'LIVE';
    }
    if (this.dom.btnHeaderCli) {
      this.dom.btnHeaderCli.classList.add('active');
    }

    if (this.bannerTimerInterval) clearInterval(this.bannerTimerInterval);
    this.bannerTimerInterval = setInterval(() => {
      if (!this.turnStartTime || !this.dom.liveBannerTimer) return;
      const elapsed = ((Date.now() - this.turnStartTime) / 1000).toFixed(1);
      this.dom.liveBannerTimer.textContent = `${elapsed}s`;
    }, 100);
  }

  updateLiveBannerAction(text) {
    // Running command popup banner removed per user preference
  }

  stopLiveBanner() {
    if (this.bannerTimerInterval) {
      clearInterval(this.bannerTimerInterval);
      this.bannerTimerInterval = null;
    }
    if (this.dom.liveCliBanner) {
      this.dom.liveCliBanner.style.display = 'none';
    }
    if (this.dom.cliLiveIndicator) {
      this.dom.cliLiveIndicator.className = 'cli-live-indicator idle';
      this.dom.cliLiveIndicator.textContent = 'IDLE';
    }
    if (this.dom.btnHeaderCli && this.dom.cliConsoleDrawer && this.dom.cliConsoleDrawer.classList.contains('collapsed')) {
      this.dom.btnHeaderCli.classList.remove('active');
    }
  }

  // --- Live CLI Console Drawer ---

  toggleCliConsole(forceState) {
    if (!this.dom.cliConsoleDrawer) return;
    const isCollapsed = this.dom.cliConsoleDrawer.classList.contains('collapsed');
    const shouldOpen = forceState !== undefined ? forceState : isCollapsed;

    if (shouldOpen) {
      this.dom.cliConsoleDrawer.classList.remove('collapsed');
      if (this.dom.btnCliToggle) this.dom.btnCliToggle.textContent = '✕ Close';
      if (this.dom.btnHeaderCli) {
        this.dom.btnHeaderCli.classList.add('active');
        this.dom.btnHeaderCli.classList.add('drawer-open');
      }
      if (this.dom.cliConsoleBody) {
        this.dom.cliConsoleBody.scrollTop = this.dom.cliConsoleBody.scrollHeight;
      }
      const welcome = this.dom.cliConsoleBody ? this.dom.cliConsoleBody.querySelector('.cli-console-welcome') : null;
      if (welcome || (this.dom.cliConsoleBody && this.dom.cliConsoleBody.children.length === 0)) {
        this.resumeTerminalStream();
      } else if (!this.isGenerating && this.processes && this.processes.length > 0) {
        this.followActiveProcessOutput();
      }
    } else {
      this.dom.cliConsoleDrawer.classList.add('collapsed');
      if (this.dom.btnCliToggle) this.dom.btnCliToggle.textContent = '✕ Close';
      if (this.dom.btnHeaderCli) {
        this.dom.btnHeaderCli.classList.remove('drawer-open');
        const hasActiveProcs = (this.processes || []).some(p => p.state === 'R' || p.state === 'S' || p.is_engine_managed);
        if (!this.isGenerating && !hasActiveProcs) {
          this.dom.btnHeaderCli.classList.remove('active');
        }
      }
    }
  }

  toggleCliAutoScroll() {
    this.autoScrollConsole = !this.autoScrollConsole;
    if (this.dom.btnCliAutoscroll) {
      this.dom.btnCliAutoscroll.textContent = this.autoScrollConsole ? '📜 Scroll: ON' : '📜 Scroll: OFF';
      this.dom.btnCliAutoscroll.classList.toggle('active', this.autoScrollConsole);
    }
  }

  clearCliConsole() {
    if (this.dom.cliConsoleBody) {
      this.dom.cliConsoleBody.innerHTML = '<div class="cli-console-welcome">Console logs cleared. Ready for next turn.</div>';
    }
  }

  copyCliConsole() {
    if (!this.dom.cliConsoleBody) return;
    const text = this.dom.cliConsoleBody.innerText;
    navigator.clipboard.writeText(text).then(() => {
      if (this.dom.btnCliCopy) {
        const labelEl = this.dom.btnCliCopy.querySelector('.btn-console-label');
        if (labelEl) {
          const orig = labelEl.textContent;
          labelEl.textContent = 'Copied!';
          setTimeout(() => labelEl.textContent = orig, 1800);
        } else {
          const orig = this.dom.btnCliCopy.textContent;
          this.dom.btnCliCopy.textContent = '✔ Copied!';
          setTimeout(() => this.dom.btnCliCopy.textContent = orig, 1800);
        }
      }
    });
  }

  createStepCardElement(data) {
    if (!data) return document.createElement('div');

    const card = document.createElement('div');

    // Extract fields
    let stepType = (data.type || '').toLowerCase();
    let level = (data.level || 'info').toLowerCase();
    let message = data.message || '';
    let content = data.content || '';
    let toolCalls = data.tool_calls || [];
    let thinking = data.thinking || '';
    let label = data.label || '';
    let timestamp = data.timestamp;

    // Detect category if not explicitly set
    let category = 'info';
    let icon = '💻';
    let defaultLabel = 'Terminal Log';

    if (stepType === 'user_input' || message.startsWith('[USER]') || level === 'stdin') {
      category = 'user-input';
      icon = '👤';
      defaultLabel = 'User Input';
      if (!content && message) {
        content = message.replace(/^\[USER\]\s*>\s*/, '');
      }
    } else if (stepType === 'tool_call' || stepType.includes('tool') || toolCalls.length > 0 || level === 'exec' || message.includes('⚡ Running') || message.startsWith('[TOOL]') || message.includes('Calling tool')) {
      category = 'tool-call';
      icon = '⚡';
      defaultLabel = 'Tool Execution';
      if (!content && message) {
        content = message;
      }
    } else if (stepType === 'thinking' || thinking || level === 'step' || message.includes('Model thinking')) {
      category = 'thinking';
      icon = '💭';
      defaultLabel = 'Agent Thinking';
      if (!content && thinking) {
        content = thinking;
      } else if (!content && message) {
        content = message;
      }
    } else if (stepType === 'result' || level === 'result' || message.startsWith('[RESULT]')) {
      category = 'result';
      icon = '✔';
      defaultLabel = 'Execution Result';
      if (!content && message) {
        content = message.replace(/^\[RESULT\]\s*/, '');
      }
    } else if (stepType === 'warning' || level === 'warn' || level === 'warning' || message.startsWith('[STEER') || message.startsWith('[ABORTED]')) {
      category = 'warning';
      icon = message.startsWith('[STEER') ? '⚡' : '⚠️';
      defaultLabel = message.startsWith('[STEER') ? 'Steering Guidance (/btw)' : 'Notice';
      if (!content && message) {
        content = message;
      }
    } else if (stepType === 'error' || level === 'error' || message.startsWith('[ERROR]')) {
      category = 'error';
      icon = '✕';
      defaultLabel = 'Execution Error';
      if (!content && message) {
        content = message.replace(/^\[ERROR\]\s*/, '');
      }
    } else {
      category = 'info';
      icon = '💻';
      defaultLabel = 'System Log';
      if (!content && message) {
        content = message;
      }
    }

    card.className = `proc-output-step ${category}`;

    // Format timestamp
    let timeStr = '';
    if (timestamp) {
      const dt = typeof timestamp === 'number' 
        ? (timestamp > 1e11 ? new Date(timestamp) : new Date(timestamp * 1000))
        : new Date(timestamp);
      if (!isNaN(dt.getTime())) {
        timeStr = dt.toLocaleTimeString();
      }
    }
    if (!timeStr) {
      timeStr = new Date().toLocaleTimeString();
    }

    // Step Header
    const headerDiv = document.createElement('div');
    headerDiv.className = 'proc-step-header';
    const displayLabel = label || defaultLabel;
    headerDiv.innerHTML = `
      <div class="proc-step-title-group">
        <span class="proc-step-icon">${icon}</span>
        <span class="proc-step-title">${this.escapeHtml(displayLabel)}</span>
      </div>
      <span class="proc-step-time">${timeStr}</span>
    `;

    // Step Content
    const contentDiv = document.createElement('div');
    contentDiv.className = 'proc-step-content';

    if (toolCalls && toolCalls.length > 0) {
      const tcFormatted = toolCalls.map(tc => {
        const name = tc.name || 'tool';
        const argsStr = tc.args ? JSON.stringify(tc.args, null, 2) : '';
        if (argsStr && argsStr !== '{}') {
          return `${name}(\n${argsStr.split('\n').map(l => '  ' + l).join('\n')}\n)`;
        }
        return `${name}()`;
      }).join('\n\n');
      contentDiv.textContent = tcFormatted;
    } else if (content) {
      contentDiv.textContent = content;
    } else if (message) {
      contentDiv.textContent = message;
    } else if (thinking) {
      contentDiv.textContent = `[Thinking]: ${thinking}`;
    } else {
      contentDiv.textContent = '(empty output)';
    }

    card.appendChild(headerDiv);
    card.appendChild(contentDiv);
    return card;
  }

  appendCliLog(data) {
    if (!this.dom.cliConsoleBody) return;

    const welcome = this.dom.cliConsoleBody.querySelector('.cli-console-welcome');
    if (welcome) welcome.remove();

    const card = this.createStepCardElement(data);
    this.dom.cliConsoleBody.appendChild(card);

    if (this.autoScrollConsole) {
      this.dom.cliConsoleBody.scrollTop = this.dom.cliConsoleBody.scrollHeight;
    }
  }

  applyMeterBarClass(barEl, pct) {
    barEl.classList.remove('warning', 'critical');
    if (pct >= 85) {
      barEl.classList.add('critical');
    } else if (pct >= 70) {
      barEl.classList.add('warning');
    }
  }

  // --- Process Manager & /btw Steering Methods ---

  openQuickBtwModal(convId = null, pid = null) {
    if (pid) {
      const p = (this.processes || []).find(x => x.pid === pid);
      if (p && p.conversation_id) {
        this.activeSteeringConvId = p.conversation_id;
      }
    } else if (convId) {
      this.activeSteeringConvId = convId;
    } else {
      this.activeSteeringConvId = this.activeConversationId;
    }

    if (this.dom.modalQuickBtw) {
      this.dom.modalQuickBtw.style.display = 'flex';
      if (this.dom.btwModalInput) {
        this.dom.btwModalInput.value = '';
        setTimeout(() => this.dom.btwModalInput.focus(), 50);
      }
    }
  }

  submitQuickBtw() {
    if (!this.dom.btwModalInput) return;
    const text = this.dom.btwModalInput.value.trim();
    if (!text) return;
    const interrupt = this.dom.btwInterruptToggle ? this.dom.btwInterruptToggle.checked : false;

    this.sendBtwSteering(text, interrupt, this.activeSteeringConvId);
    if (this.dom.modalQuickBtw) {
      this.dom.modalQuickBtw.style.display = 'none';
    }
  }

  async sendBtwSteering(message, interrupt = false, convId = null) {
    const targetConvId = convId || this.activeConversationId;
    if (!targetConvId) {
      alert('No active conversation to steer. Please select or start a session first.');
      return;
    }

    // Try WebSocket if connected
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      try {
        this.ws.send(JSON.stringify({
          type: 'btw',
          message: message,
          interrupt: interrupt,
          conversation_id: targetConvId,
        }));
      } catch (e) {
        console.warn('WS send btw failed, falling back to REST:', e);
      }
    }

    // Always also POST to REST endpoint to guarantee delivery
    try {
      const res = await fetch('/api/processes/btw', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          conversation_id: targetConvId,
          message: message,
          interrupt: interrupt,
        }),
      });
      const data = await res.json();
      if (data.status === 'injected' || data.status === 'ok') {
        this.appendBtwMessage(message, interrupt);
      }
    } catch (err) {
      console.error('Failed to post /btw steering:', err);
    }
  }

  appendBtwMessage(message, interrupt = false) {
    // Avoid duplicate if already appended recently
    const lastMsg = this.messages[this.messages.length - 1];
    if (lastMsg && lastMsg.role === 'btw' && lastMsg.content === message) {
      return;
    }

    const btwMsg = {
      role: 'btw',
      content: message,
      interrupt: interrupt,
      timestamp: new Date().toISOString(),
    };
    this.messages.push(btwMsg);

    if (this.dom.welcomeView) {
      this.dom.welcomeView.style.display = 'none';
    }

    const row = this.createMessageRowElement(btwMsg);
    this.dom.chatInner.appendChild(row);
    this.scrollToBottom();
  }

  openProcessesModal() {
    if (this.dom.modalProcesses) {
      this.dom.modalProcesses.style.display = 'flex';
      if (this.dom.btnHeaderProcesses) {
        this.dom.btnHeaderProcesses.classList.add('modal-open');
      }
      this.fetchProcesses();
    }
  }

  closeProcessesModal() {
    if (this.dom.modalProcesses) {
      this.dom.modalProcesses.style.display = 'none';
      if (this.dom.btnHeaderProcesses) {
        this.dom.btnHeaderProcesses.classList.remove('modal-open');
      }
    }
  }

  async fetchProcesses() {
    try {
      const res = await fetch('/api/processes');
      if (!res.ok) return;
      const data = await res.json();
      this.processes = Array.isArray(data) ? data : (data.processes || []);

      this.updateProcessesHeaderBadge();

      if (this.dom.modalProcesses && this.dom.modalProcesses.style.display === 'flex') {
        this.renderProcessesList();
      }
    } catch (err) {
      console.warn('Failed to fetch processes:', err);
    }
  }

  updateProcessesHeaderBadge() {
    const activeCount = this.processes.length;
    if (this.dom.procStatTotal) {
      this.dom.procStatTotal.textContent = activeCount;
    }
    const runningCount = this.processes.filter(p => p.state === 'R' || p.state === 'S' || p.is_engine_managed).length;
    if (this.dom.procStatActive) {
      this.dom.procStatActive.textContent = runningCount;
    }

    if (this.dom.processesCountBadge) {
      if (activeCount > 0) {
        this.dom.processesCountBadge.textContent = activeCount;
        this.dom.processesCountBadge.style.display = 'inline-block';
        this.dom.processesCountBadge.classList.add('has-active');
        if (this.dom.btnHeaderProcesses) {
          this.dom.btnHeaderProcesses.classList.add('has-active');
          this.dom.btnHeaderProcesses.classList.add('active');
        }
      } else {
        this.dom.processesCountBadge.style.display = 'none';
        this.dom.processesCountBadge.classList.remove('has-active');
        if (this.dom.btnHeaderProcesses) {
          this.dom.btnHeaderProcesses.classList.remove('has-active');
          this.dom.btnHeaderProcesses.classList.remove('active');
        }
      }
    }

    // Synchronize Follow terminal button with active execution state
    if (this.dom.btnHeaderCli && !this.isGenerating) {
      const isDrawerOpen = this.dom.cliConsoleDrawer && !this.dom.cliConsoleDrawer.classList.contains('collapsed');
      if (runningCount > 0) {
        this.dom.btnHeaderCli.classList.add('active');
        if (this.dom.cliLiveIndicator) {
          this.dom.cliLiveIndicator.className = 'cli-live-indicator live';
          const topProc = this.processes.find(p => p.state === 'R' || p.is_engine_managed) || this.processes[0];
          this.dom.cliLiveIndicator.textContent = `LIVE (${topProc.pid})`;
        }
      } else {
        if (!isDrawerOpen) {
          this.dom.btnHeaderCli.classList.remove('active');
        }
        if (this.dom.cliLiveIndicator) {
          this.dom.cliLiveIndicator.className = 'cli-live-indicator idle';
          this.dom.cliLiveIndicator.textContent = 'IDLE';
        }
      }
    }
  }

  async followActiveProcessOutput() {
    if (this.isGenerating) return;
    if (!this.processes || this.processes.length === 0) return;
    const activeProc = this.processes.find(p => p.state === 'R' || p.is_engine_managed) || this.processes[0];
    if (!activeProc) return;

    try {
      const res = await fetch(`/api/processes/${activeProc.pid}/output?limit=50`);
      if (!res.ok) return;
      const data = await res.json();
      if (!data.lines || data.lines.length === 0) return;

      const welcome = this.dom.cliConsoleBody.querySelector('.cli-console-welcome');
      if (welcome || this.dom.cliConsoleBody.children.length === 0) {
        this.dom.cliConsoleBody.innerHTML = '';
        data.lines.forEach(l => {
          let lvl = 'info';
          if (l.type === 'error' || l.source === 'STDERR') lvl = 'error';
          else if (l.type === 'warning' || l.type === 'warn') lvl = 'warn';

          let msg = l.message || '';
          if (!msg && l.label) {
            msg = `[${l.label}] ${l.content || (l.tool_calls ? JSON.stringify(l.tool_calls) : '')}`;
          }
          if (msg) {
            this.appendCliLog({
              level: lvl,
              message: msg,
              timestamp: l.timestamp ? (new Date(l.timestamp).getTime() / 1000) : undefined,
            });
          }
        });
      }
    } catch (err) {
      console.warn('Failed to follow active process output:', err);
    }
  }

  renderProcessesList() {
    if (!this.dom.processesList) return;
    this.dom.processesList.innerHTML = '';

    if (this.processes.length === 0) {
      this.dom.processesList.innerHTML = `
        <div class="processes-empty-state">
          <div class="processes-empty-icon-circle">
            <span class="processes-empty-icon">⚡</span>
          </div>
          <div class="processes-empty-title">No Active Processes</div>
          <div class="processes-empty-desc">All Google Antigravity processes are currently idle. Interactive CLI sessions or background turns will be detected and monitored here automatically.</div>
        </div>
      `;
      return;
    }

    this.processes.forEach(proc => {
      const card = document.createElement('div');
      card.className = `process-card ${proc.is_engine_managed ? 'engine-managed' : ''}`;

      const stateBadge = proc.state === 'R' 
        ? '<span class="status-badge running"><span class="status-pulse-dot"></span> RUNNING</span>'
        : '<span class="status-badge idle">SLEEPING</span>';

      const managedBadge = proc.is_engine_managed 
        ? '<span class="status-badge managed">MANAGED</span>' 
        : '<span class="status-badge standalone">CLI</span>';

      const title = proc.conversation_title || 'Autonomous CLI Session';
      const promptSnippet = proc.prompt ? `
        <div class="proc-prompt-box">
          <span class="proc-prompt-label">PROMPT</span>
          <span class="proc-prompt-text">${this.escapeHtml(proc.prompt)}</span>
        </div>
      ` : '';

      card.innerHTML = `
        <div class="process-card-header">
          <div class="proc-header-info">
            <span class="proc-pid-pill">PID ${proc.pid}</span>
            <span class="proc-card-title" title="${this.escapeHtml(title)}">${this.escapeHtml(title)}</span>
            ${stateBadge}
            ${managedBadge}
          </div>
          <div class="proc-card-actions">
            <button class="btn-proc-action btn-proc-output" data-pid="${proc.pid}" title="Follow live terminal output">
              <span>💻</span> Follow
            </button>
            <button class="btn-proc-action btn-proc-btw" data-pid="${proc.pid}" data-conv="${proc.conversation_id || ''}">
              <span>⚡</span> /btw
            </button>
            ${proc.conversation_id ? `
            <button class="btn-proc-action btn-proc-attach" data-conv="${proc.conversation_id}">
              <span>🔗</span> Attach
            </button>` : ''}
            <button class="btn-proc-action btn-proc-stop" data-pid="${proc.pid}">
              <span>⏹</span> Stop
            </button>
          </div>
        </div>
        <div class="process-card-body">
          <div class="proc-metrics-grid">
            <div class="proc-metric-cell">
              <span class="proc-metric-label">Memory (RSS)</span>
              <span class="proc-metric-value">${proc.rss_mb} MB</span>
            </div>
            <div class="proc-metric-cell">
              <span class="proc-metric-label">Uptime</span>
              <span class="proc-metric-value">${proc.uptime_str || '0s'}</span>
            </div>
            <div class="proc-metric-cell">
              <span class="proc-metric-label">Model</span>
              <span class="proc-metric-value">${this.escapeHtml(proc.model || 'default')}</span>
            </div>
            <div class="proc-metric-cell">
              <span class="proc-metric-label">Mode / Effort</span>
              <span class="proc-metric-value">${this.escapeHtml(proc.mode || 'auto')} · ${this.escapeHtml(proc.effort || 'default')}</span>
            </div>
          </div>
          <div class="proc-cwd-row">
            <span class="proc-cwd-label">DIR:</span>
            <span class="proc-cwd-path" title="${this.escapeHtml(proc.cwd || '/')}">${this.escapeHtml(proc.cwd || '/')}</span>
          </div>
          ${promptSnippet}
        </div>
      `;

      // Event listeners for card buttons
      const btnOutput = card.querySelector('.btn-proc-output');
      if (btnOutput) {
        btnOutput.addEventListener('click', () => this.openProcessOutputModal(proc.pid, proc));
      }

      const btnBtw = card.querySelector('.btn-proc-btw');
      if (btnBtw) {
        btnBtw.addEventListener('click', () => {
          this.openQuickBtwModal(proc.conversation_id, proc.pid);
        });
      }

      const btnAttach = card.querySelector('.btn-proc-attach');
      if (btnAttach) {
        btnAttach.addEventListener('click', () => {
          this.attachToConversation(proc.conversation_id);
          this.closeProcessesModal();
        });
      }

      const btnStop = card.querySelector('.btn-proc-stop');
      if (btnStop) {
        btnStop.addEventListener('click', async () => {
          if (confirm(`Stop Antigravity process PID ${proc.pid}?`)) {
            await this.stopProcess(proc.pid);
          }
        });
      }

      this.dom.processesList.appendChild(card);
    });
  }

  attachToConversation(convId) {
    if (!convId) return;
    if (convId === this.activeConversationId) {
      return;
    }
    this.loadConversation(convId);
  }

  async openProcessOutputModal(pid, proc = null) {
    this.activeViewingPid = pid;
    if (!proc) {
      proc = (this.processes || []).find(p => p.pid === pid);
    }

    if (this.dom.procOutputTitle) {
      this.dom.procOutputTitle.textContent = `Follow Process (PID ${pid})`;
    }
    if (this.dom.procOutputSubtitle) {
      const convLabel = proc && proc.conversation_title ? `Session: ${proc.conversation_title} | ` : '';
      const cmdPreview = proc && proc.cmdline_str ? proc.cmdline_str.slice(0, 70) : 'agy process';
      this.dom.procOutputSubtitle.textContent = `${convLabel}${cmdPreview}`;
    }

    if (this.dom.modalProcessOutput) {
      this.dom.modalProcessOutput.style.display = 'flex';
    }

    await this.refreshProcessOutput(pid);
  }

  async refreshProcessOutput(pid) {
    if (!pid || !this.dom.procOutputTerminal) return;
    try {
      const res = await fetch(`/api/processes/${pid}/output`);
      if (!res.ok) return;
      const data = await res.json();
      this.renderProcessOutputTerminal(data.lines || []);
    } catch (err) {
      console.warn('Failed to refresh process output:', err);
    }
  }

  renderProcessOutputTerminal(lines) {
    if (!this.dom.procOutputTerminal) return;
    this.dom.procOutputTerminal.innerHTML = '';

    if (!lines || lines.length === 0) {
      this.dom.procOutputTerminal.innerHTML = `
        <div style="color: var(--text-muted); padding: 30px 20px; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 8px;">
          <span style="font-size: 24px;">📡</span>
          <span style="font-size: 13px; color: var(--text-secondary);">Waiting for execution telemetry output or transcript steps...</span>
          <span style="font-size: 11.5px; color: var(--text-muted);">As the agent thinks and executes commands, steps will stream here in real time.</span>
        </div>
      `;
      return;
    }

    lines.forEach(l => {
      const card = this.createStepCardElement(l);
      this.dom.procOutputTerminal.appendChild(card);
    });

    this.dom.procOutputTerminal.scrollTop = this.dom.procOutputTerminal.scrollHeight;
  }

  async stopProcess(pid, force = false) {
    try {
      const res = await fetch(`/api/processes/${pid}/stop`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ force: force }),
      });
      const data = await res.json();
      this.appendCliLog({
        level: 'warn',
        message: `[PROCESS ${pid}] > ${data.message || 'Stop command issued'}`,
        timestamp: Date.now() / 1000
      });
      await this.fetchProcesses();
    } catch (err) {
      console.error('Failed to stop process:', err);
    }
  }

  // ==========================================================================
  // Cron & Scheduled Automation Methods
  // ==========================================================================

  openCronModal() {
    if (this.dom.modalCron) {
      this.dom.modalCron.style.display = 'flex';
      if (this.dom.btnHeaderCron) {
        this.dom.btnHeaderCron.classList.add('modal-open');
      }
      this.fetchCronJobs();
      if (this.activeCronTab === 'cron-tab-history') {
        this.fetchCronRuns();
      }
    }
  }

  closeCronModal() {
    if (this.dom.modalCron) {
      this.dom.modalCron.style.display = 'none';
      if (this.dom.btnHeaderCron) {
        this.dom.btnHeaderCron.classList.remove('modal-open');
      }
    }
  }

  switchCronTab(tabId) {
    this.activeCronTab = tabId;
    document.querySelectorAll('.cron-subnav-tab').forEach(t => {
      t.classList.toggle('active', t.dataset.tab === tabId);
    });

    const jobsTab = document.getElementById('cron-tab-jobs');
    const historyTab = document.getElementById('cron-tab-history');

    if (jobsTab) jobsTab.style.display = tabId === 'cron-tab-jobs' ? 'block' : 'none';
    if (historyTab) historyTab.style.display = tabId === 'cron-tab-history' ? 'block' : 'none';

    if (tabId === 'cron-tab-history') {
      this.fetchCronRuns();
    } else {
      this.renderCronJobsList();
    }
  }

  async fetchCronJobs() {
    try {
      const res = await fetch('/api/cron/jobs');
      if (!res.ok) return;
      const data = await res.json();
      this.cronJobs = Array.isArray(data) ? data : (data.jobs || []);
      this.updateCronHeaderBadge();

      if (this.dom.modalCron && this.dom.modalCron.style.display === 'flex') {
        if (this.activeCronTab === 'cron-tab-jobs') {
          this.renderCronJobsList();
        }
      }
    } catch (err) {
      console.warn('Failed to fetch cron jobs:', err);
    }
  }

  updateCronHeaderBadge() {
    const totalJobs = this.cronJobs.length;
    const enabledJobs = this.cronJobs.filter(j => j.enabled).length;
    const runningJobs = this.cronJobs.filter(j => j.last_status === 'running').length;

    if (this.dom.cronTabCount) {
      this.dom.cronTabCount.textContent = totalJobs;
    }

    if (this.dom.cronCountBadge) {
      if (totalJobs > 0) {
        this.dom.cronCountBadge.textContent = `${enabledJobs}/${totalJobs}`;
        this.dom.cronCountBadge.style.display = 'inline-block';
        if (enabledJobs > 0) {
          this.dom.cronCountBadge.classList.add('has-active');
        } else {
          this.dom.cronCountBadge.classList.remove('has-active');
        }
      } else {
        this.dom.cronCountBadge.style.display = 'none';
      }
    }

    if (this.dom.btnHeaderCron) {
      if (runningJobs > 0) {
        this.dom.btnHeaderCron.classList.add('is-running');
        this.dom.btnHeaderCron.classList.remove('has-active');
      } else if (enabledJobs > 0) {
        this.dom.btnHeaderCron.classList.remove('is-running');
        this.dom.btnHeaderCron.classList.add('has-active');
      } else {
        this.dom.btnHeaderCron.classList.remove('is-running', 'has-active');
      }
    }
  }

  renderCronJobsList() {
    if (!this.dom.cronJobsList) return;
    this.dom.cronJobsList.innerHTML = '';

    if (!this.cronJobs || this.cronJobs.length === 0) {
      this.dom.cronJobsList.innerHTML = `
        <div class="cron-empty-state">
          <div class="cron-empty-icon">📅</div>
          <div style="font-weight: 600; font-size: 14px; color: var(--text-primary);">No Scheduled Automation Jobs</div>
          <div style="font-size: 12.5px; max-width: 420px; line-height: 1.4;">
            Create your first recurring job to have Antigravity automatically run homelab audits, monitor containers, or execute periodic workflows.
          </div>
          <button class="btn-primary" style="margin-top: 10px;" onclick="window.app.openCronEditor()">
            + Create New Schedule
          </button>
        </div>
      `;
      return;
    }

    this.cronJobs.forEach(job => {
      const card = document.createElement('div');
      card.className = `cron-job-card ${job.enabled ? '' : 'is-disabled'} ${job.last_status === 'running' ? 'is-running' : ''}`;
      card.dataset.jobId = job.id;

      // Status pill & label
      let statusBadge = '<span class="cron-status-pill disabled">Disabled</span>';
      if (job.last_status === 'running') {
        statusBadge = '<span class="cron-status-pill running">⚡ Executing Now</span>';
      } else if (job.enabled) {
        statusBadge = '<span class="cron-status-pill enabled">Active</span>';
      }

      // Next run formatting
      let nextRunStr = 'Paused';
      if (job.enabled && job.next_run_at) {
        const nextDate = new Date(job.next_run_at * 1000);
        const now = Date.now();
        const diffMs = (job.next_run_at * 1000) - now;
        if (diffMs > 0) {
          const diffMinutes = Math.round(diffMs / 60000);
          if (diffMinutes < 60) {
            nextRunStr = `in ${diffMinutes}m (${nextDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})`;
          } else if (diffMinutes < 1440) {
            const hours = Math.floor(diffMinutes / 60);
            const mins = diffMinutes % 60;
            nextRunStr = `in ${hours}h ${mins}m (${nextDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})`;
          } else {
            nextRunStr = nextDate.toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
          }
        } else {
          nextRunStr = 'Due now';
        }
      }

      // Last run formatting
      let lastRunStr = 'Never';
      if (job.last_run_at) {
        lastRunStr = new Date(job.last_run_at * 1000).toLocaleString([], {
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        });
      }

      // Channels
      const channelIcons = (job.notify_channels || []).map(ch => {
        if (ch === 'telegram') return '✈️';
        if (ch === 'discord') return '💬';
        return '🌐';
      }).join(' ');

      card.innerHTML = `
        <div class="cron-card-header">
          <div>
            <div class="cron-card-title-wrap">
              <span class="cron-card-name">${this.escapeHtml(job.name)}</span>
              <span class="cron-badge-expr" title="${this.escapeHtml(job.schedule_description || job.human_readable || '')}">
                <span>⏰</span> ${this.escapeHtml(job.cron_expression)}
              </span>
              ${statusBadge}
            </div>
            ${job.description ? `<div class="cron-card-desc" style="margin-top: 4px;">${this.escapeHtml(job.description)}</div>` : ''}
            <div style="font-size: 11.5px; color: var(--accent-cyan); margin-top: 2px;">
              ${this.escapeHtml(job.schedule_description || job.human_readable || '')}
            </div>
          </div>
          <div class="cron-card-actions">
            <button class="cron-btn-action run-now btn-cron-run-now" title="Trigger execution immediately" data-id="${job.id}">
              <span>▶</span> Run Now
            </button>
            <button class="cron-btn-action btn-cron-edit" title="Edit schedule" data-id="${job.id}">
              <span>✏️</span> Edit
            </button>
            <button class="cron-btn-action btn-cron-toggle" title="${job.enabled ? 'Pause schedule' : 'Enable schedule'}" data-id="${job.id}">
              <span>${job.enabled ? '⏸' : '▶️'}</span> ${job.enabled ? 'Pause' : 'Enable'}
            </button>
            <button class="cron-btn-action danger btn-cron-delete" title="Delete job" data-id="${job.id}">
              <span>🗑️</span>
            </button>
          </div>
        </div>

        <div class="cron-card-prompt">${this.escapeHtml(job.prompt)}</div>

        <div class="cron-card-meta">
          <div class="cron-card-meta-items">
            <div class="cron-card-meta-item">
              <span style="color: var(--text-muted);">Next:</span>
              <span style="font-weight: 600; color: var(--text-primary);">${nextRunStr}</span>
            </div>
            <div class="cron-card-meta-item">
              <span style="color: var(--text-muted);">Last:</span>
              <span>${lastRunStr}</span>
            </div>
            <div class="cron-card-meta-item">
              <span style="color: var(--text-muted);">Mode:</span>
              <span class="font-mono" style="text-transform: uppercase; font-size: 11px;">${job.mode || job.agent_mode || 'yolo'}</span>
            </div>
            <div class="cron-card-meta-item">
              <span style="color: var(--text-muted);">Target:</span>
              <span>${(job.target_type || job.target_mode) === 'new' ? 'New Session' : ((job.target_type || job.target_mode) === 'dedicated' ? 'Dedicated' : 'Existing')}</span>
            </div>
            ${channelIcons ? `
            <div class="cron-card-meta-item">
              <span style="color: var(--text-muted);">Notify:</span>
              <span>${channelIcons}</span>
            </div>` : ''}
          </div>
          <div style="font-size: 11.5px; color: var(--text-muted);">
            Runs: <span style="font-weight: 600; color: var(--text-primary);">${job.run_count ?? job.total_runs ?? 0}</span>
          </div>
        </div>
      `;

      // Bind card actions
      card.querySelector('.btn-cron-run-now')?.addEventListener('click', () => this.runCronJobNow(job.id));
      card.querySelector('.btn-cron-edit')?.addEventListener('click', () => this.openCronEditor(job.id));
      card.querySelector('.btn-cron-toggle')?.addEventListener('click', () => this.toggleCronJob(job.id));
      card.querySelector('.btn-cron-delete')?.addEventListener('click', () => this.deleteCronJob(job.id));

      this.dom.cronJobsList.appendChild(card);
    });
  }

  async openCronEditor(jobId = null) {
    if (!this.dom.modalCronEditor) return;

    // Reset form
    if (this.dom.cronEditorForm) this.dom.cronEditorForm.reset();
    if (this.dom.cronEditJobId) this.dom.cronEditJobId.value = jobId || '';
    if (this.dom.cronTargetConvGroup) this.dom.cronTargetConvGroup.style.display = 'none';

    // Populate model dropdown options if models available
    if (this.dom.cronEditModel && this.models && this.models.length > 0) {
      const currentVal = this.dom.cronEditModel.value;
      this.dom.cronEditModel.innerHTML = '<option value="">Default (Inherit / Global)</option>';
      this.models.forEach(m => {
        const opt = document.createElement('option');
        opt.value = m.id || m.name;
        opt.textContent = m.displayName || m.name || m.id;
        this.dom.cronEditModel.appendChild(opt);
      });
      if (currentVal) this.dom.cronEditModel.value = currentVal;
    }

    if (jobId) {
      const job = this.cronJobs.find(j => j.id === jobId);
      if (job) {
        if (this.dom.cronEditorTitle) this.dom.cronEditorTitle.textContent = 'Edit Scheduled Job';
        if (this.dom.cronEditorSubtitle) this.dom.cronEditorSubtitle.textContent = `Modify schedule or prompt for "${job.name}"`;
        if (this.dom.cronEditName) this.dom.cronEditName.value = job.name || '';
        if (this.dom.cronEditDesc) this.dom.cronEditDesc.value = job.description || '';
        if (this.dom.cronEditExpr) this.dom.cronEditExpr.value = job.cron_expression || '0 8 * * *';
        if (this.dom.cronEditPrompt) this.dom.cronEditPrompt.value = job.prompt || '';
        if (this.dom.cronEditModel) this.dom.cronEditModel.value = job.model || '';
        if (this.dom.cronEditMode) this.dom.cronEditMode.value = job.agent_mode || 'yolo';
        if (this.dom.cronEditTarget) {
          this.dom.cronEditTarget.value = job.target_mode || 'new';
          if (this.dom.cronTargetConvGroup) {
            this.dom.cronTargetConvGroup.style.display = job.target_mode === 'existing' ? 'block' : 'none';
          }
        }
        if (this.dom.cronEditTargetConv) this.dom.cronEditTargetConv.value = job.target_conversation_id || '';
        if (this.dom.cronEditTimeout) this.dom.cronEditTimeout.value = job.timeout_seconds || 600;
        if (this.dom.cronEditEnabled) this.dom.cronEditEnabled.checked = Boolean(job.enabled);

        const notifs = job.notify_channels || ['web'];
        if (this.dom.cronNotifyWeb) this.dom.cronNotifyWeb.checked = notifs.includes('web');
        if (this.dom.cronNotifyTelegram) this.dom.cronNotifyTelegram.checked = notifs.includes('telegram');
        if (this.dom.cronNotifyDiscord) this.dom.cronNotifyDiscord.checked = notifs.includes('discord');

        this.validateCronInput(job.cron_expression);

        // Highlight preset if matches
        document.querySelectorAll('.cron-preset-pill').forEach(p => {
          p.classList.toggle('active', p.dataset.cron === job.cron_expression);
        });
      }
    } else {
      if (this.dom.cronEditorTitle) this.dom.cronEditorTitle.textContent = 'New Scheduled Job';
      if (this.dom.cronEditorSubtitle) this.dom.cronEditorSubtitle.textContent = 'Configure schedule expression, target prompt, and execution mode';
      if (this.dom.cronEditExpr) this.dom.cronEditExpr.value = '0 8 * * *';
      if (this.dom.cronEditTimeout) this.dom.cronEditTimeout.value = 600;
      if (this.dom.cronEditEnabled) this.dom.cronEditEnabled.checked = true;
      if (this.dom.cronNotifyWeb) this.dom.cronNotifyWeb.checked = true;

      // Default preset pill highlight
      document.querySelectorAll('.cron-preset-pill').forEach(p => {
        p.classList.toggle('active', p.dataset.cron === '0 8 * * *');
      });
      this.validateCronInput('0 8 * * *');
    }

    this.dom.modalCronEditor.style.display = 'flex';
  }

  closeCronEditor() {
    if (this.dom.modalCronEditor) {
      this.dom.modalCronEditor.style.display = 'none';
    }
  }

  async validateCronInput(expr) {
    if (!expr || !this.dom.cronPreviewDesc) return;
    try {
      const res = await fetch('/api/cron/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cron_expression: expr })
      });
      const data = await res.json();
      if (data.valid) {
        this.dom.cronPreviewDesc.textContent = data.description || data.human_readable || expr;
        this.dom.cronPreviewDesc.classList.remove('error');
      } else {
        this.dom.cronPreviewDesc.textContent = `Invalid cron expression: ${data.description || data.error || 'Syntax error'}`;
        this.dom.cronPreviewDesc.classList.add('error');
      }
    } catch (e) {
      // Offline fallback
      this.dom.cronPreviewDesc.textContent = expr;
      this.dom.cronPreviewDesc.classList.remove('error');
    }
  }

  async saveCronJob() {
    const name = this.dom.cronEditName?.value.trim();
    const prompt = this.dom.cronEditPrompt?.value.trim();
    const cronExpr = this.dom.cronEditExpr?.value.trim();
    const jobId = this.dom.cronEditJobId?.value.trim();

    if (!name) {
      alert('Please enter a job name.');
      this.dom.cronEditName?.focus();
      return;
    }
    if (!cronExpr) {
      alert('Please enter a cron expression.');
      this.dom.cronEditExpr?.focus();
      return;
    }
    if (!prompt) {
      alert('Please enter an agent prompt / instruction to execute.');
      this.dom.cronEditPrompt?.focus();
      return;
    }

    const notifyChannels = [];
    if (this.dom.cronNotifyWeb?.checked) notifyChannels.push('web');
    if (this.dom.cronNotifyTelegram?.checked) notifyChannels.push('telegram');
    if (this.dom.cronNotifyDiscord?.checked) notifyChannels.push('discord');

    const payload = {
      name: name,
      description: this.dom.cronEditDesc?.value.trim() || "",
      cron_expression: cronExpr,
      prompt: prompt,
      model: this.dom.cronEditModel?.value || null,
      mode: this.dom.cronEditMode?.value || 'yolo',
      target_type: this.dom.cronEditTarget?.value || 'new',
      target_conversation_id: this.dom.cronEditTarget?.value === 'existing' ? (this.dom.cronEditTargetConv?.value.trim() || null) : null,
      timeout_seconds: parseInt(this.dom.cronEditTimeout?.value, 10) || 600,
      enabled: this.dom.cronEditEnabled?.checked ?? true,
      notify_channels: notifyChannels,
    };

    try {
      const url = jobId ? `/api/cron/jobs/${jobId}` : '/api/cron/jobs';
      const method = jobId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const err = await res.json();
        alert(`Failed to save scheduled job: ${err.detail || 'Unknown error'}`);
        return;
      }

      this.closeCronEditor();
      await this.fetchCronJobs();
      this.appendCliLog({
        level: 'info',
        message: `[CRON] > ${jobId ? 'Updated' : 'Created'} scheduled job: "${name}" (${cronExpr})`,
        timestamp: Date.now() / 1000
      });
    } catch (err) {
      console.error('Error saving cron job:', err);
      alert('Network error saving scheduled job.');
    }
  }

  async toggleCronJob(jobId) {
    try {
      const res = await fetch(`/api/cron/jobs/${jobId}/toggle`, { method: 'POST' });
      if (!res.ok) return;
      await this.fetchCronJobs();
    } catch (err) {
      console.error('Error toggling cron job:', err);
    }
  }

  async deleteCronJob(jobId) {
    const job = this.cronJobs.find(j => j.id === jobId);
    const jobName = job ? job.name : jobId;
    if (!confirm(`Are you sure you want to delete the scheduled job "${jobName}"?`)) return;

    try {
      const res = await fetch(`/api/cron/jobs/${jobId}`, { method: 'DELETE' });
      if (!res.ok) return;
      await this.fetchCronJobs();
      this.appendCliLog({
        level: 'warn',
        message: `[CRON] > Deleted scheduled job "${jobName}"`,
        timestamp: Date.now() / 1000
      });
    } catch (err) {
      console.error('Error deleting cron job:', err);
    }
  }

  async runCronJobNow(jobId) {
    const job = this.cronJobs.find(j => j.id === jobId);
    const jobName = job ? job.name : jobId;

    // Optimistic UI update
    if (job) {
      job.last_status = 'running';
      this.renderCronJobsList();
      this.updateCronHeaderBadge();
    }

    try {
      const res = await fetch(`/api/cron/jobs/${jobId}/run`, { method: 'POST' });
      if (!res.ok) {
        const err = await res.json();
        alert(`Failed to start job run: ${err.detail || 'Unknown error'}`);
        await this.fetchCronJobs();
        return;
      }

      this.appendCliLog({
        level: 'info',
        message: `[CRON] > Triggered immediate manual execution for "${jobName}"`,
        timestamp: Date.now() / 1000
      });

      // Switch to history or refresh after a short delay
      setTimeout(() => {
        this.fetchCronJobs();
        if (this.activeCronTab === 'cron-tab-history') {
          this.fetchCronRuns();
        }
      }, 1000);
    } catch (err) {
      console.error('Error triggering cron job:', err);
      await this.fetchCronJobs();
    }
  }

  async fetchCronRuns() {
    try {
      const res = await fetch('/api/cron/runs?limit=50');
      if (!res.ok) return;
      const data = await res.json();
      this.cronRuns = Array.isArray(data) ? data : (data.runs || []);
      if (this.dom.modalCron && this.dom.modalCron.style.display === 'flex' && this.activeCronTab === 'cron-tab-history') {
        this.renderCronRunsList();
      }
    } catch (err) {
      console.warn('Failed to fetch cron runs:', err);
    }
  }

  renderCronRunsList() {
    if (!this.dom.cronHistoryList) return;
    this.dom.cronHistoryList.innerHTML = '';

    if (!this.cronRuns || this.cronRuns.length === 0) {
      this.dom.cronHistoryList.innerHTML = `
        <div class="cron-empty-state">
          <div class="cron-empty-icon">📜</div>
          <div style="font-weight: 600; font-size: 14px; color: var(--text-primary);">No Execution History Yet</div>
          <div style="font-size: 12.5px; max-width: 420px; line-height: 1.4;">
            As scheduled jobs or manual runs execute, records and transcripts will appear here.
          </div>
        </div>
      `;
      return;
    }

    this.cronRuns.forEach(run => {
      const item = document.createElement('div');
      item.className = 'cron-history-item';

      let statusBadge = '<span class="cron-history-status success">SUCCESS</span>';
      if (run.status === 'running') {
        statusBadge = '<span class="cron-history-status running">RUNNING...</span>';
      } else if (run.status === 'failed' || run.status === 'error') {
        statusBadge = '<span class="cron-history-status error">FAILED</span>';
      } else if (run.status === 'timeout') {
        statusBadge = '<span class="cron-history-status error">TIMEOUT</span>';
      }

      const startedStr = new Date(run.started_at * 1000).toLocaleString([], {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });

      let durationStr = '--';
      if (run.duration_seconds !== null && run.duration_seconds !== undefined) {
        durationStr = `${run.duration_seconds.toFixed(1)}s`;
      } else if (run.status === 'running') {
        const elapsed = Math.round((Date.now() / 1000) - run.started_at);
        durationStr = `${elapsed}s elapsed`;
      }

      const convLink = run.conversation_id ? `
        <a href="#" class="cron-history-link btn-view-run-conv" data-conv-id="${run.conversation_id}">
          <span>💬</span> View Session (${run.conversation_id.slice(0, 8)}...)
        </a>
      ` : '';

      item.innerHTML = `
        <div class="cron-history-header">
          <div class="cron-history-job-name">
            <span>⏰</span>
            <span>${this.escapeHtml(run.job_name || 'Scheduled Job')}</span>
            ${statusBadge}
          </div>
          <div class="cron-history-meta">
            <span>🕒 ${startedStr}</span>
            <span>⏱️ ${durationStr}</span>
            ${convLink}
          </div>
        </div>
        ${run.output_snippet ? `
          <div class="cron-history-output">${this.escapeHtml(run.output_snippet)}</div>
        ` : ''}
        ${run.error_message ? `
          <div class="cron-history-output" style="color: #f87171; border-color: rgba(248, 113, 113, 0.3);">${this.escapeHtml(run.error_message)}</div>
        ` : ''}
      `;

      item.querySelector('.btn-view-run-conv')?.addEventListener('click', (e) => {
        e.preventDefault();
        const convId = run.conversation_id;
        if (convId) {
          this.closeCronModal();
          this.loadConversation(convId);
        }
      });

      this.dom.cronHistoryList.appendChild(item);
    });
  }

  handleCronWsEvent(data) {
    const eventType = data.event || data.type;

    if (eventType === 'cron_job_started') {
      const jobId = data.job_id;
      const job = this.cronJobs.find(j => j.id === jobId);
      if (job) {
        job.last_status = 'running';
        job.last_run_at = data.timestamp || (Date.now() / 1000);
      }
      this.updateCronHeaderBadge();
      if (this.dom.modalCron && this.dom.modalCron.style.display === 'flex') {
        if (this.activeCronTab === 'cron-tab-jobs') this.renderCronJobsList();
        if (this.activeCronTab === 'cron-tab-history') this.fetchCronRuns();
      }
    } else if (eventType === 'cron_job_finished') {
      this.fetchCronJobs();
      if (this.dom.modalCron && this.dom.modalCron.style.display === 'flex') {
        this.fetchCronRuns();
      }
      // Also refresh conversations in sidebar if a new conversation was created
      this.fetchConversations();
    } else if (eventType === 'cron_job_created' || eventType === 'cron_job_updated' || eventType === 'cron_job_deleted') {
      this.fetchCronJobs();
    }
  }
}

// Initialize on page load
window.addEventListener('DOMContentLoaded', () => {
  window.app = new AgyApp();
});
