
const { chromium } = require('playwright');
const fs = require('fs');

(async () => {
  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext();
  
  // بارگذاری کوکی‌ها
  const cookies = JSON.parse(fs.readFileSync('cookies.json', 'utf-8'));
  await context.addCookies(cookies);
  
  const page = await context.newPage();
  
  // ورود به سایت
  await page.goto('https://gi7.ir/');
  
  // بررسی ورود موفق
  try {
    await page.waitForSelector('text=پروفایل', { timeout: 5000 });
    console.log('✅ ورود خودکار موفق بود.');
  } catch {
    console.log('❌ مشکل در ورود با کوکی‌ها');
    await browser.close();
    return;
  }
  
  // کلیک روی منوی "فیلم"
  try {
    await page.click('text=فیلم');
    console.log('✅ وارد بخش فیلم شدیم.');
    await page.waitForTimeout(2000);
  } catch (error) {
    console.log('❌ نتوانستم روی "فیلم" کلیک کنم:', error.message);
  }
  
  // روش‌های مختلف برای انتخاب فیلم‌ها:
  console.log('در حال بارگذاری لیست فیلم‌ها...');
  
  try {
    // روش ۱: استفاده از CSS.escape (Escaping کاراکتر /)
    await page.waitForSelector('.content-item-1\\/7', { timeout: 10000 });
    console.log('✅ فیلم‌ها با selector escape شده بارگذاری شدند.');
  } catch (error) {
    console.log('روش ۱ شکست خورد:', error.message);
    
    // روش ۲: استفاده از attribute selector
    try {
      await page.waitForSelector('div[class*="content-item"]', { timeout: 5000 });
      console.log('✅ فیلم‌ها با selector عمومی پیدا شدند.');
    } catch (error2) {
      console.log('روش ۲ هم شکست خورد:', error2.message);
      
      // روش ۳: گرفتن اسکرین‌شات برای دیباگ
      await page.screenshot({ path: 'debug-films-page.png' });
      console.log('اسکرین‌شات در debug-films-page.png ذخیره شد');
      await browser.close();
      return;
    }
  }
  
  // حالا می‌توانیم با سلکتورهای مختلف کار کنیم
  
  // روش A: استفاده از سلکتور escape شده
  const filmCount = await page.locator('.content-item-1\\/7').count();
  console.log(`تعداد فیلم‌های یافت شده (روش A): ${filmCount}`);
  
  // روش B: استفاده از attribute selector
  if (filmCount === 0) {
    const filmCountAlt = await page.locator('div[class*="content-item"]').count();
    console.log(`تعداد فیلم‌های یافت شده (روش B): ${filmCountAlt}`);
  }
  
  if (filmCount > 0) {
    // اطلاعات اولین فیلم
    const firstFilmTitle = await page.locator('.content-item-1\\/7 h2').first().textContent();
    console.log(`عنوان اولین فیلم: "${firstFilmTitle}"`);
    
    // روی اولین فیلم کلیک
    try {
      // روش‌های مختلف کلیک
      await page.locator('.content-item-1\\/7 a').first().click();
      console.log(`✅ روی فیلم "${firstFilmTitle}" کلیک شد.`);
      
      // منتظر بارگذاری صفحه جدید
      await page.waitForTimeout(4000);
      
      // بررسی صفحه جدید
      const currentURL = page.url();
      console.log(`آدرس فعلی: ${currentURL}`);
      
      if (currentURL.includes('/event/')) {
        console.log('✅ با موفقیت وارد صفحه جزئیات فیلم شدیم.');
        
        try {
          const detailTitle = await page.locator('h1').first().textContent();
          console.log(`عنوان در صفحه جزئیات: ${detailTitle}`);
        } catch {
          console.log('عنوان صفحه جزئیات پیدا نشد');
        }
      }
    } catch (error) {
      console.log('❌ خطا در کلیک روی فیلم:', error.message);
      
      // روش جایگزین کلیک
      try {
        console.log('در حال امتحان روش جایگزین کلیک...');
        await page.locator('div[class*="content-item"] a').first().click();
        console.log('✅ با روش جایگزین روی فیلم کلیک شد.');
      } catch (error2) {
        console.log('روش جایگزین هم شکست خورد:', error2.message);
      }
    }
  } else {
    console.log('❌ هیچ فیلمی پیدا نشد!');
    
    // نمایش کد HTML برای دیباگ
    const bodyHTML = await page.locator('body').innerHTML();
    console.log('اولین 500 کاراکتر از HTML:');
    console.log(bodyHTML.substring(0, 500));
  }
  
  // تأخیر برای مشاهده
  await page.waitForTimeout(3000);
  console.log('✅ تست کامل شد.');
  
  await browser.close(); // اگر می‌خواهی صفحه باز بماند، این خط را کامنت کن
})();
