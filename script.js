const dropArea = document.getElementById('drop-area');
const fileElem = document.getElementById('fileElem');
const fileSelect = document.getElementById('fileSelect');
const convertBtn = document.getElementById('convertBtn');
const fileList = document.getElementById('file-list');
const downloadLinks = document.getElementById('download-links');

let filesToUpload = [];

dropArea.addEventListener('click', () => fileElem.click());
fileSelect.addEventListener('click', e => {
  e.stopPropagation();
  fileElem.click();
});

fileElem.addEventListener('change', () => {
  filesToUpload = [...fileElem.files];
  showFiles();
});

dropArea.addEventListener('dragover', e => {
  e.preventDefault();
  dropArea.classList.add('hover');
});

dropArea.addEventListener('dragleave', e => {
  e.preventDefault();
  dropArea.classList.remove('hover');
});

dropArea.addEventListener('drop', e => {
  e.preventDefault();
  dropArea.classList.remove('hover');
  filesToUpload = [...e.dataTransfer.files];
  showFiles();
});

function formatSize(bytes) {
  if (!bytes) return '';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return (bytes / Math.pow(1024, i)).toFixed(i ? 1 : 0) + ' ' + units[i];
}

function showFiles() {
  fileList.innerHTML = '';

  filesToUpload.forEach((file, i) => {
    const ext = (file.name.split('.').pop() || 'doc').toUpperCase();

    const row = document.createElement('div');
    row.className = 'file-chip';
    row.style.animationDelay = (i * 60) + 'ms';
    row.innerHTML =
      '<span class="dot">' + ext + '</span>' +
      '<span class="name"></span>' +
      '<span class="size">' + formatSize(file.size) + '</span>';

    row.querySelector('.name').textContent = file.name;
    fileList.appendChild(row);
  });
}

function setStatus(text, isError) {
  downloadLinks.innerHTML = '';

  const box = document.createElement('div');
  box.className = isError ? 'status error' : 'status';

  if (!isError) {
    const spinner = document.createElement('div');
    spinner.className = 'spinner';
    box.appendChild(spinner);
  }

  const msg = document.createElement('span');
  msg.textContent = text;
  box.appendChild(msg);

  downloadLinks.appendChild(box);
}

function showDownloads(files) {
  downloadLinks.innerHTML = '';

  files.forEach((file, i) => {
    const link = document.createElement('a');
    link.href = '/converted/' + file;
    link.target = '_blank';
    link.style.animationDelay = (i * 60) + 'ms';

    const label = document.createElement('span');
    label.className = 'label';
    label.textContent = file;

    const tag = document.createElement('span');
    tag.className = 'tag';
    tag.textContent = 'DOWNLOAD';

    link.append(label, tag);
    downloadLinks.appendChild(link);
  });
}

convertBtn.addEventListener('click', async () => {
  if (filesToUpload.length === 0) {
    alert('No files selected');
    return;
  }

  const formData = new FormData();
  filesToUpload.forEach(f => formData.append('files', f));

  setStatus('Converting... Please wait!');
  convertBtn.disabled = true;

  try {
    const res = await fetch('/convert', { method: 'POST', body: formData });
    if (!res.ok) throw new Error('Conversion failed');

    const data = await res.json();
    showDownloads(data.files);
  } catch (err) {
    console.error(err);
    setStatus('Error converting files.', true);
  } finally {
    convertBtn.disabled = false;
  }
});
