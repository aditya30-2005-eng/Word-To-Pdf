# Word to PDF Converter

A small tool that converts .doc / .docx files to PDF.
The backend runs on Express and the conversion is handled by LibreOffice (`soffice`).

## Getting started

```bash
npm install
npm start
```

Then open http://localhost:5000 in your browser.

> Note: LibreOffice must be installed on the system, otherwise `/convert` will fail.
> Ubuntu: `sudo apt install libreoffice`

## Docker

```bash
docker build -t word-to-pdf .
docker run -p 5000:5000 word-to-pdf
```

## Files

| File            | Purpose                                 |
| --------------- | --------------------------------------- |
| `index.js`      | Express server + convert API            |
| `index.html`    | Page markup                             |
| `style.css`     | All styling                             |
| `script.js`     | Upload, drag-and-drop and download logic|
| `background.js` | Three.js particle background            |

Made by Aditya Singh
