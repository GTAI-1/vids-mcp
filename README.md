# Vids MCP

Make videos in **Google Vids** by talking to Claude. Vids MCP lets Claude Code (or another AI assistant that
speaks MCP) drive Google Vids for you: AI video clips, long continuous shots, talking avatars, voiceovers, music,
and putting it all together in the Vids editor.

It is free and runs on your own computer. It opens its own Chrome window, you sign in to Google there yourself,
and it clicks the real Google Vids buttons. There is no browser extension, no hosted service and no API key. The
videos use the AI allowance that comes with your Google account.

---

## Install

Copy this prompt and paste it into Claude Code, Codex or Antigravity:

```text
Set up Vids MCP from https://github.com/GTAI-1/vids-mcp for me. Install anything it needs that I don't have (Node.js 20 or newer, Google Chrome and FFmpeg), put it in my home folder, build it, and connect it to yourself as an MCP server named "vids", for every folder. Then tell me to restart you.
```

It asks your permission before each step. If it needs your computer password, type that yourself.

Then:

1. **Restart the app**, so it loads the new tools.
2. Say: **"Check my Google Vids status."** A separate Chrome window opens. Sign in to your Google account there.
   The tool never sees or types your password.
3. **Keep that Chrome window open.** You can minimize it, just don't close it.
4. Say what you want to make.

> Create a 16:9 corner-presenter explainer video in Google Vids explaining an interesting AI concept in about 30
> seconds.

Claude asks you a few questions first (who presents, what plays behind them, the finishing touches), shows you the
plan, and waits for your OK before it uses any of your allowance.

<details>
<summary><b>Install by hand instead</b></summary>

You need [Node.js](https://nodejs.org) 20 or newer, Google Chrome, and FFmpeg (Mac: `brew install ffmpeg`,
Windows: `winget install Gyan.FFmpeg`).

```bash
git clone https://github.com/GTAI-1/vids-mcp.git ~/vids-mcp
cd ~/vids-mcp
npm install
npm run build
```

Then connect it, using the full path to `dist/index.js`.

**Claude Code**

```bash
claude mcp add --scope user vids -- node ~/vids-mcp/dist/index.js
```

**Claude Desktop**, in `claude_desktop_config.json`, and **Antigravity**, in `mcp_config.json`:

```json
{ "mcpServers": { "vids": { "command": "node", "args": ["/full/path/to/vids-mcp/dist/index.js"] } } }
```

**Codex**, in `~/.codex/config.toml`:

```toml
[mcp_servers.vids]
command = "node"
args = ["/full/path/to/vids-mcp/dist/index.js"]
```

**Mac:** keep the folder out of Desktop, Documents and Downloads. macOS protects those, and the app can be refused
permission to read the files.

</details>

Built and tested on a Mac with Claude Code. Codex and Antigravity use the same standard, and Windows is supported in
the code, but none of those have been tried yet. If something breaks there, please open an issue.

---

## What your Google account allows

The tool is free. How much you can make depends on your Google plan. These are Google's numbers as of November 2026
([current limits](https://support.google.com/docs/answer/15609411)), plus what we saw on each plan:

| | Free Google account | Google AI Pro |
|---|---|---|
| AI video each month | 60 seconds | 500 seconds |
| Avatar videos each month | 6 | 25 |
| Clip length | 3 to 15 s | 3 to 15 s |
| Resolution | 720p | 720p and 1080p |
| Extend a clip Vids made | Yes | Yes |
| Extend a video you upload | No | Yes |
| Change an existing video (Edit) | No | Yes |
| Music | No | Yes |
| Voiceovers | Yes | Yes |

Claude can read your plan before it plans anything: ask *"what does my Vids plan allow?"* If a step isn't included, the
tool stops and says so before it uploads or makes anything.

---

## The trick: shots longer than one clip

One AI clip is a few seconds long. Google Vids has a feature called Extend, which continues a clip with the same people,
light and sound, but it only works from 10 seconds of video.

Vids MCP gets around that. It cuts off the last 10 seconds of your video, sends only that piece to Extend, and joins
what comes back onto the rest. Then it does it again. That is how you get a continuous shot of 30, 60 or 100 seconds.

Past about 25 seconds this uploads the end of your video to Vids, which needs a Google AI plan. On a free account, one 15-second
clip plus one extension gives a 25-second shot.

**[Making a film, step by step](docs/making-a-film.md)** walks through a one-minute film: the story, the first picture,
extending, changing places, checking every take, and finishing.

---

## Things to ask for

- *"Pitch me three one-minute stories, two people, lots of movement, then make the one I pick."*
- *"Animate this picture: 10 seconds, she picks up the cup and smiles."*
- *"Extend that clip. She walks to the window and looks out."*
- *"Show me the presenters Vids has, with their voices."*
- *"Make Mia read this script, then put her in a circle in the corner over this video."*
- *"Record this as a voiceover. Let me hear three voices first."*
- *"Make a soft piano track, no vocals, and keep it low under the voice."*

Files are saved in `~/vids-mcp-out/<project>/`.

---

## Tools

You never type these. Claude picks them from what you ask for.

| | Tool | What it does |
|---|---|---|
| **Session** | `vids_status` | Is Vids signed in, which account, which video is open. Also hands Claude the questions to ask you and the prompt rules |
| | `vids_account` | Switch between Google accounts signed in to that Chrome window |
| | `vids_plan` | What your plan allows and whether you have allowance left. Uses nothing |
| | `vids_new_video`, `vids_open` | Make a new Vids video (saved in your Drive), or open one |
| **Clips** | `vids_generate_clip` | Text to video, animate a picture, change a video, or continue from a video's exact last frame. 3 to 15 s |
| | `vids_extend_clip` | Continue a clip as one seamless shot, again and again. `remind` shows Vids a character's face when it isn't in the last 10 seconds |
| | `vids_prepare_clip` | Fill everything in and stop before Generate, with a screenshot. Uses nothing |
| | `vids_clips`, `vids_insert_clip` | List this session's clips, and put one in the video |
| | `vids_upscale` | Upscale a clip to 1080p |
| **Presenters** | `vids_avatars`, `vids_avatar` | List the presenters, and have one read a script (up to 800 characters, about a minute) |
| | `vids_custom_avatar`, `vids_custom_avatar_finish` | Design your own presenter: describe them, pick one of four portraits, name them, give them a voice |
| | `vids_prepare_script` | Type a script and stop before generating. Uses nothing |
| **Sound** | `vids_voices`, `vids_voiceover` | List the voices, and record a voiceover (up to 2,500 characters, about 2.5 minutes) |
| | `vids_music` | A 30-second track or a full song, with or without vocals |
| **Editing in Vids** | `vids_corner_presenter` | The whole presenter-in-a-corner layout in one go: full screen first, then a circle in the corner over your background |
| | `vids_seek`, `vids_split_scene`, `vids_upload`, `vids_place`, `vids_sound` | Move the playhead, split a scene, add files, place a layer by the pixel, set volume, fades and ducking |
| | `vids_clear_scenes` | Empty a video down to its last scene |
| **Finishing** | `vids_captions` | Vids' own styled captions |
| | `vids_export` | Download the video as MP4 or GIF |
| | `vids_blur` | Blur a small area of a finished video, on your computer |
| **Waiting** | `vids_wait` | Collect a step that takes longer than 45 seconds |

`scripts/lights-out.py` is a small extra: it fades a character's glowing eyes and screen to dark in a finished clip. It
needs Python with NumPy.

---

## Works with Flow MCP

Vids MCP works on its own. Its sister project, [Flow MCP](https://github.com/GTAI-1/flow-mcp), drives Google Flow and adds
jobs Vids MCP doesn't do: free still pictures to start a film from, free narration with Kokoro, joining finished clips into
one film, loudness, and captions from a script. The two share one Chrome window, so you sign in once.

---

## If something goes wrong

| What you see | What to do |
|---|---|
| Claude doesn't know the `vids_` tools | Fully quit and reopen the app |
| "Not signed in" | Sign in to Google in the Chrome window the tool opened, then ask again |
| Steps time out | That Chrome window was closed, or the computer went to sleep. Ask for your Google Vids status to open it again |
| "That request looks like it goes against our terms" | Google refused the prompt. Nothing was made. Simplify it or change the scene |
| A button can't be found | Google changed Vids. Update first (below). If it still happens, open an issue with the message |
| FFmpeg is not installed | Mac: `brew install ffmpeg`. Windows: `winget install Gyan.FFmpeg`. Then restart the app |

## Updating

Tell your assistant: *"Update Vids MCP: in my vids-mcp folder, run git pull, npm install and npm run build."* Then restart
the app.

## Good to know

- **Settings** are environment variables: `VIDS_MCP_OUTPUT` (where files are saved), `VIDS_MCP_PROFILE` (the Chrome profile
  folder, by default `~/.flow-mcp/chrome-profile`, shared with Flow MCP), `VIDS_MCP_CDP_PORT` (9333), `VIDS_MCP_CHROME`
  (path to Chrome), `VIDS_MCP_HOME` (screenshots, `~/.vids-mcp`).
- **Any account language works.** The tool shows Vids in English in its own window and leaves your account's language alone.
- **AI labels.** Google puts an invisible watermark in everything it generates. Platforms ask you to label AI video, so do.

## Use at your own risk

This project is not made by or connected to Google. It automates the Google Vids website, so it can break when Google
changes that site, and automated use may be against Google's terms of service. Use it on your own account, at your own
risk.
