/* Project snapshots contain keyframes and light settings only; original videos stay local. */
(() => {
  const PROJECT_KEY = 'plazagroove-projects-v1';
  const FAVORITE_KEY = 'plazagroove-favorites-v1';
  const projectDialog = $('#project-dialog');
  const queueVideo = $('#queue-video');
  const projects = readArray(PROJECT_KEY);
  const favorites = new Set(readArray(FAVORITE_KEY));
  let saveAsNew = false;
  let dirty = true;
  let scriptTimer = null;
  let lastScriptTick = 0;
  let lastScriptMarker = null;
  let queueTimer = null;
  let queuePlaying = false;
  let queueTime = 0;
  let queueMode = 'sequence';
  let lastQueueMarker = null;

  function readArray(key) {
    try { const value = JSON.parse(localStorage.getItem(key)); return Array.isArray(value) ? value : []; }
    catch { return []; }
  }
  function persistProjects() {
    try { localStorage.setItem(PROJECT_KEY, JSON.stringify(projects)); return true; }
    catch { showToast(tr('保存空间不足，请导出灯光脚本备份', 'Storage is full; export a light-script backup')); return false; }
  }
  function projectById(id) { return projects.find(project => project.id === id); }
  function shortTime(seconds) { return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`; }
  const baseRenderTimeline = renderTimeline;
  renderTimeline = function() {
    baseRenderTimeline();
    const glyphs = $$('.keyframe', track), cues = $$('.light-event', $('#light-event-track'));
    state.markers.forEach((marker, index) => {
      if (!marker.lightOverride) return;
      const light = {...ACTIONS[marker.type][state.mode], ...marker.lightOverride};
      glyphs[index]?.style.setProperty('--step-primary', light.primary);
      glyphs[index]?.style.setProperty('--step-secondary', light.secondary);
      cues[index]?.style.setProperty('--cue-primary', light.primary);
      cues[index]?.style.setProperty('--cue-secondary', light.secondary);
    });
  };
  const baseApplyLight = applyLight;
  applyLight = function(type) {
    baseApplyLight(type);
    const override = state.selected?.type === type ? state.selected.lightOverride : null;
    if (!override) return;
    if (override.primary) {
      $('.light-visual').style.setProperty('--primary', override.primary);
      $('#primary-color').value = override.primary;
    }
    if (override.brightness != null) {
      $('#brightness').value = override.brightness;
      $('.light-visual').style.filter = `brightness(${override.brightness / 92})`;
    }
    if (override.radius != null) {
      $('#radius').value = override.radius;
      applyRadius();
    }
  };
  function updateSelectedLight(patch) {
    if (!state.selected) return;
    state.selected.lightOverride = {...state.selected.lightOverride, ...patch};
    renderTimeline(); markDirty();
  }
  function projectLabel() {
    const project = projectById(state.currentProjectId);
    $('#project-status').textContent = project
      ? `${dirty ? tr('未保存 · ', 'Unsaved · ') : ''}${project.name}`
      : tr('未保存的编辑', 'Unsaved edit');
    $('#relink-video-button').hidden = !project || !!video.src;
  }
  function markDirty() { dirty = true; projectLabel(); }
  function snapshot(name, id) {
    return {
      id, name, videoName: state.projectVideoName || state.currentFile?.file.name || $('#video-name').textContent,
      mode: state.mode, duration: Number(state.duration) || 36,
      rangeStart: Number(state.rangeStart) || 0, rangeEnd: Number(state.rangeEnd) || Number(state.duration) || 36,
      markers: state.markers.map(marker => ({time: Number(marker.time), type: marker.type, confidence: marker.confidence, manual: !!marker.manual,
        ...(marker.lightOverride ? {lightOverride: {...marker.lightOverride}} : {})})),
      brightness: Number($('#brightness').value), radius: Number($('#radius').value),
      primaryColor: $('#primary-color').value, control: $('#control-mode').value,
      trackTitle: $('#track-title-input').value.trim(), updatedAt: new Date().toISOString()
    };
  }
  function addSavedToQueue(project) {
    const matchingSession = state.playlist.find(item => item.url && item.name === project.videoName);
    const existing = state.playlist.findIndex(item => item.id === project.id);
    const entry = {
      id: project.id, projectName: project.name, name: project.videoName,
      mode: project.mode, duration: project.duration, keyframes: project.markers.length,
      markers: project.markers.map(marker => ({...marker})), url: matchingSession?.url || state.currentFile?.url || null,
      source: !!(matchingSession?.url || state.currentFile?.url)
    };
    if (existing >= 0) state.playlist[existing] = entry;
    else state.playlist.unshift(entry);
    if (matchingSession && matchingSession.id !== project.id) {
      const duplicate = state.playlist.indexOf(matchingSession);
      if (duplicate >= 0) state.playlist.splice(duplicate, 1);
    }
    state.playingIndex = Math.max(0, state.playlist.findIndex(item => item.id === project.id));
    renderPlaylist(); updateNowPlaying();
  }
  function saveCurrentProject(asNew = false, chosenName = '') {
    const existing = !asNew && projectById(state.currentProjectId);
    if (!existing && !chosenName.trim()) { openSaveDialog(asNew); return; }
    const id = existing?.id || (crypto.randomUUID?.() || `pg-${Date.now()}`);
    const name = (chosenName.trim() || existing?.name || state.projectVideoName || tr('未命名舞蹈', 'Untitled dance')).slice(0, 80);
    const data = snapshot(name, id);
    const index = projects.findIndex(project => project.id === id);
    if (index >= 0) projects[index] = data; else projects.unshift(data);
    if (!persistProjects()) return;
    state.currentProjectId = id;
    dirty = false;
    projectLabel(); addSavedToQueue(data); renderProjectList();
    showToast(asNew ? tr('已另存为新项目', 'Saved as a new project') : tr('编辑项目已保存', 'Project saved'));
  }
  function openSaveDialog(asNew) {
    saveAsNew = asNew;
    $('#project-form').hidden = false;
    $('#project-library').hidden = true;
    $('#project-dialog-title').textContent = asNew ? tr('另存为新项目', 'Save as new project') : tr('保存编辑项目', 'Save project');
    const previous = projectById(state.currentProjectId)?.name || state.projectVideoName?.replace(/\.[^.]+$/, '') || '';
    $('#project-name').value = asNew && state.currentProjectId ? `${previous} ${tr('副本', 'copy')}` : previous;
    projectDialog.showModal();
    $('#project-name').focus();
  }
  function renderProjectList() {
    const list = $('#project-list');
    list.replaceChildren();
    if (!projects.length) {
      const empty = document.createElement('p'); empty.className = 'project-empty';
      empty.textContent = tr('还没有保存的编辑项目。', 'No saved projects yet.'); list.appendChild(empty); return;
    }
    for (const project of projects) {
      const row = document.createElement('div'); row.className = 'project-list-row';
      const info = document.createElement('div');
      const name = document.createElement('b'); name.textContent = project.name;
      const detail = document.createElement('small');
      detail.textContent = `${project.videoName} · ${project.markers.length} ${tr('个关键帧', 'keyframes')} · ${new Date(project.updatedAt).toLocaleDateString(state.lang === 'zh' ? 'zh-CN' : 'en-US')}`;
      info.append(name, detail);
      const open = document.createElement('button'); open.type = 'button'; open.textContent = tr('继续编辑', 'Edit');
      open.addEventListener('click', () => { loadProject(project); projectDialog.close(); });
      const remove = document.createElement('button'); remove.type = 'button'; remove.className = 'project-remove';
      remove.textContent = tr('删除', 'Delete');
      remove.addEventListener('click', () => {
        if (!confirm(tr(`删除“${project.name}”的编辑记录？`, `Delete the saved edit “${project.name}”?`))) return;
        projects.splice(projects.indexOf(project), 1); persistProjects();
        const queueIndex = state.playlist.findIndex(item => item.id === project.id);
        if (queueIndex >= 0) state.playlist.splice(queueIndex, 1);
        if (state.currentProjectId === project.id) { state.currentProjectId = null; dirty = true; projectLabel(); }
        renderProjectList(); renderPlaylist(); updateNowPlaying();
      });
      row.append(info, open, remove); list.appendChild(row);
    }
  }
  function loadProject(project) {
    stopScriptPreview();
    video.pause(); video.removeAttribute('src'); video.load();
    video.style.display = 'none'; placeholder.style.display = 'grid'; stage.classList.remove('has-video');
    state.currentFile = null; state.currentProjectId = project.id; state.projectVideoName = project.videoName;
    state.duration = project.duration; state.rangeStart = project.rangeStart; state.rangeEnd = project.rangeEnd;
    state.markers = project.markers.map(marker => ({...marker})); state.selected = state.markers[0] || null;
    state.analysisKind = 'saved'; state.mode = project.mode;
    $('#control-mode').value = project.control || 'ai'; state.control = $('#control-mode').value;
    $('#brightness').value = project.brightness || 92; $('#radius').value = project.radius || 100;
    $('#primary-color').value = project.primaryColor || ACTIONS[state.selected?.type || 'front'][state.mode].primary;
    $('#track-title-input').value = project.trackTitle || '';
    $('#track-name').textContent = project.trackTitle || tr('待识别', 'Unidentified');
    $('#video-name').textContent = project.videoName;
    $('#inspector-filename').textContent = project.videoName;
    $('#inspector-duration').textContent = shortTime(project.duration);
    $('#inspector-source').textContent = tr('已保存编辑项目', 'Saved edit');
    $('#analysis-state').innerHTML = `<i></i> ${tr('已载入编辑', 'Saved edit loaded')}`;
    $('.mode-switch button.active')?.classList.remove('active');
    $(`.mode-switch button[data-mode="${project.mode}"]`)?.classList.add('active');
    applyRadius(); renderTimeline(); applyLight(state.selected?.type || 'front');
    if (project.control === 'manual') {
      $('#primary-color').value = project.primaryColor;
      $('.light-visual').style.setProperty('--primary', project.primaryColor);
    }
    $('.light-visual').style.filter = `brightness(${(project.brightness || 92) / 92})`;
    setPlayheadTime(state.selected?.time ?? project.rangeStart);
    dirty = false; projectLabel();
    switchView('studio');
    showToast(tr('已载入关键帧；可关联原视频后播放', 'Keyframes loaded; re-link video to play it'));
  }
  function relinkVideo(file) {
    if (!file || (!file.type.startsWith('video/') && !/\.(mp4|webm|mov)$/i.test(file.name))) return;
    const url = URL.createObjectURL(file);
    state.currentFile = {file, url}; state.projectVideoName = file.name;
    video.src = url; video.style.display = 'block'; placeholder.style.display = 'none'; stage.classList.add('has-video');
    video.onloadedmetadata = () => {
      $('#inspector-resolution').textContent = `${video.videoWidth} × ${video.videoHeight}`;
      const queueItem = state.playlist.find(item => item.id === state.currentProjectId);
      if (queueItem) { queueItem.url = url; queueItem.source = true; renderPlaylist(); }
      setPlayheadTime(Math.min(state.selected?.time ?? 0, video.duration || state.duration));
      projectLabel(); showToast(tr('原视频已关联，关键帧保持不变', 'Video re-linked; keyframes unchanged'));
    };
  }

  $('#save-project').addEventListener('click', () => saveCurrentProject(false));
  $('#save-project-as').addEventListener('click', () => openSaveDialog(true));
  $('#open-projects').addEventListener('click', () => {
    $('#project-form').hidden = true; $('#project-library').hidden = false;
    $('#project-dialog-title').textContent = tr('之前编辑过的项目', 'Saved projects');
    renderProjectList(); projectDialog.showModal();
  });
  $('#close-project-dialog').addEventListener('click', () => projectDialog.close());
  $('#cancel-project-save').addEventListener('click', () => projectDialog.close());
  $('#project-form').addEventListener('submit', event => {
    event.preventDefault();
    if (!$('#project-name').value.trim()) return;
    saveCurrentProject(saveAsNew, $('#project-name').value);
    projectDialog.close();
  });
  $('#relink-video-button').addEventListener('click', () => $('#relink-video').click());
  $('#relink-video').addEventListener('change', event => relinkVideo(event.target.files?.[0]));
  $('#primary-color').addEventListener('input', event => updateSelectedLight({primary: event.target.value}));
  $('#brightness').addEventListener('input', event => updateSelectedLight({brightness: Number(event.target.value)}));
  $('#radius').addEventListener('input', event => updateSelectedLight({radius: Number(event.target.value)}));
  ['#keyframe-track', '.edit-toolbar', '.mode-switch', '.effect-controls', '#track-title-input', '#add-keyframe'].forEach(selector => {
    $(selector)?.addEventListener('change', markDirty);
    $(selector)?.addEventListener('pointerup', event => { if (event.target.closest('button,.keyframe,input[type="range"]')) markDirty(); });
  });

  const baseFinishAnalysis = finishAnalysis;
  finishAnalysis = function(file) {
    baseFinishAnalysis(file);
    const item = state.playlist[0];
    if (item) { item.url = state.currentFile?.url || null; item.markers = state.markers.map(marker => ({...marker})); }
    if (state.history[0]) { state.history[0].markers = state.markers.map(marker => ({...marker})); saveHistory(); }
    state.currentProjectId = null; dirty = true; projectLabel(); renderPlaylist(); updateNowPlaying();
  };

  /* The studio can preview the light timeline even before a raw video is linked. */
  updateTransport = function(seconds = state.playheadTime ?? state.selected?.time ?? 0) {
    const total = Number.isFinite(video.duration) ? video.duration : state.duration;
    const time = Math.max(0, Math.min(total || 0, seconds));
    $('#current-time').textContent = formatClock(time);
    $('#total-time').textContent = formatClock(total || 0);
    $('#video-scrubber').max = String(total || 0);
    $('#video-scrubber').value = String(time);
    const playing = !!scriptTimer || (!!video.src && !video.paused);
    $('#stage-play').textContent = playing ? 'Ⅱ' : '▶';
    $('#play-toggle').textContent = playing ? 'Ⅱ' : '▶';
    $('#stage-play').setAttribute('aria-label', playing ? tr('暂停', 'Pause') : tr('播放', 'Play'));
  };
  function stopScriptPreview() { if (scriptTimer) clearInterval(scriptTimer); scriptTimer = null; updateTransport(); }
  function startScriptPreview() {
    if (state.playheadTime >= state.rangeEnd - .03) setPlayheadTime(state.rangeStart);
    lastScriptTick = performance.now(); lastScriptMarker = null;
    scriptTimer = setInterval(() => {
      const now = performance.now();
      const next = (state.playheadTime ?? state.rangeStart) + (now - lastScriptTick) / 1000;
      lastScriptTick = now;
      if (next >= state.rangeEnd) { setPlayheadTime(state.rangeEnd); stopScriptPreview(); return; }
      setPlayheadTime(next);
      const marker = [...state.markers].reverse().find(item => item.time <= next) || state.markers[0];
      if (marker && marker !== lastScriptMarker) {
        lastScriptMarker = marker; state.selected = marker; applyLight(marker.type); renderTimeline();
      }
    }, 50);
    updateTransport();
  }
  toggleVideo = function() {
    if (queuePlaying) pauseQueue();
    if (!video.src) {
      if (scriptTimer) stopScriptPreview(); else startScriptPreview();
      return;
    }
    if (!video.paused) { video.pause(); return; }
    if (video.currentTime >= (video.duration || state.duration) - .05) video.currentTime = 0;
    video.play().catch(() => showToast(tr('视频无法播放，请重新选择支持的 MP4/WebM 文件', 'Video could not play; select a supported MP4/WebM file')));
  };
  for (const id of ['play-toggle', 'stage-play']) {
    const oldButton = $(`#${id}`);
    const replacement = oldButton.cloneNode(true);
    oldButton.replaceWith(replacement);
    replacement.addEventListener('click', toggleVideo);
  }
  $('#video-scrubber').addEventListener('input', event => {
    if (video.src) return;
    const time = Number(event.target.value);
    state.playheadTime = time;
    setPlayheadTime(Math.max(state.rangeStart, Math.min(state.rangeEnd, time)));
    lastScriptMarker = null;
  });

  /* Queue playback retains current-session object URLs; old records preview light cues only. */
  function queueMarkers(item) {
    if (Array.isArray(item?.markers) && item.markers.length) return item.markers;
    return item?.id === 'c1332' ? C1332_MARKERS : generateMarkers(item?.duration || 36, item?.keyframes || 8);
  }
  function queueLight(item, seconds) {
    if (!item) return;
    const marker = [...queueMarkers(item)].reverse().find(candidate => candidate.time <= seconds) || queueMarkers(item)[0];
    if (!marker || marker === lastQueueMarker) return;
    lastQueueMarker = marker;
    const light = {...ACTIONS[marker.type][item.mode || 'single'], ...(marker.lightOverride || {})};
    $('.now-panel').style.setProperty('--now-primary', light.primary);
    $('.now-panel').style.setProperty('--now-secondary', light.secondary);
  }
  function queueProgress() {
    const item = state.playlist[state.playingIndex];
    const total = item?.duration || 0;
    $('#queue-current').textContent = shortTime(queueTime);
    $('#queue-duration').textContent = shortTime(total);
    $('#queue-scrubber').max = String(total);
    $('#queue-scrubber').value = String(Math.min(queueTime, total));
    $('#queue-toggle').textContent = queuePlaying ? 'Ⅱ' : '▶';
    $('#queue-toggle').setAttribute('aria-label', queuePlaying ? tr('暂停', 'Pause') : tr('播放', 'Play'));
    queueLight(item, queueTime);
  }
  function stopQueueTimer() { if (queueTimer) clearInterval(queueTimer); queueTimer = null; }
  function pauseQueue() { stopQueueTimer(); queueVideo.pause(); queuePlaying = false; queueProgress(); }
  function beginScriptQueue() {
    let lastTick = performance.now();
    queuePlaying = true; queueProgress();
    queueTimer = setInterval(() => {
      const now = performance.now(); queueTime += (now - lastTick) / 1000; lastTick = now;
      const item = state.playlist[state.playingIndex];
      if (!item) { pauseQueue(); return; }
      if (queueTime >= item.duration) { queueTime = item.duration; queueProgress(); advanceQueue(1); return; }
      queueProgress();
    }, 80);
  }
  function playableIndices() {
    return state.playlist.map((_, index) => index).filter(index => queueMode !== 'favorites' || favorites.has(state.playlist[index].id));
  }
  function nextIndex(direction) {
    const indices = playableIndices();
    if (!indices.length) return null;
    if (queueMode === 'shuffle' && direction > 0) {
      const others = indices.filter(index => index !== state.playingIndex);
      return others.length ? others[Math.floor(Math.random() * others.length)] : null;
    }
    const position = indices.indexOf(state.playingIndex);
    return indices[position + direction] ?? null;
  }
  function advanceQueue(direction) {
    const next = nextIndex(direction);
    if (next == null) { pauseQueue(); showToast(tr('歌单播放结束', 'Playlist finished')); return; }
    startQueue(next);
  }
  function startQueue(index) {
    const item = state.playlist[index];
    if (!item) return;
    video.pause(); stopScriptPreview();
    pauseQueue(); queueTime = 0; lastQueueMarker = null;
    state.playingIndex = index; renderPlaylist(); updateNowPlaying();
    if (!item.url) {
      queueVideo.removeAttribute('src'); queueVideo.load(); queueVideo.hidden = true;
      $('#queue-source-note').textContent = tr('原视频未保存 · 正在预览灯光脚本', 'Raw video not stored · light-script preview');
      beginScriptQueue(); return;
    }
    queueVideo.hidden = false; queueVideo.src = item.url; queueVideo.currentTime = 0;
    $('#queue-source-note').textContent = tr('播放本次导入的视频与灯光', 'Playing this session’s video and lights');
    queueVideo.play().then(() => { queuePlaying = true; queueProgress(); }).catch(() => {
      queueVideo.hidden = true;
      $('#queue-source-note').textContent = tr('视频格式无法播放 · 改为灯光脚本预览', 'Video format unsupported · light-script preview');
      beginScriptQueue();
    });
  }
  function toggleQueue() {
    const item = state.playlist[state.playingIndex];
    if (!item) { showToast(tr('歌单还没有内容', 'Playlist is empty')); return; }
    if (queuePlaying) { pauseQueue(); return; }
    if (queueTime >= item.duration - .05) queueTime = 0;
    if (item.url && queueVideo.src) {
      if (queueVideo.currentTime >= (queueVideo.duration || item.duration) - .05) queueVideo.currentTime = 0;
      queueVideo.play().then(() => { queuePlaying = true; queueProgress(); }).catch(() => showToast(tr('视频无法播放', 'Video could not play')));
    } else if (item.url) startQueue(state.playingIndex);
    else beginScriptQueue();
  }
  queueVideo.addEventListener('timeupdate', () => { queueTime = queueVideo.currentTime; queueProgress(); });
  queueVideo.addEventListener('ended', () => advanceQueue(1));
  $('#queue-scrubber').addEventListener('input', event => {
    queueTime = Number(event.target.value);
    if (queueVideo.src) queueVideo.currentTime = queueTime;
    lastQueueMarker = null; queueProgress();
  });
  $('#queue-prev').addEventListener('click', () => { const next = nextIndex(-1); if (next == null) { queueTime = 0; queueProgress(); } else startQueue(next); });
  $('#queue-next').addEventListener('click', () => advanceQueue(1));
  $('#queue-toggle').addEventListener('click', toggleQueue);
  $$('.play-mode-switch button').forEach(button => button.addEventListener('click', () => {
    queueMode = button.dataset.playMode;
    $$('.play-mode-switch button').forEach(item => item.classList.toggle('active', item === button));
    if (queueMode === 'favorites' && !playableIndices().length) showToast(tr('先点亮歌单中的喜欢，再播放', 'Favorite a track first'));
  }));
  const oldPlayAll = $('#play-all');
  const playAll = oldPlayAll.cloneNode(true);
  oldPlayAll.replaceWith(playAll);
  playAll.addEventListener('click', () => {
    const indices = playableIndices();
    if (!indices.length) { showToast(tr('当前播放模式下没有可播放的舞蹈', 'No tracks in this mode')); return; }
    const first = queueMode === 'shuffle' ? indices[Math.floor(Math.random() * indices.length)] : indices[0];
    startQueue(first);
  });

  renderPlaylist = function() {
    const list = $('#playlist-list'); list.replaceChildren();
    state.playlist.forEach((item, index) => {
      const row = document.createElement('div'); row.className = `queue-item${index === state.playingIndex ? ' active' : ''}`;
      row.draggable = true; row.dataset.index = index;
      row.innerHTML = '<span class="drag-handle">⠿</span><div class="queue-cover"></div><div class="queue-info"><b></b><p></p><div class="queue-tags"><span></span><span></span><span></span></div></div><div class="queue-actions"><button class="favorite-btn" type="button" aria-label="收藏">♡</button><b></b><button class="remove-track" type="button" aria-label="移除">×</button></div>';
      if (item.mode === 'group') row.querySelector('.queue-cover').classList.add('group');
      row.querySelector('.queue-info b').textContent = item.projectName || item.name.replace(/\.MP4$/i, '');
      row.querySelector('.queue-info p').textContent = item.name;
      const tags = row.querySelectorAll('.queue-tags span');
      tags[0].textContent = item.mode === 'group' ? tr('多人', 'GROUP') : tr('单人', 'SOLO');
      tags[1].textContent = `${item.keyframes} ${tr('关键帧', 'KEYFRAMES')}`;
      tags[2].textContent = item.url ? tr('视频可播放', 'VIDEO READY') : tr('灯光脚本', 'LIGHT SCRIPT');
      const heart = row.querySelector('.favorite-btn');
      heart.textContent = favorites.has(item.id) ? '♥' : '♡';
      heart.classList.toggle('active', favorites.has(item.id));
      heart.setAttribute('aria-label', favorites.has(item.id) ? tr('取消喜欢', 'Remove favorite') : tr('设为喜欢', 'Favorite'));
      heart.addEventListener('click', event => {
        event.stopPropagation();
        if (favorites.has(item.id)) favorites.delete(item.id); else favorites.add(item.id);
        localStorage.setItem(FAVORITE_KEY, JSON.stringify([...favorites])); renderPlaylist();
      });
      row.querySelector('.queue-actions b').textContent = shortTime(item.duration);
      row.querySelector('.remove-track').addEventListener('click', event => {
        event.stopPropagation(); if (index === state.playingIndex) pauseQueue();
        state.playlist.splice(index, 1);
        state.playingIndex = Math.min(state.playingIndex, Math.max(0, state.playlist.length - 1));
        renderPlaylist(); updateNowPlaying();
      });
      row.addEventListener('click', () => startQueue(index));
      row.addEventListener('dragstart', event => event.dataTransfer.setData('text/plain', String(index)));
      row.addEventListener('dragover', event => event.preventDefault());
      row.addEventListener('drop', event => {
        event.preventDefault(); const from = Number(event.dataTransfer.getData('text/plain'));
        if (!Number.isInteger(from) || from < 0 || from >= state.playlist.length) return;
        const playing = state.playlist[state.playingIndex];
        const [moved] = state.playlist.splice(from, 1); state.playlist.splice(index, 0, moved);
        state.playingIndex = Math.max(0, state.playlist.indexOf(playing)); renderPlaylist(); updateNowPlaying();
      });
      list.appendChild(row);
    });
    $('#queue-total').textContent = `${state.playlist.length} ${tr('段舞蹈', 'TRACKS')} · ${shortTime(state.playlist.reduce((sum, item) => sum + item.duration, 0))}`;
  };
  updateNowPlaying = function() {
    const item = state.playlist[state.playingIndex];
    $('#now-title').textContent = item ? (item.projectName || item.name) : tr('歌单为空', 'Playlist empty');
    $('#now-meta').textContent = item ? `${item.keyframes} ${tr('个关键帧', 'KEYFRAMES')} · ${item.mode === 'group' ? tr('多人模式', 'GROUP MODE') : tr('单人模式', 'SOLO MODE')}` : '';
    $('.now-ring b').textContent = item ? String(state.playingIndex + 1).padStart(2, '0') : '—';
    $('#queue-source-note').textContent = item ? (item.url ? tr('本次视频可播放', 'Session video available') : tr('原视频未保存 · 可预览灯光脚本', 'Raw video not stored · light-script preview')) : '';
    lastQueueMarker = null; queueProgress();
  };

  for (const project of projects) {
    if (!state.playlist.some(item => item.id === project.id)) {
      state.playlist.push({id: project.id, projectName: project.name, name: project.videoName, mode: project.mode,
        duration: project.duration, keyframes: project.markers.length, markers: project.markers, source: false, url: null});
    }
  }
  const baseApplyLanguage = applyLanguage;
  applyLanguage = function() {
    const manualColor = state.control === 'manual' ? $('#primary-color').value : null;
    baseApplyLanguage();
    if (manualColor) {
      $('#primary-color').value = manualColor;
      $('.light-visual').style.setProperty('--primary', manualColor);
    }
    if (state.currentProjectId && !state.currentFile) {
      $('#video-name').textContent = state.projectVideoName;
      $('#inspector-filename').textContent = state.projectVideoName;
      $('#inspector-source').textContent = tr('已保存编辑项目', 'Saved edit');
    }
    projectLabel(); renderProjectList(); queueProgress();
  };
  projectLabel(); renderPlaylist(); updateNowPlaying(); updateTransport();
})();
