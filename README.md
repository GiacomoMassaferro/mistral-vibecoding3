# Simultaneous Translator

A web-based translator application that allows users to translate text between multiple languages using Mistral's API.

## Features

- Text-based translation
- Input and output language selection via curtain menu
- Mistral API key management (saved in localStorage)
- Common languages supported: English, Spanish, French, German, Italian, Portuguese, Dutch, Russian, Chinese, Japanese, Arabic

## Requirements

- Mistral API key (user-provided)
- Modern web browser with JavaScript enabled
- Internet connection

## Usage

1. On first visit, enter your Mistral API key in the modal
2. Select input language
3. Select output language
4. Type text to translate
5. View translation in real-time

## Technical Details

- Uses Mistral's translation API
- API key stored in localStorage for persistence
- Responsive design with Bootstrap 5.3
- Vanilla JavaScript (no framework dependencies)
