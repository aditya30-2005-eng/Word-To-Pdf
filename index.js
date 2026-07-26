const express = require('express');
const multer = require('multer');
const cors = require('cors');
const { exec } = require('child_process');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 5000;

const uploadDir = path.join(__dirname, 'uploads');
const convertedDir = path.join(__dirname, 'converted');

[uploadDir, convertedDir].forEach(dir => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

app.use(cors());

const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => cb(null, file.originalname)
  })
});

app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));
app.get('/style.css', (req, res) => res.sendFile(path.join(__dirname, 'style.css')));
app.get('/script.js', (req, res) => res.sendFile(path.join(__dirname, 'script.js')));
app.get('/background.js', (req, res) => res.sendFile(path.join(__dirname, 'background.js')));

app.use('/converted', express.static(convertedDir));

function convertFile(filename) {
  return new Promise(resolve => {
    const inputPath = path.join(uploadDir, filename);
    const cmd = `soffice --headless --convert-to pdf "${inputPath}" --outdir "${convertedDir}"`;

    exec(cmd, err => {
      if (err) {
        console.error('convert failed:', filename, err.message);
        return resolve(null);
      }
      resolve(filename.replace(/\.[^/.]+$/, '.pdf'));
    });
  });
}

app.post('/convert', upload.array('files'), async (req, res) => {
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({ error: 'No files uploaded' });
  }

  const converted = [];
  for (const file of req.files) {
    const pdf = await convertFile(file.filename);
    if (pdf) converted.push(pdf);
  }

  if (converted.length === 0) {
    return res.status(500).json({ error: 'Conversion failed' });
  }

  res.json({ files: converted });
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
