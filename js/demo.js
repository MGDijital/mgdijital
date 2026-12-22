/* MG Dijital — canli demo formu. Analitik olcumu js/mg-analytics-events.js icindedir. */
(()=>{'use strict';
    const form = document.getElementById('serviceForm');
    const printPreview = document.getElementById('printPreview');
    const successMessage = document.getElementById('successMsg');
    let printTimer;
    const today=new Date();const dateInput=document.querySelector('[name=tarih]');dateInput.defaultValue=dateInput.value=new Date(today.getTime()-today.getTimezoneOffset()*60000).toISOString().slice(0,10);document.getElementById('formNo').textContent='MG-'+today.getFullYear()+'-'+String(Math.floor(Math.random()*9000)+1000);
    const devices = document.getElementById('devices');
    const parts = document.getElementById('parts');
    const deviceFields = ['Cihaz tipi', 'Marka / model', 'Seri numarası', 'Çalışma değeri'];
    const partFields = ['Kullanım yeri', 'Ürün / model', 'Adet'];
    let rowId = 0;

    function addRow(container, rowClass, fields, values = []) {
        const row = document.createElement('div');
        row.className = rowClass;
        fields.forEach((field, index) => {
            const wrapper = document.createElement('div');
            wrapper.className = 'entry-field';
            const label = document.createElement('label');
            label.textContent = field;
            const input = document.createElement('input');
            input.id = 'demo-row-field-' + (++rowId);
            label.htmlFor = input.id;
            input.placeholder = field;
            input.defaultValue = values[index] ?? '';
            input.setAttribute('aria-label', field);
            wrapper.append(label, input);
            row.append(wrapper);
        });
        const remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'remove';
        remove.innerHTML = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>';
        remove.setAttribute('aria-label', 'Satırı sil');
        remove.dataset.mgEvent = 'mg_demo_action';
        remove.dataset.mgLabel = rowClass === 'device' ? 'demo_remove_device' : 'demo_remove_part';
        remove.dataset.mgPlacement = 'form';
        remove.addEventListener('click', () => row.remove());
        row.append(remove);
        container.append(row);
    }

    function restoreExampleRows() {
        devices.replaceChildren();
        parts.replaceChildren();
        addRow(devices, 'device', deviceFields, ['Ana cihaz / Pompa', 'Grundfos / CR 64', 'GP-2024-0184', '8 bar']);
        addRow(devices, 'device', deviceFields, ['Yedek ünite', 'Grundfos / CR 5', 'JP-2024-0091', '8.5 bar']);
        addRow(parts, 'part', partFields, ['Sızdırmazlık elemanı', 'Mekanik salmastra 32 mm', '1']);
    }

    restoreExampleRows();
    document.getElementById('addDevice').addEventListener('click', () => addRow(devices, 'device', deviceFields));
    document.getElementById('addPart').addEventListener('click', () => addRow(parts, 'part', partFields));
    const canvases={};function setup(canvas){const ctx=canvas.getContext('2d');canvases[canvas.id]={canvas,ctx,drawing:false,blank:true};const state=canvases[canvas.id];function resize(){
        const r=canvas.getBoundingClientRect(),dpr=window.devicePixelRatio||1;
        if(!r.width)return;
        const width=Math.round(r.width*dpr),height=Math.round(r.height*dpr);
        if(canvas.width===width&&canvas.height===height)return;
        // Copy synchronously so a delayed image load cannot restore a cleared signature.
        let saved=null;
        if(!state.blank){saved=document.createElement('canvas');saved.width=canvas.width;saved.height=canvas.height;saved.getContext('2d').drawImage(canvas,0,0)}
        canvas.width=width;canvas.height=height;state.drawing=false;
        ctx.setTransform(dpr,0,0,dpr,0,0);ctx.lineWidth=2.2;ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#173767';
        if(saved)ctx.drawImage(saved,0,0,r.width,r.height)
    }
        function point(event) {
            const rect = canvas.getBoundingClientRect();
            return { x: event.clientX - rect.left, y: event.clientY - rect.top };
        }
        canvas.addEventListener('pointerdown', (event) => {
            event.preventDefault();
            canvas.setPointerCapture(event.pointerId);
            state.drawing = true;
            const position = point(event);
            ctx.beginPath();
            ctx.moveTo(position.x, position.y);
        });
        canvas.addEventListener('pointermove', (event) => {
            if (!state.drawing) return;
            const position = point(event);
            ctx.lineTo(position.x, position.y);
            ctx.stroke();
                state.blank = false;
        });
        ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(event => {
            canvas.addEventListener(event, () => { state.drawing = false; });
        });
        new ResizeObserver(resize).observe(canvas);
        resize();
    }
    function clearSignature(state) {
        state.ctx.clearRect(0, 0, state.canvas.width, state.canvas.height);
        state.drawing = false;
        state.blank = true;
    }
    document.querySelectorAll('.sig-canvas').forEach(setup);
    document.querySelectorAll('[data-clear]').forEach(button => {
        button.addEventListener('click', () => clearSignature(canvases[button.dataset.clear]));
    });
    document.querySelector('[name=teknisyen]').addEventListener('input',e=>document.getElementById('techName').textContent=e.target.value||'Teknisyen');document.querySelector('[name=yetkili]').addEventListener('input',e=>document.getElementById('clientName').textContent=e.target.value||'Müşteri yetkilisi');
    function esc(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}function val(name){return document.querySelector(`[name="${name}"]`)?.value||'—'}function checks(name){return [...document.querySelectorAll(`[name="${name}"]:checked`)].map(x=>x.value).join(', ')||'—'}function field(k,v){return `<div class="print-field"><b>${esc(k)}</b>${esc(v)}</div>`}function rowsOf(container){return [...container.children].map(r=>[...r.querySelectorAll('input')].map(i=>i.value))}function table(list,headers){const rows=list.map(r=>`<tr>${r.map(c=>`<td>${esc(c||'—')}</td>`).join('')}</tr>`).join('');return `<table class="print-table"><thead><tr>${headers.map(h=>`<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows||`<tr><td colspan="${headers.length}">Kayıt yok</td></tr>`}</tbody></table>`}
    function sheet(d){return `<article class="print-sheet"><header class="print-head"><div><h1>${esc(d.title)}</h1><p>Bakım · Arıza · Onarım · Keşif</p></div><div class="print-brand"><img src="../img/logo.png" alt="MG Dijital Logo"><div>MG DİJİTAL<br><small>${esc(d.formNo)}</small></div></div></header>${d.tag?`<div class="demo-tag">${esc(d.tag)}</div>`:''}<section class="print-section"><h2>Servis ve müşteri bilgileri</h2><div class="print-grid">${field('Firma',d.firma)}${field('Servis tarihi',d.tarih)}${field('Servis adresi',d.adres)}${field('Telefon',d.telefon)}${field('Yetkili kişi',d.yetkili)}${field('Teknisyen',d.teknisyen)}${field('Hizmet türü',d.hizmet)}</div></section><section class="print-section"><h2>Ekipman ve sistem bilgileri</h2>${table(d.devices,['Cihaz tipi','Marka / model','Seri numarası','Çalışma değerleri'])}</section><section class="print-section"><h2>Kontroller ve yapılan işlemler</h2>${field('Kontrol listesi',d.kontrol)}<p class="print-notes">${esc(d.islem)}</p>${table(d.parts,['Kullanım yeri','Ürün / model','Adet'])}<div class="print-grid" style="margin-top:8px">${field('Ödeme / fatura',d.odeme)}${field('Sonraki bakım',d.sonraki)}</div></section><section class="print-section"><h2>Onay ve imzalar</h2><p>Yukarıda belirtilen servis işlemi tamamlanmış ve taraflarca kontrol edilmiştir.</p><div class="print-signatures"><div class="print-sign">${d.techSig}Teknisyen · ${esc(d.teknisyen)}</div><div class="print-sign">${d.clientSig}Müşteri yetkilisi · ${esc(d.yetkili)}</div></div></section></article>`}
    form.addEventListener('submit', (event) => {
        event.preventDefault();
        if (!form.reportValidity()) return;
        const signature = id => canvases[id].blank ? '' : `<img src="${canvases[id].canvas.toDataURL('image/png')}" alt="İmza">`;
        printPreview.innerHTML = sheet({title:'Bakım Servis Formu',formNo:document.getElementById('formNo').textContent,firma:val('firma'),tarih:val('tarih'),adres:val('adres'),telefon:val('telefon'),yetkili:val('yetkili'),teknisyen:val('teknisyen'),hizmet:checks('hizmet'),devices:rowsOf(devices),kontrol:checks('kontrol'),islem:val('islem'),parts:rowsOf(parts),odeme:val('odeme'),sonraki:val('sonraki'),techSig:signature('techSig'),clientSig:signature('clientSig')});
        successMessage.style.display = 'block';
        clearTimeout(printTimer);
        printTimer = setTimeout(() => window.print(), 180);
    });
    form.addEventListener('reset', () => {
        clearTimeout(printTimer);
        // The browser restores the form controls after firing the reset event.
        setTimeout(() => {
            restoreExampleRows();
            Object.values(canvases).forEach(clearSignature);
            printPreview.replaceChildren();
            successMessage.style.display = 'none';
            document.getElementById('techName').textContent = form.elements.teknisyen.value || 'Teknisyen';
            document.getElementById('clientName').textContent = form.elements.yetkili.value || 'Müşteri yetkilisi';
        }, 0);
    });
    /* Geçmiş kayıtlar (F30). Tüm kayıtlar uydurma örnek veridir; ağ isteği ve gerçek e-posta yoktur. */
    const historyRecords = [
        { no: 'MG-2026-4101', firma: 'Örnek Yangın Güvenlik Ltd.', tur: 'Yangın söndürme tüpü yıllık kontrolü', tarih: '2026-11-18', adres: 'Örnek Mah. Deneme Cad. No: 1, Örnek / İstanbul', telefon: '0000 000 00 01', hizmet: 'Periyodik bakım', teknisyen: 'Örnek Teknisyen',
          cihaz: [['Yangın söndürme tüpü', 'Örnek Marka / ÖM-6', 'ÖRN-0001 / ÖRN-0012', '12 tüp kontrol edildi'], ['Yangın söndürme tüpü', 'Örnek Marka / ÖM-6', 'ÖRN-0013 / ÖRN-0014', '2 tüp dolum yapıldı']],
          kontrol: 'Genel sistem çalıştırma testi, Basınç ve çalışma değerleri kontrolü', islem: '12 tüp kontrol edildi, 2 tüp dolum yapıldı, uygunluk etiketi iliştirildi.', parca: [['Dolum', 'Tüp dolumu', '2'], ['Etiket', 'Uygunluk etiketi', '12']], odeme: 'Faturalandırılacak' },
        { no: 'MG-2026-4102', firma: 'Deneme Klima Servis', tur: 'Klima periyodik bakım', tarih: '2026-11-24', adres: 'Örnek Sok. No: 2, Deneme / İstanbul', telefon: '0000 000 00 02', hizmet: 'Periyodik bakım', teknisyen: 'Örnek Teknisyen',
          cihaz: [['Klima iç ünite', 'Örnek Marka / ÖK-1', 'ÖRN-1001', 'Gaz basıncı normal'], ['Klima iç ünite', 'Örnek Marka / ÖK-1', 'ÖRN-1002', 'Gaz basıncı normal'], ['Klima iç ünite', 'Örnek Marka / ÖK-1', 'ÖRN-1003', 'Gaz basıncı normal']],
          kontrol: 'Genel sistem çalıştırma testi, Basınç ve çalışma değerleri kontrolü', islem: '3 iç ünitede filtre temizliği yapıldı, gaz basıncı normal bulundu.', parca: [], odeme: 'Faturalandırılacak' },
        { no: 'MG-2026-4103', firma: 'Kurgu Yapı Yönetimi', tur: 'Yangın alarm paneli bakımı', tarih: '2026-11-27', adres: 'Örnek Cad. No: 3, Kurgu / İstanbul', telefon: '0000 000 00 03', hizmet: 'Periyodik bakım', teknisyen: 'Örnek Teknisyen',
          cihaz: [['Yangın alarm paneli', 'Örnek Marka / ÖP-8', 'ÖRN-2001', 'Panel testi yapıldı'], ['Duman dedektörü', 'Örnek Marka / ÖD-2', 'ÖRN-2002 / ÖRN-2003', '2 dedektör değiştirildi']],
          kontrol: 'Genel sistem çalıştırma testi, Elektrik ve kontrol panosu testi', islem: 'Panel testi yapıldı, 2 dedektör değiştirildi.', parca: [['Dedektör', 'Duman dedektörü', '2']], odeme: 'Faturalandırılacak' },
        { no: 'MG-2026-4104', firma: 'Test Otel İşletmeleri', tur: 'Klima arıza ve onarım', tarih: '2026-12-03', adres: 'Örnek Bulv. No: 4, Test / İstanbul', telefon: '0000 000 00 04', hizmet: 'Arıza, Onarım', teknisyen: 'Örnek Teknisyen',
          cihaz: [['Klima dış ünite', 'Örnek Marka / ÖK-5', 'ÖRN-3001', 'Fan motoru değiştirildi']],
          kontrol: 'Genel sistem çalıştırma testi, Kaçak ve bağlantı kontrolü', islem: 'Fan motoru değiştirildi, sistem çalıştırılıp test edildi. İşlem garanti kapsamındadır.', parca: [['Dış ünite', 'Fan motoru', '1']], odeme: 'Garanti kapsamında' }
    ];
    const historyEmpty = 'Bu aramayla eşleşen firma bulunamadı. Firma adının bir bölümünü yazarak yeniden deneyin.';
    const historyView = document.getElementById('historyView');
    const historySearch = document.getElementById('history-search');
    const historyList = document.getElementById('history-list');
    const historyStatus = document.getElementById('history-status');
    const historyDetail = document.getElementById('history-detail');
    const historyDetailTitle = document.getElementById('history-detail-title');
    const historySummary = document.getElementById('history-summary');
    const historySuccess = document.getElementById('history-success');
    const viewNew = document.getElementById('viewNew');
    const viewHistory = document.getElementById('viewHistory');
    let selectedRecord = null;

    function formatDate(iso) { return iso.split('-').reverse().join('.'); }

    function showView(name) {
        const isHistory = name === 'history';
        form.hidden = isHistory;
        historyView.hidden = !isHistory;
        viewNew.setAttribute('aria-pressed', String(!isHistory));
        viewHistory.setAttribute('aria-pressed', String(isHistory));
        if (isHistory && !historyList.children.length) renderHistoryList();
    }

    function renderHistoryList() {
        const query = historySearch.value.trim().toLocaleLowerCase('tr');
        const matches = historyRecords.filter(r => (r.firma + ' ' + r.tur).toLocaleLowerCase('tr').includes(query));
        historyList.replaceChildren();
        matches.forEach(record => {
            const item = document.createElement('li');
            item.className = 'history-row';
            if (record === selectedRecord) item.setAttribute('aria-current', 'true');
            const text = document.createElement('div');
            const name = document.createElement('strong');
            name.textContent = record.firma;
            const info = document.createElement('span');
            info.textContent = record.tur + ' · ' + formatDate(record.tarih);
            text.append(name, info);
            const open = document.createElement('button');
            open.type = 'button';
            open.className = 'btn secondary';
            open.textContent = 'Aç';
            open.setAttribute('aria-label', record.firma + ' kaydını aç');
            open.dataset.mgEvent = 'mg_demo_action';
            open.dataset.mgLabel = 'demo_history_open';
            open.dataset.mgPlacement = 'demo';
            open.addEventListener('click', () => openRecord(record));
            item.append(text, open);
            historyList.append(item);
        });
        historyStatus.textContent = matches.length ? matches.length + ' kayıt' : historyEmpty;
    }

    function openRecord(record) {
        selectedRecord = record;
        renderHistoryList();
        historyDetailTitle.textContent = record.firma + ' · ' + formatDate(record.tarih);
        historySummary.replaceChildren();
        [['Firma', record.firma], ['Tarih', formatDate(record.tarih)], ['Cihaz', record.cihaz.map(c => c[0] + ' (' + c[3] + ')').join('; ')], ['Yapılan işlem', record.islem], ['İmza', 'İmzalı']].forEach(([key, value]) => {
            const wrap = document.createElement('div');
            const dt = document.createElement('dt');
            const dd = document.createElement('dd');
            dt.textContent = key;
            dd.textContent = value;
            wrap.append(dt, dd);
            historySummary.append(wrap);
        });
        historySuccess.style.display = 'none';
        historyDetail.hidden = false;
        historyDetailTitle.focus();
    }

    function printRecord(record) {
        printPreview.innerHTML = sheet({ title: record.tur, tag: 'Örnek veri', formNo: record.no, firma: record.firma, tarih: formatDate(record.tarih), adres: record.adres, telefon: record.telefon, yetkili: 'Örnek Yetkili', teknisyen: record.teknisyen, hizmet: record.hizmet, devices: record.cihaz, kontrol: record.kontrol, islem: record.islem, parts: record.parca, odeme: record.odeme, sonraki: 'Bir sonraki bakım tarihi müşteriyle planlanır.', techSig: '<p>İmzalı</p>', clientSig: '<p>İmzalı</p>' });
        clearTimeout(printTimer);
        printTimer = setTimeout(() => window.print(), 180);
    }

    historySearch.addEventListener('input', renderHistoryList);
    document.getElementById('history-pdf').addEventListener('click', () => { if (selectedRecord) printRecord(selectedRecord); });
    document.getElementById('history-send').addEventListener('click', () => { if (selectedRecord) historySuccess.style.display = 'block'; });
    viewNew.addEventListener('click', () => showView('new'));
    viewHistory.addEventListener('click', () => showView('history'));
    viewNew.disabled = false;
    viewHistory.disabled = false;
    document.getElementById('demo-submit').disabled = false;
})();
