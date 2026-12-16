# Motion Template

Create a vertical product video from a four-shot storyboard. Keep one repository per product, one current video on `main`, and a tagged copy of every finished campaign.

![Four frames from Dayfold, showing a sunrise, the focus timer, a weekly total and the closing invitation](docs/storyboard.jpg)

**20 seconds · 1080 × 1920 · 9:16 · 60 fps · Stereo**

The example introduces **Dayfold**, a fictional focus timer. HyperFrames captures a GSAP timeline that drives the canvas artwork. The project generates the music locally. You can run the complete example without API keys, stock footage or a 3D editor.

## Storyboard

Start with a single sentence. *Someone with a busy morning can find five minutes to focus.*

| Time | Purpose | On-screen copy | Picture and sound |
| --- | --- | --- | --- |
| 0–4 s | Hook | A little room to focus. | The sun rises through layered mountains. Three notes introduce the scene. |
| 4–10 s | Show one action | Choose five minutes. | The phone slides in. A bell marks the tap on Start. The timer ticks down. |
| 10–16 s | Show the result | Watch them add up. | The weekly bars grow as the total counts up to 85 minutes. |
| 16–20 s | Invite the viewer | Dayfold · Start your first session. | The mark settles above the sun. Hold the words while the music fades. |

Edit [STORYBOARD.md](STORYBOARD.md) for your next video. The example uses fictional data. When you introduce your product, choose a result you can demonstrate on screen.

<details>
<summary>Copy a blank storyboard</summary>

```markdown
# [Product] · [Campaign]

**Audience** — Who is watching and what are they trying to do?
**Idea** — What should they remember tomorrow?
**Action** — What can they do next?

| Time | Shot | Words on screen | What changes | Sound cue |
| --- | --- | --- | --- | --- |
| 0–4 s | Hook | | | |
| 4–10 s | One action | | | |
| 10–16 s | Visible result | | | |
| 16–20 s | Product and invitation | | | |

**Cover** — [Timestamp and reason]
**Sources** — [Footage, data, music and permissions]
```

</details>

## Render the example

Create a repository for your product with **Use this template** when available, or download the source and commit it to a fresh repository. Keep the repository private if your footage or plans are confidential.

Install Node.js 24, npm, and FFmpeg with `ffprobe`. In the project directory, run

```sh
npm ci --ignore-scripts
npx --no-install hyperframes browser ensure
npm run dev
```

Open the local URL printed by the preview server. In a second terminal, use these commands.

| Command | Result |
| --- | --- |
| `npm test` | Check timing, sample data, soundtrack and release tags. |
| `npm run check` | Run the tests, prepare assets and inspect the composition in Chrome. |
| `npm run draft` | Render `renders/preview.mp4` at 30 fps. |
| `npm run render` | Render `renders/master.mp4` at 60 fps. |

Both renders also export `renders/cover.jpg` and a copy of the storyboard. The export checks inspect the streams, audio level and sampled frames. Watch the draft on a phone with sound off, then listen for the transitions. Text drawn on the canvas needs a visual contrast check.

## Make it yours

| Change | Where to work |
| --- | --- |
| Product identity | Write [BRANDING.md](BRANDING.md) and [VOICE.md](VOICE.md). Set the name and colors in [brand.js](src/brand/brand.js). Keep reusable media in `assets/brand/`. |
| Current campaign | Fill in [STORYBOARD.md](STORYBOARD.md). Set the campaign slug, text, timing, data and cover time in [brief.js](src/project/brief.js). |
| Shots and music | Replace the sample UI in [film.js](src/project/film.js), the scenery in [landscape.js](src/project/landscape.js) and the notes in [score.js](src/project/score.js). Put campaign media in `assets/project/`. |
| Timing | Keep the composition, canvas and audio durations in [index.html](index.html) equal to `brief.duration`. Review beat offsets after changing the length. |

The Markdown files guide the edit. The JavaScript and HTML drive the render. Replace the example artwork, data and copy together so the video reflects the actual product.

## Review and release

The [Motion workflow](.github/workflows/motion.yml) runs on Linux. It uses the built-in GitHub token and requires no additional secrets.

| Trigger | Output |
| --- | --- |
| Pull request or push to `main` | Checks and a 30 fps preview in the `film` artifact. |
| **Actions → Motion → Run workflow** | A 60 fps master for review. |
| Push a tag such as `launch/v1.0.0` | A GitHub Release with the verified master, cover and storyboard. |

Review artifacts expire after seven days. Release assets stay attached to the release. **A release in a public repository makes the video and storyboard public.** There is no automatic posting to social networks.

Once the approved edit is committed and pushed to `main`, run

```sh
npm run tag -- launch/v1.0.0
git push origin launch/v1.0.0
```

The first command creates a local annotated tag. Its prefix must match `brief.campaign`. The second starts the release workflow. Use `launch/v1.0.1` for a correction. Confirm the release finished before replacing the current video.

For the next campaign, keep the brand and voice, change the slug to something like `weekly-recap`, and rewrite the storyboard and scenes on `main`. To work on an earlier video without disturbing the active edit, use

```sh
git fetch --tags
git worktree add -b fix/launch ../launch-edit launch/v1.0.0
```

## Contributing and license

See [Contributing](CONTRIBUTING.md), the [Code of Conduct](CODE_OF_CONDUCT.md) and [Security](SECURITY.md).

The template, example artwork and original score are available under the [MIT License](LICENSE). Dependencies retain their own licenses, including [HyperFrames](https://github.com/heygen-com/hyperframes), [GSAP](https://gsap.com/standard-license/) and the SIL Open Font License for Fraunces and Manrope. Font notices are copied to `assets/generated/` during setup.
