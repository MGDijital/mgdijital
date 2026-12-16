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
    function esc(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}function val(name){return document.querySelector(`[name="${name}"]`)?.value||'—'}function checks(name){return [...document.querySelectorAll(`[name="${name}"]:checked`)].map(x=>x.value).join(', ')||'—'}function field(k,v){return `<div class="print-field"><b>${esc(k)}</b>${esc(v)}</div>`}function table(container,headers){const rows=[...container.children].map(r=>`<tr>${[...r.querySelectorAll('input')].map(i=>`<td>${esc(i.value||'—')}</td>`).join('')}</tr>`).join('');return `<table class="print-table"><thead><tr>${headers.map(h=>`<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows||`<tr><td colspan="${headers.length}">Kayıt yok</td></tr>`}</tbody></table>`}
    form.addEventListener('submit', (event) => {
        event.preventDefault();
        if (!form.reportValidity()) return;
        const signature = id => canvases[id].blank ? '' : `<img src="${canvases[id].canvas.toDataURL('image/png')}" alt="İmza">`;
        printPreview.innerHTML = `<article class="print-sheet"><header class="print-head"><div><h1>Bakım Servis Formu</h1><p>Bakım · Arıza · Onarım · Keşif</p></div><div class="print-brand"><img src="../img/logo.png" alt="MG Dijital Logo"><div>MG DİJİTAL<br><small>${esc(document.getElementById('formNo').textContent)}</small></div></div></header><section class="print-section"><h2>Servis ve müşteri bilgileri</h2><div class="print-grid">${field('Firma',val('firma'))}${field('Servis tarihi',val('tarih'))}${field('Servis adresi',val('adres'))}${field('Telefon',val('telefon'))}${field('Yetkili kişi',val('yetkili'))}${field('Teknisyen',val('teknisyen'))}${field('Hizmet türü',checks('hizmet'))}</div></section><section class="print-section"><h2>Ekipman ve sistem bilgileri</h2>${table(devices,['Cihaz tipi','Marka / model','Seri numarası','Çalışma değerleri'])}</section><section class="print-section"><h2>Kontroller ve yapılan işlemler</h2>${field('Kontrol listesi',checks('kontrol'))}<p class="print-notes">${esc(val('islem'))}</p>${table(parts,['Kullanım yeri','Ürün / model','Adet'])}<div class="print-grid" style="margin-top:8px">${field('Ödeme / fatura',val('odeme'))}${field('Sonraki bakım',val('sonraki'))}</div></section><section class="print-section"><h2>Onay ve imzalar</h2><p>Yukarıda belirtilen servis işlemi tamamlanmış ve taraflarca kontrol edilmiştir.</p><div class="print-signatures"><div class="print-sign">${signature('techSig')}Teknisyen · ${esc(val('teknisyen'))}</div><div class="print-sign">${signature('clientSig')}Müşteri yetkilisi · ${esc(val('yetkili'))}</div></div></section></article>`;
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
    document.getElementById('demo-submit').disabled = false;
})();
