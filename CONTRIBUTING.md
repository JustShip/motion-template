# Contributing

Small fixes, better documentation and improvements to the example are welcome. For a change to the project structure or release workflow, open an issue first so others can discuss the tradeoffs.

## Work locally

1. Fork the repository, clone your fork and create a branch.
2. Use Node.js 24 and install FFmpeg with `ffprobe`. Run `npm ci --ignore-scripts` and `npx --no-install hyperframes browser ensure`.
3. Run `npm run dev` to preview the composition. Keep animation tied to the timeline so that seeking to a frame produces the same result every time.
4. Run `npm run check` and `npm run draft`. Inspect the video on a phone, including the first frame, the scene changes and the last line. Check the soundtrack once with headphones.
5. Open a pull request explaining the change and the checks you ran. For a visual change, include the relevant timestamps. CI will attach a preview to the workflow run.

Use `npm run render` when changing the export pipeline. If your change alters the example, update its storyboard and refresh the README stills from the master. The current sample uses the following command.

```sh
ffmpeg -y -i renders/master.mp4 \
  -vf "select='eq(n,145)+eq(n,378)+eq(n,818)+eq(n,1118)',scale=315:560:flags=lanczos,tile=4x1:padding=8:color=0x111326" \
  -frames:v 1 -q:v 2 docs/storyboard.jpg
```

## What belongs in a pull request

- Keep changes focused. Include tests when altering the renderer, timeline or release logic.
- Use kebab-case file names. Keep product defaults in `src/brand/` and campaign details in `src/project/`.
- Include source and license details for new fonts, music and artwork. Use fictional or permission-cleared data.
- Leave generated files, private product media, export directories and credentials out of Git.
- Use Linux for CI. Keep write access confined to the release job. Contributors can test tags locally in a disposable repository.

By submitting your contribution, you agree to license it under the project's [MIT License](LICENSE). Please follow the [Code of Conduct](CODE_OF_CONDUCT.md). Report sensitive issues through the [security process](SECURITY.md).
