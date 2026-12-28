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
