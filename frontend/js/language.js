// Simple Language System for Kisan Connect
class KisanLanguageManager {
    constructor() {
        this.currentLanguage = 'en';
        this.translations = {
            'hi': {
                'app_name': 'किसान कनेक्ट',
                'btn_login': 'लॉगिन',
                'btn_signup': 'साइन अप',
                'hero_title': 'भारतीय खेतों से सीधे आपके दरवाजे तक',
                'btn_buy_produce': 'ताजा उपज खरीदें',
                'btn_sell_produce': 'अपनी उपज बेचें',
                'nav_marketplace': 'मार्केटप्लेस',
                'nav_farmers': 'किसान'
            },
            'en': {
                'app_name': 'Kisan Connect',
                'btn_login': 'Login', 
                'btn_signup': 'Sign Up',
                'hero_title': 'Direct from Indian Farms to Your Doorstep',
                'btn_buy_produce': 'Buy Fresh Produce',
                'btn_sell_produce': 'Sell Your Produce',
                'nav_marketplace': 'Marketplace',
                'nav_farmers': 'Farmers'
            },
            'ta': {
                'app_name': 'கிசான் கனெக்ட்',
                'btn_login': 'உள்நுழைய',
                'btn_signup': 'பதிவு செய்ய',
                'hero_title': 'இந்திய விவசாயிகளிடமிருந்து நேரடியாக உங்கள் வீட்டு வாசலுக்கு'
            }
        };
    }

    init() {
        console.log("Kisan Language Manager started!");
        this.setupLanguageSelector();
        this.loadLanguage(this.currentLanguage);
    }

    setupLanguageSelector() {
        const selector = document.getElementById('languageSelect');
        if (selector) {
            selector.value = this.currentLanguage;
            selector.addEventListener('change', (e) => {
                this.loadLanguage(e.target.value);
            });
            console.log("Language selector ready!");
        }
    }

    loadLanguage(lang) {
        console.log("Changing to language:", lang);
        this.currentLanguage = lang;
        
        document.querySelectorAll('[data-lang]').forEach(element => {
            const key = element.getAttribute('data-lang');
            if (this.translations[lang] && this.translations[lang][key]) {
                element.textContent = this.translations[lang][key];
            }
        });
        
        this.showMessage(`Language changed to: ${lang}`, 'success');
    }

    showMessage(text, type) {
        const messageDiv = document.createElement('div');
        messageDiv.style.cssText = `
            position: fixed;
            top: 20px;
            left: 50%;
            transform: translateX(-50%);
            background: ${type === 'success' ? '#4CAF50' : '#f44336'};
            color: white;
            padding: 12px 24px;
            border-radius: 5px;
            z-index: 10000;
            font-weight: bold;
        `;
        messageDiv.textContent = text;
        document.body.appendChild(messageDiv);
        
        setTimeout(() => {
            if (document.body.contains(messageDiv)) {
                document.body.removeChild(messageDiv);
            }
        }, 3000);
    }
}

// Start the language system when page loads
document.addEventListener('DOMContentLoaded', function() {
    window.kisanLanguage = new KisanLanguageManager();
    window.kisanLanguage.init();
});