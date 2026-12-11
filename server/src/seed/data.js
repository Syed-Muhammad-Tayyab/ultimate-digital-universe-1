// ─────────────────────────────────────────────────────────────
//  Ultimate Digital Universe — seed catalogue
//  Developed by Syed Muhammad Tayyab
//
//  Only official websites / official download pages are listed.
//  Where an official download page was not certain, download is left
//  empty and the resource links to its official website only.
//
//  Line format (one resource per line):
//  Name | Subcategory | Pricing | Platforms | Website | Download | Docs | Flags | Tags | Short description | Also in
//    Pricing:   O open-source · F free · M freemium · P paid
//    Platforms: w Windows · m macOS · l Linux · a Android · i iOS · b Web
//    Flags:     f featured · t trending · e editor's choice
//    Also in:   "Category slug>Subcategory name;…" (extra listings)
// ─────────────────────────────────────────────────────────────

const img = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1600&q=80`;

export const HERO_IMAGE = { url: img('1754851539824-5a87c5c7cb86'), credit: 'Marek Pavlík / Unsplash' };

export const CATEGORIES = [
  {
    name: 'Cybersecurity & Ethical Hacking', slug: 'cybersecurity-ethical-hacking', icon: 'ShieldCheck', color: '#22d3ee',
    tagline: 'Pentest distros, scanners, forensics and defensive tooling.',
    description: 'Industry-standard tools for penetration testing, network defence, digital forensics, reverse engineering and OSINT. Use them only on systems you own or are authorised to test.',
    image: img('1526374965328-7f61d4dc18c5'), credit: 'Markus Spiske / Unsplash',
    subs: ['Kali Linux', 'Parrot OS', 'BlackArch Linux', 'Ubuntu Security', 'Wireshark', 'Nmap', 'Metasploit Framework', 'Burp Suite', 'OWASP ZAP', 'John the Ripper', 'Hashcat', 'Aircrack-ng', 'Wazuh', 'Snort', 'Suricata', 'Ghidra', 'Autopsy', 'OSINT Tools', 'Digital Forensics Tools', 'Penetration Testing Tools'],
    items: `
Kali Linux|Kali Linux|O|l|https://www.kali.org|https://www.kali.org/get-kali/|https://www.kali.org/docs/|fte|pentest,distro,debian|Debian-based penetration testing distribution with hundreds of preinstalled security tools.|operating-systems-linux-distributions>Kali Linux
Parrot Security OS|Parrot OS|O|l|https://parrotsec.org|https://parrotsec.org/download/|https://parrotsec.org/docs/|t|pentest,privacy,distro|Security- and privacy-focused Linux distribution for pentesting, forensics and anonymous browsing.|operating-systems-linux-distributions>Parrot OS
BlackArch Linux|BlackArch Linux|O|l|https://blackarch.org|https://blackarch.org/downloads.html||| pentest,arch|Arch Linux-based distribution and repository offering thousands of penetration testing tools.|
Ubuntu Security|Ubuntu Security|F|l|https://ubuntu.com/security|||| hardening,cve,patches|Canonical's security notices, CVE tracker and hardening guidance for Ubuntu systems.|
Wireshark|Wireshark|O|wml|https://www.wireshark.org|https://www.wireshark.org/download.html|https://www.wireshark.org/docs/|fe|packet analysis,network,pcap|The world's most widely used network protocol analyser for capturing and inspecting packets.|networking-infrastructure>Packet Analysis
Nmap|Nmap|O|wml|https://nmap.org|https://nmap.org/download.html|https://nmap.org/book/man.html|fe|port scanner,recon,network|Free network discovery and security auditing tool for host, port and service scanning.|networking-infrastructure>Network Scanners
Metasploit Framework|Metasploit Framework|O|wml|https://www.metasploit.com|https://www.metasploit.com/download|https://docs.metasploit.com|t|exploitation,pentest,framework|Open-source exploitation framework for developing, testing and executing exploits.|
Burp Suite|Burp Suite|M|wml|https://portswigger.net/burp|https://portswigger.net/burp/releases|https://portswigger.net/burp/documentation|ft|web security,proxy,appsec|Integrated platform for web application security testing, from proxying to automated scanning.|web-development>Website Testing
ZAP (Zed Attack Proxy)|OWASP ZAP|O|wml|https://www.zaproxy.org|https://www.zaproxy.org/download/|https://www.zaproxy.org/docs/||web security,dast,proxy|Free, open-source web app scanner and intercepting proxy, formerly OWASP ZAP.|
John the Ripper|John the Ripper|O|wml|https://www.openwall.com/john/|https://www.openwall.com/john/|||password cracking,hashes|Fast, long-standing password security auditing and recovery tool.|
Hashcat|Hashcat|O|wml|https://hashcat.net/hashcat/|https://hashcat.net/hashcat/|https://hashcat.net/wiki/|t|password recovery,gpu,hashes|GPU-accelerated password recovery utility supporting hundreds of hash types.|
Aircrack-ng|Aircrack-ng|O|wl|https://www.aircrack-ng.org|https://www.aircrack-ng.org/downloads.html|https://www.aircrack-ng.org/documentation.html||wifi,wireless,wpa|Complete suite for assessing Wi-Fi network security: monitoring, attacking, testing and cracking.|
Wazuh|Wazuh|O|wml|https://wazuh.com|https://wazuh.com/install/|https://documentation.wazuh.com|e|siem,xdr,blue team|Open-source security platform unifying XDR and SIEM for threat detection and compliance.|
Snort|Snort|O|wl|https://www.snort.org|https://www.snort.org/downloads|https://www.snort.org/documents||ids,ips,network defense|Open-source intrusion prevention system that analyses traffic in real time.|networking-infrastructure>Firewall Tools
Suricata|Suricata|O|wml|https://suricata.io|https://suricata.io/download/|https://docs.suricata.io||ids,ips,nsm|High-performance network IDS, IPS and network security monitoring engine.|
Ghidra|Ghidra|O|wml|https://ghidra-sre.org|https://github.com/NationalSecurityAgency/ghidra/releases||fe|reverse engineering,decompiler|NSA's software reverse engineering suite with a powerful decompiler.|
Autopsy|Autopsy|O|wml|https://www.autopsy.com|https://www.autopsy.com/download/|https://sleuthkit.org/autopsy/docs.php||forensics,disk analysis|Digital forensics platform and GUI for The Sleuth Kit, used to investigate disk images.|cybersecurity-ethical-hacking>Digital Forensics Tools
Maltego|OSINT Tools|M|wml|https://www.maltego.com|||t|osint,link analysis,investigations|Graphical link-analysis platform for OSINT and cyber investigations.|
theHarvester|OSINT Tools|O|wml|https://github.com/laramies/theHarvester|||| osint,recon,emails|Gathers emails, subdomains, hosts and names from public sources during reconnaissance.|
Volatility 3|Digital Forensics Tools|O|wml|https://github.com/volatilityfoundation/volatility3|https://github.com/volatilityfoundation/volatility3/releases|||memory forensics,dfir|Advanced memory forensics framework for extracting artefacts from RAM images.|
sqlmap|Penetration Testing Tools|O|wml|https://sqlmap.org|https://sqlmap.org||| sql injection,web|Automatic SQL injection detection and database takeover tool.|
Hack The Box|Penetration Testing Tools|M|b|https://www.hackthebox.com|||t|labs,ctf,training|Gamified cybersecurity labs and challenges to practise offensive and defensive skills.|education-learning>Cybersecurity Learning
`,
  },
  {
    name: 'Operating Systems & Linux Distributions', slug: 'operating-systems-linux-distributions', icon: 'MonitorCog', color: '#a78bfa',
    tagline: 'Desktop, server and mobile operating systems from official sources.',
    description: 'Official pages for Windows, macOS, ChromeOS, Android and the most popular Linux distributions — always download installation media from the vendor.',
    image: img('1629654297299-c8506221ca97'), credit: 'Gabriel Heinzer / Unsplash',
    subs: ['Windows', 'Windows Server', 'Ubuntu', 'Linux Mint', 'Debian', 'Fedora', 'Arch Linux', 'Kali Linux', 'Parrot OS', 'Rocky Linux', 'macOS', 'Android', 'ChromeOS'],
    items: `
Windows 11|Windows|P|w|https://www.microsoft.com/windows|https://www.microsoft.com/software-download/windows11||f|microsoft,desktop os|Microsoft's flagship desktop operating system with official installation media and upgrade tools.|
Windows Server|Windows Server|P|w|https://www.microsoft.com/windows-server|||| server,active directory,enterprise|Microsoft's server OS for datacentres, Active Directory, Hyper-V and hybrid cloud workloads.|
Ubuntu|Ubuntu|O|l|https://ubuntu.com|https://ubuntu.com/download|https://help.ubuntu.com|fte|linux,desktop,server|Popular Debian-based Linux for desktops, servers and cloud with long-term support releases.|
Linux Mint|Linux Mint|O|l|https://linuxmint.com|https://linuxmint.com/download.php|https://linuxmint.com/documentation.php|e|linux,beginner friendly,cinnamon|Elegant, beginner-friendly Linux desktop based on Ubuntu with the Cinnamon environment.|
Debian|Debian|O|l|https://www.debian.org|https://www.debian.org/distrib/|https://www.debian.org/doc/||linux,stable,server|The universal operating system: a rock-solid, community-driven Linux distribution.|
Fedora|Fedora|O|l|https://fedoraproject.org|https://fedoraproject.org/workstation/download|https://docs.fedoraproject.org||linux,gnome,developer|Cutting-edge Linux distribution sponsored by Red Hat, loved by developers.|
Arch Linux|Arch Linux|O|l|https://archlinux.org|https://archlinux.org/download/|https://wiki.archlinux.org|t|linux,rolling release,diy|Lightweight rolling-release distribution built on simplicity and user control.|
Rocky Linux|Rocky Linux|O|l|https://rockylinux.org|https://rockylinux.org/download|https://docs.rockylinux.org||enterprise linux,rhel compatible|Community enterprise OS that is bug-for-bug compatible with Red Hat Enterprise Linux.|
macOS|macOS|F|m|https://www.apple.com/macos/|||| apple,desktop os|Apple's desktop operating system, included with every Mac and updated through Software Update.|
Android|Android|O|a|https://www.android.com||https://source.android.com|| mobile os,google|The world's most widely used mobile operating system, open-sourced as AOSP.|
ChromeOS|ChromeOS|F|b|https://www.google.com/chromebook/|||| chromebook,cloud os|Google's fast, secure, cloud-first operating system that powers Chromebooks.|
`,
  },
  {
    name: 'Gaming & Entertainment', slug: 'gaming-entertainment', icon: 'Gamepad2', color: '#f472b6',
    tagline: 'Official game sites, launchers, stores and emulators.',
    description: 'From battle royales to cosy simulators — every listing points to the official game website or an authorised store. No installers are hosted here.',
    image: img('1616588589676-62b3bd4ff6d2'), credit: 'Chuck Fortner / Unsplash',
    subs: ['Action Games', 'Adventure Games', 'Arcade Games', 'Racing Games', 'Shooting / FPS Games', 'Battle Royale Games', 'Strategy Games', 'Simulation Games', 'Sports Games', 'Puzzle Games', 'Open World Games', 'Multiplayer Games', 'Offline Games', 'Browser Games', 'Gaming Launchers', 'Game Emulators'],
    items: `
Steam|Gaming Launchers|F|wml|https://store.steampowered.com|https://store.steampowered.com/about/|https://help.steampowered.com|fte|store,launcher,pc gaming|Valve's PC gaming platform with a massive store, community features and cloud saves.|
Epic Games Store|Gaming Launchers|F|wm|https://store.epicgames.com|||t|store,launcher,free games|PC game store and launcher known for its weekly free game giveaways.|
GOG.com|Gaming Launchers|F|wm|https://www.gog.com|https://www.gog.com/galaxy|||store,drm-free,classics|DRM-free game store with classic and modern titles plus the GOG Galaxy launcher.|
Xbox|Gaming Launchers|M|wab|https://www.xbox.com|||f|game pass,console,cloud gaming|Microsoft's gaming ecosystem: consoles, Game Pass subscriptions and cloud gaming.|
PlayStation|Gaming Launchers|M|wai|https://www.playstation.com||||console,ps plus,sony|Sony's PlayStation consoles, PS Plus subscription and exclusive games.|
EA app|Gaming Launchers|F|w|https://www.ea.com/ea-app||||launcher,ea games|Electronic Arts' PC launcher for EA games and the EA Play subscription.|
Ubisoft Connect|Gaming Launchers|F|w|https://www.ubisoft.com||||launcher,ubisoft|Ubisoft's ecosystem and PC launcher for its games, rewards and services.|
Riot Games|Gaming Launchers|F|w|https://www.riotgames.com||||riot client,esports|Developer and publisher of League of Legends and VALORANT, with the Riot Client launcher.|
Roblox|Multiplayer Games|F|wmaib|https://www.roblox.com|https://www.roblox.com/download||ft|sandbox,ugc,kids|Immersive platform where millions play and create user-generated experiences.|
Minecraft|Open World Games|P|wmlai|https://www.minecraft.net|https://www.minecraft.net/download||fe|sandbox,survival,building|The best-selling sandbox game of building, crafting and exploration.|gaming-entertainment>Offline Games
League of Legends|Strategy Games|F|w|https://www.leagueoflegends.com||||moba,esports|Team-based strategy game where two teams of five champions battle to destroy the enemy Nexus.|gaming-entertainment>Multiplayer Games
VALORANT|Shooting / FPS Games|F|w|https://playvalorant.com|||t|tactical shooter,5v5|Character-based 5v5 tactical shooter from Riot Games.|
Counter-Strike 2|Shooting / FPS Games|F|w|https://www.counter-strike.net|||t|tactical shooter,esports|Valve's legendary competitive FPS, rebuilt on the Source 2 engine.|
Fortnite|Battle Royale Games|F|wmab|https://www.fortnite.com|||ft|battle royale,building|Epic's free-to-play battle royale with building, creative modes and live events.|
PUBG: Battlegrounds|Battle Royale Games|F|w|https://pubg.com||||battle royale,survival|The original large-scale battle royale shooter, now free to play.|
Apex Legends|Battle Royale Games|F|w|https://www.ea.com/games/apex-legends||||hero shooter,battle royale|Squad-based hero battle royale from Respawn Entertainment.|
Rocket League|Sports Games|F|w|https://www.rocketleague.com||||car soccer,esports|High-octane hybrid of arcade soccer and vehicular mayhem.|gaming-entertainment>Racing Games
EA SPORTS FC|Sports Games|P|w|https://www.ea.com/games/ea-sports-fc||||football,soccer|EA's flagship football franchise, successor to the FIFA series.|
Forza Horizon 5|Racing Games|P|w|https://forza.net|||e|open world racing,xbox|Open-world racing adventure set across the vibrant landscapes of Mexico.|gaming-entertainment>Open World Games
Trackmania|Racing Games|M|w|https://www.trackmania.com||||arcade racing,track builder|Fast arcade racer with a track editor and a huge competitive community.|
Genshin Impact|Open World Games|F|waib|https://genshin.hoyoverse.com|||t|action rpg,anime|Free-to-play open-world action RPG set in the fantasy world of Teyvat.|gaming-entertainment>Adventure Games
Grand Theft Auto V|Open World Games|P|w|https://www.rockstargames.com/gta-v||||open world,crime,online|Rockstar's critically acclaimed open-world crime epic, with GTA Online.|gaming-entertainment>Action Games
The Witcher 3: Wild Hunt|Adventure Games|P|w|https://www.thewitcher.com|||e|rpg,story|Story-driven open-world RPG following monster slayer Geralt of Rivia.|
Hades|Action Games|P|wm|https://www.supergiantgames.com/games/hades/|||e|roguelike,indie|Award-winning rogue-like dungeon crawler from Supergiant Games.|gaming-entertainment>Offline Games
Sid Meier's Civilization VI|Strategy Games|P|wml|https://civilization.2k.com||||4x,turn based|Turn-based strategy where you build an empire to stand the test of time.|
Age of Empires|Strategy Games|P|w|https://www.ageofempires.com||||rts,historical|Legendary real-time strategy franchise spanning centuries of history.|
Microsoft Flight Simulator|Simulation Games|P|w|https://www.flightsimulator.com||||flight,simulation|Hyper-realistic flight simulator covering the entire planet.|
Stardew Valley|Simulation Games|P|wmlai|https://www.stardewvalley.net|||e|farming,indie,cozy|Beloved country-life RPG about farming, friendship and mining.|gaming-entertainment>Offline Games
Tetris|Puzzle Games|M|waib|https://tetris.com||||classic,puzzle|The official home of the world-famous falling-block puzzle game.|gaming-entertainment>Arcade Games
Geometry Dash|Arcade Games|P|wmai|https://www.robtopgames.com||||rhythm,platformer|Rhythm-based action platformer with a huge library of user levels.|
Lichess|Browser Games|O|ab|https://lichess.org|||e|chess,free,open source|Free, ad-free, open-source chess server — play, learn and analyse.|gaming-entertainment>Puzzle Games
Chess.com|Browser Games|M|aib|https://www.chess.com||||chess,online|The world's largest online chess community with lessons and puzzles.|
Krunker|Browser Games|F|b|https://krunker.io||||fps,browser|Fast-paced pixelated first-person shooter that runs in the browser.|gaming-entertainment>Shooting / FPS Games
RetroArch|Game Emulators|O|wmla|https://www.retroarch.com|https://www.retroarch.com/?page=platforms|https://docs.libretro.com|e|emulation,libretro|Cross-platform front-end for emulators, game engines and media players.|system-utilities-pc-software>Emulator Software
Dolphin|Game Emulators|O|wmla|https://dolphin-emu.org|https://dolphin-emu.org/download/|||gamecube,wii,emulator|High-accuracy emulator for Nintendo GameCube and Wii games.|
PCSX2|Game Emulators|O|wml|https://pcsx2.net|https://pcsx2.net/downloads/|||ps2,emulator|Open-source PlayStation 2 emulator.|
PPSSPP|Game Emulators|O|wmlai|https://www.ppsspp.org|https://www.ppsspp.org/download/|||psp,emulator|Fast, portable PSP emulator for desktop and mobile.|
`,
  },
  {
    name: 'AI Tools & Artificial Intelligence', slug: 'ai-tools-artificial-intelligence', icon: 'BrainCircuit', color: '#c084fc',
    tagline: 'Chatbots, generators, copilots and automation powered by AI.',
    description: 'The most capable AI assistants, creative generators, coding copilots and automation platforms — compared side by side.',
    image: img('1674027444485-cec3da58eef4'), credit: 'Growtika / Unsplash',
    subs: ['AI Chatbots', 'AI Image Generators', 'AI Video Generators', 'AI Voice Generators', 'AI Coding Assistants', 'AI Writing Tools', 'AI Research Tools', 'AI Productivity Tools', 'AI Presentation Makers', 'AI Automation', 'AI Music Tools', 'AI Design Tools'],
    items: `
ChatGPT|AI Chatbots|M|wmaib|https://chatgpt.com|||fte|assistant,llm,openai|OpenAI's conversational AI assistant for writing, analysis, coding and more.|
Claude|AI Chatbots|M|wmaib|https://claude.ai|||fte|assistant,llm,anthropic|Anthropic's AI assistant for thoughtful writing, analysis, coding and long documents.|
Gemini|AI Chatbots|M|aib|https://gemini.google.com|||t|assistant,google|Google's multimodal AI assistant integrated with Google apps.|
Microsoft Copilot|AI Chatbots|M|waib|https://copilot.microsoft.com||||assistant,microsoft|Microsoft's everyday AI companion across Windows, Edge and Microsoft 365.|
Perplexity|AI Research Tools|M|aib|https://www.perplexity.ai|||t|answer engine,citations|AI answer engine that searches the web and cites its sources.|
NotebookLM|AI Research Tools|F|b|https://notebooklm.google.com|||e|research,notes,google|Google's AI research notebook grounded in the documents you upload.|
Hugging Face|AI Research Tools|M|b|https://huggingface.co||https://huggingface.co/docs||models,datasets,open source ai|The AI community hub for open models, datasets and demo Spaces.|
Midjourney|AI Image Generators|P|b|https://www.midjourney.com|||ft|image generation,art|Acclaimed AI image generator known for its striking artistic quality.|
Adobe Firefly|AI Image Generators|M|b|https://firefly.adobe.com||||generative fill,commercially safe|Adobe's family of generative AI models for images, video and design.|ai-tools-artificial-intelligence>AI Design Tools
Stability AI|AI Image Generators|M|b|https://stability.ai||||stable diffusion,open models|Creator of Stable Diffusion and other open generative models.|
Runway|AI Video Generators|M|b|https://runwayml.com|||t|video generation,gen-3|Applied AI research company building creative video generation tools.|video-editing>Online Video Editors
Sora|AI Video Generators|M|b|https://openai.com/sora||||video generation,openai|OpenAI's text-to-video model for generating realistic and imaginative scenes.|
ElevenLabs|AI Voice Generators|M|b|https://elevenlabs.io|||ft|text to speech,voice cloning|Lifelike AI voices for speech synthesis, dubbing and voice cloning.|audio-music-production>Voice Recording
GitHub Copilot|AI Coding Assistants|M|wml|https://github.com/features/copilot||https://docs.github.com/copilot|f|pair programmer,ide|AI pair programmer that suggests code and chats inside your editor.|coding-programming-tools>Developer Utilities
Cursor|AI Coding Assistants|M|wml|https://cursor.com|https://cursor.com/downloads||t|ai editor,vs code fork|AI-first code editor built for pair-programming with models.|coding-programming-tools>Code Editors
Claude Code|AI Coding Assistants|P|wml|https://claude.com/claude-code||https://docs.claude.com|t|agentic coding,terminal|Anthropic's agentic coding tool that works directly in your terminal and codebase.|
Grammarly|AI Writing Tools|M|wmaib|https://www.grammarly.com||||grammar,writing assistant|AI writing assistant for grammar, clarity and tone across your apps.|
Notion AI|AI Productivity Tools|M|wmaib|https://www.notion.com/product/ai||||workspace,notes,ai|AI built into Notion for writing, summarising and searching your workspace.|
Gamma|AI Presentation Makers|M|b|https://gamma.app|||t|slides,presentations|Create presentations, documents and web pages with AI in seconds.|
Zapier|AI Automation|M|b|https://zapier.com||https://help.zapier.com||automation,integrations,no-code|Connects thousands of apps and automates workflows with AI.|
n8n|AI Automation|O|wmlb|https://n8n.io||https://docs.n8n.io|e|workflow automation,self-hosted|Fair-code workflow automation with native AI capabilities, self-hostable.|
Suno|AI Music Tools|M|aib|https://suno.com|||t|music generation,songs|Make original songs with AI from a simple text prompt.|audio-music-production>Music Production
`,
  },
  {
    name: 'Web Applications', slug: 'web-applications', icon: 'AppWindow', color: '#38bdf8',
    tagline: 'Powerful tools that run right in your browser.',
    description: 'Productivity suites, editors, converters, calculators and utilities that need nothing more than a browser tab.',
    image: img('1551288049-bebda4e38f71'), credit: 'Luke Chesser / Unsplash',
    subs: ['Productivity Applications', 'Online Editors', 'Cloud Applications', 'Project Management', 'Collaboration Tools', 'File Sharing', 'Online Converters', 'Document Management', 'Online Calculators', 'Browser-Based Utilities'],
    items: `
Todoist|Productivity Applications|M|wmaib|https://www.todoist.com|||e|to-do,tasks|Clean, powerful to-do list and task manager for individuals and teams.|
Photopea|Online Editors|M|b|https://www.photopea.com|||ft|photo editor,psd|Advanced browser-based image editor that opens PSD, XCF and Sketch files.|photo-editing-graphic-design>Photo Editors
Google Drive|Cloud Applications|M|wmaib|https://drive.google.com||||cloud storage,google|Store, share and collaborate on files in Google's cloud.|file-management-compression>Cloud Storage
ClickUp|Project Management|M|wmaib|https://clickup.com||||tasks,docs,goals|All-in-one workspace for tasks, docs, goals and chat.|
Jira|Project Management|M|wmaib|https://www.atlassian.com/software/jira||||agile,issue tracking|Atlassian's agile project management and issue tracking tool.|
Miro|Collaboration Tools|M|wmaib|https://miro.com|||t|whiteboard,brainstorming|Visual collaboration whiteboard for teams to brainstorm and plan.|
WeTransfer|File Sharing|M|wmaib|https://wetransfer.com||||large files,share|The simplest way to send large files around the world.|
CloudConvert|Online Converters|M|b|https://cloudconvert.com||||file conversion,api|Converts audio, video, documents, images, archives and more online.|file-management-compression>File Conversion
iLovePDF|Document Management|M|wmaib|https://www.ilovepdf.com||||pdf tools,merge,compress|Every tool you need to merge, split, compress and convert PDFs.|
Smallpdf|Document Management|M|wmaib|https://smallpdf.com||||pdf tools,e-sign|Easy PDF compression, conversion, editing and e-signing.|
Desmos|Online Calculators|F|aib|https://www.desmos.com|||e|graphing calculator,math|Free, beautiful graphing, scientific and geometry calculators.|education-learning>Interactive Learning Platforms
WolframAlpha|Online Calculators|M|aib|https://www.wolframalpha.com||||computational knowledge,math|Computational knowledge engine for maths, science and data.|
Excalidraw|Browser-Based Utilities|O|b|https://excalidraw.com|||e|whiteboard,diagrams,hand drawn|Open-source virtual whiteboard for sketching hand-drawn-style diagrams.|
`,
  },
  {
    name: 'Coding & Programming Tools', slug: 'coding-programming-tools', icon: 'Code2', color: '#34d399',
    tagline: 'Editors, IDEs, compilers, Git and developer utilities.',
    description: 'Everything a developer needs from first line to production: editors, IDEs, debuggers, version control, API clients and terminals.',
    image: img('1518773553398-650c184e0bb3'), credit: 'Pankaj Patel / Unsplash',
    subs: ['Code Editors', 'IDEs', 'Compilers', 'Debugging Tools', 'Git & Version Control', 'API Testing', 'Database Management', 'Terminal Applications', 'Package Managers', 'Code Hosting Platforms', 'Developer Utilities'],
    items: `
Visual Studio Code|Code Editors|O|wml|https://code.visualstudio.com|https://code.visualstudio.com/download|https://code.visualstudio.com/docs|fte|editor,extensions,microsoft|Free, extensible source-code editor with debugging, Git and a vast extension marketplace.|
Sublime Text|Code Editors|P|wml|https://www.sublimetext.com|https://www.sublimetext.com/download|https://www.sublimetext.com/docs/||editor,fast|Sophisticated, lightning-fast text editor for code and prose.|
Neovim|Code Editors|O|wml|https://neovim.io|https://github.com/neovim/neovim/releases|https://neovim.io/doc/|e|vim,terminal editor,lua|Hyperextensible Vim-based text editor configured with Lua.|
IntelliJ IDEA|IDEs|M|wml|https://www.jetbrains.com/idea/|https://www.jetbrains.com/idea/download/|https://www.jetbrains.com/help/idea/|f|java,kotlin,jetbrains|JetBrains' IDE for Java and Kotlin with deep code intelligence.|
Visual Studio|IDEs|M|w|https://visualstudio.microsoft.com|https://visualstudio.microsoft.com/downloads/|https://learn.microsoft.com/visualstudio/||c#,.net,c++|Microsoft's full-featured IDE for .NET and C++ development.|
PyCharm|IDEs|M|wml|https://www.jetbrains.com/pycharm/|https://www.jetbrains.com/pycharm/download/|||python,jetbrains|The Python IDE for professional developers by JetBrains.|
GCC|Compilers|O|wml|https://gcc.gnu.org||https://gcc.gnu.org/onlinedocs/||c,c++,compiler|The GNU Compiler Collection for C, C++, Fortran and more.|
GDB|Debugging Tools|O|wml|https://www.sourceware.org/gdb/||https://sourceware.org/gdb/documentation/||debugger,c,c++|The GNU Project debugger for inspecting programs while they run.|
Git|Git & Version Control|O|wml|https://git-scm.com|https://git-scm.com/downloads|https://git-scm.com/doc|fe|version control,cli|The distributed version control system that powers modern software development.|
GitHub Desktop|Git & Version Control|O|wm|https://desktop.github.com|https://desktop.github.com||| git gui,github|Simple, visual Git client for GitHub and other repositories.|
Postman|API Testing|M|wml|https://www.postman.com|https://www.postman.com/downloads/|https://learning.postman.com|t|api client,rest,testing|API platform for designing, testing and documenting APIs.|
Insomnia|API Testing|O|wml|https://insomnia.rest|https://insomnia.rest/download|https://docs.insomnia.rest||api client,graphql|Open-source API client for REST, GraphQL and gRPC.|
DBeaver|Database Management|O|wml|https://dbeaver.io|https://dbeaver.io/download/|https://dbeaver.com/docs/|e|sql client,universal|Free universal database tool for developers and DBAs.|databases-data-management>Database GUI Tools
Windows Terminal|Terminal Applications|O|w|https://github.com/microsoft/terminal|https://github.com/microsoft/terminal/releases|https://learn.microsoft.com/windows/terminal/||terminal,powershell,tabs|Modern, tabbed terminal for PowerShell, CMD and WSL.|
Warp|Terminal Applications|M|wml|https://www.warp.dev|||t|terminal,ai|Modern, Rust-based terminal with AI and collaboration built in.|
npm|Package Managers|F|wml|https://www.npmjs.com||https://docs.npmjs.com||javascript,node,registry|The package manager and registry for JavaScript.|
Homebrew|Package Managers|O|ml|https://brew.sh||https://docs.brew.sh||macos,cli|The missing package manager for macOS (and Linux).|
Chocolatey|Package Managers|O|w|https://chocolatey.org||https://docs.chocolatey.org||windows,cli|Package manager for Windows software automation.|
GitHub|Code Hosting Platforms|M|wmaib|https://github.com||https://docs.github.com|fe|git hosting,open source,ci|Where the world builds software: Git hosting, pull requests and Actions.|
GitLab|Code Hosting Platforms|M|b|https://about.gitlab.com||https://docs.gitlab.com||devsecops,git hosting|Complete DevSecOps platform from planning to production.|
DevToys|Developer Utilities|O|wml|https://devtoys.app|||e|converters,formatters,swiss army knife|Offline Swiss Army knife for developers: formatters, encoders, generators and more.|
regex101|Developer Utilities|F|b|https://regex101.com||||regex,tester|Build, test and debug regular expressions with live explanations.|
`,
  },
  {
    name: 'Web Development', slug: 'web-development', icon: 'Globe', color: '#60a5fa',
    tagline: 'Frameworks, UI libraries, builders, hosting and testing.',
    description: 'The modern web stack: frontend and backend frameworks, CSS and component libraries, site builders, hosting and performance tooling.',
    image: img('1461749280684-dccba630e2f6'), credit: 'Ilya Pavlov / Unsplash',
    subs: ['Frontend Frameworks', 'Backend Frameworks', 'Full-Stack Frameworks', 'CSS Frameworks', 'UI Component Libraries', 'Website Builders', 'Hosting Platforms', 'Deployment Tools', 'Website Testing', 'Web Performance Tools'],
    items: `
React|Frontend Frameworks|O|b|https://react.dev||https://react.dev/learn|fte|javascript,ui library,meta|The library for web and native user interfaces.|
Vue.js|Frontend Frameworks|O|b|https://vuejs.org||https://vuejs.org/guide/introduction.html||javascript,progressive|The progressive JavaScript framework for building UIs.|
Angular|Frontend Frameworks|O|b|https://angular.dev||https://angular.dev/overview||typescript,google|Google's platform for building scalable web applications.|
Svelte|Frontend Frameworks|O|b|https://svelte.dev||https://svelte.dev/docs|e|compiler,javascript|Cybernetically enhanced web apps — a UI framework that compiles away.|
Express|Backend Frameworks|O|wml|https://expressjs.com||https://expressjs.com/en/guide/routing.html||node.js,api|Fast, unopinionated, minimalist web framework for Node.js.|
Django|Backend Frameworks|O|wml|https://www.djangoproject.com|https://www.djangoproject.com/download/|https://docs.djangoproject.com||python,batteries included|The high-level Python web framework for perfectionists with deadlines.|
Laravel|Backend Frameworks|O|wml|https://laravel.com||https://laravel.com/docs||php,mvc|The PHP framework for web artisans.|
Next.js|Full-Stack Frameworks|O|b|https://nextjs.org||https://nextjs.org/docs|ft|react,ssr,vercel|The React framework for the web with server components and routing.|
Nuxt|Full-Stack Frameworks|O|b|https://nuxt.com||https://nuxt.com/docs||vue,ssr|The intuitive full-stack Vue framework.|
Tailwind CSS|CSS Frameworks|O|b|https://tailwindcss.com||https://tailwindcss.com/docs|fte|utility-first,css|Utility-first CSS framework for rapidly building custom designs.|
Bootstrap|CSS Frameworks|O|b|https://getbootstrap.com|https://getbootstrap.com/docs/5.3/getting-started/download/|https://getbootstrap.com/docs/||css,responsive|The world's most popular framework for responsive, mobile-first sites.|
shadcn/ui|UI Component Libraries|O|b|https://ui.shadcn.com||https://ui.shadcn.com/docs|t|react,radix,components|Beautifully designed, accessible components you copy into your app.|
MUI|UI Component Libraries|M|b|https://mui.com||https://mui.com/material-ui/getting-started/||react,material design|Comprehensive React component library implementing Material Design.|
WordPress|Website Builders|O|b|https://wordpress.org|https://wordpress.org/download/|https://wordpress.org/documentation/||cms,blogging|Open-source CMS that powers a large share of the web.|
Webflow|Website Builders|M|b|https://webflow.com||||no-code,visual builder|Visual website builder for designers with CMS and hosting.|
Framer|Website Builders|M|b|https://www.framer.com|||t|no-code,design to site|Design and publish stunning websites without code.|
Vercel|Hosting Platforms|M|b|https://vercel.com||https://vercel.com/docs|f|hosting,edge,next.js|Frontend cloud for deploying and scaling web apps with previews.|web-development>Deployment Tools
Netlify|Hosting Platforms|M|b|https://www.netlify.com||https://docs.netlify.com||jamstack,hosting|Platform for building and deploying modern web projects.|web-development>Deployment Tools
Cloudflare Pages|Hosting Platforms|M|b|https://pages.cloudflare.com||https://developers.cloudflare.com/pages/||static hosting,edge|Full-stack app hosting on Cloudflare's global network.|
Playwright|Website Testing|O|wml|https://playwright.dev||https://playwright.dev/docs/intro|e|e2e testing,automation|Reliable end-to-end testing for modern web apps across browsers.|
Cypress|Website Testing|O|wml|https://www.cypress.io||https://docs.cypress.io||e2e testing,javascript|Fast, easy and reliable testing for anything that runs in a browser.|
PageSpeed Insights|Web Performance Tools|F|b|https://pagespeed.web.dev||||core web vitals,lighthouse|Google's report on page performance and Core Web Vitals.|
GTmetrix|Web Performance Tools|M|b|https://gtmetrix.com||||performance,waterfall|Analyse page speed and get actionable optimisation advice.|
`,
  },
  {
    name: 'Video Editing Software', slug: 'video-editing', icon: 'Clapperboard', color: '#fb7185',
    tagline: 'Pro editors, motion graphics, VFX, recording and conversion.',
    description: 'From quick social clips to Hollywood colour grading: editors, VFX and animation suites, screen recorders and converters.',
    image: img('1574717024653-61fd2cf4d44d'), credit: 'Peter Stumpf / Unsplash',
    subs: ['Professional Video Editors', 'Beginner Video Editors', 'Motion Graphics', 'VFX Software', 'Animation Software', 'Screen Recording', 'Video Compression', 'Video Conversion', 'Online Video Editors'],
    items: `
DaVinci Resolve|Professional Video Editors|M|wml|https://www.blackmagicdesign.com/products/davinciresolve|||fte|color grading,editing,fusion|Hollywood-grade editing, colour, VFX and audio post in one app — with a free version.|video-editing>VFX Software
Adobe Premiere Pro|Professional Video Editors|P|wm|https://www.adobe.com/products/premiere.html|||f|adobe,editing|Industry-standard video editing software for film, TV and the web.|
Final Cut Pro|Professional Video Editors|P|m|https://www.apple.com/final-cut-pro/||||apple,editing|Apple's professional video editor optimised for Mac.|
CapCut|Beginner Video Editors|M|wmaib|https://www.capcut.com|||t|social video,templates|Easy all-in-one video editor with templates for social media.|video-editing>Online Video Editors
Shotcut|Beginner Video Editors|O|wml|https://shotcut.org|https://shotcut.org/download/|||free editor,cross-platform|Free, open-source, cross-platform video editor.|
Kdenlive|Beginner Video Editors|O|wml|https://kdenlive.org|https://kdenlive.org/download/||e|kde,free editor|Powerful open-source non-linear video editor from KDE.|
Adobe After Effects|Motion Graphics|P|wm|https://www.adobe.com/products/aftereffects.html||||motion design,compositing|Motion graphics and visual effects software for cinematic titles and effects.|video-editing>VFX Software
Blender|Animation Software|O|wml|https://www.blender.org|https://www.blender.org/download/|https://docs.blender.org|fe|3d,animation,vfx|Free, open-source 3D creation suite for modelling, animation, VFX and video editing.|video-editing>VFX Software
Toon Boom Harmony|Animation Software|P|wm|https://www.toonboom.com||||2d animation,studio|Professional 2D animation software used by major studios.|
OBS Studio|Screen Recording|O|wml|https://obsproject.com|https://obsproject.com/download|https://obsproject.com/kb/|fte|streaming,recording|Free, open-source software for video recording and live streaming.|
ShareX|Screen Recording|O|w|https://getsharex.com|https://getsharex.com/downloads||| screenshots,gif|Free screen capture, recording and file-sharing tool for Windows.|
HandBrake|Video Compression|O|wml|https://handbrake.fr|https://handbrake.fr/downloads.php|https://handbrake.fr/docs/|e|transcoder,compression|Open-source video transcoder for converting and compressing video.|video-editing>Video Conversion
FFmpeg|Video Conversion|O|wml|https://ffmpeg.org|https://ffmpeg.org/download.html|https://ffmpeg.org/documentation.html|e|cli,codecs,transcoding|Complete cross-platform solution to record, convert and stream audio and video.|audio-music-production>Audio Conversion
Clipchamp|Online Video Editors|M|wb|https://clipchamp.com||||microsoft,browser editor|Microsoft's easy browser-based video editor.|
`,
  },
  {
    name: 'Photo Editing & Graphic Design', slug: 'photo-editing-graphic-design', icon: 'Palette', color: '#f59e0b',
    tagline: 'Photo editors, vector tools, UI/UX design and image utilities.',
    description: 'Retouch photos, design brands, prototype interfaces and illustrate — plus handy utilities for removing backgrounds and compressing images.',
    image: img('1732120529252-6829835e7468'), credit: 'Jakub Żerdzicki / Unsplash',
    subs: ['Photo Editors', 'Graphic Design Software', 'Logo Makers', 'UI/UX Design', 'Illustration Tools', 'Background Removers', 'Image Compressors', 'Online Design Platforms'],
    items: `
Adobe Photoshop|Photo Editors|P|wmi|https://www.adobe.com/products/photoshop.html|||f|adobe,retouching|The world's best-known image editing and compositing software.|
GIMP|Photo Editors|O|wml|https://www.gimp.org|https://www.gimp.org/downloads/|https://docs.gimp.org|e|free,photo editor|Free, open-source raster graphics editor.|
Adobe Lightroom|Photo Editors|P|wmai|https://www.adobe.com/products/photoshop-lightroom.html||||photography,raw|Cloud-based photo service for editing and organising photos.|
Affinity|Graphic Design Software|F|wmi|https://www.affinity.studio|||t|design suite,vector,raster|Professional creative suite for photo editing, vector design and layout.|
Adobe Illustrator|Graphic Design Software|P|wm|https://www.adobe.com/products/illustrator.html||||vector,adobe|Industry-standard vector graphics software.|photo-editing-graphic-design>Illustration Tools
Inkscape|Graphic Design Software|O|wml|https://inkscape.org|https://inkscape.org/release/|||vector,svg|Professional, free and open-source vector graphics editor.|photo-editing-graphic-design>Illustration Tools
Looka|Logo Makers|P|b|https://looka.com||||logo,branding,ai|AI-powered logo maker and brand kit generator.|
Figma|UI/UX Design|M|wmb|https://www.figma.com|https://www.figma.com/downloads/|https://help.figma.com|fte|ui design,prototyping,collaboration|Collaborative interface design tool for teams.|mobile-app-development>Mobile UI Design
Penpot|UI/UX Design|O|b|https://penpot.app||https://help.penpot.app|e|open source,design,prototyping|Open-source design and prototyping platform for teams.|
Krita|Illustration Tools|O|wml|https://krita.org|https://krita.org/en/download/|https://docs.krita.org|e|digital painting,open source|Professional, free and open-source painting program.|
Procreate|Illustration Tools|P|i|https://procreate.com|||t|ipad,drawing|Award-winning digital illustration app for iPad.|
remove.bg|Background Removers|M|wmb|https://www.remove.bg|||t|background removal,ai|Removes image backgrounds automatically in seconds.|
TinyPNG|Image Compressors|M|b|https://tinypng.com||||compression,png,webp|Smart lossy compression for WebP, PNG and JPEG images.|
Squoosh|Image Compressors|O|b|https://squoosh.app|||e|compression,google|Make images smaller with Google's browser-based image compressor.|
Canva|Online Design Platforms|M|wmaib|https://www.canva.com|||fte|templates,social graphics|Visual design platform with templates for social posts, presentations and more.|ai-tools-artificial-intelligence>AI Design Tools
`,
  },
  {
    name: 'Networking & Infrastructure', slug: 'networking-infrastructure', icon: 'Network', color: '#2dd4bf',
    tagline: 'Monitoring, scanners, firewalls, VPNs and remote access.',
    description: 'Tools to monitor, secure and manage networks and servers — from packet captures to firewalls, VPNs and DNS.',
    image: img('1683322499436-f4383dd59f5a'), credit: 'Scott Rodgerson / Unsplash',
    subs: ['Network Monitoring', 'Packet Analysis', 'Network Scanners', 'Firewall Tools', 'VPN Applications', 'Remote Access', 'DNS Tools', 'Cloud Networking', 'Server Management'],
    items: `
Zabbix|Network Monitoring|O|l|https://www.zabbix.com|https://www.zabbix.com/download|https://www.zabbix.com/documentation||monitoring,enterprise|Enterprise-class open-source monitoring for networks, servers and apps.|
PRTG Network Monitor|Network Monitoring|P|w|https://www.paessler.com/prtg||||snmp,monitoring|All-in-one network monitoring software by Paessler.|
tcpdump|Packet Analysis|O|ml|https://www.tcpdump.org||https://www.tcpdump.org/manpages/tcpdump.1.html||cli,pcap|Powerful command-line packet analyser.|
Angry IP Scanner|Network Scanners|O|wml|https://angryip.org|https://angryip.org/download/|||ip scanner,lan|Fast and friendly open-source network scanner.|
Advanced IP Scanner|Network Scanners|F|w|https://www.advanced-ip-scanner.com||||lan scanner,windows|Free network scanner to analyse LAN devices.|
pfSense|Firewall Tools|O|b|https://www.pfsense.org||https://docs.netgate.com/pfsense/||firewall,router|Open-source firewall and router platform by Netgate.|
OPNsense|Firewall Tools|O|b|https://opnsense.org|https://opnsense.org/download/|https://docs.opnsense.org|e|firewall,freebsd|Open-source, easy-to-use FreeBSD-based firewall and routing platform.|
WireGuard|VPN Applications|O|wmlai|https://www.wireguard.com|https://www.wireguard.com/install/||fe|vpn,modern crypto|Fast, modern and secure VPN tunnel.|
Proton VPN|VPN Applications|M|wmlai|https://protonvpn.com|||t|privacy,no-logs|Swiss privacy-focused VPN with a free tier.|
OpenVPN|VPN Applications|O|wmlai|https://openvpn.net||||vpn,ssl|Widely used open-source VPN protocol and software.|
Tailscale|VPN Applications|M|wmlai|https://tailscale.com||https://tailscale.com/kb/|t|mesh vpn,wireguard,zero trust|Zero-config mesh VPN built on WireGuard.|networking-infrastructure>Remote Access
AnyDesk|Remote Access|M|wmlai|https://anydesk.com||||remote desktop,support|Fast remote desktop software for support and access.|system-utilities-pc-software>Remote Desktop
PuTTY|Remote Access|O|w|https://www.chiark.greenend.org.uk/~sgtatham/putty/|https://www.chiark.greenend.org.uk/~sgtatham/putty/latest.html|||ssh,telnet|Free SSH and telnet client for Windows.|
Cloudflare 1.1.1.1|DNS Tools|F|wmlai|https://one.one.one.one||||dns resolver,privacy|Cloudflare's fast, privacy-first public DNS resolver and app.|
Cloudflare|Cloud Networking|M|b|https://www.cloudflare.com||https://developers.cloudflare.com|f|cdn,ddos,zero trust|Global network providing CDN, security and performance services.|
Webmin|Server Management|O|l|https://webmin.com||||admin panel,linux|Web-based system administration for Unix-like servers.|
Cockpit|Server Management|O|l|https://cockpit-project.org||||server gui,linux|Easy-to-use, web-based interface for Linux servers.|
`,
  },
  {
    name: 'Communication & Social Media', slug: 'communication-social-media', icon: 'MessagesSquare', color: '#4ade80',
    tagline: 'Messaging, meetings, team chat and social platforms.',
    description: 'Stay connected with secure messengers, video meetings, team chat and the social networks that shape the internet.',
    image: img('1588196749597-9ff075ee6b5b'), credit: 'Chris Montgomery / Unsplash',
    subs: ['WhatsApp', 'Telegram', 'Discord', 'Microsoft Teams', 'Slack', 'Zoom', 'Google Meet', 'Signal', 'Social Media Platforms', 'Community Management'],
    items: `
WhatsApp|WhatsApp|F|wmaib|https://www.whatsapp.com|https://www.whatsapp.com/download||f|messaging,meta|Simple, reliable, private messaging and calling used worldwide.|
Telegram|Telegram|F|wmlaib|https://telegram.org|https://telegram.org/apps||t|messaging,channels|Fast, cloud-based messenger with channels, groups and bots.|
Discord|Discord|M|wmlaib|https://discord.com|https://discord.com/download||ft|voice chat,communities,gaming|Voice, video and text chat for communities and friends.|gaming-entertainment>Multiplayer Games
Microsoft Teams|Microsoft Teams|M|wmlaib|https://www.microsoft.com/microsoft-teams||||work chat,meetings|Microsoft's hub for team chat, meetings and collaboration.|
Slack|Slack|M|wmlaib|https://slack.com|https://slack.com/downloads|||team chat,integrations|Channel-based messaging platform for work.|
Zoom|Zoom|M|wmlaib|https://zoom.us|https://zoom.us/download|||video meetings,webinars|Video meetings, webinars and team chat.|
Google Meet|Google Meet|M|aib|https://meet.google.com||||video meetings,google|Secure video meetings from Google.|
Signal|Signal|O|wmlai|https://signal.org|https://signal.org/download/||e|encrypted,privacy|Private messenger with end-to-end encryption by default.|
X|Social Media Platforms|F|aib|https://x.com||||social network,microblogging|Real-time social network formerly known as Twitter.|
LinkedIn|Social Media Platforms|M|aib|https://www.linkedin.com||||professional network,jobs|The world's largest professional network.|
Instagram|Social Media Platforms|F|aib|https://www.instagram.com||||photos,reels|Photo and video sharing social network by Meta.|
Reddit|Social Media Platforms|F|aib|https://www.reddit.com||||communities,forums|Network of communities where people dive into their interests.|
Discourse|Community Management|O|b|https://www.discourse.org||https://meta.discourse.org||forum,community|Open-source discussion platform for modern communities.|
Circle|Community Management|P|aib|https://circle.so||||community platform,courses|All-in-one community platform for creators and brands.|
`,
  },
  {
    name: 'Office & Productivity', slug: 'office-productivity', icon: 'Briefcase', color: '#facc15',
    tagline: 'Office suites, notes, tasks and PDF tools.',
    description: 'Write, plan, organise and collaborate with office suites, note-taking apps, task boards and PDF readers.',
    image: img('1499750310107-5fef28a66643'), credit: 'Andrew Neel / Unsplash',
    subs: ['Microsoft Office', 'Google Workspace', 'LibreOffice', 'Notion', 'Trello', 'Asana', 'Obsidian', 'Note-Taking Tools', 'PDF Readers', 'Document Editors'],
    items: `
Microsoft 365|Microsoft Office|P|wmaib|https://www.microsoft.com/microsoft-365|||f|word,excel,powerpoint|Word, Excel, PowerPoint, Outlook and OneDrive in one subscription.|
Google Workspace|Google Workspace|M|b|https://workspace.google.com||||gmail,docs,sheets|Google's collaboration and productivity apps for business.|
Google Docs|Document Editors|F|aib|https://docs.google.com||||word processor,collaboration|Create and edit documents together in real time.|
LibreOffice|LibreOffice|O|wml|https://www.libreoffice.org|https://www.libreoffice.org/download/download-libreoffice/|https://help.libreoffice.org|e|office suite,free|Free, open-source office suite compatible with Microsoft formats.|
OnlyOffice|Document Editors|O|wml|https://www.onlyoffice.com||||office suite,collaboration|Open-source office suite with real-time collaborative editing.|
Notion|Notion|M|wmaib|https://www.notion.com|https://www.notion.com/desktop||ft|workspace,wiki,docs|Connected workspace for docs, wikis and projects.|
Trello|Trello|M|wmaib|https://trello.com||||kanban,boards|Visual Kanban boards to organise anything.|
Asana|Asana|M|wmaib|https://asana.com||||work management,projects|Work management platform for teams to plan and track projects.|
Obsidian|Obsidian|F|wmlai|https://obsidian.md|https://obsidian.md/download|https://help.obsidian.md|te|markdown,knowledge base,local-first|Private, flexible note-taking app on local Markdown files.|
Evernote|Note-Taking Tools|M|wmaib|https://evernote.com||||notes,clipper|Note-taking app to capture and organise ideas.|
Joplin|Note-Taking Tools|O|wmlai|https://joplinapp.org|https://joplinapp.org/download/||e|notes,markdown,sync|Open-source note-taking and to-do app with end-to-end encryption.|
Adobe Acrobat Reader|PDF Readers|F|wmai|https://www.adobe.com/acrobat/pdf-reader.html|https://get.adobe.com/reader/|||pdf reader,adobe|Free PDF viewer for reading, signing and commenting.|
SumatraPDF|PDF Readers|O|w|https://www.sumatrapdfreader.org|https://www.sumatrapdfreader.org/download-free-pdf-viewer||e|lightweight,pdf,ebook|Fast, lightweight PDF, ePub and comic reader for Windows.|
`,
  },
  {
    name: 'Cloud Computing & DevOps', slug: 'cloud-computing-devops', icon: 'Cloud', color: '#818cf8',
    tagline: 'Clouds, containers, CI/CD, IaC and observability.',
    description: 'Build, ship and run software at scale with cloud providers, containers, orchestration, pipelines and monitoring.',
    image: img('1584169417032-d34e8d805e8b'), credit: 'İsmail Enes Ayhan / Unsplash',
    subs: ['AWS', 'Microsoft Azure', 'Google Cloud', 'Docker', 'Kubernetes', 'Jenkins', 'GitHub Actions', 'Terraform', 'Ansible', 'CI/CD Tools', 'Cloud Monitoring'],
    items: `
Amazon Web Services|AWS|M|b|https://aws.amazon.com||https://docs.aws.amazon.com|f|cloud,iaas,serverless|The world's most comprehensive and broadly adopted cloud platform.|
Microsoft Azure|Microsoft Azure|M|b|https://azure.microsoft.com||https://learn.microsoft.com/azure/||cloud,enterprise|Microsoft's cloud platform for building, deploying and managing apps.|
Google Cloud|Google Cloud|M|b|https://cloud.google.com||https://cloud.google.com/docs||cloud,bigquery,gke|Google's suite of cloud computing services.|
Docker|Docker|M|wml|https://www.docker.com|https://www.docker.com/products/docker-desktop/|https://docs.docker.com|fte|containers,devops|Build, share and run containerised applications anywhere.|
Kubernetes|Kubernetes|O|l|https://kubernetes.io||https://kubernetes.io/docs/|t|orchestration,containers,cncf|Production-grade container orchestration.|
Jenkins|Jenkins|O|wml|https://www.jenkins.io|https://www.jenkins.io/download/|https://www.jenkins.io/doc/||ci,automation server|Leading open-source automation server for CI/CD.|
GitHub Actions|GitHub Actions|M|b|https://github.com/features/actions||https://docs.github.com/actions|e|ci/cd,workflows|Automate build, test and deploy workflows right from GitHub.|cloud-computing-devops>CI/CD Tools
Terraform|Terraform|M|wml|https://developer.hashicorp.com/terraform|https://developer.hashicorp.com/terraform/install|https://developer.hashicorp.com/terraform/docs|t|iac,hashicorp|Infrastructure as code to provision any cloud.|
Ansible|Ansible|O|ml|https://www.ansible.com||https://docs.ansible.com||automation,configuration management|Simple, agentless IT automation by Red Hat.|
GitLab CI/CD|CI/CD Tools|M|b|https://docs.gitlab.com/ci/||https://docs.gitlab.com/ci/||pipelines,devsecops|Built-in continuous integration and delivery in GitLab.|
CircleCI|CI/CD Tools|M|b|https://circleci.com||https://circleci.com/docs/||ci/cd,cloud|Continuous integration and delivery platform.|
Grafana|Cloud Monitoring|O|wmlb|https://grafana.com|https://grafana.com/grafana/download|https://grafana.com/docs/|e|dashboards,observability|Open-source analytics and interactive visualisation for observability.|databases-data-management>Data Visualization
Prometheus|Cloud Monitoring|O|wml|https://prometheus.io|https://prometheus.io/download/|https://prometheus.io/docs/||metrics,alerting,cncf|Open-source systems monitoring and alerting toolkit.|
Datadog|Cloud Monitoring|P|b|https://www.datadoghq.com||https://docs.datadoghq.com||apm,monitoring,saas|Monitoring and security platform for cloud applications.|
`,
  },
  {
    name: 'Databases & Data Management', slug: 'databases-data-management', icon: 'Database', color: '#06b6d4',
    tagline: 'SQL, NoSQL, BaaS, GUI clients and data visualisation.',
    description: 'Relational and NoSQL databases, backend-as-a-service platforms, database GUIs and BI tools for turning data into insight.',
    image: img('1643228995868-bf698f67d053'), credit: 'Nat / Unsplash',
    subs: ['MySQL', 'PostgreSQL', 'MongoDB', 'SQLite', 'Redis', 'Firebase', 'Supabase', 'Database GUI Tools', 'Data Visualization'],
    items: `
MySQL|MySQL|O|wml|https://www.mysql.com|https://dev.mysql.com/downloads/|https://dev.mysql.com/doc/||sql,relational|The world's most popular open-source relational database.|
PostgreSQL|PostgreSQL|O|wml|https://www.postgresql.org|https://www.postgresql.org/download/|https://www.postgresql.org/docs/|fte|sql,relational,advanced|The world's most advanced open-source relational database.|
MongoDB|MongoDB|M|wml|https://www.mongodb.com|https://www.mongodb.com/try/download/community|https://www.mongodb.com/docs/|t|nosql,document db|Document database built for modern applications.|
SQLite|SQLite|O|wmlai|https://www.sqlite.org|https://www.sqlite.org/download.html|https://www.sqlite.org/docs.html|e|embedded,serverless|Small, fast, self-contained, high-reliability SQL database engine.|
Redis|Redis|O|ml|https://redis.io||https://redis.io/docs/||cache,in-memory|In-memory data store used as a database, cache and message broker.|
Firebase|Firebase|M|b|https://firebase.google.com||https://firebase.google.com/docs||baas,google|Google's app development platform with database, auth and hosting.|mobile-app-development>App Testing Tools
Supabase|Supabase|M|b|https://supabase.com||https://supabase.com/docs|ft|postgres,baas,open source|Open-source Postgres development platform: database, auth, storage and edge functions.|
pgAdmin|Database GUI Tools|O|wml|https://www.pgadmin.org|https://www.pgadmin.org/download/|https://www.pgadmin.org/docs/||postgres gui|Leading open-source administration tool for PostgreSQL.|
MongoDB Compass|Database GUI Tools|F|wml|https://www.mongodb.com/products/tools/compass||||mongodb gui|The GUI for MongoDB to explore and manipulate data.|
TablePlus|Database GUI Tools|M|wml|https://tableplus.com||||sql client,native|Modern, native database client for relational and NoSQL databases.|
Tableau|Data Visualization|P|wmb|https://www.tableau.com||||bi,dashboards|Visual analytics platform for exploring and sharing data.|
Microsoft Power BI|Data Visualization|M|wb|https://powerbi.microsoft.com||||bi,microsoft|Business analytics service for interactive visualisations.|
Metabase|Data Visualization|O|b|https://www.metabase.com||https://www.metabase.com/docs/||open source bi,dashboards|Open-source business intelligence for everyone in your company.|
`,
  },
  {
    name: 'Mobile App Development', slug: 'mobile-app-development', icon: 'Smartphone', color: '#a3e635',
    tagline: 'Native and cross-platform SDKs, testing and mobile UI.',
    description: 'Build for Android and iOS with official IDEs, cross-platform frameworks, cloud testing and design tools.',
    image: img('1512941937669-90a1b58e7e9c'), credit: 'William Hook / Unsplash',
    subs: ['Android Studio', 'Flutter', 'React Native', 'Kotlin', 'Swift', 'Expo', 'App Testing Tools', 'Mobile UI Design'],
    items: `
Android Studio|Android Studio|F|wml|https://developer.android.com/studio|https://developer.android.com/studio||fe|android,ide,google|The official IDE for Android app development.|coding-programming-tools>IDEs
Flutter|Flutter|O|wml|https://flutter.dev||https://docs.flutter.dev|ft|cross-platform,dart,google|Google's UI toolkit for natively compiled multi-platform apps.|
React Native|React Native|O|wml|https://reactnative.dev||https://reactnative.dev/docs/getting-started|t|cross-platform,javascript|Build native apps for Android and iOS using React.|
Kotlin|Kotlin|O|wml|https://kotlinlang.org||https://kotlinlang.org/docs/||language,jetbrains,android|Modern, concise programming language — the preferred language for Android.|
Swift|Swift|O|ml|https://www.swift.org||https://www.swift.org/documentation/||language,apple|Apple's powerful, intuitive language for all Apple platforms.|
Xcode|Swift|F|m|https://developer.apple.com/xcode/|||| ios,ide,apple|Apple's IDE for building apps for iPhone, iPad, Mac and more.|
Expo|Expo|M|wml|https://expo.dev||https://docs.expo.dev|e|react native,eas|Framework and platform for universal React Native apps.|
BrowserStack|App Testing Tools|P|b|https://www.browserstack.com||||device cloud,testing|Test on thousands of real mobile devices and browsers in the cloud.|web-development>Website Testing
Appium|App Testing Tools|O|wml|https://appium.io||https://appium.io/docs/||automation,mobile testing|Open-source framework for automating native and hybrid mobile apps.|
FlutterFlow|Mobile UI Design|M|b|https://flutterflow.io||||low-code,flutter|Visual low-code builder for Flutter apps.|
`,
  },
  {
    name: 'Browsers & Internet Utilities', slug: 'browsers-internet-utilities', icon: 'Compass', color: '#fb923c',
    tagline: 'Browsers, privacy tools, downloaders and password managers.',
    description: 'Fast and private web browsers plus the utilities that make the internet safer: download managers, extensions and password managers.',
    image: img('1575024357670-2b5164f470c3'), credit: 'NordWood Themes / Unsplash',
    subs: ['Google Chrome', 'Mozilla Firefox', 'Microsoft Edge', 'Brave', 'Opera', 'Privacy Browsers', 'Download Managers', 'Browser Extensions', 'Password Managers'],
    items: `
Google Chrome|Google Chrome|F|wmlai|https://www.google.com/chrome/|https://www.google.com/chrome/||f|browser,google|Fast, secure web browser from Google.|
Mozilla Firefox|Mozilla Firefox|O|wmlai|https://www.mozilla.org/firefox/|https://www.mozilla.org/firefox/new/||fe|browser,privacy,open source|Independent, open-source browser that puts privacy first.|
Microsoft Edge|Microsoft Edge|F|wmlai|https://www.microsoft.com/edge||||browser,chromium,microsoft|Microsoft's Chromium-based browser with built-in Copilot.|
Brave|Brave|O|wmlai|https://brave.com|https://brave.com/download/||t|browser,ad blocking,privacy|Privacy browser that blocks ads and trackers by default.|
Opera|Opera|F|wmlai|https://www.opera.com||||browser,vpn,sidebar|Feature-rich browser with a free built-in VPN and ad blocker.|
Tor Browser|Privacy Browsers|O|wmla|https://www.torproject.org|https://www.torproject.org/download/||e|anonymity,onion|Browse privately and anonymously through the Tor network.|
Vivaldi|Privacy Browsers|F|wmlai|https://vivaldi.com||||browser,customisable|Highly customisable, privacy-respecting browser.|
Free Download Manager|Download Managers|F|wmla|https://www.freedownloadmanager.org||||downloads,accelerator|Powerful, modern download accelerator and organiser.|
JDownloader|Download Managers|O|wml|https://jdownloader.org||||downloads,java|Open-source download management tool.|
uBlock Origin|Browser Extensions|O|wml|https://github.com/gorhill/uBlock|||e|ad blocker,content blocker|Efficient, wide-spectrum content blocker for browsers.|
Chrome Web Store|Browser Extensions|F|b|https://chromewebstore.google.com||||extensions,themes|Official store for Chrome extensions and themes.|
Bitwarden|Password Managers|O|wmlaib|https://bitwarden.com|https://bitwarden.com/download/||fte|passwords,open source,security|Open-source password manager for individuals and businesses.|cybersecurity-ethical-hacking>Penetration Testing Tools
1Password|Password Managers|P|wmlaib|https://1password.com||||passwords,passkeys|Password manager and digital vault for families and businesses.|
KeePassXC|Password Managers|O|wml|https://keepassxc.org|https://keepassxc.org/download/||e|offline,passwords|Cross-platform, community-driven, offline password manager.|
`,
  },
  {
    name: 'Education & Learning', slug: 'education-learning', icon: 'GraduationCap', color: '#f87171',
    tagline: 'Courses, documentation, certifications and research.',
    description: 'Learn to code, master cybersecurity and earn certifications with the web\'s best learning platforms and references.',
    image: img('1515378791036-0648a3ef77b2'), credit: 'Christin Hume / Unsplash',
    subs: ['Programming Courses', 'Cybersecurity Learning', 'Online Universities', 'Technical Documentation', 'E-Learning Platforms', 'Certifications', 'Research Resources', 'Interactive Learning Platforms'],
    items: `
freeCodeCamp|Programming Courses|F|b|https://www.freecodecamp.org|||fte|web development,certifications,free|Learn to code for free with thousands of lessons and certifications.|
The Odin Project|Programming Courses|O|b|https://www.theodinproject.com|||e|full stack,curriculum|Free full-stack curriculum supported by a passionate community.|
Codecademy|Programming Courses|M|b|https://www.codecademy.com||||interactive,coding|Interactive courses in programming, data science and more.|
TryHackMe|Cybersecurity Learning|M|b|https://tryhackme.com|||ft|labs,beginner,security|Hands-on cybersecurity training through gamified, browser-based labs.|
Coursera|Online Universities|M|aib|https://www.coursera.org||||university courses,degrees|Courses and degrees from top universities and companies.|
edX|Online Universities|M|aib|https://www.edx.org||||university courses|Online courses from Harvard, MIT and other leading institutions.|
MIT OpenCourseWare|Online Universities|F|b|https://ocw.mit.edu|||e|mit,free courses|Free lecture notes, exams and videos from MIT.|
MDN Web Docs|Technical Documentation|F|b|https://developer.mozilla.org|||fe|html,css,javascript,reference|The definitive reference for web technologies.|web-development>Frontend Frameworks
W3Schools|Technical Documentation|M|b|https://www.w3schools.com||||tutorials,reference|Beginner-friendly web development tutorials and references.|
Khan Academy|E-Learning Platforms|F|aib|https://www.khanacademy.org||||k-12,math,science|Free world-class education for anyone, anywhere.|
Udemy|E-Learning Platforms|P|aib|https://www.udemy.com||||courses,marketplace|Marketplace with hundreds of thousands of video courses.|
Microsoft Learn|Certifications|F|b|https://learn.microsoft.com||||azure,certifications,docs|Free training and certification paths for Microsoft technologies.|
CompTIA|Certifications|P|b|https://www.comptia.org||||security+,network+,certifications|Vendor-neutral IT certifications such as Security+ and Network+.|cybersecurity-ethical-hacking>Penetration Testing Tools
Google Scholar|Research Resources|F|b|https://scholar.google.com||||papers,citations|Search scholarly literature across disciplines.|
arXiv|Research Resources|F|b|https://arxiv.org|||e|preprints,papers,open access|Open-access archive of scholarly preprints in science and maths.|
Brilliant|Interactive Learning Platforms|P|aib|https://brilliant.org||||math,science,interactive|Interactive lessons in maths, science and computer science.|
`,
  },
  {
    name: 'File Management & Compression', slug: 'file-management-compression', icon: 'FolderArchive', color: '#94a3b8',
    tagline: 'File managers, archivers, backup, recovery and disks.',
    description: 'Organise, compress, back up and recover files — plus disk tools to partition, flash and analyse drives.',
    image: img('1601737487795-dab272f52420'), credit: 'Nick / Unsplash',
    subs: ['File Managers', 'ZIP Tools', 'RAR Tools', 'Backup Software', 'Data Recovery', 'Cloud Storage', 'File Conversion', 'Disk Management'],
    items: `
Total Commander|File Managers|P|wa|https://www.ghisler.com||||dual pane,file manager|Classic dual-pane file manager for Windows and Android.|
Files|File Managers|O|w|https://files.community||||modern,file explorer|Modern, open-source file manager for Windows.|
7-Zip|ZIP Tools|O|w|https://www.7-zip.org|https://www.7-zip.org/download.html||fte|archiver,7z,compression|Free, open-source file archiver with a high compression ratio.|file-management-compression>RAR Tools
PeaZip|ZIP Tools|O|wml|https://peazip.github.io||||archiver,cross-platform|Free archiver supporting 200+ formats.|
WinRAR|RAR Tools|P|w|https://www.win-rar.com||||rar,archiver|Powerful archive manager for RAR and ZIP files.|
Duplicati|Backup Software|O|wml|https://duplicati.com|||e|encrypted backup,cloud|Free backup client that stores encrypted, incremental backups to cloud storage.|
Recuva|Data Recovery|M|w|https://www.ccleaner.com/recuva||||undelete,recovery|Recover deleted files from your PC, cards and USB drives.|
TestDisk & PhotoRec|Data Recovery|O|wml|https://www.cgsecurity.org|||e|partition recovery,photo recovery|Free tools to recover lost partitions and deleted files.|cybersecurity-ethical-hacking>Digital Forensics Tools
Dropbox|Cloud Storage|M|wmlaib|https://www.dropbox.com||||sync,sharing|Cloud storage and file synchronisation service.|
OneDrive|Cloud Storage|M|wmaib|https://www.microsoft.com/microsoft-365/onedrive/online-cloud-storage||||microsoft,sync|Microsoft's cloud storage integrated with Windows and Microsoft 365.|
MEGA|Cloud Storage|M|wmlaib|https://mega.io||||encrypted storage|Secure cloud storage with end-to-end encryption.|
GParted|Disk Management|O|l|https://gparted.org|https://gparted.org/download.php|||partition editor,live usb|Free partition editor for graphically managing disk partitions.|
Rufus|Disk Management|O|w|https://rufus.ie|||t|bootable usb,iso|Create bootable USB drives from ISO images, quickly.|
balenaEtcher|Disk Management|O|wml|https://etcher.balena.io||||flash usb,sd card|Flash OS images to SD cards and USB drives safely.|
WizTree|Disk Management|M|w|https://diskanalyzer.com||||disk space,analyzer|Very fast disk space analyser for Windows.|
`,
  },
  {
    name: 'Audio & Music Production', slug: 'audio-music-production', icon: 'AudioLines', color: '#e879f9',
    tagline: 'DAWs, audio editors, sound libraries and streaming.',
    description: 'Record, edit, mix and master — then stream. Digital audio workstations, editors, sound libraries and music services.',
    image: img('1598488035139-bdbb2231ce04'), credit: 'Caught In Joy / Unsplash',
    subs: ['Audio Editors', 'DAWs', 'Music Production', 'Sound Effects', 'Voice Recording', 'Audio Conversion', 'Music Streaming'],
    items: `
Audacity|Audio Editors|O|wml|https://www.audacityteam.org|https://www.audacityteam.org/download/|https://manual.audacityteam.org|fe|audio editor,recording|Free, open-source, cross-platform audio editor and recorder.|audio-music-production>Voice Recording
Adobe Audition|Audio Editors|P|wm|https://www.adobe.com/products/audition.html||||audio post,adobe|Professional audio workstation for mixing, finishing and restoration.|
FL Studio|DAWs|P|wm|https://www.image-line.com/fl-studio/|||t|beats,daw|Complete music production environment loved by beatmakers.|
Ableton Live|DAWs|P|wm|https://www.ableton.com/live/|||f|daw,live performance|Software for creating musical ideas, finished songs and live performance.|
Logic Pro|DAWs|P|m|https://www.apple.com/logic-pro/||||apple,daw|Apple's professional music production software.|
REAPER|DAWs|P|wml|https://www.reaper.fm|https://www.reaper.fm/download.php||e|daw,lightweight|Fast, powerful, affordable digital audio workstation.|
LMMS|Music Production|O|wml|https://lmms.io|https://lmms.io/download||| free daw,beats|Free, open-source cross-platform music production software.|
GarageBand|Music Production|F|mi|https://www.apple.com/mac/garageband/||||apple,beginner|Apple's free music creation studio for Mac and iOS.|
Freesound|Sound Effects|F|b|https://freesound.org|||e|creative commons,samples|Collaborative database of Creative Commons licensed sounds.|
ocenaudio|Voice Recording|F|wml|https://www.ocenaudio.com||||audio editor,easy|Easy, fast and powerful cross-platform audio editor.|
fre:ac|Audio Conversion|O|wml|https://www.freac.org||||audio converter,cd ripper|Free audio converter and CD ripper.|
Spotify|Music Streaming|M|wmaib|https://www.spotify.com|https://www.spotify.com/download/||ft|streaming,podcasts|Music and podcast streaming with millions of tracks.|
Apple Music|Music Streaming|P|waib|https://www.apple.com/apple-music/||||streaming,lossless|Apple's music streaming service with lossless and spatial audio.|
SoundCloud|Music Streaming|M|aib|https://soundcloud.com||||independent artists,streaming|Platform for independent artists and listeners.|
YouTube Music|Music Streaming|M|aib|https://music.youtube.com||||streaming,google|Google's music streaming service.|
`,
  },
  {
    name: 'System Utilities & PC Software', slug: 'system-utilities-pc-software', icon: 'Cpu', color: '#22c55e',
    tagline: 'Optimise, monitor, virtualise and maintain your PC.',
    description: 'Keep machines healthy: optimisation and cleanup, hardware monitoring, drivers, virtualisation, emulation and remote desktop.',
    image: img('1518770660439-4636190af475'), credit: 'Alexandre Debiève / Unsplash',
    subs: ['PC Optimization', 'Hardware Monitoring', 'Driver Management', 'Disk Cleanup', 'System Information', 'Virtualization', 'Emulator Software', 'Remote Desktop', 'Windows Utilities'],
    items: `
Microsoft PowerToys|Windows Utilities|O|w|https://learn.microsoft.com/windows/powertoys/|https://github.com/microsoft/PowerToys/releases||fte|productivity,windows|Set of utilities for power users to tune and streamline Windows.|
Everything|Windows Utilities|F|w|https://www.voidtools.com||||file search,instant|Locate files and folders by name instantly.|
Sysinternals Suite|Windows Utilities|F|w|https://learn.microsoft.com/sysinternals/|||e|diagnostics,process explorer|Microsoft's advanced utilities to troubleshoot Windows.|cybersecurity-ethical-hacking>Digital Forensics Tools
Ninite|PC Optimization|M|w|https://ninite.com||||bulk installer,updates|Install and update popular apps at once, without toolbars.|
CCleaner|PC Optimization|M|wma|https://www.ccleaner.com||||cleanup,optimization|PC optimisation and cleaning tool.|system-utilities-pc-software>Disk Cleanup
BleachBit|Disk Cleanup|O|wl|https://www.bleachbit.org|https://www.bleachbit.org/download||e|privacy,cleanup|Free, open-source system cleaner that frees space and protects privacy.|
HWiNFO|Hardware Monitoring|F|w|https://www.hwinfo.com|https://www.hwinfo.com/download/||t|sensors,hardware info|In-depth hardware analysis, monitoring and reporting.|system-utilities-pc-software>System Information
CPU-Z|System Information|F|wa|https://www.cpuid.com/softwares/cpu-z.html||||cpu,specs|Gathers information on the main devices of your system.|
MSI Afterburner|Hardware Monitoring|F|w|https://www.msi.com/Landing/afterburner||||gpu overclocking,monitoring|Graphics card overclocking and monitoring utility.|
NVIDIA App|Driver Management|F|w|https://www.nvidia.com/en-us/software/nvidia-app/||||gpu drivers,nvidia|Keep NVIDIA drivers up to date and optimise game settings.|
VirtualBox|Virtualization|O|wml|https://www.virtualbox.org|https://www.virtualbox.org/wiki/Downloads|https://www.virtualbox.org/manual/|fe|virtual machines,oracle|Powerful, free x86 virtualisation for desktops.|
QEMU|Virtualization|O|wml|https://www.qemu.org|https://www.qemu.org/download/|https://www.qemu.org/docs/master/||emulator,virtualization|Generic, open-source machine emulator and virtualiser.|
BlueStacks|Emulator Software|F|wm|https://www.bluestacks.com||||android emulator,mobile games|Play Android games on PC and Mac.|gaming-entertainment>Game Emulators
TeamViewer|Remote Desktop|M|wmlai|https://www.teamviewer.com||||remote support,access|Remote access and support across devices.|
RustDesk|Remote Desktop|O|wmlai|https://rustdesk.com|https://rustdesk.com/download||t|open source,self-hosted,remote desktop|Open-source remote desktop with self-hosting support.|
`,
  },
];

export const FEATURED_COLLECTIONS = [
  {
    name: 'Ethical Hacker Starter Kit',
    description: 'Everything a new red-teamer installs on day one — from the distro to the labs.',
    cover: img('1614064641938-3bbee52942c7'),
    items: ['kali-linux', 'nmap', 'wireshark', 'burp-suite', 'metasploit-framework', 'tryhackme', 'hack-the-box', 'ghidra'],
  },
  {
    name: 'Full-Stack Developer Toolkit',
    description: 'A modern, battle-tested stack for shipping web apps end to end.',
    cover: img('1461749280684-dccba630e2f6'),
    items: ['visual-studio-code', 'git', 'github', 'react', 'next-js', 'tailwind-css', 'postgresql', 'docker', 'postman', 'vercel'],
  },
  {
    name: 'Creator Studio',
    description: 'Record, edit, design and publish content like a pro — mostly free.',
    cover: img('1574717024653-61fd2cf4d44d'),
    items: ['obs-studio', 'davinci-resolve', 'canva', 'audacity', 'blender', 'capcut', 'figma', 'elevenlabs'],
  },
  {
    name: 'Free & Open-Source Essentials',
    description: 'High-quality software that costs nothing and respects your freedom.',
    cover: img('1510915228340-29c85a43dcfe'),
    items: ['mozilla-firefox', 'libreoffice', 'gimp', '7-zip', 'bitwarden', 'obs-studio', 'virtualbox', 'krita', 'handbrake'],
  },
];
