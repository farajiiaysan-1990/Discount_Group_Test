// const { chromium, firefox, webkit } = require('playwright');

// (async () => {
//   // انتخاب نوع مرورگر
//   const browser = await chromium.launch({ 
//     headless: false, // نمایش مرورگر
//     slowMo: 500, // کاهش سرعت برای مشاهده بهتر
//   });
  
//   const page = await browser.newPage();
  
//   // ۱. رفتن به یک سایت
//   await page.goto('https://gi7.ir');
  
//   // ۲. گرفتن عنوان صفحه
//   const title = await page.title();
//   console.log('عنوان صفحه:', title);
  
//   // ۳. گرفتن محتوای یک المنت
//   const h1Text = await page.textContent('h1');
//   console.log('متن h1:', h1Text);
  
//   // ۴. صبر کردن (میلی‌ثانیه)
//   await page.waitForTimeout(2000);
  
//   // ۵. بستن مرورگر
//   await browser.close();
// })();

// const { firefox } = require('playwright');

// (async () => {
//   const browser = await firefox.launch({ 
//     headless: false,
//     slowMo: 500 
//   });
  
//   const page = await browser.newPage();
  
//   // ۱. رفتن به گوگل
//   await page.goto('https://google.com');
  
//   // ۲. پر کردن کادر جستجو
//   // selector درست: 'textarea[name="q"]' یا 'input[name="q"]'
//   await page.fill('textarea[name="q"]', 'Playwright tutorial');
  
//   // ۳. گرفتن اسکرین‌شات
//   await page.screenshot({ path: 'google-search.png' });
  
//   console.log('عملیات با موفقیت انجام شد!');
  
//   // ۴. صبر برای مشاهده نتیجه
//   await page.waitForTimeout(3000);
  
//   await browser.close();
// })();


// const { chromium } = require('playwright');
// const fs = require('fs');

// (async () => {
//   const browser = await chromium.launch({ headless: false });
//   const context = await browser.newContext();
//   const page = await context.newPage();

//   await page.goto('https://gi7.ir/login');
  
//   console.log('لطفا به صورت دستی لاگین را انجام دهید...');
//   console.log('1. شماره موبایل را وارد کنید');
//   console.log('2. کد 4 رقمی پیامک را وارد کنید');
//   console.log('3. منتظر بمانید تا به صفحه اصلی هدایت شوید...');
  
//   // منتظر رفتن به صفحه اصلی بمانید (بعد از لاگین موفق)
//   await page.waitForURL('https://gi7.ir/');
  
//   // مطمئن شوید که گزینه پروفایل نمایش داده می‌شود
//   await page.waitForSelector('text=پروفایل'); // یا selector دقیق عنصر پروفایل
  
//   // بعد از لاگین موفق، کوکی‌ها را ذخیره کنید
//   const cookies = await context.cookies();
//   fs.writeFileSync('cookies.json', JSON.stringify(cookies, null, 2));
  
//   console.log('✅ کوکی‌ها با موفقیت ذخیره شدند.');
//   console.log(`تعداد کوکی‌های ذخیره شده: ${cookies.length}`);
  
//   // کمی تأخیر برای مشاهده نتیجه
//   await page.waitForTimeout(2000);
//   await browser.close();
// })();


// const { chromium } = require('playwright');
// const fs = require('fs');

// (async () => {
//   const browser = await chromium.launch({ headless: false });
//   const context = await browser.newContext();
  
//   // بارگذاری کوکی‌ها
//   try {
//     const cookies = JSON.parse(fs.readFileSync('cookies.json', 'utf-8'));
//     await context.addCookies(cookies);
//     console.log(`✅ ${cookies.length} کوکی با موفقیت بارگذاری شدند.`);
//   } catch (error) {
//     console.error('❌ خطا در بارگذاری کوکی‌ها:', error.message);
//     return;
//   }
  
//   const page = await context.newPage();
  
//   // رفتن به صفحه اصلی
//   await page.goto('https://gi7.ir/');
  
//   // بررسی وجود عنصر پروفایل (اگر کوکی‌ها معتبر باشند)
//   try {
//     await page.waitForSelector('text=پروفایل', { timeout: 5000 });
//     console.log('✅ ورود خودکار با کوکی موفق بود! عنصر پروفایل یافت شد.');
//   } catch (error) {
//     console.log('❌ ورود خودکار انجام نشد. کوکی‌ها ممکن است منقضی شده باشند.');
//   }
  
//   await page.waitForTimeout(3000);
//   await browser.close();
// })();


// const { chromium } = require('playwright');
// const fs = require('fs');

// (async () => {
//   const browser = await chromium.launch({ headless: false });
//   const context = await browser.newContext();
  
//   // بارگذاری کوکی‌ها
//   try {
//     const cookies = JSON.parse(fs.readFileSync('cookies.json', 'utf-8'));
//     await context.addCookies(cookies);
//     console.log(`✅ ${cookies.length} کوکی با موفقیت بارگذاری شدند.`);
//   } catch (error) {
//     console.error('❌ خطا در بارگذاری کوکی‌ها:', error.message);
//     return;
//   }
  
//   const page = await context.newPage();
  
//   // رفتن به صفحه اصلی
//   await page.goto('https://gi7.ir/');
  
//   // 1. صبر کن تا عنصر پروفایل ظاهر شود (برای اطمینان)
//   try {
//     await page.waitForSelector('text=پروفایل', { timeout: 10000 });
//     console.log('✅ عنصر پروفایل یافت شد.');
//   } catch (error) {
//     console.log('❌ عنصر پروفایل یافت نشد. کوکی‌ها ممکن است منقضی شده باشند.');
//     await browser.close();
//     return;
//   }
  
//   // 2. کلیک روی گزینه پروفایل
//   try {
//     // این خط روی اولین المانی که متن "پروفایل" را دارد کلیک می‌کند
//     await page.click('text=پروفایل');
//     console.log('✅ روی گزینه پروفایل کلیک شد.');
    
//     // کمی صبر کن تا نتیجه کلیک معلوم شود (مثلاً باز شدن منو یا صفحه جدید)
//     await page.waitForTimeout(2000);
    
//     // می‌توانی اینجا چک کنی که چه اتفاقی افتاده است:
//     // آیا منوی پروفایل باز شد؟ آیا به صفحه پروفایل هدایت شدی؟
//     console.log('آدرس صفحه فعلی:', page.url());
    
//   } catch (error) {
//     console.error('❌ خطا در کلیک روی پروفایل:', error.message);
//   }
  
//   // 3. برای تست بیشتر، می‌توانی اینجا اقدامات دیگری در پنل کاربری انجام دهی
//   // مثلاً: await page.click('text=تنظیمات حساب');
//   // یا: await page.click('text=خروج');
  
//   await page.waitForTimeout(3000); // برای مشاهده نتیجه
//   await browser.close();
// })();



// const { chromium } = require('playwright');
// const fs = require('fs');

// (async () => {
//   const browser = await chromium.launch({ headless: false });
//   const context = await browser.newContext();
  
//   // بارگذاری کوکی‌ها
//   try {
//     const cookies = JSON.parse(fs.readFileSync('cookies.json', 'utf-8'));
//     await context.addCookies(cookies);
//     console.log(`✅ ${cookies.length} کوکی با موفقیت بارگذاری شدند.`);
//   } catch (error) {
//     console.error('❌ خطا در بارگذاری کوکی‌ها:', error.message);
//     return;
//   }
  
//   const page = await context.newPage();
  
//   // رفتن به صفحه اصلی
//   await page.goto('https://gi7.ir/');
  
//   // 1. صبر کن تا عنصر پروفایل ظاهر شود و کلیک کن
//   try {
//     await page.waitForSelector('text=پروفایل', { timeout: 10000 });
//     console.log('✅ عنصر پروفایل یافت شد.');
//     await page.click('text=پروفایل');
//     console.log('✅ روی گزینه پروفایل کلیک شد.');
//   } catch (error) {
//     console.log('❌ مشکل در یافتن یا کلیک روی پروفایل:', error.message);
//     await browser.close();
//     return;
//   }
  
//   // 2. کمی صبر کن تا منوی پروفایل کاملاً باز شود
//   await page.waitForTimeout(1000);
  
//   // 3. حالا روی گزینه "کیف پول" در منوی باز شده کلیک کن
//   try {
//     // این خط روی اولین المانی که متن "کیف پول" را دارد کلیک می‌کند
//     await page.click('text=کیف پول');
//     console.log('✅ روی گزینه کیف پول کلیک شد.');
    
//     // صبر کن تا صفحه کیف پول بارگیری شود
//     await page.waitForTimeout(2000);
    
//     // تأیید کن که به صفحه کیف پول رفته‌ای
//     console.log('آدرس صفحه فعلی:', page.url());
    
//     // می‌توانی چک کنی که صفحه کیف پول بارگیری شده
//     // مثلاً منتظر ظاهر شدن متن "موجودی کیف پول" یا عنصر خاصی بمان
//     // await page.waitForSelector('text=موجودی کیف پول', { timeout: 5000 });
    
//   } catch (error) {
//     console.error('❌ خطا در کلیک روی کیف پول:', error.message);
    
//     // برای دیباگ، اسکرین‌شات بگیر
//     await page.screenshot({ 
//       path: 'debug-menu.png',
//       fullPage: false
//     });
//     console.log('اسکرین‌شات برای دیباگ در debug-menu.png ذخیره شد.');
//   }
  
//   // 4. اگر نیاز است ادامه تست را اینجا بنویس
//   // مثلاً چک کردن موجودی یا انجام تراکنش
  
//   await page.waitForTimeout(3000); // برای مشاهده نتیجه
//   await browser.close();
// })();


const { chromium } = require('playwright');
const fs = require('fs');

(async () => {
  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext();
  
  // بارگذاری کوکی‌ها
  try {
    const cookies = JSON.parse(fs.readFileSync('cookies.json', 'utf-8'));
    await context.addCookies(cookies);
    console.log(`✅ ${cookies.length} کوکی با موفقیت بارگذاری شدند.`);
  } catch (error) {
    console.error('❌ خطا در بارگذاری کوکی‌ها:', error.message);
    return;
  }
  
  const page = await context.newPage();
  
  // 1. ورود به سایت و صفحه کیف پول
  await page.goto('https://gi7.ir/');
  
  try {
    // 2. کلیک روی پروفایل
    await page.waitForSelector('text=پروفایل', { timeout: 10000 });
    await page.click('text=پروفایل');
    console.log('✅ روی پروفایل کلیک شد.');
    
    // 3. منتظر منو و کلیک روی کیف پول
    await page.waitForTimeout(1000);
    await page.click('text=کیف پول');
    console.log('✅ روی کیف پول کلیک شد.');
    
    // 4. منتظر بارگیری صفحه کیف پول
    await page.waitForTimeout(2000);
    
    // 5. پیدا کردن input و وارد کردن مبلغ
    // از کلاس‌های منحصر به فرد استفاده می‌کنیم
    const inputSelector = 'input[placeholder=" "]';
    
    // صبر کن تا input ظاهر شود
    await page.waitForSelector(inputSelector, { timeout: 5000 });
    console.log('✅ فیلد ورودی پیدا شد.');
    
    // روی input کلیک کن و مبلغ را وارد کن
    await page.click(inputSelector);
    await page.fill(inputSelector, '50000');
    console.log('✅ مبلغ 50000 وارد شد.');
    
    // 6. پیدا کردن دکمه پرداخت و کلیک روی آن
    // دکمه پرداخت را با متنش پیدا می‌کنیم
    const payButtonSelector = 'button:has-text("پرداخت"), button:has-text("pay"), button:has-text("Pay")';
    
    await page.waitForSelector(payButtonSelector, { timeout: 5000 });
    await page.click(payButtonSelector);
    console.log('✅ روی دکمه پرداخت کلیک شد.');
    
    // 7. منتظر نتیجه پرداخت
    await page.waitForTimeout(3000);
    
    // بررسی نتیجه
    const currentUrl = page.url();
    console.log('آدرس فعلی:', currentUrl);
    
    // بررسی پیام موفقیت یا خطا
    try {
      // اگر پیام موفقیت ظاهر شد
      await page.waitForSelector('text=پرداخت موفق, text=موفقیت, text=success', { timeout: 2000 });
      console.log('🎉 پرداخت با موفقیت انجام شد!');
    } catch {
      try {
        // اگر پیام خطا ظاهر شد
        await page.waitForSelector('text=خطا, text=error, text=ناموفق', { timeout: 2000 });
        console.log('⚠️ پرداخت ناموفق بود.');
      } catch {
        console.log('📝 وضعیت پرداخت نامشخص است.');
      }
    }
    
    // اسکرین‌شات از نتیجه
    await page.screenshot({ 
      path: 'payment-result.png',
      fullPage: true
    });
    console.log('📸 اسکرین‌شات در payment-result.png ذخیره شد.');
    
  } catch (error) {
    console.error('❌ خطا در فرآیند:', error.message);
    
    // اسکرین‌شات برای دیباگ
    await page.screenshot({ 
      path: 'error-debug.png',
      fullPage: true
    });
    console.log('🔍 اسکرین‌شات خطا در error-debug.png ذخیره شد.');
  }
  
  await page.waitForTimeout(3000);
  await browser.close();
})();







