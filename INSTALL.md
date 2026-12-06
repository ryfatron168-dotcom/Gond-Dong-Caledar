# មគ្គុទ្ទេសក៍ដំឡើង និងប្រើប្រាស់

## ១. តម្រូវការជាមុន

- Windows 10/11 និង PowerShell
- Node.js 20 ឬថ្មីជាងនេះ (រួមមាន npm)
- Chrome ឬ Microsoft Edge សម្រាប់ដំឡើងលើ Desktop
- ឯកសារទិន្នន័យ `public/data/dong_gong_master_v4.json` និងពុម្ពអក្សរ Battambang ក្នុង `public/fonts/` ត្រូវមាននៅក្នុងគម្រោង។ ឯកសារទាំងនេះត្រូវបានដាក់ជាមួយគម្រោងរួចហើយ។

ពិនិត្យ Node.js និង npm៖

```powershell
node --version
npm --version
```

## ២. ដំឡើង និងដំណើរការសម្រាប់អភិវឌ្ឍ

បើក PowerShell នៅថតគម្រោង រួចរត់៖

```powershell
npm ci
npm run dev
```

បើក URL ដែលបង្ហាញក្នុង terminal (ជាទូទៅ `http://localhost:5173`)។ Dev server សម្រាប់អភិវឌ្ឍមិនមែនជាវិធីសាកល្បង offline ចុងក្រោយទេ។

## ដំឡើងងាយៗដោយប្រើ Script

ពី PowerShell នៅថតគម្រោង រត់៖

```powershell
.\install.ps1
```

Script នឹងពិនិត្យ Node.js និងឯកសារចាំបាច់, ដំឡើង packages, រត់តេស្ត, build app ហើយបើក preview server នៅ `http://localhost:4173`។ ចុច **Install app** ក្នុង Chrome ឬ Edge ដើម្បីដំឡើងលើកុំព្យូទ័រនេះ។ ចុច `Ctrl+C` ក្នុង PowerShell ដើម្បីបិទ server។

## ៣. Build និងសាកល្បង PWA/offline

```powershell
npm test
npm run build
npm run preview
```

បើក `http://localhost:4173` ខណៈមានអ៊ីនធឺណិត ហើយរង់ចាំឲ្យទំព័រផ្ទុក និង Service Worker ចុះឈ្មោះរួច។ បន្ទាប់មក៖

1. Reload ទំព័រម្ដងទៀត។
2. ផ្ដាច់អ៊ីនធឺណិត ឬបើក **DevTools → Application → Service Workers → Offline**។
3. Reload ហើយសាកល្បងប្រតិទិន ពុម្ពអក្សរ និងការបើកអត្ថន័យថ្ងៃ។
4. ទិន្នន័យប្រតិទិនត្រូវបានរក្សាទុកក្នុង IndexedDB របស់ browser; ឯកសារ app, ពុម្ពអក្សរ និងទិន្នន័យក៏ត្រូវបានរក្សាទុកក្នុង cache របស់ Service Worker ផងដែរ។

Offline ដំណើរការបន្ទាប់ពីបានបើក app ម្ដងដោយភ្ជាប់អ៊ីនធឺណិត ដើម្បីឲ្យ browser ទាញយក cache ជាមុន។

## ៤. ដំឡើងជាកម្មវិធី

សម្រាប់ការដំឡើងប្រើប្រាស់លើឧបករណ៍ពិត ត្រូវដាក់មាតិកាក្នុងថត `dist/` ទៅលើ static hosting ដែលមាន HTTPS។ កំណត់ hosting ឲ្យបញ្ជូនការចូល URL របស់ app ទៅ `index.html`។ បន្ទាប់មកបើក URL នោះ online ម្ដងសិន៖

- **Desktop — Chrome/Edge:** ចុចរូប **Install app** នៅ address bar ឬជ្រើស **Install app** ក្នុង browser menu។
- **Android — Chrome:** បើក browser menu រួចចុច **Install app** ឬ **Add to Home screen**។
- **iPhone/iPad — Safari:** ចុច **Share → Add to Home Screen**។ Safari ជា browser ដែលត្រូវប្រើសម្រាប់ជំហាននេះ។

បន្ទាប់ពីដំឡើង សូមបើក app online ម្ដង និងរង់ចាំឲ្យវាផ្ទុករួច មុនសាកល្បងប្រើក្រៅបណ្ដាញ។

## ៥. អាប់ដេត ឬដោះស្រាយបញ្ហា

- អាប់ដេតឯកសារក្នុង app៖ រត់ `npm run build` ម្ដងទៀត ហើយ deploy មាតិកាថ្មីក្នុង `dist/`។ Service Worker នឹងអាប់ដេត cache ពេល browser ពិនិត្យកំណែថ្មី។
- បើឯកសារទិន្នន័យមិនអាចផ្ទុកបាន សូមពិនិត្យថា `public/data/dong_gong_master_v4.json` មានកំណត់ត្រាត្រឹមត្រូវ ១៤៤។
- បើក DevTools → **Application → Storage** ដើម្បីពិនិត្យ Service Worker, Cache Storage និង IndexedDB។
- កុំបិទ cache ឬលុប site data ប្រសិនបើចង់រក្សាទុកទិន្នន័យ IndexedDB ក្នុង browser។
