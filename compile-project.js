const fs = require('fs');
const path = require('path');
const archiver = require('archiver');

const files = {
  'index.html': fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8'),
  'auth.html': fs.readFileSync(path.join(__dirname, 'auth.html'), 'utf8'),
  'client-dashboard.html': fs.readFileSync(path.join(__dirname, 'client-dashboard.html'), 'utf8'),
  'driver-dashboard.html': fs.readFileSync(path.join(__dirname, 'driver-dashboard.html'), 'utf8'),
  'css/styles.css': fs.readFileSync(path.join(__dirname, 'css/styles.css'), 'utf8'),
  'js/app.js': fs.readFileSync(path.join(__dirname, 'js/app.js'), 'utf8'),
  'js/auth.js': fs.readFileSync(path.join(__dirname, 'js/auth.js'), 'utf8'),
  'js/client.js': fs.readFileSync(path.join(__dirname, 'js/client.js'), 'utf8'),
  'js/driver.js': fs.readFileSync(path.join(__dirname, 'js/driver.js'), 'utf8')
};

const outputPath = path.join(__dirname, 'taxi-project.zip');
const output = fs.createWriteStream(outputPath);
const archive = archiver('zip', { zlib: { level: 9 } });

output.on('close', () => {
  console.log(`✅ taxi-project.zip yaratildi: ${archive.pointer()} bytes`);
});
archive.on('error', err => { throw err; });
archive.pipe(output);

for (const [filePath, content] of Object.entries(files)) {
  archive.append(content, { name: filePath });
}

archive.finalize();
