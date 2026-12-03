# Making a film, step by step

This is how *Three Tiers* was made: a 58-second photorealistic film with two characters, built from AI clips in Google
Vids. Claude Code drove Vids through Vids MCP. [Flow MCP](https://github.com/GTAI-1/flow-mcp), its free sister project,
made the still pictures and the final edit.

Install Vids MCP first: see the [README](../README.md). You talk to the assistant in plain words. The tool names below are
only there so you can see what it uses.

## 1. Plan the story

**Where the story comes from.** You talk to the agent in plain words; the agent writes and plans, and calls the MCP tools to make the pictures and clips. There are three ways in:

1. **Ask the agent for ideas.** For example: "Pitch me three one-minute stories, photorealistic, a woman and a man, lots of movement, they go to different places." It pitches, you pick one, and it writes the beats. Three Tiers started exactly like this.
2. **Bring your own story.** Paste a short story, a script, a list of scenes, or a doc you already have. The agent cuts it into 10 s beats, writes a character sheet for each person and a prompt for each clip, and flags anything video models do badly before you spend a clip.
3. **Mix the two.** Give your premise and characters, and let the agent fill in the beats, the lines and the places.

Whichever way you start, ask to see the beat list and the first prompt before anything is generated.

**The story used here:**

Three Tiers: a baker, Teo, rides pillion on Lia's scooter with a three-tier cake through a seaside town, racing to a wedding. The twist at the end is that it is their own wedding.

| Time | Place | What happens | Line |
| --- | --- | --- | --- |
| 0 to 10 s | Top of a cobbled lane | They set off, Teo hugging the cake box | "Slow down. It's three tiers." / "They can't start without us!" |
| 10 to 20 s | Morning market | They weave gently around a fruit cart | none |
| 20 to 29 s | Narrow alley | Teo doubts the route | "Do you even know the way?" / "Trust me!" |
| 29 to 38 s | Harbour front | The box slips; Teo saves it | "Don't you dare drop it." / "I've got it." |
| 38 to 48 s | Piazza full of wedding guests | They roll in to applause | "They waited." |
| 48 to 58 s | Same piazza | They walk through the guests together | "Told you we'd make it to our own wedding." |

The steps:

1. **Give the story a goal and a clock.** A cake that must arrive in one piece, and guests who are waiting.
2. **Design characters the model can hold.** Strong anchors that survive many clips: a cream helmet, one long braid, a red jacket; chef's whites and tight black curls.
3. **Split it into 10 s beats**, one per clip, each with ONE action that has a start and an end.
4. **Put every line in a second-by-second timeline**, with what the picture shows at that second. The model never stages a scene from the dialogue: Lia shouted "Downhill!" on a flat street until the slope was written into the picture.
5. **Avoid what video models do badly:** turns while the camera travels (she slid sideways instead of taking the left), ducking, objects flipped end over end, taking off something a person wears (it came back as a second helmet in her hand), and risky stunts (Vids refuses them).
6. **Describe both characters word for word in every prompt.** The model has no memory between clips.
7. **Approve one clip at a time.** Each clip uses some of your monthly allowance, so the agent shows you the prompt, makes it, checks it, and waits for your go.

## 2. Make the opening still (free)

A still fixes the faces, clothes, place and framing before any clip is spent, and Vids' animate mode starts exactly on it.

1. **Ask for the still in Flow.** Flow MCP's `flow_generate` with an image scene uses the newest Nano Banana model at 0 credits. Ask for 2 variants in 16:9.
2. **Write the prompt like a casting sheet.** Both characters in full (age, skin, hair, clothes, props), where they are, the framing ("both visible from the knees up"), the light.
3. **Pick the better variant.** Check faces, hands and the props; v2 won for Three Tiers.
4. **Make a new still whenever the story jumps to a new place.** The piazza clip started from its own still (step 5).

No Flow MCP? Any picture works here: your own photo or one from another image tool.

## 3. Animate the still: clip 1

1. **Call `vids_generate_clip` in animate mode** with the still, 1080p, landscape, 10 s (Vids allows 3 to 15 s).
2. **Write the prompt as a timeline.** Start with "One continuous shot, photorealistic, starting exactly on this picture.", then both characters in full, then the camera, then each second's action and line, then the sound.
3. **Wait about 40 s.** The tool picks the picture in Vids' Animate tab, sets the options, presses Generate, waits for the new clip and downloads it as `clip-01.mp4`.
4. **Check it (step 6), then approve.**

The clip 1 prompt, shortened:

> One continuous shot, photorealistic, starting exactly on this picture. Lia drives the mint-green scooter; Teo sits behind her hugging the white cake box with both arms. 0 to 2 s the scooter idles at the top of the cobbled lane. At 2 s Teo, nervous, says: "Slow down. It's three tiers." At 4 s Lia laughs and says: "They can't start without us!" Only after both lines, at 5 s, the scooter rolls forward while the camera moves backwards ahead of them at eye level. Sound: the scooter's engine, distant seagulls, no music.

The tool adds a no-subtitles, no-text instruction to every prompt by itself, because the model otherwise writes garbled captions into the picture.

## 4. Extend, again and again

Vids' Extend continues a clip and hands back ONE seamless clip: the original, frame for frame, plus up to 10 new seconds. Vids only continues from 10 s of video, so Vids MCP works around the limit and a shot can keep growing for as long as your allowance lasts.

Going past 25 s or so uploads the end of your video to Vids, which needs a Google AI plan. On a free account, Extend works on clips Vids made itself: a 15 s clip plus one extension gives a 25 s shot.

How the tool does it:

1. **10 s to 20 s.** `vids_extend_clip` sends clip 1 to Vids' Extend tab with the next beat's prompt. Back comes one 19.9 s clip.
2. **Past 20 s.** Vids refuses anything longer than 10 s ("This video is over the 10 second limit"). So the tool cuts off the clip's last 10 s and sends only that piece.
3. **Vids extends the piece** and returns those 10 s plus 10 new ones.
4. **The tool glues it back** onto the untouched start. The join is invisible in picture and sound, and the clip is now 30 s.
5. **Repeat** with the next beat: 40 s, 50 s and on. Each step takes about 2.5 min and uses 10 s of the allowance. 1080p holds all the way.

Keeping people the same: each step only sees the last 10 s and takes no reference picture, so small details wear away. By 30 s Teo's tight curls had turned into wavy hair. What fixed it:

- Every extend prompt opens with "SAME PEOPLE THROUGHOUT: keep every person exactly as they look in this video…". Vids MCP adds this line by itself.
- Both characters are described in full in every prompt.
- Faces stay big in frame (waist up).

Camera tips: name the camera move in every prompt ("keeps moving backwards ahead of them at eye level"). "Close in" was ignored once; "in the first 3 s the camera glides closer" worked.

## 5. New places: cut, or continue from the last frame

A new place asked for at a set second mid-clip comes back as a hard cut. Name the new place from the clip's first second instead, plan a cut, or continue from the last frame.

1. **Let the place grow in.** "The lane levels out into a small morning market", with no time given, built the market around them with no cut.
2. **Or trim before an unwanted cut.** "At 7 s the alley opens onto the bay" jumped from alley to seafront in one frame. Cutting the take just before that frame is free.
3. **Or plan the cut.** For the piazza, Flow made a fresh still of the two of them rolling into the square, and Vids animated it. The cut lands where the story jumps anyway.
4. **Or continue from the last frame.** Give `vids_generate_clip` the previous clip itself in animate mode. The tool takes its exact last frame and Vids animates from there, so the shot carries on with no cut. This saved the ending, after Vids refused four extends from the piazza clip.
5. **Keep the camera moving the same way across the join.** The piazza clip ends drifting slowly backwards. Takes whose camera pushed in instead looked like a skip at the join, even though the frames matched. The prompt that worked:

> CAMERA: it keeps drifting very slowly backwards, away from the couple, exactly as it already is, at the same slow speed for the whole clip; it never moves toward them, never zooms in, never pans or tilts.

A cut to a brand-new still in the same place looked like a glitch, because the scooter and the helmet vanished between two similar frames. When the place stays the same, continue from the last frame.

## 6. Check every take

The agent checks each clip before showing it to you, using ffmpeg and a local speech model (whisper) on your computer. Mistakes happen mid-move, so a first and last frame are not enough.

1. **Watch every moment.** Contact sheets at 8 frames a second through each move catch morphs: a second helmet appearing, a cake box changing shape.
2. **Look for hidden cuts.** A scene-change detector finds hard cuts the model slipped in.
3. **Listen to the lines.** A transcript shows each line is said once, word for word, at its second. A speech detector checks for repeats.
4. **Compare faces.** Close crops of each face at the start and end of the clip show drift (Teo's curls).
5. **Check every join.** A frame-by-frame scan finds frozen or repeated frames, a jump in sharpness, the camera changing direction, and a jump in the sound level.
6. **Show you the clip** with what was found, and wait for your go before the next one.

Your own eyes still matter: the sideways "turn", the flat "Downhill!" and the jump at 47 s were all spotted by watching, then measured and fixed.

## 7. Finish the film

One call to Flow MCP's `flow_assemble` turns the kept clips into the finished film. Each option below fixed something real in Three Tiers.

1. **Join the clips in order.** Three Tiers is three files: the 38 s extended ride, the piazza clip and the ending. Each clip's sound runs about 0.03 s longer than its picture, and a plain join repeats frames to fill the gap. That made a small hitch at every cut, the first "jump" at 47 s. The tool now trims the sound to the picture by itself.
2. **Trim what you don't want** (`trims`, from/to per clip). Cut a take just before a hard cut the model slipped in. A repeated or fumbled line goes the same way: list the take twice and skip the repeat, cutting in the quiet gap between words.
3. **Smooth a continuation** (`soften_in`). Vids clips get softer over their 10 s, and a clip continued from a last frame starts sharp, so the picture snapped sharper at the join. `soften_in: 1` measures both sides, starts the new clip equally soft and sharpens it over 1 s.
4. **Set the loudness** (`loudness: -14`). AI takes sit near -24 LUFS, quiet on a phone. The tool levels the film, measures it, and corrects again if it missed: -14.1 LUFS.
5. **Remove the watermark** (`remove_watermark: true`). The tool finds the sparkle in the bottom-right corner by itself and paints it out from the pixels around it, with no crop. Google's invisible SynthID mark stays, and platforms still ask you to label AI content.
6. **Add captions if you want them.** Flow MCP's `flow_captions` (the words are checked with you first) or Vids' own styles with `vids_captions`.

The call that made the final cut:

```
flow_assemble(
  clips: [ride.mp4, piazza.mp4, ending.mp4],
  trims: [null, null, { soften_in: 1 }],
  loudness: -14,
  remove_watermark: true )
```

## What went wrong, and how it was fixed

Twelve problems came up, in the order they happened. Each fix is now either built into a tool or written into the agent's prompt rules, so it doesn't happen again.

| Problem | Caught by | Fix | Now lives in |
| --- | --- | --- | --- |
| Teo's curls turned wavy by 30 s | Face crops | "Same people throughout" line plus full descriptions in every prompt | Vids MCP (line added automatically) |
| "Take the left!": she slid sideways | Watching | No turns while the camera travels; change the place around them | Prompt rules |
| "Downhill!" on a flat street | Watching | Every line gets a picture instruction at the same second | Prompt rules |
| 7 prompts refused ("goes against our terms") | The tool, in about 50 s | Removed the hazard (helmetless downhill, a bump); later continued from the last frame | Vids MCP |
| Hard cuts where a new place was timed | Scene-change detector | Trimmed the take just before the cut | `flow_assemble` trims |
| Ending started on a new still: scooter and helmet vanished | Watching | Continued from the clip's exact last frame | Vids MCP (animate a video) |
| A second helmet appeared in her hand | 8 fps frames | Regenerated with no prop removal | Prompt rules |
| Repeated frames at every join | Frame-by-frame scan | Each clip's sound trimmed to its picture | `flow_assemble` (automatic) |
| Picture snapped sharper at a join | Sharpness measure | Continued clip starts soft and sharpens over 1 s | `flow_assemble` `soften_in` |
| Camera changed direction at a join | Camera-motion measure | Prompt names the camera's direction; regenerated | Prompt rules |
| Film too quiet (about -24 LUFS) | Loudness measure | Levelled to -14 with a measured second pass | `flow_assemble` `loudness` |
| Gemini watermark in the corner | Asked for | Painted out, no crop | `flow_assemble` `remove_watermark` |

A line said twice is fixed the same way, without a new clip: in an earlier ad the take was listed twice in `flow_assemble`, with trims skipping the repeat.

## Three Tiers by the numbers

| | |
| --- | --- |
| Finished film | 57.75 s, 1920x1080, -14.1 LUFS, no watermark |
| Vids clips made | 12: 6 in the film, 6 takes that were not used |
| Refused prompts | 7, which made nothing |
| Flow stills | 8 made at 0 credits, 2 used (opening, piazza) |
| Spoken lines | 8, each said once at its planned second |
| Time per clip | About 40 s to animate a still, about 2.5 min per 10 s extension |
| Cuts in the film | 2: alley to harbour (the model's, kept), harbour to piazza (planned) |
