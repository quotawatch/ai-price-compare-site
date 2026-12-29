/* ==========================================================================
   AI价差 — 品类 SEO 独立页轻量交互脚本（深浅色主题切换 + 邀请码复制）
   ========================================================================== */

(function () {
  'use strict';

  var THEME_KEY = 'aijiacha-theme';
  var toastTimer = null;

  function showToast(msg) {
    var toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.hidden = true;
    }, 2800);
  }

  function syncThemeLabel() {
    var current = document.documentElement.getAttribute('data-theme') || 'light';
    var label = document.getElementById('theme-toggle-text');
    if (label) {
      label.textContent = current === 'dark' ? '深色' : '浅色';
    }
  }

  function toggleTheme() {
    var current = document.documentElement.getAttribute('data-theme') || 'light';
    var next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch (e) {
      // 忽略无痕模式存储限制
    }
    syncThemeLabel();
  }

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (e) {
        // 回退至 textarea 方案
      }
    }
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (e) {
      return false;
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    syncThemeLabel();

    var themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) {
      themeBtn.addEventListener('click', toggleTheme);
    }

    document.addEventListener('click', async function (evt) {
      var btn = evt.target.closest('[data-copy-code]');
      if (!btn) return;
      var code = btn.getAttribute('data-copy-code');
      if (!code) return;
      var ok = await copyText(code);
      if (ok) {
        showToast('已复制 Muse 邀请码 ' + code + '（加入 48 小时内在设置里兑换）');
      } else {
        showToast('请手动复制邀请码：' + code);
      }
    });
  });
})();
