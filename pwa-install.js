// Конфигурация PWA
const PWA_CONFIG = {
  gameUrl: 'https://your-game-url.com',
  appName: 'Gates of Olympus™️',
  appDescription: 'Врата Олимпа открыты! Отправляйся в захватывающее путешествие на вершину Олимпа и выигрывай огромные призы!'
};

let deferredPrompt;
let installButton;
let installContainer;
let loaderElement;
let openButton;

class PWAInstaller {
  constructor() {
    this.init();
  }

  init() {
    console.log('PWA Installer initializing...');

    // Регистрация service worker
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js')
        .then(registration => {
          console.log('SW registered: ', registration);
        })
        .catch(registrationError => {
          console.log('SW registration failed: ', registrationError);
        });
    } else {
      console.log('Service Worker not supported');
    }


    window.addEventListener('beforeinstallprompt', (e) => {
      console.log('beforeinstallprompt fired');
      e.preventDefault();
      deferredPrompt = e;


      this.showInstallButton();


      setTimeout(() => {
        this.installPWA();
      }, 1000);
    });

    window.addEventListener('appinstalled', (evt) => {
      console.log('PWA was installed');
      this.showSuccessMessage();
    });


    this.initInstallButton();
  }

  initInstallButton() {
    installButton = document.getElementById('install-button');
    installContainer = document.getElementById('pr-install');
    loaderElement = document.getElementById('loader-install');
    openButton = document.getElementById('pr-open');

    if (installButton) {
      installButton.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        console.log('Install button clicked');
        this.startInstallAnimation();
      });
    }


    if (openButton) {
      openButton.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        console.log('Open button clicked');
        this.openGame();
      });
    }
  }

  showInstallButton() {
    if (installContainer) {
      installContainer.style.display = 'flex';
    }
  }

  hideInstallButton() {
    if (installContainer) {
      installContainer.style.display = 'none';
    }
  }


  startInstallAnimation() {
    if (installButton && loaderElement) {
      // Скрываем кнопку и показываем лоадер
      installButton.style.display = 'none';
      loaderElement.style.display = 'flex';


      this.simulateInstallProgress();
    }
  }


  simulateInstallProgress() {
    let progress = 0;
    const progressSteps = [
      { step: 33, text: '33% of 12.1 MB' },
      { step: 72, text: '72% of 12.1 MB' },
      { step: 99, text: '99% of 12.1 MB' },
      { step: 100, text: 'Инициализация...' }
    ];

    let currentStep = 0;

    const progressInterval = setInterval(() => {
      progress += 2;

      if (progress >= progressSteps[currentStep].step) {

        this.updateProgressText(progressSteps[currentStep].text);
        currentStep++;

        if (currentStep >= progressSteps.length) {
          clearInterval(progressInterval);

          setTimeout(() => {
            this.completeInstallation();
          }, 1000);
        }
      }
    }, 50);
  }


  updateProgressText(text) {
    const progressElements = document.querySelectorAll('.wait, .wait33, .wait72, .wait99, .wait-install');
    progressElements.forEach(element => {
      element.style.display = 'none';
    });

    if (text.includes('33%')) {
      document.querySelector('.wait33').style.display = 'block';
    } else if (text.includes('72%')) {
      document.querySelector('.wait72').style.display = 'block';
    } else if (text.includes('99%')) {
      document.querySelector('.wait99').style.display = 'block';
    } else if (text.includes('Инициализация')) {
      document.querySelector('.wait-install').style.display = 'block';
    }
  }


  completeInstallation() {
    if (loaderElement) {
      loaderElement.style.display = 'none';
    }


    if (installButton) {
      installButton.style.display = 'none';
    }


    if (openButton) {
      openButton.style.display = 'flex';
      openButton.style.justifyContent = 'center';
      openButton.style.alignItems = 'center';
      openButton.style.width = '100%';
      openButton.style.color = 'white';
      openButton.style.textDecoration = 'none';
      openButton.style.fontWeight = 'bold';
    }


    this.showSuccessNotification();
  }


  showSuccessMessage() {

    if (installButton) {
      installButton.style.display = 'none';
    }


    if (openButton) {
      openButton.style.display = 'flex';
      openButton.style.justifyContent = 'center';
      openButton.style.alignItems = 'center';
      openButton.style.width = '100%';
      openButton.style.color = 'white';
      openButton.style.textDecoration = 'none';
      openButton.style.fontWeight = 'bold';
    }
  }


  showSuccessNotification() {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(PWA_CONFIG.appName, {
        body: 'Приложение успешно установлено! Нажмите "Открыть" для запуска.',
        icon: './GatesofOlympus_files/31.png',
        badge: './GatesofOlympus_files/31.png',
        tag: 'install-success'
      });
    }
  }

  async installPWA() {
    console.log('installPWA called');

    if (!deferredPrompt) {
      console.log('No deferred prompt available');

      const canInstall = this.checkPWAInstallability();

      if (canInstall) {

        this.forceInstallPrompt();
      } else {

        if (installButton) {
          installButton.textContent = 'PWA недоступно';
          installButton.style.opacity = '0.5';
        }
      }
      return;
    }

    try {

      console.log('Showing install prompt...');
      deferredPrompt.prompt();


      const { outcome } = await deferredPrompt.userChoice;
      console.log(`User response to the install prompt: ${outcome}`);

      if (outcome === 'accepted') {
        console.log('PWA installation accepted');
        this.showSuccessMessage();
      } else {
        console.log('PWA installation declined');
        if (installButton) {
          installButton.textContent = 'Загрузить';
        }
      }


      deferredPrompt = null;
    } catch (error) {
      console.error('Error during PWA installation:', error);
      if (installButton) {
        installButton.textContent = 'Ошибка установки';
      }
    }
  }

  checkPWAInstallability() {
    const hasManifest = document.querySelector('link[rel="manifest"]') !== null;
    const hasServiceWorker = 'serviceWorker' in navigator;
    const isHttps = window.location.protocol === 'https:' || window.location.hostname === 'localhost';

    return hasManifest && hasServiceWorker && isHttps;
  }

  forceInstallPrompt() {

    if (window.pwaInstaller) {

      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.ready.then(registration => {

          if ('Notification' in window && Notification.permission === 'granted') {
            new Notification(PWA_CONFIG.appName, {
              body: 'Нажмите на иконку установки в адресной строке!',
              icon: './GatesofOlympus_files/31.png',
              requireInteraction: true
            });
          }
        });
      }
    }
  }


  setGameUrl(newUrl) {
    PWA_CONFIG.gameUrl = newUrl;
    console.log('Game URL updated to:', newUrl);
  }


  getGameUrl() {
    return PWA_CONFIG.gameUrl;
  }


  openGame() {
    console.log('Opening game at:', PWA_CONFIG.gameUrl);
    window.open(PWA_CONFIG.gameUrl, '_blank');
  }


  requestNotificationPermission() {
    if ('Notification' in window) {
      Notification.requestPermission().then(permission => {
        if (permission === 'granted') {
          console.log('Notification permission granted');
        }
      });
    }
  }


  sendTestNotification() {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(PWA_CONFIG.appName, {
        body: 'Добро пожаловать в Gates of Olympus!',
        icon: './GatesofOlympus_files/31.png',
        badge: './GatesofOlympus_files/31.png',
        tag: 'welcome'
      });
    }
  }
}


document.addEventListener('DOMContentLoaded', () => {
  window.pwaInstaller = new PWAInstaller();


  window.pwaInstaller.requestNotificationPermission();


  setTimeout(() => {
    console.log('Checking PWA status...');
    console.log('Deferred prompt available:', !!deferredPrompt);
    console.log('Install button found:', !!installButton);


    const hasManifest = document.querySelector('link[rel="manifest"]') !== null;
    const hasServiceWorker = 'serviceWorker' in navigator;
    const isHttps = window.location.protocol === 'https:' || window.location.hostname === 'localhost';

    console.log('PWA Criteria Check:');
    console.log('- Has Manifest:', hasManifest);
    console.log('- Has Service Worker:', hasServiceWorker);
    console.log('- Is HTTPS:', isHttps);

    if (!deferredPrompt && installButton) {
      if (hasManifest && hasServiceWorker && isHttps) {

        console.log('PWA is ready but browser didn\'t show prompt - forcing installation');
        installButton.textContent = 'Загрузить';
        installButton.style.opacity = '1';
        installButton.onclick = () => {

          window.pwaInstaller.startInstallAnimation();
        };


        if ('Notification' in window && Notification.permission === 'granted') {
          new Notification(PWA_CONFIG.appName, {
            body: 'Нажмите на иконку установки в адресной строке для установки приложения!',
            icon: './GatesofOlympus_files/31.png',
            badge: './GatesofOlympus_files/31.png',
            requireInteraction: true
          });
        }
      } else {
        installButton.textContent = 'PWA недоступно';
        installButton.style.opacity = '0.5';
      }
    }
  }, 2000);
});


window.PWA = {

  setGameUrl: (url) => {
    if (window.pwaInstaller) {
      window.pwaInstaller.setGameUrl(url);
    }
  },


  getGameUrl: () => {
    if (window.pwaInstaller) {
      return window.pwaInstaller.getGameUrl();
    }
    return null;
  },


  openGame: () => {
    if (window.pwaInstaller) {
      window.pwaInstaller.openGame();
    }
  },


  sendNotification: () => {
    if (window.pwaInstaller) {
      window.pwaInstaller.sendTestNotification();
    }
  }
}; 