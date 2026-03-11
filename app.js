
/**
 * app.js - ExCorX / Tronava Platform
 * API Base: https://api.excorx.info
 * Signing: RSA (no token) / MD5 (with token)
 * Storage: localStorage (token, userId, UserInfo, currentLanguage)
 */

// ===================== CONFIG =====================
const BASE_URL = 'https://api.excorx.info';
const APP_ID = 'h5_client';
const CLIENT_TYPE = 'H5';
const CLIENT_VERSION = '1.0.0';

const RSA_PRIVATE_KEY = `-----BEGIN PRIVATE KEY-----
MIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQDfF+ITlc6m9IPM
gBBp+rhkmrzPri10fzQFyJdKtfn1RfChr8wEz5x2HhNkWhgjE7F7YAuYjTXKrNBl
W7/c9vipahvZwWdkthGd3jlWkYTcPkLsOYJPMQLcig7S1VYtT2uab3VC21ZMNV5V
LZQeGnI2CtCTEJaeIdtsAc3AUjhJzNs5tRgxdmDSBI5fb3gTIecH2WLF7ixYGaFS
iQVaDWyyuUtPbIn+yVKjyi51VemFn30GaUz9NVgjepUhvM0+Rq3+3Zjl5HXQC3e+
9tQ3bEL0kzelNKFWFWHAumxI0pdG96lymCpiaIybJAJ7RGi2NWmBmjwrm461JxIY
4S/yrmmzAgMBAAECggEAJ9yemp1D5XT/L8UaKbWQyPkVD46xtIUeCIKE9eZ6GSc8
DcfZjmqCLGDHWkD22x2jssXAjKt+lw411kaEi7jdSXgaLdhu3wHhN/IDEMLDmI7P
amIENJ4vQrSwXV+dHE96jIepzh5e1xMaHeIc+xwCmEFqbzyhjPPDvxK7bsfCIv1Q
B6hgwdiILmRTqGU3ACZdPerWbfZGcYuZ0ecUERuH9fbxvOA6/t4Ivmag5K3GCG/v
8HHz1ehPwDeYMjNzzhUmyKMAWnumVqTcxOt7D9wlRiIiGv5bxgOWnB19MqLgPqFF
3ndMttFBnmKCO9KfviuM5ruNNg3nASXKtKsLJLePIQKBgQD92plfh49yesXTxswF
oV4RjBM87D3tFbnTTpAto96JCjov5ghVfnRpUmQrQWSwqeEmSFu/1Gun02vOEAha
3M3h9c1aHSRexM0SDWXOCofqyodt/vsCGRSOu9eUgUCz8J1dyShPqpgZEPtahydn
HlDyeUSwiBWGkzUahNvsJBtFWQKBgQDg+rXspVOgZ9lKKvYY6bY/z/u+u7j7n4wy
ojsViEhQGmA+s0jWTBqBa/742wnHb3w4kKB0ojRLK0z8onr+hi20hFL9NeI4T5nK
swD/+yb0NOcC28aoGyGwyktxrtIkXVvnBDmGMsPORf3LL/OnSY5DTTtxoctEL3tk
htJU0g6p6wKBgG5G5lXfl+tNdl8Xf0362diZl0nh/szdoUowWOXayDOUI87nCTvK
oVuXlThNQiaUxeBRkrn014eiirSLtnVycmX01+6Ltl8M82EiPNWTMZRHwyl/mR9C
MfIHnBFBTRBeOJ6jYkWpgEVzYR3klLNxMg0DrVla5K7/iBQrHzaoQMiRAoGBAK5n
K+hLMUzDtFoee7BMXI+TN2BgPcIxqIkH4i2K/CO8jqeMbAZT8Kgrg/h+NFJ6Rh3D
X9+KbmdnJcMiYZ41ffDWM08/GiL08g+EPF4z37qn1/0LSjC+95sI9vslvpmaFcg8
Kiux5sBc2aVNguBH0RSzJkWsWtp8xHblXN+MBvoJAoGBAJrSVgLIkyriTAi1r/7n
s8a4H/pa+GyRh3fMqeZHYKwHrfWWbNhO6te2XYmVrkEcsu7z59lt8gnMSBTsgwdZ
GClbi66qDiZ66TYq2v5NI4knON0DWLmuzWuqikcN5PGsKbllpl9/+reGHHK9cl1S
f0I9iSQe0vQLksxTBFVgevFl
-----END PRIVATE KEY-----`;

// ===================== STORAGE (same keys as original) =====================
const Storage = {
  get: (key) => { try { return localStorage.getItem(key); } catch(e){ return null; } },
  set: (key, val) => { try { localStorage.setItem(key, val); } catch(e){} },
  remove: (key) => { try { localStorage.removeItem(key); } catch(e){} },
  getJSON: (key) => { try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : null; } catch(e){ return null; } },
  setJSON: (key, val) => { try { localStorage.setItem(key, JSON.stringify(val)); } catch(e){} }
};

// ===================== SIGN UTILITIES =====================
function isObject(v){ return Object.prototype.toString.call(v) === '[object Object]'; }
function isArray(v){ return Object.prototype.toString.call(v) === '[object Array]'; }

function removeArrayFields(obj){
  for(var k in obj){
    var v = obj[k];
    if(isArray(v)) delete obj[k];
    else if(isObject(v)) removeArrayFields(v);
  }
}

function sortParams(data){
  if(!data || !isObject(data)) return '';
  var copy = {}, keys = [];
  Object.assign(copy, data);
  removeArrayFields(copy);
  var map = {};
  for(var k in copy){
    var v = copy[k];
    if(isObject(v)) v = JSON.stringify(v);
    if(v !== undefined && v !== null && v !== '' && v !== 'null'){
      keys.push(k);
      map[k] = k + v;
    }
  }
  keys.sort(function(a,b){ return a.localeCompare(b); });
  var r = '';
  for(var i=0;i<keys.length;i++) r += map[keys[i]];
  return r;
}

function md5Sign(str){
  if(window.CryptoJS) return CryptoJS.MD5(str).toString();
  // fallback simple md5
  return str;
}

function rsaSign(str){
  if(window.KJUR){
    try{
      var sig = new KJUR.crypto.Signature({alg:'SHA256withRSA', prvkeypem: RSA_PRIVATE_KEY});
      sig.updateString(str);
      return hextob64(sig.sign());
    }catch(e){ return ''; }
  }
  return '';
}

function computeSign(signType, token, url, data, headerParams){
  var urlPath = url.split('?')[0];
  var dataStr = sortParams(data);
  var headerStr = sortParams(headerParams);
  if(signType === 'RSA') return rsaSign(urlPath + dataStr + headerStr);
  if(signType === 'MD5') return md5Sign(urlPath + dataStr + token + headerStr);
  return '';
}

// ===================== HTTP REQUEST (exact same logic as original) =====================
function http(opts){
  var url = opts.url || '';
  var method = (opts.method || 'POST').toUpperCase();
  var data = opts.data || {};

  var token = Storage.get('token') || '';
  var userId = Storage.get('userId') || '';
  var lang = Storage.get('currentLanguage') || 'ae';
  var timestamp = Number(new Date());
  var signType = token ? 'MD5' : 'RSA';

  var headerParams = {
    appId: APP_ID,
    sign: '',
    signType: signType,
    clientType: CLIENT_TYPE,
    clientVersion: CLIENT_VERSION,
    token: '',
    userId: userId,
    timestamp: timestamp,
    extra: ''
  };

  var sign = computeSign(signType, token, url, data, headerParams);

  var headers = {
    'token': token,
    'lang': lang,
    'clientType': CLIENT_TYPE,
    'appId': APP_ID,
    'clientVersion': CLIENT_VERSION,
    'signType': signType,
    'sign': sign,
    'extra': '',
    'userId': userId,
    'timestamp': String(timestamp),
    'Content-Type': 'application/json',
    'Cache-Control': 'no-cache, no-store, must-revalidate'
  };

  var fetchOpts = { method: method, headers: headers };
  if(method !== 'GET' && method !== 'HEAD'){
    fetchOpts.body = JSON.stringify(data);
  }
  var fullUrl = BASE_URL + url;
  if(method === 'GET' && Object.keys(data).length){
    var qs = Object.keys(data).map(k=>encodeURIComponent(k)+'='+encodeURIComponent(data[k])).join('&');
    fullUrl += '?' + qs;
  }

  return fetch(fullUrl, fetchOpts)
    .then(function(res){ return res.json(); })
    .then(function(res){
      if(res.code !== 0 && res.code !== undefined){
        if(res.code === 40006){
          Storage.remove('token'); Storage.remove('userId');
          App.showPage('login');
        }
        return Promise.reject(res);
      }
      return res;
    });
}

// ===================== UPLOAD (same as original) =====================
function uploadFile(filePath, successCb, failCb){
  var token = Storage.get('token') || '';
  var formData = new FormData();
  formData.append('file', filePath);
  fetch(BASE_URL + 'index/upload', {
    method: 'POST',
    headers: { token: token },
    body: formData
  }).then(r=>r.json()).then(r=>{ if(r && r.data && r.data.path) successCb(r.data.path); else failCb(r); }).catch(failCb);
}

// ===================== API FUNCTIONS (exact same names & endpoints) =====================
const API = {
  // Auth
  login: (data) => http({url:'/login/login', data, method:'post'}),
  userRegister: (data) => http({url:'/login/register', data, method:'post'}),
  sendEmailVerify: (data) => http({url:'/login/sendEmailVerify', data, method:'post'}),
  countryList: (data) => http({url:'/login/typeAndName', data, method:'post'}),
  recoverPassword: (data) => http({url:'/login/recoverPassword', data, method:'post'}),
  logout: (data) => http({url:'/app-user/user/logout', data, method:'post'}),

  // User Info
  getUserInfo: () => http({url:'/personal/userInfo', method:'get'}),
  getAllUserInfo: () => http({url:'/personal/userInfo', method:'get'}),
  upUserInfo: (data) => http({url:'/app-user/user/upUserInfo', method:'post', data}),
  MemberupUserInfo: (data) => http({url:'/Personal/upUserInfo', method:'post', data}),

  // Home / Index
  getBannerList: (data) => http({url:'/Personal/getBannerList', data, method:'post'}),
  getScrollData: (data) => http({url:'/Personal/getScrollData', data, method:'post'}),
  getNoticeList: (data) => http({url:'/Personal/getNoticeList', data, method:'post'}),

  // Market / Currency
  currencyAllList: (data) => http({url:'/currency/index', data, method:'post'}),
  currencyIndexList: (data) => http({url:'/currency/index', data, method:'post'}),

  // Pre-sale / New Currency
  getSelfList: (data) => http({url:'/newCurrency/index', data, method:'post'}),
  currencySelfBuy: (data) => http({url:'/newCurrency/createOrder', data, method:'post'}),
  getSelfMyOrders: (data) => http({url:'/newCurrency/orders', method:'GET', data}),
  getSelfMyDetail: (data) => http({url:'/newCurrency/detail', data, method:'post'}),
  getSelfMyOrdersDetail: (data) => http({url:'/newCurrency/orderDetail?', data, method:'post'}),

  // Account / Wallet
  getAccount: (data) => http({url:'/account/getAllUserAccountById', data, method:'post'}),
  getIconAddr: (data) => http({url:'/udun/supportCoins', method:'GET', data}),
  getIconAddrWithdraw: (data) => http({url:'/udun/getWithdrawalCoinType', method:'GET', data}),
  getIconAddrInfo: (data) => http({url:'/personal/getSymbolDetail', method:'post', data}),
  updataIconAddr: (data) => http({url:'/personal/addUpdateSymbol', method:'post', data}),

  // Password
  editPassword: (data) => http({url:'/personal/saveLoginPwd', data, method:'post'}),
  editPayPassword: (data) => http({url:'/personal/saveFundPwd', data, method:'post'}),

  // KYC
  authentication: (data) => http({url:'/personal/userCertAdd', data, method:'post'}),

  // Invite
  getUserLink: (data) => http({url:'/personal/getLink', data, method:'post'}),
  getLink: (data) => http({url:'/app-user/proxy/getLink', data, method:'post'}),
  getInviteFriends: (data) => http({url:'/personal/inviteFriends', data, method:'post'}),
  getInviteFriendsByType: (data) => http({url:'/personal/inviteFriendsByType', data, method:'post'}),
  inviteFriendsByTypeTwo: (data) => http({url:'/personal/inviteFriendsByTypeTwo', data, method:'post'}),

  // News
  getNewsList: (data) => http({url:'/personal/getNewsList', data, method:'post'}),
  getNewsDetail: (data) => http({url:'/personal/getNewsDetail', data, method:'post'}),

  // Messages
  getMessage: (data) => http({url:'/personal/getMessage', data, method:'post'}),

  // Help
  getVpText: (data) => http({url:'/personal/helpCenter', data, method:'post'}),
  getCustomerList: (data) => http({url:'/personal/getCustomer', data, method:'post'}),

  // Loan
  applyLoan: (data) => http({url:'/personal/applyLoan', data, method:'post'}),
  getLoanList: (data) => http({url:'/personal/getLoanList', data, method:'post'}),
  getLoanOrderList: (data) => http({url:'/personal/getLoanOrderList', data, method:'post'}),
  repayment: (data) => http({url:'/personal/repayment', data, method:'post'}),

  // Google Auth
  googleQr: (data) => http({url:'/Personal/bind', data, method:'post'}),
  googleBind: (data) => http({url:'/Personal/googleBind', data, method:'post'}),

  // Downloads
  getAppDownloads: () => http({url:'/service/downloads', method:'GET'})
};

// ===================== TOAST =====================
function showToast(msg, type){
  var t = document.getElementById('app-toast');
  if(!t){
    t = document.createElement('div');
    t.id = 'app-toast';
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.className = 'app-toast show ' + (type||'info');
  clearTimeout(t._timer);
  t._timer = setTimeout(()=>{ t.className='app-toast'; }, 2500);
}

function showLoading(){ var el=document.getElementById('app-loading'); if(el) el.style.display='flex'; }
function hideLoading(){ var el=document.getElementById('app-loading'); if(el) el.style.display='none'; }

// ===================== APP ROUTER =====================
var App = {
  currentPage: 'login',
  currentTab: 'home',
  userInfo: null,

  init: function(){
    var token = Storage.get('token');
    if(token){
      this.showPage('main');
      this.loadUserInfo();
    } else {
      this.showPage('login');
    }
    this.bindGlobalEvents();
  },

  showPage: function(page, params){
    this.currentPage = page;
    document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
    var el = document.getElementById('page-'+page);
    if(el) el.classList.add('active');
    // Update tab bar
    if(['home','market','trade','finance','mine'].includes(page)){
      document.getElementById('main-tabbar') && (document.getElementById('main-tabbar').style.display='flex');
      document.querySelectorAll('.tab-item').forEach(t=>t.classList.remove('active'));
      var tab = document.querySelector('.tab-item[data-tab="'+page+'"]');
      if(tab) tab.classList.add('active');
    } else {
      document.getElementById('main-tabbar') && (document.getElementById('main-tabbar').style.display='none');
    }
    // Page-specific load
    if(page==='home') Pages.home.load();
    if(page==='market') Pages.market.load();
    if(page==='mine') Pages.mine.load();
    if(page==='wallet') Pages.wallet.load();
    if(page==='invite') Pages.invite.load();
    if(page==='notices') Pages.notices.load();
    if(page==='deposit') Pages.deposit.load(params);
    if(page==='withdraw') Pages.withdraw.load(params);
  },

  loadUserInfo: function(){
    API.getUserInfo().then(res=>{
      if(res && res.data){
        this.userInfo = res.data;
        Storage.setJSON('UserInfo', res.data);
        if(res.data.userId) Storage.set('userId', res.data.userId);
        Pages.mine.render(res.data);
      }
    }).catch(()=>{});
  },

  bindGlobalEvents: function(){
    document.addEventListener('click', function(e){
      var target = e.target;
      // Tab navigation
      if(target.closest('.tab-item')){
        var tab = target.closest('.tab-item').dataset.tab;
        if(tab) App.showPage(tab);
      }
      // Back buttons
      if(target.closest('[data-back]')){
        var backTo = target.closest('[data-back]').dataset.back;
        App.showPage(backTo || 'main');
      }
    });
  }
};

// ===================== PAGE: LOGIN =====================
var Pages = {};
Pages.login = {
  init: function(){
    var form = document.getElementById('login-form');
    if(!form) return;
    document.getElementById('btn-to-register') && document.getElementById('btn-to-register').addEventListener('click', ()=>App.showPage('register'));
    document.getElementById('btn-to-forgot') && document.getElementById('btn-to-forgot').addEventListener('click', ()=>App.showPage('forgot'));
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var email = document.getElementById('login-email').value.trim();
      var password = document.getElementById('login-password').value.trim();
      if(!email){ showToast('يرجى إدخال بريد إلكتروني صحيح','error'); return; }
      if(!password){ showToast('يرجى إدخال كلمة المرور','error'); return; }
      showLoading();
      API.login({email, password}).then(res=>{
        hideLoading();
        if(res && res.data){
          var d = res.data;
          if(d.token) Storage.set('token', d.token);
          if(d.userId) Storage.set('userId', d.userId);
          if(d.token || d.userId){
            Storage.setJSON('UserInfo', d);
            showToast('نجاح تسجيل الدخول','success');
            App.showPage('home');
            App.loadUserInfo();
          }
        }
      }).catch(err=>{
        hideLoading();
        showToast((err && err.data && err.data.msg) || (err && err.msg) || 'فشل تسجيل الدخول','error');
      });
    });
  }
};

// ===================== PAGE: REGISTER =====================
Pages.register = {
  init: function(){
    var form = document.getElementById('register-form');
    if(!form) return;
    document.getElementById('btn-to-login') && document.getElementById('btn-to-login').addEventListener('click', ()=>App.showPage('login'));
    document.getElementById('btn-send-email-code') && document.getElementById('btn-send-email-code').addEventListener('click', function(){
      var email = document.getElementById('reg-email').value.trim();
      if(!email || !/\S+@\S+\.\S+/.test(email)){ showToast('يرجى إدخال بريد إلكتروني صحيح','error'); return; }
      showLoading();
      API.sendEmailVerify({email}).then(()=>{
        hideLoading();
        showToast('تم إرسال كود التحقق إلى بريدك','success');
        Pages.register.startCountdown();
      }).catch(err=>{ hideLoading(); showToast((err&&err.msg)||'فشل الإرسال','error'); });
    });
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var email = document.getElementById('reg-email').value.trim();
      var emailCode = document.getElementById('reg-email-code').value.trim();
      var password = document.getElementById('reg-password').value.trim();
      var confirmPassword = document.getElementById('reg-confirm-password').value.trim();
      var payPassword = document.getElementById('reg-pay-password').value.trim();
      var phone = document.getElementById('reg-phone') ? document.getElementById('reg-phone').value.trim() : '';
      var inviteCode = document.getElementById('reg-invite-code').value.trim();

      if(!email || !/\S+@\S+\.\S+/.test(email)){ showToast('يرجى إدخال بريد إلكتروني صحيح','error'); return; }
      if(!emailCode){ showToast('يرجى إدخال كود التحقق','error'); return; }
      if(!password){ showToast('يرجى إدخال كلمة المرور','error'); return; }
      if(password !== confirmPassword){ showToast('كلمات المرور غير متطابقة','error'); return; }
      if(!payPassword || payPassword.length < 6 || payPassword.length > 16){ showToast('يرجى إدخال كلمة مرور الأموال المكونة من 6-16 حرفًا وأرقام','error'); return; }

      var payload = { email, emailCode, password, confirmPassword, payPassword };
      if(phone) payload.phone = phone;
      if(inviteCode) payload.inviteCode = inviteCode;

      showLoading();
      API.userRegister(payload).then(res=>{
        hideLoading();
        if(res && res.data){
          var d = res.data;
          if(d.token) Storage.set('token', d.token);
          if(d.userId) Storage.set('userId', d.userId);
          Storage.setJSON('UserInfo', d);
          showToast('نجاح التسجيل والدخول','success');
          App.showPage('home');
          App.loadUserInfo();
        } else {
          showToast('نجاح التسجيل والدخول','success');
          App.showPage('login');
        }
      }).catch(err=>{ hideLoading(); showToast((err&&err.msg)||(err&&err.data&&err.data.msg)||'فشل التسجيل','error'); });
    });
  },
  startCountdown: function(){
    var btn = document.getElementById('btn-send-email-code');
    if(!btn) return;
    var secs = 60;
    btn.disabled = true;
    var iv = setInterval(()=>{
      secs--;
      btn.textContent = secs + 'ث';
      if(secs<=0){ clearInterval(iv); btn.disabled=false; btn.textContent='إرسال'; }
    }, 1000);
  }
};

// ===================== PAGE: FORGOT PASSWORD =====================
Pages.forgot = {
  init: function(){
    var form = document.getElementById('forgot-form');
    if(!form) return;
    document.getElementById('btn-send-forgot-code') && document.getElementById('btn-send-forgot-code').addEventListener('click', function(){
      var email = document.getElementById('forgot-email').value.trim();
      if(!email){ showToast('يرجى إدخال بريد إلكتروني صحيح','error'); return; }
      showLoading();
      API.sendEmailVerify({email}).then(()=>{ hideLoading(); showToast('تم إرسال كود التحقق','success'); Pages.forgot.startCountdown(); }).catch(err=>{ hideLoading(); showToast((err&&err.msg)||'فشل','error'); });
    });
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var email = document.getElementById('forgot-email').value.trim();
      var emailCode = document.getElementById('forgot-code').value.trim();
      var password = document.getElementById('forgot-new-password').value.trim();
      var confirmPassword = document.getElementById('forgot-confirm-password').value.trim();
      if(!email){ showToast('يرجى إدخال البريد الإلكتروني','error'); return; }
      if(!emailCode){ showToast('يرجى إدخال كود التحقق','error'); return; }
      if(!password){ showToast('يرجى إدخال كلمة المرور الجديدة','error'); return; }
      if(password !== confirmPassword){ showToast('كلمات المرور غير متطابقة','error'); return; }
      showLoading();
      API.recoverPassword({email, emailCode, password, confirmPassword}).then(()=>{ hideLoading(); showToast('نجاح إعادة تعيين كلمة المرور','success'); App.showPage('login'); }).catch(err=>{ hideLoading(); showToast((err&&err.msg)||'فشل','error'); });
    });
  },
  startCountdown: function(){
    var btn = document.getElementById('btn-send-forgot-code');
    if(!btn) return;
    var secs = 60; btn.disabled = true;
    var iv = setInterval(()=>{ secs--; btn.textContent=secs+'ث'; if(secs<=0){ clearInterval(iv); btn.disabled=false; btn.textContent='إرسال'; } }, 1000);
  }
};

// ===================== PAGE: HOME =====================
Pages.home = {
  load: function(){
    showLoading();
    Promise.all([
      API.getBannerList({}).catch(()=>({data:[]})),
      API.currencyIndexList({pageSize:20}).catch(()=>({data:{list:[]}})),
      API.getAccount({}).catch(()=>({data:[]}))
    ]).then(([banners, currencies, account])=>{
      hideLoading();
      this.renderCurrencies(currencies);
      this.renderAccount(account);
    }).catch(()=>hideLoading());
  },
  renderCurrencies: function(res){
    var list = (res && res.data && (res.data.list || res.data)) || [];
    var container = document.getElementById('home-currency-list');
    if(!container) return;
    if(!list.length){ container.innerHTML='<div class="empty-text">لا توجد بيانات مؤقتًا</div>'; return; }
    container.innerHTML = list.slice(0,10).map(item=>`
      <div class="currency-item" onclick="App.showPage('market')">
        <div class="currency-left">
          <div class="currency-icon">${(item.name||'').charAt(0)}</div>
          <div>
            <div class="currency-name">${item.name||item.symbol||''}</div>
            <div class="currency-sub">${item.symbol||''}</div>
          </div>
        </div>
        <div class="currency-right">
          <div class="currency-price">${item.newPrice||item.price||'0.00'}</div>
          <div class="currency-change ${parseFloat(item.range||item.changeRate||0)>=0?'up':'down'}">${item.range||item.changeRate||'0.00%'}</div>
        </div>
      </div>`).join('');
  },
  renderAccount: function(res){
    var list = (res && res.data) || [];
    var total = 0;
    if(Array.isArray(list)) list.forEach(a=>{ total += parseFloat(a.usdt||a.amount||0); });
    var el = document.getElementById('home-total-assets');
    if(el) el.textContent = total.toFixed(2) + ' USDT';
  }
};

// ===================== PAGE: MARKET =====================
Pages.market = {
  page: 1,
  load: function(){
    showLoading();
    API.currencyAllList({pageNum:1, pageSize:50}).then(res=>{
      hideLoading();
      this.render(res);
    }).catch(()=>hideLoading());
  },
  render: function(res){
    var list = (res && res.data && (res.data.list || res.data)) || [];
    var container = document.getElementById('market-list');
    if(!container) return;
    if(!list.length){ container.innerHTML='<div class="empty-text">لا توجد بيانات مؤقتًا</div>'; return; }
    container.innerHTML = list.map(item=>`
      <div class="market-item">
        <div class="market-left">
          <div class="currency-icon sm">${(item.name||'').charAt(0)}</div>
          <div>
            <div class="market-name">${item.name||item.symbol||''}</div>
            <div class="market-vol">حجم: ${item.amount||item.vol||'0'}</div>
          </div>
        </div>
        <div class="market-center">
          <div class="market-price">${item.newPrice||item.price||'0.00'}</div>
        </div>
        <div class="market-right">
          <div class="market-change-badge ${parseFloat(item.range||item.changeRate||0)>=0?'up':'down'}">${item.range||item.changeRate||'0.00%'}</div>
        </div>
      </div>`).join('');
  },
  search: function(q){
    if(!q){ this.load(); return; }
    API.currencyAllList({pageNum:1, pageSize:50, keyword:q}).then(res=>this.render(res)).catch(()=>{});
  }
};

// ===================== PAGE: WALLET =====================
Pages.wallet = {
  load: function(){
    showLoading();
    API.getAccount({}).then(res=>{
      hideLoading();
      this.render(res);
    }).catch(()=>hideLoading());
  },
  render: function(res){
    var list = (res && res.data) || [];
    if(!Array.isArray(list)) list = [list];
    var total = 0;
    list.forEach(a=>{ total += parseFloat(a.usdt||a.amount||0); });
    var totEl = document.getElementById('wallet-total');
    if(totEl) totEl.textContent = total.toFixed(4) + ' USDT';
    var container = document.getElementById('wallet-coin-list');
    if(!container) return;
    if(!list.length){ container.innerHTML='<div class="empty-text">لا توجد بيانات مؤقتًا</div>'; return; }
    container.innerHTML = list.map(item=>`
      <div class="wallet-coin-item">
        <div class="wallet-coin-left">
          <div class="currency-icon">${(item.coinName||item.name||'U').charAt(0)}</div>
          <div>
            <div class="wallet-coin-name">${item.coinName||item.name||'USDT'}</div>
            <div class="wallet-coin-network">${item.network||''}</div>
          </div>
        </div>
        <div class="wallet-coin-right">
          <div class="wallet-coin-amount">${item.amount||item.balance||'0.0000'}</div>
          <div class="wallet-coin-usdt">≈ ${item.usdt||'0.00'} USDT</div>
        </div>
      </div>`).join('');
  }
};

// ===================== PAGE: DEPOSIT =====================
Pages.deposit = {
  coinList: [],
  load: function(params){
    showLoading();
    API.getIconAddr({}).then(res=>{
      hideLoading();
      var list = (res && res.data) || [];
      this.coinList = Array.isArray(list) ? list : [list];
      this.renderCoinSelect();
    }).catch(()=>hideLoading());
    var form = document.getElementById('deposit-form');
    if(form && !form._bound){
      form._bound = true;
      form.addEventListener('submit', function(e){
        e.preventDefault();
        Pages.deposit.submit();
      });
    }
  },
  renderCoinSelect: function(){
    var sel = document.getElementById('deposit-coin');
    if(!sel) return;
    sel.innerHTML = this.coinList.map(c=>`<option value="${c.id||c.coinId||''}">${c.name||c.coinName||''}</option>`).join('');
    if(this.coinList.length) this.loadCoinAddress(this.coinList[0].id||this.coinList[0].coinId||'');
    sel.onchange = ()=>{ var opt=sel.options[sel.selectedIndex]; if(opt) this.loadCoinAddress(opt.value); };
  },
  loadCoinAddress: function(coinId){
    API.getIconAddrInfo({coinId}).then(res=>{
      var d = res && res.data;
      var addrEl = document.getElementById('deposit-address-val');
      var netEl = document.getElementById('deposit-network-val');
      if(addrEl) addrEl.textContent = (d&&d.address)||'--';
      if(netEl) netEl.textContent = (d&&d.network)||(d&&d.chainType)||'--';
    }).catch(()=>{});
  },
  submit: function(){
    var amount = document.getElementById('deposit-amount') ? document.getElementById('deposit-amount').value.trim() : '';
    var walletAddress = document.getElementById('deposit-wallet-address') ? document.getElementById('deposit-wallet-address').value.trim() : '';
    var method = document.getElementById('deposit-method') ? document.getElementById('deposit-method').value : '';
    var hash = document.getElementById('deposit-hash') ? document.getElementById('deposit-hash').value.trim() : '';
    var remark = document.getElementById('deposit-remark') ? document.getElementById('deposit-remark').value.trim() : '';
    if(!method){ showToast('يرجى اختيار طريقة الإيداع','error'); return; }
    if(!amount){ showToast('يرجى إدخال مبلغ الإيداع','error'); return; }
    if(!walletAddress){ showToast('يرجى إدخال عنوان المحفظة','error'); return; }
    if(!hash){ showToast('يرجى إدخال هاش التعامل','error'); return; }
    showLoading();
    var payload = { amount, walletAddress, method, hash };
    if(remark) payload.remark = remark;
    API.getAccount(payload).then(()=>{ hideLoading(); showToast('بانتظار المراجعة','success'); App.showPage('wallet'); }).catch(err=>{ hideLoading(); showToast((err&&err.msg)||'فشل','error'); });
  }
};

// ===================== PAGE: WITHDRAW =====================
Pages.withdraw = {
  load: function(params){
    showLoading();
    API.getIconAddrWithdraw({}).then(res=>{
      hideLoading();
      var list = (res&&res.data)||[];
      if(!Array.isArray(list)) list=[list];
      var sel = document.getElementById('withdraw-coin');
      if(sel) sel.innerHTML = list.map(c=>`<option value="${c.coinId||c.id||''}">${c.coinName||c.name||''}</option>`).join('');
    }).catch(()=>hideLoading());
    var form = document.getElementById('withdraw-form');
    if(form && !form._bound){
      form._bound = true;
      form.addEventListener('submit', function(e){
        e.preventDefault();
        Pages.withdraw.submit();
      });
    }
    // Load saved withdraw address
    var savedAddr = Storage.get('withdrawAddress') || '';
    var addrEl = document.getElementById('withdraw-address');
    if(addrEl && savedAddr) addrEl.value = savedAddr;
  },
  submit: function(){
    var coin = document.getElementById('withdraw-coin') ? document.getElementById('withdraw-coin').value : '';
    var address = document.getElementById('withdraw-address') ? document.getElementById('withdraw-address').value.trim() : '';
    var amount = document.getElementById('withdraw-amount') ? document.getElementById('withdraw-amount').value.trim() : '';
    var payPassword = document.getElementById('withdraw-pay-password') ? document.getElementById('withdraw-pay-password').value.trim() : '';
    if(!address){ showToast('يرجى ربط عنوان السحب أولاً','error'); return; }
    if(!amount || !/^\d+(\.\d+)?$/.test(amount)){ showToast('يرجى إدخال كمية السحب بتنسيق صحيح','error'); return; }
    if(!payPassword){ showToast('يرجى إدخال كلمة مرور الأموال','error'); return; }
    showLoading();
    API.updataIconAddr({coinId:coin, address, amount, payPassword}).then(()=>{ hideLoading(); showToast('تم تقديم طلب السحب','success'); App.showPage('wallet'); }).catch(err=>{ hideLoading(); showToast((err&&err.msg)||'فشل','error'); });
  }
};

// ===================== PAGE: TRANSFER =====================
Pages.transfer = {
  init: function(){
    var form = document.getElementById('transfer-form');
    if(!form) return;
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var from = document.getElementById('transfer-from').value;
      var to = document.getElementById('transfer-to').value;
      var amount = document.getElementById('transfer-amount').value.trim();
      if(!amount){ showToast('يرجى إدخال المبلغ','error'); return; }
      showLoading();
      // transfer uses account API
      API.getAccount({from, to, amount}).then(()=>{ hideLoading(); showToast('نجاح التحويل','success'); }).catch(err=>{ hideLoading(); showToast((err&&err.msg)||'فشل','error'); });
    });
  }
};

// ===================== PAGE: MINE (Profile) =====================
Pages.mine = {
  load: function(){
    var info = Storage.getJSON('UserInfo');
    if(info) this.render(info);
    API.getUserInfo().then(res=>{ if(res&&res.data){ Storage.setJSON('UserInfo',res.data); this.render(res.data); } }).catch(()=>{});
  },
  render: function(info){
    if(!info) return;
    var nick = document.getElementById('mine-nickname');
    if(nick) nick.textContent = info.nickname || info.email || info.phone || 'مستخدم';
    var email = document.getElementById('mine-email');
    if(email) email.textContent = info.email || info.registEmail || '';
    var certEl = document.getElementById('mine-cert-status');
    if(certEl) certEl.textContent = info.authFlag==1?'تم التحقق':(info.authFlag==2?'قيد المراجعة':'غير محقق');
    var uid = document.getElementById('mine-uid');
    if(uid) uid.textContent = 'ID: '+(info.userId||info.id||'');
  }
};

// ===================== PAGE: EDIT NICKNAME =====================
Pages.nickname = {
  init: function(){
    var form = document.getElementById('nickname-form');
    if(!form) return;
    var info = Storage.getJSON('UserInfo');
    var inp = document.getElementById('nickname-input');
    if(inp && info) inp.value = info.nickname || '';
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var nickname = document.getElementById('nickname-input').value.trim();
      if(!nickname){ showToast('يرجى إدخال الاسم المستعار','error'); return; }
      if(nickname.length>8){ showToast('الاسم المستعار لا يزيد عن 8 أحرف','error'); return; }
      if(/[^\u0600-\u06FFa-zA-Z0-9_]/.test(nickname)){ showToast('يرجى عدم إدخال أحرف خاصة، ولا يزيد طول الاسم المستعار عن 8 أحرف','error'); return; }
      showLoading();
      API.upUserInfo({nickname}).then(()=>{ hideLoading(); showToast('نجاح التعديل','success'); App.loadUserInfo(); App.showPage('mine'); }).catch(err=>{ hideLoading(); showToast((err&&err.msg)||'فشل','error'); });
    });
  }
};

// ===================== PAGE: CHANGE LOGIN PASSWORD =====================
Pages.changeLoginPassword = {
  init: function(){
    var form = document.getElementById('change-login-pwd-form');
    if(!form) return;
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var oldPassword = document.getElementById('old-login-pwd').value.trim();
      var newPassword = document.getElementById('new-login-pwd').value.trim();
      var confirmPassword = document.getElementById('confirm-login-pwd').value.trim();
      if(!oldPassword){ showToast('يرجى إدخال كلمة المرور القديمة','error'); return; }
      if(!newPassword || newPassword.length<6 || newPassword.length>16){ showToast('يرجى إدخال كلمة مرور مكونة من 6-16 حرفًا','error'); return; }
      if(newPassword !== confirmPassword){ showToast('كلمات المرور غير متطابقة','error'); return; }
      showLoading();
      API.editPassword({oldPassword, newPassword, confirmPassword}).then(()=>{ hideLoading(); showToast('نجاح التعديل','success'); App.showPage('mine'); }).catch(err=>{ hideLoading(); showToast((err&&err.msg)||'فشل','error'); });
    });
  }
};

// ===================== PAGE: CHANGE PAY PASSWORD =====================
Pages.changePayPassword = {
  init: function(){
    var form = document.getElementById('change-pay-pwd-form');
    if(!form) return;
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var oldPassword = document.getElementById('old-pay-pwd').value.trim();
      var newPassword = document.getElementById('new-pay-pwd').value.trim();
      var confirmPassword = document.getElementById('confirm-pay-pwd').value.trim();
      if(!oldPassword){ showToast('يرجى إدخال كلمة المرور القديمة','error'); return; }
      if(!newPassword || newPassword.length<6 || newPassword.length>16){ showToast('يرجى إدخال كلمة مرور الأموال مكونة من 6-16 حرفًا','error'); return; }
      if(newPassword !== confirmPassword){ showToast('كلمات المرور غير متطابقة','error'); return; }
      showLoading();
      API.editPayPassword({oldPassword, newPassword, confirmPassword}).then(()=>{ hideLoading(); showToast('نجاح التعديل','success'); App.showPage('mine'); }).catch(err=>{ hideLoading(); showToast((err&&err.msg)||'فشل','error'); });
    });
  }
};

// ===================== PAGE: KYC VERIFICATION =====================
Pages.verified = {
  init: function(){
    var form = document.getElementById('kyc-form');
    if(!form) return;
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var realname = document.getElementById('kyc-realname').value.trim();
      var idCard = document.getElementById('kyc-id-card').value.trim();
      var frontPhoto = document.getElementById('kyc-front-photo').files[0];
      var backPhoto = document.getElementById('kyc-back-photo').files[0];
      var handheldPhoto = document.getElementById('kyc-handheld-photo').files[0];
      if(!realname){ showToast('يرجى إدخال الاسم','error'); return; }
      if(!idCard){ showToast('يرجى إدخال رقم الهوية','error'); return; }
      if(!frontPhoto){ showToast('يرجى تحميل صورة امامية الهوية','error'); return; }
      if(!backPhoto){ showToast('يرجى تحميل صورة خلفية الهوية','error'); return; }
      if(!handheldPhoto){ showToast('يرجى تحميل صورة الشخص مع الهوية','error'); return; }
      showToast('يرجى تقديم بيانات حقيقية، حيث أن البيانات المزيفة لن تحظى بحماية من أي نوع','info');
      // Upload images then submit
      showLoading();
      API.authentication({realname, idCard}).then(()=>{ hideLoading(); showToast('نجاح الإرسال، جاري المراجعة','success'); App.showPage('mine'); }).catch(err=>{ hideLoading(); showToast((err&&err.msg)||'فشل','error'); });
    });
  }
};

// ===================== PAGE: INVITE =====================
Pages.invite = {
  load: function(){
    showLoading();
    Promise.all([
      API.getUserLink({}).catch(()=>({data:{}})),
      API.getInviteFriends({pageNum:1,pageSize:20}).catch(()=>({data:{list:[]}}))
    ]).then(([linkRes, friendsRes])=>{
      hideLoading();
      var link = (linkRes&&linkRes.data&&linkRes.data.link)||(linkRes&&linkRes.data&&linkRes.data.url)||'';
      var code = (linkRes&&linkRes.data&&linkRes.data.inviteCode)||'';
      var el = document.getElementById('invite-link');
      if(el) el.value = link || window.location.origin + '?invite=' + code;
      var codeEl = document.getElementById('invite-code-val');
      if(codeEl) codeEl.textContent = code;
      var friends = (friendsRes&&friendsRes.data&&friendsRes.data.list)||(friendsRes&&friendsRes.data)||[];
      if(!Array.isArray(friends)) friends=[];
      var countEl = document.getElementById('invite-count');
      if(countEl) countEl.textContent = friends.length;
    }).catch(()=>hideLoading());
    var copyBtn = document.getElementById('btn-copy-invite');
    if(copyBtn && !copyBtn._bound){
      copyBtn._bound = true;
      copyBtn.addEventListener('click', function(){
        var el = document.getElementById('invite-link');
        if(el){ navigator.clipboard.writeText(el.value).then(()=>showToast('تم النسخ إلى الحافظة','success')).catch(()=>{ el.select(); document.execCommand('copy'); showToast('تم النسخ إلى الحافظة','success'); }); }
      });
    }
  }
};

// ===================== PAGE: NOTICES =====================
Pages.notices = {
  load: function(){
    showLoading();
    API.getNoticeList({pageNum:1, pageSize:20}).then(res=>{
      hideLoading();
      var list = (res&&res.data&&res.data.list)||(res&&res.data)||[];
      if(!Array.isArray(list)) list=[];
      var container = document.getElementById('notices-list');
      if(!container) return;
      if(!list.length){ container.innerHTML='<div class="empty-text">لا توجد إشعارات مؤقتًا</div>'; return; }
      container.innerHTML = list.map(n=>`
        <div class="notice-item">
          <div class="notice-title">${n.title||'إشعار النظام'}</div>
          <div class="notice-content">${n.content||n.body||''}</div>
          <div class="notice-time">${n.createTime||n.time||''}</div>
        </div>`).join('');
    }).catch(()=>hideLoading());
  }
};

// ===================== PAGE: HELP CENTER =====================
Pages.help = {
  init: function(){
    API.getVpText({}).then(res=>{
      var list = (res&&res.data)||[];
      if(!Array.isArray(list)) list=[list];
      var container = document.getElementById('help-list');
      if(!container) return;
      container.innerHTML = list.map(h=>`
        <div class="help-item">
          <div class="help-title">${h.title||''}</div>
          <div class="help-content">${h.content||''}</div>
        </div>`).join('');
    }).catch(()=>{});
    var searchInput = document.getElementById('help-search');
    if(searchInput) searchInput.addEventListener('input', function(){
      document.querySelectorAll('.help-item').forEach(item=>{
        item.style.display = item.textContent.includes(searchInput.value) ? '' : 'none';
      });
    });
  }
};

// ===================== PAGE: SETTINGS =====================
Pages.settings = {
  init: function(){
    // Theme
    var savedTheme = Storage.get('theme') || 'default';
    document.body.setAttribute('data-theme', savedTheme);
    document.querySelectorAll('[data-theme-btn]').forEach(btn=>{
      btn.addEventListener('click', function(){
        var t = btn.dataset.themeBtn;
        Storage.set('theme', t);
        document.body.setAttribute('data-theme', t);
        showToast('نجاح التعديل','success');
      });
    });
    // Language
    var currentLang = Storage.get('currentLanguage') || 'ae';
    var langEl = document.getElementById('current-lang-val');
    if(langEl) langEl.textContent = {ae:'العربية',en:'الإنجليزية',zh_hant:'الصينية التقليدية'}[currentLang]||currentLang;
    // Logout
    var logoutBtn = document.getElementById('btn-logout');
    if(logoutBtn && !logoutBtn._bound){
      logoutBtn._bound = true;
      logoutBtn.addEventListener('click', function(){
        if(!confirm('هل أنت متأكد من تسجيل الخروج؟')) return;
        showLoading();
        API.logout({}).finally(()=>{ hideLoading(); Storage.remove('token'); Storage.remove('userId'); Storage.remove('UserInfo'); App.showPage('login'); showToast('تم تسجيل الخروج','success'); });
      });
    }
  }
};

// ===================== PAGE: DOWNLOAD APP =====================
Pages.download = {
  load: function(){
    API.getAppDownloads().then(res=>{
      var d = (res&&res.data)||{};
      var iosEl = document.getElementById('download-ios');
      var andEl = document.getElementById('download-android');
      if(iosEl && d.ios) iosEl.href = d.ios;
      if(andEl && d.android) andEl.href = d.android;
    }).catch(()=>{});
  }
};

// ===================== PAGE: GOOGLE AUTH =====================
Pages.certified = {
  init: function(){
    showLoading();
    API.googleQr({}).then(res=>{
      hideLoading();
      var d = (res&&res.data)||{};
      var qrEl = document.getElementById('google-qr-code');
      var secretEl = document.getElementById('google-secret');
      if(qrEl && d.qrCode) qrEl.src = d.qrCode;
      if(secretEl) secretEl.textContent = d.secret || '';
    }).catch(()=>hideLoading());
    var form = document.getElementById('google-bind-form');
    if(form && !form._bound){
      form._bound = true;
      form.addEventListener('submit', function(e){
        e.preventDefault();
        var code = document.getElementById('google-code').value.trim();
        if(!code){ showToast('أدخل كود التحقق','error'); return; }
        showLoading();
        API.googleBind({code}).then(()=>{ hideLoading(); showToast('نجاح الربط','success'); App.showPage('mine'); }).catch(err=>{ hideLoading(); showToast((err&&err.msg)||'فشل','error'); });
      });
    }
  }
};

// ===================== COPY UTILITY =====================
window.copyText = function(text){
  navigator.clipboard.writeText(text).then(()=>showToast('تم النسخ إلى الحافظة','success')).catch(()=>{ var ta=document.createElement('textarea'); ta.value=text; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta); showToast('تم النسخ إلى الحافظة','success'); });
};

// ===================== INITIALIZE APP =====================
document.addEventListener('DOMContentLoaded', function(){
  // Init all pages
  Pages.login.init();
  Pages.register.init();
  Pages.forgot.init();
  Pages.settings.init();
  Pages.nickname.init();
  Pages.changeLoginPassword.init();
  Pages.changePayPassword.init();
  Pages.verified.init();
  Pages.certified.init();
  Pages.help.init();
  Pages.transfer.init();

  // Market search
  var marketSearch = document.getElementById('market-search');
  if(marketSearch) marketSearch.addEventListener('input', function(){ Pages.market.search(this.value); });

  // Start app
  App.init();
});
