# Инструкции по развертыванию GeoTodoList

## 🚀 Быстрый старт

### 1. Локальная разработка

```bash
# Установка зависимостей
npm install

# Запуск в режиме разработки
npm run dev

# Откройте http://localhost:3000
```

### 2. Сборка для продакшена

```bash
# Сборка приложения
npm run build

# Экспорт статических файлов
npm run export

# Запуск продакшен версии
npm start
```

## 📱 Мобильное приложение

### Android

1. **Установите Android Studio**
   - Скачайте с [developer.android.com](https://developer.android.com/studio)
   - Установите Android SDK

2. **Добавьте Android платформу**
   ```bash
   npm run cap:add:android
   ```

3. **Синхронизируйте код**
   ```bash
   npm run cap:sync
   ```

4. **Откройте в Android Studio**
   ```bash
   npm run cap:open:android
   ```

5. **Соберите APK**
   - В Android Studio: Build → Build Bundle(s) / APK(s) → Build APK(s)
   - APK будет создан в `android/app/build/outputs/apk/debug/`

### iOS

1. **Установите Xcode**
   - Скачайте из App Store (только для macOS)
   - Установите iOS Simulator

2. **Добавьте iOS платформу**
   ```bash
   npm run cap:add:ios
   ```

3. **Синхронизируйте код**
   ```bash
   npm run cap:sync
   ```

4. **Откройте в Xcode**
   ```bash
   npm run cap:open:ios
   ```

5. **Соберите приложение**
   - В Xcode: Product → Archive
   - Следуйте инструкциям для загрузки в App Store

## 🌐 Веб-развертывание

### Vercel (рекомендуется)

1. **Подключите GitHub репозиторий**
   - Зайдите на [vercel.com](https://vercel.com)
   - Подключите ваш GitHub аккаунт
   - Импортируйте репозиторий

2. **Настройте проект**
   - Framework Preset: Next.js
   - Build Command: `npm run build`
   - Output Directory: `out`
   - Install Command: `npm install`

3. **Деплой**
   - Vercel автоматически развернет приложение
   - Получите URL вида: `https://your-app.vercel.app`

### Netlify

1. **Подключите репозиторий**
   - Зайдите на [netlify.com](https://netlify.com)
   - Подключите GitHub
   - Выберите репозиторий

2. **Настройте сборку**
   - Build command: `npm run build && npm run export`
   - Publish directory: `out`

3. **Деплой**
   - Netlify автоматически развернет приложение
   - Получите URL вида: `https://your-app.netlify.app`

### GitHub Pages

1. **Настройте GitHub Actions**
   Создайте файл `.github/workflows/deploy.yml`:

   ```yaml
   name: Deploy to GitHub Pages
   on:
     push:
       branches: [ main ]
   jobs:
     build-and-deploy:
       runs-on: ubuntu-latest
       steps:
         - uses: actions/checkout@v2
         - uses: actions/setup-node@v2
           with:
             node-version: '18'
         - run: npm install
         - run: npm run build
         - run: npm run export
         - uses: peaceiris/actions-gh-pages@v3
           with:
             github_token: ${{ secrets.GITHUB_TOKEN }}
             publish_dir: ./out
   ```

2. **Включите GitHub Pages**
   - В настройках репозитория: Settings → Pages
   - Source: Deploy from a branch
   - Branch: gh-pages

### Firebase Hosting

1. **Установите Firebase CLI**
   ```bash
   npm install -g firebase-tools
   ```

2. **Инициализируйте проект**
   ```bash
   firebase login
   firebase init hosting
   ```

3. **Настройте firebase.json**
   ```json
   {
     "hosting": {
       "public": "out",
       "ignore": [
         "firebase.json",
         "**/.*",
         "**/node_modules/**"
       ],
       "rewrites": [
         {
           "source": "**",
           "destination": "/index.html"
         }
       ]
     }
   }
   ```

4. **Деплой**
   ```bash
   npm run build && npm run export
   firebase deploy
   ```

## 🔧 Настройка домена

### Пользовательский домен

1. **Купите домен** (например, на Namecheap, GoDaddy)
2. **Настройте DNS записи**:
   - A запись: `@` → IP вашего сервера
   - CNAME запись: `www` → ваш домен

3. **SSL сертификат**:
   - Vercel/Netlify: автоматически
   - Firebase: автоматически
   - Другие: используйте Let's Encrypt

### HTTPS

Для PWA обязательно нужен HTTPS:

- **Vercel/Netlify**: автоматически
- **Firebase**: автоматически
- **Свой сервер**: настройте SSL сертификат

## 📊 Мониторинг

### Аналитика

1. **Google Analytics**
   ```html
   <!-- Добавьте в layout.tsx -->
   <script async src="https://www.googletagmanager.com/gtag/js?id=GA_MEASUREMENT_ID"></script>
   <script>
     window.dataLayer = window.dataLayer || [];
     function gtag(){dataLayer.push(arguments);}
     gtag('js', new Date());
     gtag('config', 'GA_MEASUREMENT_ID');
   </script>
   ```

2. **Vercel Analytics**
   ```bash
   npm install @vercel/analytics
   ```

### Логирование

1. **Vercel**: встроенные логи
2. **Netlify**: встроенные логи
3. **Firebase**: Cloud Functions для логирования

## 🔒 Безопасность

### Заголовки безопасности

Создайте файл `next.config.js`:

```javascript
const nextConfig = {
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin',
          },
        ],
      },
    ]
  },
}

module.exports = nextConfig
```

### CSP (Content Security Policy)

Добавьте в `layout.tsx`:

```html
<meta httpEquiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'unsafe-eval' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; connect-src 'self' https:;" />
```

## 🚀 Оптимизация производительности

### 1. Оптимизация изображений

```bash
npm install sharp
```

### 2. Кэширование

Настройте кэширование в Service Worker:

```javascript
// В sw.js
const CACHE_NAME = 'geotodolist-v2'
const urlsToCache = [
  '/',
  '/manifest.json',
  '/icon-192x192.png',
  '/icon-512x512.png'
]
```

### 3. Сжатие

Настройте gzip сжатие на сервере.

## 📱 PWA оптимизация

### 1. Проверьте PWA

Используйте [Lighthouse](https://developers.google.com/web/tools/lighthouse):

```bash
npm install -g lighthouse
lighthouse https://your-app.com --view
```

### 2. Обновления

Настройте автоматические обновления:

```javascript
// В компоненте
useEffect(() => {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      window.location.reload()
    })
  }
}, [])
```

## 🔄 CI/CD

### GitHub Actions

Создайте `.github/workflows/ci.yml`:

```yaml
name: CI/CD
on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '18'
      - run: npm install
      - run: npm run lint
      - run: npm run type-check
      - run: npm run build

  deploy:
    needs: test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '18'
      - run: npm install
      - run: npm run build
      - run: npm run export
      # Добавьте шаги для деплоя
```

## 📞 Поддержка

### Полезные ссылки

- [Next.js Deployment](https://nextjs.org/docs/deployment)
- [Vercel Documentation](https://vercel.com/docs)
- [Netlify Documentation](https://docs.netlify.com)
- [Firebase Hosting](https://firebase.google.com/docs/hosting)
- [Capacitor Documentation](https://capacitorjs.com/docs)

### Контакты

При возникновении проблем:
1. Проверьте логи в консоли браузера
2. Проверьте логи сервера
3. Создайте Issue в GitHub
4. Обратитесь к документации соответствующих сервисов
