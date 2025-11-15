// Bildirim zamanlayıcı - Mobil uyumlu
class VitaminNotificationScheduler {
    constructor() {
        this.checkInterval = null;
    }

    start() {
        // Her 2 saatte bir kontrol et
        this.checkInterval = setInterval(() => {
            this.checkAndNotify();
        }, 2 * 60 * 60 * 1000); // 2 saat

        // İlk kontrolü hemen yap
        this.checkAndNotify();
    }

    stop() {
        if (this.checkInterval) {
            clearInterval(this.checkInterval);
        }
    }

    async checkAndNotify() {
        if (Notification.permission !== 'granted') return;

        const now = new Date().getTime();
        const oneDay = 24 * 60 * 60 * 1000;
        
        // B12 kontrolü
        const lastB12 = localStorage.getItem('lastB12');
        const lastB12Notification = localStorage.getItem('lastB12Notification');
        
        if (!lastB12 || (now - parseInt(lastB12) > 2 * oneDay)) {
            // Bildirim son 12 saatten fazla gönderilmediyse tekrar gönder
            if (!lastB12Notification || (now - parseInt(lastB12Notification) > 12 * 60 * 60 * 1000)) {
                await this.sendNotification('B12 Vitamini 💊', 'B12 vitaminini almayı unutma!');
                localStorage.setItem('lastB12Notification', now.toString());
            }
        }

        // D vitamini kontrolü
        const lastD = localStorage.getItem('lastD');
        const lastDNotification = localStorage.getItem('lastDNotification');
        
        if (!lastD || (now - parseInt(lastD) > 5 * oneDay)) {
            // Bildirim son 12 saatten fazla gönderilmediyse tekrar gönder
            if (!lastDNotification || (now - parseInt(lastDNotification) > 12 * 60 * 60 * 1000)) {
                await this.sendNotification('D Vitamini 💊', 'D vitaminini almayı unutma!');
                localStorage.setItem('lastDNotification', now.toString());
            }
        }
    }

    async sendNotification(title, body) {
        try {
            if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
                const registration = await navigator.serviceWorker.ready;
                await registration.showNotification(title, {
                    body: body,
                    icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 192 192'><rect fill='%238a593a' width='192' height='192'/><text x='96' y='130' font-size='100' text-anchor='middle' fill='white'>💊</text></svg>",
                    badge: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 96 96'><rect fill='%238a593a' width='96' height='96'/><text x='48' y='65' font-size='50' text-anchor='middle' fill='white'>💊</text></svg>",
                    vibrate: [200, 100, 200],
                    requireInteraction: true,
                    tag: 'vitamin-reminder-' + Date.now()
                });
            } else {
                new Notification(title, {
                    body: body,
                    requireInteraction: true
                });
            }
        } catch (error) {
            console.error('Bildirim gönderme hatası:', error);
        }
    }
}

// Global instance
if (typeof window !== 'undefined') {
    window.vitaminScheduler = new VitaminNotificationScheduler();
}
