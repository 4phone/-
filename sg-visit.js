/* 사거리인터넷 홈페이지 인입 기록 — 렌탈(rental.html)·사업장(boss.html) 페이지용 (12-24 · 12-29 화면 오류 자동 기록 추가)
   메인(index.html)과 같은 규칙: 이 창에서 처음 들어왔을 때 한 번, 어떤 경로로 왔는지 · 광고(구글·네이버)는 부정클릭 확인용 IP·기기 표시·7일 클릭 수
   기록을 못 보내도 페이지는 그대로 동작해요. 같은 탭에서 메인 → 렌탈로 옮겨 가면 다시 기록하지 않아요. */
(function () {
    if (window.__sgVisitDone) return; window.__sgVisitDone = 1;
    var IB_URL = '', waiting = [];
    var URL_OK = /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/;
    try {
        fetch('ADMIN-01/team.json', { cache: 'no-store', credentials: 'omit' })
            .then(function (r) { return r.ok ? r.json() : null; })
            .then(function (j) { var u = j && typeof j.url === 'string' ? j.url : ''; if (u && URL_OK.test(u)) { IB_URL = u; waiting.splice(0).forEach(send); } })
            .catch(function () { /* 주소를 못 읽으면 기록만 생략 */ });
    } catch (e) { /* 무시 */ }
    function send(ev) {
        var body = JSON.stringify(ev);
        try { fetch(IB_URL, { method: 'POST', mode: 'no-cors', keepalive: true, credentials: 'omit', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: body }).catch(function () { /* 무시 */ }); }
        catch (e) { try { if (navigator.sendBeacon) navigator.sendBeacon(IB_URL, new Blob([body], { type: 'text/plain;charset=utf-8' })); } catch (e2) { /* 무시 */ } }
    }
    function isMobile() { return /iPhone|iPad|iPod|Android/i.test(navigator.userAgent || '') || window.innerWidth <= 950; }
    (function () {   // 12-29 🐞 화면 오류 자동 기록 → 사거리온 🩺 오늘 점검 (오류 글·위치만 · 손님 정보 X · 한 번 열 때 최대 3가지 · 실패해도 화면 그대로)
        var seen = {}, cnt = 0;
        function rep(m, at) {
            try {
                m = String(m || '').slice(0, 200); at = String(at || '').slice(0, 160);
                if (!m || cnt >= 3 || /Script error|ResizeObserver|Failed to fetch|NetworkError|Load failed|extension:\/\//i.test(m + ' ' + at)) return;
                var k = m + '|' + at; if (seen[k]) return; seen[k] = 1; cnt++;
                var ev = { action: 'errRep', w: 'home', pg: String(location.pathname || '/').slice(0, 40), m: m, at: at, dev: isMobile() ? 'm' : 'pc', ua: String(navigator.userAgent || '').replace(/^Mozilla\/5\.0 /, '').slice(0, 60) };
                if (IB_URL) send(ev); else if (waiting.length < 20) waiting.push(ev);
            } catch (e) { /* 무시 */ }
        }
        window.addEventListener('error', function (e) { if (!e || !e.message) return; var f = String(e.filename || ''); if (f && f.indexOf(location.origin) !== 0) return; rep(e.message, f.split('/').pop() + ':' + (e.lineno || 0) + ':' + (e.colno || 0)); });
        window.addEventListener('unhandledrejection', function (e) { var r = e && e.reason; if (!r || !r.stack) return; rep('Promise: ' + (r.message || r), String(r.stack).split('\n')[1] || ''); });
    })();
        var SG_AD_DAYS = 7, SG_AD_WARN = 3;
        function sgAdList() { try { var l = JSON.parse(localStorage.getItem('sg_adc') || '[]'); return Array.isArray(l) ? l.filter(function (x) { return x && typeof x.t === 'number'; }) : []; } catch (e) { return []; } }
        function sgAdMark() {
            var q = {}, now = Date.now(), did = '';
            try { new URLSearchParams(location.search).forEach(function (v, k) { q[k.toLowerCase()] = String(v); }); } catch (e) { /* 무시 */ }
            var key = String(q.gclid || q.gbraid || q.wbraid || q.dclid || '').slice(0, 120);
            try { did = localStorage.getItem('sg_did') || ''; if (!/^[a-z0-9]{12}$/.test(did)) { did = ''; while (did.length < 12) did += Math.random().toString(36).slice(2); did = did.slice(0, 12); localStorage.setItem('sg_did', did); } } catch (e) { did = ''; }
            var list = sgAdList().filter(function (x) { return now - x.t < 30 * 86400000; });
            var fresh = key ? !list.some(function (x) { return x.k === key; }) : !list.some(function (x) { return !x.k && now - x.t < 10 * 60000; });   // 같은 광고 클릭(새로고침)은 한 번만
            if (fresh) list.push({ t: now, k: key });
            try { localStorage.setItem('sg_adc', JSON.stringify(list.slice(-40))); } catch (e) { /* 저장 못 해도 진행 */ }
            return { fresh: fresh, did: did, n: list.filter(function (x) { return now - x.t < SG_AD_DAYS * 86400000; }).length };
        }
        function sgAdSaveIp(ip) { try { var l = sgAdList(); if (l.length) { l[l.length - 1].ip = ip; localStorage.setItem('sg_adc', JSON.stringify(l.slice(-40))); } } catch (e) { /* 무시 */ } }
        function sgIp() {   // 접속 IP (공개 IP 확인 서비스 · 광고 방문 때만)
            if (!window.fetch) return Promise.resolve('');
            var ctl = window.AbortController ? new AbortController() : null, tm = setTimeout(function () { if (ctl) ctl.abort(); }, 2500);
            return fetch('https://api.ipify.org?format=json', { cache: 'no-store', credentials: 'omit', signal: ctl ? ctl.signal : undefined })
                .then(function (r) { return r.ok ? r.json() : null; })
                .then(function (j) { clearTimeout(tm); var ip = j && typeof j.ip === 'string' ? j.ip.trim() : ''; return /^[0-9a-fA-F.:]{3,45}$/.test(ip) ? ip : ''; })
                .catch(function () { clearTimeout(tm); return ''; });
        }
        function sgKw() {   // 11-20: 어떤 검색어로 들어왔는지 — 네이버 광고(n_query 검색어 · n_keyword 광고 키워드 · n_rank 순위) · 카카오 광고(DMSKW·DMKW) · utm_term · 검색 사이트가 알려 준 경우만
            var q = {}, clean = function (v) {   // 글자만 (번호처럼 보이는 긴 숫자는 지움 · 40자)
                return String(v == null ? '' : v).replace(/[\u0000-\u001f<>"'`]/g, ' ').replace(/\d[\d\s-]{6,}\d/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 40);
            };
            try { new URLSearchParams(location.search).forEach(function (v, k) { k = k.toLowerCase(); if (!(k in q)) q[k] = v; }); } catch (e) { /* 무시 */ }
            var kw = clean(q.n_query || q.dmskw || q.query || ''), ak = clean(q.n_keyword || q.dmkw || q.utm_term || q.keyword || ''), kr = /^\d{1,3}$/.test(q.n_rank || '') ? parseInt(q.n_rank, 10) : 0;
            if (!kw) { try { var rf = document.referrer ? new URL(document.referrer) : null; if (rf && rf.hostname !== location.hostname) { var sp = rf.searchParams; kw = clean(sp.get('query') || sp.get('q') || sp.get('wd') || ''); } } catch (e) { /* 무시 */ } }
            var o = {}; if (kw) o.kw = kw; if (ak && ak !== kw) o.ak = ak; if (kr > 0) o.kr = kr;
            return o;
        }
        function sourceOf() {
            var q = {}, ua = navigator.userAgent || '', host = '', out;
            try { new URLSearchParams(location.search).forEach(function (v, k) { k = k.toLowerCase(); q[k] = String(v).slice(0, k === 'napm' ? 300 : 40); }); } catch (e) { /* 무시 */ }
            try { host = document.referrer ? new URL(document.referrer).hostname.toLowerCase() : ''; } catch (e) { host = ''; }
            if (host && host === location.hostname.toLowerCase()) host = '';   // 우리 홈페이지 안에서 이동
            if (!host) { try { var r0 = sessionStorage.getItem('sg_ref0'); if (r0) { sessionStorage.removeItem('sg_ref0'); var h0 = new URL(r0).hostname.toLowerCase(); if (h0 !== location.hostname.toLowerCase()) host = h0; } } catch (e) { /* 무시 */ } }   // 12-24: 가전렌탈·정수기 바로가기(appliance·water)가 넘겨준 처음 들어온 곳
            var us = (q.utm_source || '').toLowerCase();
            var UTM = { naver: '네이버', naver_blog: '네이버 블로그', blog: '블로그', instagram: '인스타그램', ig: '인스타그램', facebook: '페이스북', fb: '페이스북', kakao: '카카오톡', kakaotalk: '카카오톡', daangn: '당근', karrot: '당근', youtube: '유튜브', google: '구글', band: '밴드' };
            var SRCQ = { insta: '인스타그램', ig: '인스타그램', instagram: '인스타그램', daangn: '당근', karrot: '당근', dg: '당근', blog: '네이버 블로그', nblog: '네이버 블로그', tistory: '티스토리', place: '네이버 지도·플레이스', kakao: '카카오톡 채널', band: '밴드', youtube: '유튜브', yt: '유튜브', facebook: '페이스북', fb: '페이스북', cafe: '네이버 카페', flyer: '광고·링크: 전단지', qr: '광고·링크: QR' };   // 12-30 ?src= 홍보 링크 표시
            var gad = q.gclid || q.gbraid || q.wbraid || q.gad_source || q.gad_campaignid || q.gclsrc || q.dclid || q.gad;   // 구글 광고를 누르고 들어오면 붙는 표시 (자동 태그)
            var um = (q.utm_medium || '').toLowerCase();
            if (gad) out = '구글 광고';   // 구글 광고 표시가 있으면 utm보다 먼저 (광고업체가 utm을 다르게 붙여도 구글 광고로)
            else if (/^(google|googleads|google_ads|adwords|gads|구글)$/.test(us) && /cpc|ppc|paid|ad|광고/.test(um)) out = '구글 광고';
            else if (q.n_media || q.n_query || q.n_keyword || q.n_ad || q.n_ad_group || q.n_rank || q.n_keyword_id || q.n_campaign_type || /(^|\|)tr=(sa|sa_[a-z]+)(\||$)/i.test(q.napm || '')) out = '네이버 광고';   // 12-24: 자동 추적URL을 안 켠 캠페인도 NaPm(tr=sa)이 붙으면 네이버 광고   // 11-20: 네이버 검색광고(파워링크)를 누르면 붙는 표시 · 12-24: utm보다 먼저 (캠페인에 utm을 붙여도 네이버 광고로)
            else if (/^(naver|네이버)$/.test(us) && /cpc|ppc|paid|ad|광고|powerlink|파워링크/.test(um)) out = '네이버 광고';   // 12-24: utm으로만 표시한 네이버 광고
            else if (us) out = '광고·링크: ' + (UTM[us] || q.utm_source);
            else if (q.src && SRCQ[String(q.src).toLowerCase().split(/[_\-.]/)[0]]) { var sq = String(q.src).toLowerCase(); out = SRCQ[sq.split(/[_\-.]/)[0]]; if (sq.indexOf('_') > 0 || sq.indexOf('-') > 0) q.utm_campaign = q.utm_campaign || sq.replace(/^[a-z]+[_\-.]/, ''); }   // 12-30: 우리 홍보 링크 표시 ?src=insta·daangn·blog… (앱 안 브라우저는 이전 사이트를 안 알려 줘서 '직접 방문'으로 잡히던 것)
            else if (q.dmskw || q.dmkw || q.dmcol || q.dmsk) out = '카카오 광고';   // 12-08: 카카오 검색광고(키워드광고)를 누르면 붙는 표시
            else if (q.srsltid) out = '구글 검색';   // 구글 검색 결과(쇼핑·업체 정보)에서 누르면 붙는 표시
            else if (host) {
                if (/(^|\.)search\.naver\.com$/.test(host)) out = '네이버 검색';
                else if (/(^|\.)blog\.naver\.com$/.test(host)) out = '네이버 블로그';
                else if (/(^|\.)cafe\.naver\.com$/.test(host)) out = '네이버 카페';
                else if (/(^|\.)(map|place|pcmap|m\.place|m\.map)\.naver\.com$|(^|\.)naver\.me$/.test(host)) out = '네이버 지도·플레이스';
                else if (/(^|\.)naver\.com$/.test(host)) out = '네이버';
                else if (/(^|\.)(googleadservices\.com|doubleclick\.net|googlesyndication\.com)$/.test(host)) out = '구글 광고';
                else if (/^com\.google\.android\.gm$|(^|\.)mail\.google\.com$/.test(host)) out = '구글 Gmail';
                else if (/^com\.google\.android\.(googlequicksearchbox|apps\.searchlite)/.test(host)) out = '구글 앱';
                else if (/(^|\.)google\.[a-z.]+$|^com\.google\./.test(host)) out = '구글 검색';
                else if (/(^|\.)daum\.net$/.test(host)) out = '다음 검색';
                else if (/(^|\.)kakao\.com$/.test(host)) out = '카카오';
                else if (/(^|\.)instagram\.com$/.test(host)) out = '인스타그램';
                else if (/(^|\.)(facebook\.com|fb\.com)$/.test(host)) out = '페이스북';
                else if (/(^|\.)(youtube\.com|youtu\.be)$/.test(host)) out = '유튜브';
                else if (/(^|\.)(daangn\.com|karrotmarket\.com)$/.test(host)) out = '당근';
                else if (/(^|\.)bing\.com$/.test(host)) out = '빙 검색';
                else if (/(^|\.)zum\.com$/.test(host)) out = '줌 검색';
                else if (/(^|\.)tistory\.com$/.test(host)) out = '티스토리';
                else if (/(^|\.)band\.us$/.test(host)) out = '밴드';
                else out = '기타 사이트';
            }
            else if (/\bGSA\//.test(ua)) out = '구글 앱';   // 아이폰·안드로이드 '구글' 앱 안에서 열었을 때 (이전 사이트를 안 알려줌)
            else if (/KAKAOTALK/i.test(ua)) out = '카카오톡';
            else if (/Instagram/i.test(ua)) out = '인스타그램 앱';
            else if (/NAVER\(inapp|NAVER/.test(ua)) out = '네이버 앱';
            else if (/FBAN|FBAV/.test(ua)) out = '페이스북 앱';
            else if (/DaumApps/i.test(ua)) out = '다음 앱';
            else if (/BAND\//.test(ua)) out = '밴드';
            else if (/daangn|karrot/i.test(ua)) out = '당근';
            else out = '직접 방문';
            if (out === '네이버 광고') {   // 12-31 (대표님: 파워링크 꺼 둔 날 '네이버 광고'가 올라옴): 네이버가 붙이는 NaPm의 ct = 광고를 누른 시각(36진수 ms) → 30분 넘게 지난 주소면 예전에 연 광고 화면을 다시 연 것(탭 복원·뒤로 가기·즐겨찾기·주소 복사) → 새 광고 클릭 아님
                var nct = /(?:^|\|)ct=([0-9a-z]{6,10})(?:\||$)/i.exec(q.napm || ''), cms = nct ? parseInt(nct[1], 36) : 0, age = cms ? Date.now() - cms : 0;
                if (cms > 1500000000000 && (age > 1800000 || age < -600000)) {
                    out = '예전 광고 주소';
                    q.utm_campaign = q.utm_campaign || ('네이버 광고 클릭 ' + (age < 0 ? '시각 다름' : age < 5400000 ? Math.round(age / 60000) + '분 전' : age < 172800000 ? Math.round(age / 3600000) + '시간 전' : Math.round(age / 86400000) + '일 전'));
                }
            }
            return { src: out, ref: host, us: q.utm_source || '', um: q.utm_medium || '', uc: q.utm_campaign || '' };
        }
        try {
            var bot = /bot|crawl|spider|slurp|yeti|daum(oa)?-?bot|headlesschrome|lighthouse|preview/i.test(navigator.userAgent || '');
            var first = true;
            try { first = sessionStorage.getItem('sg_visit') !== '1'; sessionStorage.setItem('sg_visit', '1'); } catch (e) { first = true; }
            var so = !bot ? sourceOf() : null, adv = so && (so.src === '구글 광고' || so.src === '네이버 광고') ? sgAdMark() : null;   // 12-21: 네이버 파워링크도 부정클릭 확인(IP·기기·7일 클릭 수)   // 광고로 들어왔으면 이 기기의 광고 클릭 기록 (같은 클릭 새로고침은 1번만)
            if (!bot && (first || (adv && adv.fresh))) {
                var keys = []; try { new URLSearchParams(location.search).forEach(function (v, k) { if (keys.indexOf(k) < 0 && /^[A-Za-z0-9_]{1,20}$/.test(k)) keys.push(k); }); } catch (e) { /* 무시 */ }
                var inFrame = false; try { inFrame = window.top !== window.self; } catch (e) { inFrame = true; }
                var vev = { action: 'visit', src: so.src, ref: so.ref, us: so.us, um: so.um, uc: so.uc, dev: isMobile() ? 'm' : 'pc', page: (String(location.pathname || '/') + (keys.length ? '?' + keys.join(',') : '') + (inFrame ? ' [frame]' : '')).slice(0, 80) };   // 들어온 주소의 표시 이름만 (값은 안 남김) → 광고 표시가 붙어 왔는지 확인용
                try { var kwo = sgKw(); if (kwo.kw) vev.kw = kwo.kw; if (kwo.ak) vev.ak = kwo.ak; if (kwo.kr) vev.kr = kwo.kr; } catch (e) { /* 무시 */ }
                var go = function () { if (IB_URL) send(vev); else if (waiting.length < 20) waiting.push(vev); };
                if (adv && adv.fresh) {   // 광고 방문: 부정클릭 확인용으로 IP · 기기 표시 · 최근 7일 광고 클릭 수를 같이 (2.5초 안에 IP를 못 받으면 없이)
                    vev.ad = 1; vev.adn = adv.n; if (adv.did) vev.did = adv.did;
                    sgIp().then(function (ip) { if (ip) { vev.ip = ip; sgAdSaveIp(ip); } go(); });
                } else go();
            }
        } catch (e) { /* 기록 실패는 고객 화면에 영향 없음 */ }
})();
