# Claude Courseware Skills & Offline Classroom Toolkit

**Zero-dependency interactive HTML courseware compiler, headless-browser QA suite, slide-synced Word transcript builder, and cross-platform Live Photo demo generator — powered by modular Claude Code Skills.**

English | 中文说明（见下文）

## Overview

Modern web presentation frameworks (`reveal.js`, `Slidev`, `Marp`) assume a developer environment: Node.js CLIs, local dev servers, CDN assets, and fluency in HTML or Markdown. Meanwhile, real-world K–12 classrooms routinely run on air-gapped Windows PCs (`file://` protocol, no internet access) where non-technical teachers need to double-click a single file to teach—and still want to tweak text, adjust animation steps, insert local media, or reorder slides five minutes before class.

**Claude Courseware Skills** bridges that gap. Designed as both a standalone Python + Node.js CLI toolkit and a suite of drop-in **Claude Code Skills** (`SKILL.md`), it compiles declarative lesson sources into a **single, self-contained, offline `.html` file** with an embedded classroom toolbar and in-browser WYSIWYG editor, backed by automated Chrome DevTools Protocol (CDP) layout inspection, 1:1 Word (`.docx`) verbatim lesson-transcript generation, and Windows-friendly Apple Live Photo (`.pvt`) demo packaging.

## Suite Architecture

| Module | Directory | Core Purpose | Key Stack |
| :--- | :--- | :--- | :--- |
| **HTML Courseware Compiler & Runtime** | `html-courseware/` | Compiles declarative slides, styles, and SVG/Canvas/WebGL scripts into a zero-dependency `.html` deck with in-browser WYSIWYG editing (`Ctrl+S` self-saving), classroom whiteboard, countdown timer, random student picker, and headless-browser QA. | Python 3.8+ (stdlib), Node.js 22+ (built-in WebSocket CDP), Vanilla CSS/JS |
| **Slide-Synced Transcript Builder** | `courseware-transcript/` | Parses compiled single-file HTML decks (stripping base64 media blobs), maps every slide, step animation, timer, and speaker note, renders publication-grade A4 `.docx` transcripts, and runs automated 1..N slide-coverage QA. | Python 3.8+, `python-docx` |
| **Live Photo Demo Packager** | `courseware-live-posts/` | Injects a deterministic virtual clock to record interactive HTML slide animations frame-by-frame at 30 fps and packages 3:4 split-screen demos into native iPhone Live Photo bundles (`IMG_xxxx.pvt` + `JPG`/`MOV` pairs) without requiring macOS. | Python 3.8+, `Pillow`, Node.js 22+, `ffmpeg` / `ffprobe` |

## Key Features

- **True Single-File Offline Execution (`file://`)**: Every stylesheet, runtime script, SVG/Canvas animation, and subsetted font packs into one `.html` file—transferable via USB drive or chat apps and ready to open in Microsoft Edge or Google Chrome with zero internet dependency.
- **In-Browser WYSIWYG Editing & Round-Trip Unpacking**: Press `E` in any compiled deck to edit text, toggle bold/heavy (`wght` 900) weights, resize fonts (`20–100 pt`), insert local images/videos as embedded data, reorder animation steps, or sort/hide slides (`G`), then press `Ctrl+S` to save back into the standalone HTML file. `scripts/unpack.py` cleanly extracts teacher-modified HTML files back into source directories when upgrading the core runtime.
- **Classroom-First Ergonomics**: Built-in right-hand dock featuring an 8-color / 4-width annotation pen (`P`) with persistent per-slide ink, eraser, non-repeating random student number picker (`R`, configurable class size), floating countdown timers, speaker notes (`N`), and blackout/whiteout modes (`B`/`W`).
- **Zero-NPM Headless Browser QA (`check.mjs`)**: Uses Node.js 22's native `WebSocket` client over Chrome DevTools Protocol (`cdp.mjs`) to enforce classroom readability floors (`>= 40px` on a `1920x1080` stage), detect text clipping/overflow, run automated UI self-tests, and render multi-slide visual contact sheets.
- **Strict Transcript Verification (`verify_transcript.py`)**: Programmatically checks generated `.docx` teaching scripts for 100% `1..N` slide coverage, word-count floors per class period, teacher-student dialogue turns, structured summary tables, and zero placeholder strings.
- **Cross-Platform Apple Live Photos without macOS (`make_live.py`)**: Synthesizes byte-accurate QuickTime `com.apple.quicktime.content.identifier` UUID metadata, `still-image-time` timed metadata tracks, and matching JPEG Apple MakerNote (`0x11`) tags purely with Python and FFmpeg.

## Repository Layout

```text
claude-courseware-skills/
├── html-courseware/
│   ├── SKILL.md                   # Claude Code Skill definition & authoring rules
│   ├── kit/
│   │   ├── base.css               # Shared theme variables, stage layout, & toolbar UI
│   │   ├── runtime.js             # Step engine, whiteboard, picker, WYSIWYG editor & saver
│   │   └── testhook.js            # Automated QA hooks (injected only with --test)
│   ├── scripts/
│   │   ├── build.py               # Compiles deck directory -> standalone .html
│   │   ├── unpack.py              # Extracts teacher-saved .html -> editable deck directory
│   │   ├── check.mjs              # Headless Edge/Chrome typography, bounds & UI QA
│   │   └── cdp.mjs                # Zero-dependency Chrome DevTools Protocol driver
│   ├── references/
│   │   └── authoring.md           # Component catalog, layout patterns & edge-case guide
│   ├── template/                  # Starter slide deck scaffold
│   └── examples/
│       ├── baicaoyuan/            # 2-period literature lesson demo (flip cards, comparison table)
│       └── shangshan/             # Classical poetry lesson demo (SVG steps, ruby pinyin, interact.mjs)
├── courseware-transcript/
│   ├── extract_deck.py            # Strips base64 blobs & extracts slide DOM/steps/notes to Markdown
│   ├── docx_builder.py            # Renders structured Markdown into styled A4 Word (.docx)
│   └── verify_transcript.py       # JSON QA validator for slide coverage, length & tables
├── courseware-live-posts/
│   ├── SKILL.md                   # Claude Code Skill for automated Live Photo demo generation
│   ├── scripts/
│   │   ├── courseware_live.py     # Prep contact sheets & parallel virtual-clock frame recorder
│   │   ├── rec.mjs                # Deterministic frame-by-frame headless slide recorder
│   │   ├── compose.py             # 3:4 cover + dual-slide compositor (1440x1920)
│   │   ├── make_live.py           # Standalone MP4 -> iPhone .pvt Live Photo packager & checker
│   │   ├── overview.py            # Multi-page slide overview grid generator
│   │   ├── head.html              # Virtual clock & CSS animation seek injector
│   │   └── tail.html              # UI chrome hider & custom slide interaction hooks
│   └── references/                # Sample plan.json & copy references
└── LICENSE                        # MIT License
```

## Prerequisites & Installation

1. **Python 3.8+**:
   - `html-courseware` (`build.py`, `unpack.py`) and `make_live.py` run on the Python standard library alone.
   - Install optional packages for `.docx` transcript rendering and Live Photo image composition:
     ```bash
     pip install python-docx pillow
     ```
2. **Node.js 22+** (uses native `WebSocket` and `fetch` — no `npm install` needed).
3. **Microsoft Edge or Google Chrome / Chromium** (auto-detected across Windows, macOS, and Linux; override via `KJ_BROWSER` or `EDGE` environment variables).
4. **FFmpeg & FFprobe** in `PATH` (required only for `courseware-live-posts`).

### Installing as Claude Code Skills

Clone the repository and copy or symlink the skill directories into your Claude Code skills folder (`~/.claude/skills/` on macOS/Linux or `%USERPROFILE%\.claude\skills\` on Windows):

```bash
git clone https://github.com/Jinbo-crypto/claude-courseware-skills.git
mkdir -p ~/.claude/skills
cp -r claude-courseware-skills/html-courseware ~/.claude/skills/
cp -r claude-courseware-skills/courseware-live-posts ~/.claude/skills/
```

## Quick Start (CLI)

### 1. Build, Inspect, and Unpack an Interactive HTML Deck

```bash
# Compile one of the bundled public-domain examples into a standalone offline .html file
python3 html-courseware/scripts/build.py html-courseware/examples/baicaoyuan -o baicaoyuan.html

# Run headless browser typography/overflow checks, UI self-tests, and export contact sheets
node html-courseware/scripts/check.mjs html-courseware/examples/baicaoyuan --shots ./qa_shots --ui

# Round-trip unpack a teacher-edited HTML file back to source while keeping in-browser edits
python3 html-courseware/scripts/unpack.py baicaoyuan.html ./baicaoyuan_unpacked --force
```

*(Note: On Windows, pass `-X utf8` to `python`, e.g., `python -X utf8 ...`)*

### 2. Extract Deck Structure & Render a Verified `.docx` Teaching Transcript

```bash
# Step 1: Extract structured slide text, animation steps, and speaker notes
python3 courseware-transcript/extract_deck.py baicaoyuan.html -o slides_summary.md

# Step 2: Render structured transcript Markdown into a formatted A4 Word document
python3 courseware-transcript/docx_builder.py transcript_source.md lesson_transcript.docx

# Step 3: Validate 1..N slide coverage, dialogue turns, tables, and word-count floors
python3 courseware-transcript/verify_transcript.py lesson_transcript.docx 42 "两课时"
```

### 3. Package Video Clips or Slide Recordings into iPhone Live Photos

```bash
# Convert any MP4 clip(s) directly into iPhone-ready .pvt Live Photo bundles (Windows/macOS/Linux)
python3 courseware-live-posts/scripts/make_live.py demo.mp4 -o ./live_out

# Verify UUID and still-image-time metadata integrity
python3 courseware-live-posts/scripts/make_live.py --check ./live_out/pvt/IMG_0001.pvt
```

## Roadmap

- [ ] **Cross-Platform CLI Packaging**: Publish an installable Python/Node CLI entry point decoupling Windows-specific font/browser paths and subject-specific presets for STEM, history, and language educators worldwide.
- [ ] **Open-Source 1:1 HTML-to-PPTX Compiler**: Release our interactive HTML-to-PowerPoint (`.pptx`) converter with multi-step animation mapping, non-overlapping click hitboxes, CJK emphasis-dot alignment, and automated OOXML schema validation.
- [ ] **Dynamic Font Re-Subsetting**: Automatically rebuild embedded CJK font subsets when teachers introduce new characters via the in-browser WYSIWYG editor.
- [ ] **Bilingual Starter Templates**: Add English and multilingual K–12 / university slide templates alongside existing Chinese literature examples.

## License & Attribution

This repository's source code, build scripts, runtime engine, and starter templates are licensed under the **MIT License** (see `LICENSE`).

When compiling custom courseware that embeds third-party open-source fonts (such as fonts under the SIL Open Font License 1.1) or third-party illustrations/media, please retain their respective upstream licenses and attributions in your deck metadata or speaker notes.

## 中文说明

### 项目简介

**Claude Courseware Skills** 是一套面向一线教师与非科班创作者的**零外部依赖单文件交互式 HTML 课件编译工具链**及 **Claude Code 技能套件（Skills）**。

现有的开发者幻灯片框架（如 `reveal.js`、`Slidev`）普遍依赖命令行环境、本地服务或联网 CDN，难以直接放进断网的一线教室电脑（Windows + `file://` 双击离线运行）；而传统演示软件又缺乏可编程的 SVG/Canvas/WebGL 动态交互与自动化排版质检。本项目将课件源码与公共运行时打包为**单个离线 `.html` 文件**（微信或 U 盘拷入教室电脑双击即用），内置课堂白板、倒计时器、随机抽学号与浏览器内所见即所得编辑器（按 `Ctrl+S` 直接保存回单文件），并配套无头浏览器自动化质检、1:1 逐页对齐 Word 教学逐字稿生成与免 Mac 的 iPhone 实况照片（Live Photos）打包工具。

### 三大核心模块

1. **`html-courseware/`（单文件离线交互式课件工具包）**
   - `kit/`：统一维护右侧课堂工具栏（鼠标、8 色 4 档粗细画笔与橡皮、默认 1–45 可调人数不重复随机抽号、全屏、黑白屏、教师备注）及编辑模式（文字加粗/900 特粗/字号/颜色/字体、插入本地图片视频自动内嵌、调整本页动画先后顺序、页面拖拽排序/复制/隐藏/删除，`Ctrl+S` 覆写保存）。
   - `scripts/build.py` & `unpack.py`：将课件目录（`deck.json`、`slides.html`、`style.css`、`art.js`）编译为独立 `.html`；老师在浏览器里改字调序保存后，可用 `unpack.py` 无损拆回源码目录升级工具包。
   - `scripts/check.mjs` & `cdp.mjs`：基于 Node.js 22 原生 WebSocket 驱动 Edge/Chrome 无头浏览器，自动体检 `1920×1080` 舞台最小字号（`>= 40px`）、文字越界裁切、UI 功能自测并输出全课缩略拼图。
   - `template/` & `examples/`：内置新课起步模板及《从百草园到三味书屋》《商山早行·左迁至蓝关示侄孙湘》两套完整公有领域示例课件。

2. **`courseware-transcript/`（课程教学逐字稿自动提取、渲染与质检工具）** *(原目录名：`逐字稿工具/`)*
   - `extract_deck.py`：自动剥离单文件 HTML 内庞大的 Base64 媒体数据，逐页提取页码、分步动画（`data-step`）、点显答案、计时器、SVG 标签、教师备注及专属交互脚本摘要。
   - `docx_builder.py`：将标准 Markdown 逐字稿渲染为规范排版的 A4 Word 文档（`.docx`），自动生成动态页码页眉页脚、课时分页横幅、蓝底课件操作卡、琥珀底板书提示卡、师红生蓝缩进对话与防跨页断行表格。
   - `verify_transcript.py`：自动校验文档可读性、课时字数下限、`1..N` 课件页码 100% 覆盖率、师生对话轮次、结构化表格数量及零省略词（严禁 `TODO`、`（略）` 等）。

3. **`courseware-live-posts/`（免 Mac 课件动态录制与 iPhone 实况照片生成工具）**
   - `courseware_live.py` & `rec.mjs`：向课件注入确定性虚拟时钟，并行逐帧录制页面动画（30 fps）并自动修复坏帧。
   - `compose.py` & `overview.py`：使用课件内嵌原字体渲染 `1440×1920`（竖版 3:4）封面与上下双页同播画框，合成课件总览图。
   - `make_live.py`：无需 macOS 或第三方 Exif 工具，纯 Python + FFmpeg 写入苹果 QuickTime `content.identifier` UUID 与 `still-image-time` 元数据轨，生成真机可直接存入相册的 `IMG_xxxx.pvt` 实况照片包与 `实况照片.zip`。

### 环境依赖与快速上手

- **运行环境**：Python 3.8+（逐字稿与实况合成需安装 `pip install python-docx pillow`）、Node.js 22+（零 npm 第三方包依赖）、Microsoft Edge 或 Chrome 浏览器；实况视频合成需将 `ffmpeg` / `ffprobe` 加入系统 `PATH`。Windows 下运行 Python 脚本建议统一加上 `-X utf8` 参数。
- **上传或部署建议**：将仓库克隆至本地后，可将 `html-courseware` 与 `courseware-live-posts` 放入 `~/.claude/skills/`（Windows 为 `%USERPROFILE%\.claude\skills\`）供 Claude Code 自动调用；若从本地备份包整理上传，请确保将 `逐字稿工具` 重命名为英文目录 `courseware-transcript`（避免跨平台路径编码问题）并忽略系统生成的 `desktop.ini` 或临时缓存文件。

### 开源许可

本项目全部工具脚本、前端运行时与模板代码均基于 **MIT License** 开源（详见根目录 `LICENSE` 文件）。使用本工具制作课件并内嵌第三方开源字体（如 SIL Open Font License 1.1 字体）或公有领域/知识共享插图时，请按各自上游许可要求保留相应署名说明。
