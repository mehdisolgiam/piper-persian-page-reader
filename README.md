# Persian Reader – Powered by Piper

### Give Persian Web Pages a Voice.

A Chrome extension that transforms Persian web pages into spoken audio using locally running Piper Text-to-Speech (TTS).

## Overview

Persian Reader makes Persian web content accessible through natural speech.

It extracts text from the current web page and sends it to a local Piper TTS server to generate audio.

## Features

- Persian text-to-speech
- Local audio generation using Piper
- Play and pause controls
- Audio playback timeline
- Seek through generated audio
- Download generated audio
- Playback continues when the popup is closed

## Requirements

- Google Chrome
- Python
- A locally running Piper TTS server
- A compatible Persian Piper voice model

## Installation

1. Clone or download this repository.
2. Open `chrome://extensions` in Chrome.
3. Enable Developer Mode.
4. Select Load unpacked.
5. Choose the project folder.

# Piper Persian Page Reader (Seekable Player)

## 1) Install server dependencies
```bash
cd ~/Persian-TTS
source .venv/bin/activate
pip install flask flask-cors
```

Copy `server.py` from this package into `~/Persian-TTS/server.py`.
Keep the model folder at:
`~/Persian-TTS/Mana-Persian-Piper/fa_IR-mana-medium.onnx`

## 2) Start the server
```bash
cd ~/Persian-TTS
source .venv/bin/activate
python server.py
```
Check `http://127.0.0.1:8765/health`. It should show `{"status":"ok"}`.

## 3) Load the extension
1. Open `chrome://extensions`
2. Enable Developer mode.
3. Remove/disable the older Piper extension version.
4. Choose "Load unpacked".
5. Select this package's `extension` folder.

## 4) Use
Open a webpage, click the extension, then click "خواندن صفحه فعلی".
The browser's audio player provides play/pause and a seek bar. Drag/click the seek bar to jump to a different time.


## Local TTS Server

The extension communicates with a local Piper server at:

`http://127.0.0.1:8765/synthesize`

The server must be running before using the extension.

## Privacy

Text processing and audio generation are designed to happen locally through the Piper server.

Page text is sent to the configured local TTS endpoint.

## Project Status

Early development.

## License

See the LICENSE file.
