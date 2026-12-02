/* MG Dijital — iletişim sayfasındaki hazır e-posta ve WhatsApp mesajları. */
(() => {
    'use strict';

    const email = 'info@mgdijitalcozumler.com';
    const whatsapp = '905342490642';
    const subject = 'MG Dijital demo talebi';
    const message = [
        'Merhaba,',
        '',
        'MG Dijital çözümünüz hakkında bilgi almak ve demo talep etmek istiyorum.',
        '',
        'Firma:',
        'Faaliyet alanı:',
        'İlgilendiğim konu:',
        '',
        'Teşekkürler.'
    ].join('\n');

    const emailCta = document.getElementById('emailCta');
    const whatsappCta = document.getElementById('whatsappCta');

    emailCta.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
    whatsappCta.href = `https://wa.me/${whatsapp}?text=${encodeURIComponent(message)}`;
})();
