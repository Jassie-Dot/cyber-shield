/**
 * CYBER SHIELD — Hidden /admin Portal Controller
 * Handles admin sign-in, MongoDB video status, chunked GridFS upload, URL override, and reset.
 */

document.addEventListener('DOMContentLoaded', () => {
  const CHUNK_BYTES = 1.5 * 1024 * 1024;
  const MAX_FILE_BYTES = 40 * 1024 * 1024;

  const loginSection = document.getElementById('admin-login-section');
  const dashboardSection = document.getElementById('admin-dashboard-section');
  const loginForm = document.getElementById('admin-login-form');
  const passwordInput = document.getElementById('admin-password-input');
  const loginMsg = document.getElementById('admin-login-msg');
  const logoutBtn = document.getElementById('admin-logout-btn');

  const mongoStatusEl = document.getElementById('admin-mongo-status');
  const videoModeEl = document.getElementById('admin-video-mode');
  const previewVideo = document.getElementById('admin-preview-video');
  const previewMeta = document.getElementById('admin-preview-meta');
  const resetBtn = document.getElementById('admin-reset-btn');

  const uploadForm = document.getElementById('admin-upload-form');
  const dropzone = document.getElementById('admin-dropzone');
  const dropzoneTitle = document.getElementById('admin-dropzone-title');
  const dropzoneSub = document.getElementById('admin-dropzone-sub');
  const clearFileBtn = document.getElementById('admin-clear-file-btn');
  const fileInput = document.getElementById('admin-video-file');
  const uploadBtn = document.getElementById('admin-upload-btn');
  const uploadStatusEl = document.getElementById('admin-upload-status');
  const uploadStatusText = document.getElementById('admin-upload-status-text');
  const uploadPctEl = document.getElementById('admin-upload-pct');
  const progressTrack = document.getElementById('admin-upload-progress-track');
  const progressFill = document.getElementById('admin-upload-progress-fill');
  const uploadMsg = document.getElementById('admin-upload-msg');

  let droppedFile = null;

  const urlForm = document.getElementById('admin-url-form');
  const externalUrlInput = document.getElementById('admin-external-url');
  const urlBtn = document.getElementById('admin-url-btn');
  const urlMsg = document.getElementById('admin-url-msg');

  function showMessage(el, text, isOk) {
    if (!el) return;
    el.textContent = text;
    el.className = `admin-msg show ${isOk ? 'ok' : 'err'}`;
  }

  function clearMessage(el) {
    if (!el) return;
    el.className = 'admin-msg';
    el.textContent = '';
  }

  function refreshPreviewPlayer() {
    if (!previewVideo) return;
    previewVideo.src = `/api/deepfake-video?t=${Date.now()}`;
    previewVideo.load();
  }

  function formatBytes(bytes) {
    if (!bytes) return '';
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  async function loadDashboardState() {
    const res = await fetch('/api/admin/video', { cache: 'no-store' });
    if (res.status === 401) {
      loginSection.style.display = 'block';
      dashboardSection.style.display = 'none';
      return false;
    }

    const data = await res.json();
    loginSection.style.display = 'none';
    dashboardSection.style.display = 'block';

    const cfg = data.config || {};
    if (!data.mongoConfigured) {
      mongoStatusEl.innerHTML = '<span class="tag tag-amber" style="margin-bottom:0;">Not Configured</span> <span style="font-size:12.5px; color:var(--text-muted); display:block; margin-top:4px;">Replace &lt;cluster-host&gt; in MONGODB_URI inside .env / Vercel Env.</span>';
    } else if (cfg.connectionError) {
      mongoStatusEl.innerHTML = `<span class="tag tag-danger" style="margin-bottom:0;">Connection Error</span> <span style="font-size:12.5px; color:var(--text-muted); display:block; margin-top:4px;">${cfg.connectionError}</span>`;
    } else {
      mongoStatusEl.innerHTML = '<span class="tag tag-success" style="margin-bottom:0;">Connected</span>';
    }

    if (cfg.mode === 'gridfs') {
      videoModeEl.innerHTML = '<span class="tag tag-emerald" style="margin-bottom:0;">MongoDB GridFS Upload</span>';
      previewMeta.textContent = `File: ${cfg.fileName || 'uploaded.mp4'} ${cfg.sizeBytes ? `(${formatBytes(cfg.sizeBytes)})` : ''} · Updated: ${cfg.updatedAt || '—'}`;
    } else if (cfg.mode === 'url') {
      videoModeEl.innerHTML = '<span class="tag tag-amber" style="margin-bottom:0;">External Video URL</span>';
      previewMeta.textContent = `URL: ${cfg.externalUrl || ''} · Updated: ${cfg.updatedAt || '—'}`;
      if (externalUrlInput && cfg.externalUrl) externalUrlInput.value = cfg.externalUrl;
    } else {
      videoModeEl.innerHTML = '<span class="tag" style="margin-bottom:0;">Built-in Default (/videos/deepfake-emergency.mp4)</span>';
      previewMeta.textContent = 'Serving the built-in awareness simulation video.';
    }

    refreshPreviewPlayer();
    return true;
  }

  function arrayBufferToBase64(buffer) {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    const slice = 0x8000;
    for (let i = 0; i < bytes.length; i += slice) {
      binary += String.fromCharCode.apply(null, bytes.subarray(i, i + slice));
    }
    return btoa(binary);
  }

  loginForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearMessage(loginMsg);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput.value })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showMessage(loginMsg, data.error || 'Login failed', false);
        return;
      }
      passwordInput.value = '';
      await loadDashboardState();
    } catch {
      showMessage(loginMsg, 'Network error while signing in.', false);
    }
  });

  logoutBtn?.addEventListener('click', async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    loginSection.style.display = 'block';
    dashboardSection.style.display = 'none';
  });

  function getSelectedFile() {
    return droppedFile || (fileInput && fileInput.files && fileInput.files[0]) || null;
  }

  function syncDropzoneUI() {
    const file = getSelectedFile();
    if (file) {
      dropzone?.classList.add('has-file');
      if (dropzoneTitle) dropzoneTitle.textContent = file.name;
      if (dropzoneSub) dropzoneSub.textContent = `${formatBytes(file.size)} · Ready to upload (click to change file)`;
      if (clearFileBtn) clearFileBtn.style.display = 'inline-flex';
    } else {
      dropzone?.classList.remove('has-file');
      if (dropzoneTitle) dropzoneTitle.textContent = 'Click anywhere here or drag & drop an MP4 video';
      if (dropzoneSub) dropzoneSub.textContent = 'MP4 format · up to 40 MB · uploaded in 1.5 MB chunks';
      if (clearFileBtn) clearFileBtn.style.display = 'none';
    }
  }

  fileInput?.addEventListener('change', () => {
    droppedFile = null;
    clearMessage(uploadMsg);
    syncDropzoneUI();
  });

  clearFileBtn?.addEventListener('click', () => {
    droppedFile = null;
    if (fileInput) fileInput.value = '';
    clearMessage(uploadMsg);
    syncDropzoneUI();
  });

  if (dropzone) {
    ['dragenter', 'dragover'].forEach((evt) => {
      dropzone.addEventListener(evt, (e) => {
        e.preventDefault();
        e.stopPropagation();
        dropzone.classList.add('is-dragover');
      });
    });
    ['dragleave', 'drop'].forEach((evt) => {
      dropzone.addEventListener(evt, (e) => {
        e.preventDefault();
        e.stopPropagation();
        dropzone.classList.remove('is-dragover');
      });
    });
    dropzone.addEventListener('drop', (e) => {
      const files = e.dataTransfer && e.dataTransfer.files;
      if (files && files[0]) {
        droppedFile = files[0];
        clearMessage(uploadMsg);
        syncDropzoneUI();
      }
    });
  }

  uploadForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearMessage(uploadMsg);

    const file = getSelectedFile();
    if (!file) {
      showMessage(uploadMsg, 'Please choose or drop an MP4 video file first.', false);
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      showMessage(uploadMsg, 'File exceeds 40 MB limit. Please compress or use an external MP4 URL.', false);
      return;
    }

    const totalChunks = Math.ceil(file.size / CHUNK_BYTES);
    const uploadId = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    const defaultBtnHtml = uploadBtn.innerHTML;

    uploadBtn.disabled = true;
    if (fileInput) fileInput.disabled = true;
    if (clearFileBtn) clearFileBtn.disabled = true;
    if (resetBtn) resetBtn.disabled = true;
    dropzone?.classList.add('is-disabled');
    uploadBtn.innerHTML = '<span class="admin-btn-spinner" aria-hidden="true"></span><span>Uploading Video…</span>';

    uploadStatusEl?.classList.add('show');
    if (uploadStatusText) {
      uploadStatusText.textContent = `Uploading "${file.name}" (${formatBytes(file.size)})…`;
    }
    if (uploadPctEl) uploadPctEl.textContent = '0%';

    progressTrack.style.display = 'block';
    progressFill.classList.add('is-uploading');
    progressFill.style.width = '4%';

    try {
      for (let idx = 0; idx < totalChunks; idx += 1) {
        if (uploadStatusText) {
          uploadStatusText.textContent = `Uploading chunk ${idx + 1} of ${totalChunks}…`;
        }
        const start = idx * CHUNK_BYTES;
        const end = Math.min(start + CHUNK_BYTES, file.size);
        const buf = await file.slice(start, end).arrayBuffer();
        const dataBase64 = arrayBufferToBase64(buf);

        const chunkRes = await fetch('/api/admin/video', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'upload-chunk',
            uploadId,
            chunkIndex: idx,
            totalChunks,
            dataBase64,
            fileName: file.name,
            contentType: file.type || 'video/mp4',
            totalBytes: file.size
          })
        });
        const chunkData = await chunkRes.json().catch(() => ({}));
        if (!chunkRes.ok) {
          throw new Error(chunkData.error || `Chunk ${idx + 1} failed`);
        }

        const pct = Math.round(((idx + 1) / totalChunks) * 90);
        progressFill.style.width = `${pct}%`;
        if (uploadPctEl) uploadPctEl.textContent = `${pct}%`;
      }

      if (uploadStatusText) {
        uploadStatusText.textContent = 'Saving video to MongoDB GridFS…';
      }
      uploadBtn.innerHTML = '<span class="admin-btn-spinner" aria-hidden="true"></span><span>Finalizing…</span>';

      const finRes = await fetch('/api/admin/video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'finalize-upload',
          uploadId
        })
      });
      const finData = await finRes.json().catch(() => ({}));
      if (!finRes.ok) {
        throw new Error(finData.error || 'Failed to finalize upload');
      }

      progressFill.style.width = '100%';
      if (uploadPctEl) uploadPctEl.textContent = '100%';
      showMessage(uploadMsg, `Replaced simulation video with "${file.name}".`, true);
      droppedFile = null;
      if (fileInput) fileInput.value = '';
      syncDropzoneUI();
      await loadDashboardState();
    } catch (err) {
      showMessage(uploadMsg, err.message || 'Upload failed', false);
    } finally {
      progressFill.classList.remove('is-uploading');
      uploadStatusEl?.classList.remove('show');
      progressTrack.style.display = 'none';
      uploadBtn.disabled = false;
      uploadBtn.innerHTML = defaultBtnHtml;
      if (fileInput) fileInput.disabled = false;
      if (clearFileBtn) clearFileBtn.disabled = false;
      if (resetBtn) resetBtn.disabled = false;
      dropzone?.classList.remove('is-disabled');
    }
  });

  urlForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearMessage(urlMsg);
    const rawUrl = (externalUrlInput && externalUrlInput.value || '').trim();
    if (!rawUrl) {
      showMessage(urlMsg, 'Please enter a valid http:// or https:// video URL.', false);
      return;
    }

    const defaultUrlHtml = urlBtn.innerHTML;
    urlBtn.disabled = true;
    urlBtn.innerHTML = '<span class="admin-btn-spinner" aria-hidden="true"></span><span>Saving…</span>';

    try {
      const res = await fetch('/api/admin/video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'set-url',
          url: rawUrl
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Failed to save video URL');
      }
      showMessage(urlMsg, 'Updated active simulation video URL in MongoDB.', true);
      await loadDashboardState();
    } catch (err) {
      showMessage(urlMsg, err.message || 'Failed to save URL', false);
    } finally {
      urlBtn.disabled = false;
      urlBtn.innerHTML = defaultUrlHtml;
    }
  });

  resetBtn?.addEventListener('click', async () => {
    clearMessage(uploadMsg);
    clearMessage(urlMsg);
    const defaultResetHtml = resetBtn.innerHTML;
    resetBtn.disabled = true;
    resetBtn.innerHTML = '<span class="admin-btn-spinner" aria-hidden="true"></span><span>Restoring…</span>';
    try {
      const res = await fetch('/api/admin/video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'reset-default' })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Reset failed');
      }
      showMessage(uploadMsg, 'Restored built-in simulation video.', true);
      await loadDashboardState();
    } catch (err) {
      showMessage(uploadMsg, err.message || 'Reset failed', false);
    } finally {
      resetBtn.disabled = false;
      resetBtn.innerHTML = defaultResetHtml;
    }
  });

  loadDashboardState().catch(() => {
    loginSection.style.display = 'block';
    dashboardSection.style.display = 'none';
  });
});
