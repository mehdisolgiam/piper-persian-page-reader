# Persian Reader – Powered by Piper

### Give Persian Web Pages a Voice.

[English](README.md) | [فارسی](README_FA.md)

Persian Reader is a Google Chrome extension that transforms Persian web pages into spoken audio using the locally running Piper Text-to-Speech (TTS) engine.

It makes Persian web content easier to access by converting webpage text into speech directly through a local TTS server.

## ✨ Features

- Persian text-to-speech.
- Local audio generation using Piper TTS.
- Play and pause controls.
- Stop playback.
- Audio playback timeline.
- Seek through generated audio.
- Download generated audio as a WAV file.
- Playback continues when the extension popup is closed.
- Local TTS processing without requiring a cloud-based speech service.

## 🛠️ Requirements

Before using the extension, make sure you have:

- Google Chrome.
- Python 3.
- A locally running Piper TTS server.
- A compatible Persian Piper voice model.
- Required Python dependencies.

## 📥 Installation

### 1. Clone the repository

```bash
git clone https://github.com/mehdisolgiam/piper-persian-page-reader.git
cd piper-persian-page-reader
```

### 2. Load the Chrome extension

1. Open Google Chrome.
2. Navigate to `chrome://extensions`.
3. Enable **Developer mode**.
4. Click **Load unpacked**.
5. Select the `extension` folder inside the downloaded repository.

The extension should now appear in your Chrome toolbar.

## 🔊 Local Piper TTS Server Setup

The extension communicates with a locally running Piper server.

### 1. Install server dependencies

Activate your Python virtual environment:

```bash
cd ~/Persian-TTS
source .venv/bin/activate
```

Install the required dependencies:

```bash
pip install flask flask-cors
```

Copy the `server.py` file from this repository into:

```text
~/Persian-TTS/server.py
```

Make sure your Persian Piper voice model is available at:

```text
~/Persian-TTS/Mana-Persian-Piper/fa_IR-mana-medium.onnx
```

The model file is not included in this repository.

### 2. Start the server

```bash
cd ~/Persian-TTS
source .venv/bin/activate
python server.py
```

Check the server health endpoint:

```text
http://127.0.0.1:8765/health
```

A successful response should look like:

```json
{"status":"ok"}
```

### 3. Use the extension

1. Open a webpage containing Persian text.
2. Click the Persian Reader extension icon.
3. Click **خواندن صفحه فعلی**.
4. Wait for the audio to be generated.
5. Control playback using the extension popup.

The popup provides playback controls, including:

- Play
- Pause
- Stop
- Seek through the audio timeline
- Download the generated audio

Playback can continue even after the popup is closed.

## 🔌 API

The extension communicates with the local Piper server through:

```text
http://127.0.0.1:8765/synthesize
```

It sends a POST request with JSON content:

```json
{
  "text": "Persian text to be converted into speech"
}
```

The server returns the generated WAV audio.

## 🔒 Privacy

Persian Reader is designed to use a local Piper TTS server for speech generation.

The extracted webpage text is sent to the configured local endpoint:

```text
http://127.0.0.1:8765
```

The project does not require a cloud-based TTS service for its described speech-generation workflow.

## 🧰 Troubleshooting

If the extension does not work, check the following:

- Make sure the local Piper server is running.
- Verify that `http://127.0.0.1:8765/health` is accessible.
- Check that the Persian voice model exists at the path configured in `server.py`.
- Make sure the required Python dependencies are installed.
- Reload the extension from `chrome://extensions` after making code changes.

## 🚧 Project Status

**Early development.**

Persian Reader is an ongoing project. Features, performance, and compatibility may improve in future releases.

Feedback, bug reports, and contributions are welcome.

## 🤝 Contributing

Contributions and suggestions are welcome.

If you encounter a problem or have an idea for improvement, please open an issue in the GitHub repository.

## 👨‍💻 Developer

**Mohammad Mahdi**

GitHub: [@mehdisolgiam](https://github.com/mehdisolgiam)

---

**Persian Reader – Powered by Piper**

*Give Persian Web Pages a Voice.*
