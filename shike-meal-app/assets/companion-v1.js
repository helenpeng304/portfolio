(function () {
  'use strict';
  const key = 'shike-companion-style-v1';
  const languages = {mandarin:'普通话', cantonese:'粤语', english:'English'};
  const tones = {warm:'温柔陪伴', direct:'简洁直接', playful:'轻松俏皮'};
  let choice = {language:'mandarin', tone:'warm'};
  try {
    const saved = JSON.parse(localStorage.getItem(key) || 'null');
    if (saved && languages[saved.language] && tones[saved.tone]) choice = saved;
  } catch (_) {}
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const samples = {
    mandarin: {
      warm:'我在这里陪你慢慢选。先看看哪一份让你想吃。',
      direct:'先看想吃的菜，再按当前状态缩小选择。',
      playful:'今天的点餐难题，交给我们一起拆开看。'
    },
    cantonese: {
      warm:'我喺度陪你慢慢揀，先睇下邊份最想食。',
      direct:'先睇想食嘅，再按而家嘅狀態揀。',
      playful:'今日食乜好？我哋一齊慢慢揀。'
    },
    english: {
      warm:'I’m here with you. Let’s find something you’d enjoy eating.',
      direct:'See the food first, then narrow the list by how you feel.',
      playful:'What sounds good today? Let’s figure it out together.'
    }
  };
  const api = {
    onChange:null,
    get() { return {...choice}; },
    isDefault() { return choice.language === 'mandarin' && choice.tone === 'warm'; },
    set(field,value) {
      if (field === 'language' && languages[value]) choice.language = value;
      if (field === 'tone' && tones[value]) choice.tone = value;
      try { localStorage.setItem(key, JSON.stringify(choice)); } catch (_) {}
      if (window.ShikeI18n) window.ShikeI18n.applyChrome();
      if (typeof api.onChange === 'function') api.onChange();
    },
    line() { return samples[choice.language][choice.tone]; },
    controls() {
      const group = (field, options) => Object.entries(options).map(([value,label]) => `<button type="button" class="voice-choice ${choice[field] === value ? 'active' : ''}" aria-pressed="${choice[field] === value}" onclick="ShikeCompanion.set('${field}','${value}')">${esc(label)}</button>`).join('');
      return `<details class="voice-settings"><summary>伙伴怎么和你说话 <span>${esc(languages[choice.language])} · ${esc(tones[choice.tone])}</span></summary><div class="voice-settings-body"><p>只改变伙伴的回应文字；菜单、热量和排序依据不变。</p><b>回应语言</b><div class="voice-options">${group('language',languages)}</div><b>说话口吻</b><div class="voice-options">${group('tone',tones)}</div><div class="voice-preview"><small>预览</small><p>${esc(api.line())}</p></div></div></details>`;
    }
  };
  window.ShikeCompanion = api;
})();
