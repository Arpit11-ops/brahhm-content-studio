// Probe frames before a full render: bundle once, render N stills, tile a contact sheet.
// Usage (from remotion/):  node tools/probe_frames.mjs <composition-id> <outDir> <f1,f2,...> [scale]
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';

const [id, outDir, list, scaleArg] = process.argv.slice(2);
const frames = list.split(',').map(Number);
const scale = Number(scaleArg ?? 0.4);
fs.mkdirSync(outDir, {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const composition = await selectComposition({serveUrl, id});
for (const frame of frames) {
	const output = path.join(outDir, `f${String(frame).padStart(4, '0')}.png`);
	await renderStill({serveUrl, composition, frame, output, scale, imageFormat: 'png'});
	console.log('frame', frame);
}
