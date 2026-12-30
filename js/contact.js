/* MG Dijital — iletişim sayfasındaki hazır e-posta ve WhatsApp mesajları. */
(() => {
    'use strict';

    const email = 'info@mgdijitalcozumler.com';
    const whatsapp = '905342490642';
    const subject = 'MG Dijital demo talebi';
    const message = [
        'Merhaba,',
        '',
        'MG Dijital çözümü hakkında bilgi almak ve demo talep etmek istiyorum.',
        '',
        'Firma:',
        'Faaliyet alanı:',
        'Teknisyen sayısı:',
        'Servis formlarını şu an nasıl tutuyorsunuz:',
        'İlgilendiğim konu:',
        '',
        'Teşekkürler.',
        '',
        'Kaynak: iletişim sayfası'
    ];

    // Servis formu dışında bir yazılım fikri olanlar için ayrı taslak.
    const customMessage = [
        'Merhaba,',
        '',
        'Şirketimiz için bir yazılım fikrim var, konuşmak istiyorum.',
        '',
        'Firma ve faaliyet alanı:',
        'Bu işi bugün nasıl yapıyoruz:',
        'Neyin değişmesini istiyoruz:',
        '',
        'Teşekkürler.',
        '',
        'Kaynak: özel yazılım'
    ];

    const emailCta = document.getElementById('emailCta');
    const whatsappCta = document.getElementById('whatsappCta');

    emailCta.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message.join('\r\n'))}`;
    whatsappCta.href = `https://wa.me/${whatsapp}?text=${encodeURIComponent(message.join('\n'))}`;
    document.getElementById('customCta').href = `https://wa.me/${whatsapp}?text=${encodeURIComponent(customMessage.join('\n'))}`;

    // Seçilen kanalın simgesi bir kez uçar; bağlantıyı bekletmez.
    for (const cta of [emailCta, whatsappCta]) {
        const icon = cta.querySelector('.cta-icon');
        cta.addEventListener('click', () => icon.classList.add('is-sending'));
        icon.addEventListener('animationend', event => {
            if (event.animationName === 'icon-send') icon.classList.remove('is-sending');
        });
    }

    // Kopyala düğmesi yalnızca JavaScript açıkken görünür.
    const copyButton = document.getElementById('copyEmail');
    const copyStatus = document.getElementById('copyStatus');
    const emailText = document.getElementById('emailAddress');

    // Kısa gecikme, aynı sonucun art arda tıklamada yeniden duyurulmasını sağlar.
    const announce = text => setTimeout(() => { copyStatus.textContent = text; }, 100);

    copyButton.hidden = false;
    copyButton.addEventListener('click', async () => {
        copyStatus.textContent = '';
        try {
            await navigator.clipboard.writeText(email);
            announce('E-posta adresi kopyalandı.');
        } catch {
            const range = document.createRange();
            range.selectNodeContents(emailText);
            window.getSelection().removeAllRanges();
            window.getSelection().addRange(range);
            announce('Kopyalanamadı. Seçili adresi elle kopyalayın.');
        }
    });
})();
