const form = document.querySelector('#clip-form');
const errorBox = document.querySelector('#error');
const submit = document.querySelector('#submit');
const video = document.querySelector('#video');
const download = document.querySelector('#download');
const progressArea = document.querySelector('#progress-area');
const statusLabel = document.querySelector('#status-label');
const keyInput = document.querySelector('#key');

document.querySelector('#show-key').addEventListener('click', (event) => {
  const showing = keyInput.type === 'text';
  keyInput.type = showing ? 'password' : 'text';
  event.currentTarget.textContent = showing ? 'Show' : 'Hide';
  event.currentTarget.setAttribute('aria-label', showing ? 'Show API key' : 'Hide API key');
});

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
function time(seconds) {
  const s = Math.floor(seconds);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
function showProgress(job) {
  document.querySelector('#progress-stage').textContent = job.stage;
  document.querySelector('#progress-value').textContent = `${job.progress}%`;
  document.querySelector('#progress-bar').style.width = `${job.progress}%`;
}
form.addEventListener('submit', async event => {
  event.preventDefault();
  errorBox.hidden = true;
  submit.disabled = true;
  submit.innerHTML = '<span>✦</span> Finding your moment...';
  progressArea.hidden = false;
  download.hidden = true;
  video.hidden = true;
  video.removeAttribute('src');
  video.load();
  document.querySelector('#empty-preview').hidden = false;
  statusLabel.textContent = 'WORKING ON IT';
  document.querySelector('#result-title').textContent = 'Looking for a standout moment';
  document.querySelector('#result-description').textContent = 'We’re analyzing your video and finding the best part.';
  showProgress({stage: 'Starting up', progress: 2});
  try {
    const response = await fetch('/api/jobs', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({url: document.querySelector('#url').value, apiKey: keyInput.value, length: Number(document.querySelector('#length').value), direction: document.querySelector('#direction').value})});
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Could not start your clip.');
    // The key stays in the field for another request but is never stored by the app.
    let job;
    do {
      await delay(2000);
      const poll = await fetch(`/api/jobs/${data.id}`, {cache: 'no-store'});
      job = await poll.json();
      if (!poll.ok) throw new Error(job.error || 'Could not check progress.');
      showProgress(job);
    } while (job.status === 'processing');
    if (job.status === 'error') throw new Error(job.error || 'Could not create your clip.');
    const clipUrl = `/clips/${data.id}.mp4`;
    video.src = clipUrl;
    video.hidden = false;
    document.querySelector('#empty-preview').hidden = true;
    download.href = clipUrl;
    download.hidden = false;
    progressArea.hidden = true;
    statusLabel.textContent = 'CLIP READY';
    document.querySelector('#result-title').textContent = job.result.title;
    document.querySelector('#result-description').textContent = `${time(job.result.start)} – ${time(job.result.end)} · ${job.result.reason}`;
  } catch (error) {
    errorBox.textContent = error.message || 'Something went wrong. Please try again.';
    errorBox.hidden = false;
    progressArea.hidden = true;
    statusLabel.textContent = 'LET’S TRY AGAIN';
    document.querySelector('#result-title').textContent = 'Your clip is waiting';
    document.querySelector('#result-description').textContent = 'Check the message on the left and give it another try.';
  } finally {
    submit.disabled = false;
    submit.innerHTML = '<span>✦</span> Find my clip <span class="button-arrow">↗</span>';
  }
});
