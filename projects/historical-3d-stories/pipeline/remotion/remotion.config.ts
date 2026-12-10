import {Config} from '@remotion/cli/config';
import path from 'path';

// Public dir = the project root, so stories/<id>/... and assets/... are both reachable.
Config.setPublicDir(path.resolve(process.cwd(), '..', '..'));
Config.setVideoImageFormat('jpeg');
Config.setPixelFormat('yuv420p');
Config.setCodec('h264');
Config.setCrf(16);
