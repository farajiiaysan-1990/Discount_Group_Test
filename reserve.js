const { chromium } = require('playwright');
const fs = require('fs');

(async () => {
  const browser = await chromium.launch({ 
    headless: false,
    slowMo: 300
  });
  
  const context = await browser.newContext();
  const page = await context.newPage();

  // ==================== 1. بارگذاری کوکی‌ها ====================
  console.log('📂 بارگذاری کوکی‌ها...');
  try {
    const cookies = JSON.parse(fs.readFileSync('cookies.json', 'utf-8'));
    await context.addCookies(cookies);
    console.log(`✅ ${cookies.length} کوکی بارگذاری شد`);
  } catch (error) {
    console.error('❌ خطای کوکی:', error.message);
    await browser.close();
    return;
  }
  
  // ==================== 2. مراحل قبلی (تا صفحه انتخاب صندلی) ====================
  console.log('🌐 ورود به سایت...');
  await page.goto('https://gi7.ir/');
  await page.waitForTimeout(2000);
  
  // بررسی ورود موفق
  try {
    await page.waitForSelector('text=پروفایل', { timeout: 5000 });
    console.log('✅ ورود موفق');
  } catch {
    console.log('⚠️ ورود خودکار ممکن است مشکل داشته باشد');
  }
  
  console.log('🎬 کلیک روی منوی سینما...');
  await page.click('text=سینما');
  await page.waitForTimeout(3000);
  
  console.log('🏛️ کلیک روی سینمای انتخاب شده...');
  await page.click('[class*="content-item"]:first-child');
  await page.waitForTimeout(3000);
  
  console.log('🎥 کلیک روی اولین فیلم...');
  await page.click('div[id^="session-card-"]:first-child');
  await page.waitForTimeout(3000);
  
  console.log('🎫 کلیک روی اولین سانس...');
  await page.click('a[href*="/book/"]:first-child');
  await page.waitForTimeout(4000);
  
  // ==================== 3. بررسی رسیدن به صفحه انتخاب صندلی ====================
  console.log('\n🪑 بررسی صفحه انتخاب صندلی...');
  
  try {
    await page.waitForSelector('text=صحنه اجرا', { timeout: 8000 });
    console.log('✅ در صفحه انتخاب صندلی هستیم');
  } catch (error) {
    console.error('❌ به صفحه انتخاب صندلی نرسیدیم:', error.message);
    await page.screenshot({ path: 'seat-selection-error.png' });
    await browser.close();
    return;
  }
  
  // ==================== 4. پیدا کردن و کلیک روی اولین صندلی آزاد ====================
  console.log('💺 در حال پیدا کردن اولین صندلی آزاد...');
  
  // منتظر بارگذاری صندلی‌ها
  await page.waitForTimeout(2000);
  
  // روش‌های مختلف برای پیدا کردن اولین صندلی آزاد
  const freeSeatSelectors = [
    // روش 1: صندلی‌هایی که bg-gishe-white دارند و !bg-gishe-charcoal ندارند
    'span.cursor-pointer.bg-gishe-white:not([class*="bg-gishe-charcoal"]):not([class*="!bg-gishe-charcoal"])',
    
    // روش 2: صندلی‌های سفید که خاکستری نیستند
    'span.cursor-pointer[class*="bg-gishe-white"]:not([class*="charcoal"])',
    
    // روش 3: همه صندلی‌های قابل کلیک، سپس فیلتر کردن
    'span.cursor-pointer',
    
    // روش 4: صندلی‌هایی که متن دارند (شماره صندلی)
    'span.cursor-pointer:has-text(\\d)',
    
    // روش 5: XPath برای صندلی‌های آزاد
    'xpath=//span[contains(@class, "cursor-pointer") and contains(@class, "bg-gishe-white") and not(contains(@class, "bg-gishe-charcoal"))]'
  ];
  
  let freeSeatSelected = false;
  let selectedSeatNumber = '';
  
  for (const selector of freeSeatSelectors) {
    try {
      console.log(`🔍 جستجو با: ${selector}`);
      
      // صبر برای وجود حداقل یک صندلی
      await page.waitForSelector(selector, { timeout: 3000 });
      
      // گرفتن همه صندلی‌های مطابق
      const allSeats = await page.locator(selector).all();
      console.log(`📊 تعداد صندلی‌های پیدا شده: ${allSeats.length}`);
      
      if (allSeats.length > 0) {
        // بررسی هر صندلی برای اطمینان از آزاد بودن
        for (let i = 0; i < Math.min(allSeats.length, 10); i++) {
          const seat = allSeats[i];
          const seatClasses = await seat.getAttribute('class');
          const seatText = await seat.textContent();
          
          // بررسی اینکه صندلی آزاد است (حاوی bg-gishe-charcoal نباشد)
          if (seatClasses && !seatClasses.includes('bg-gishe-charcoal') && !seatClasses.includes('!bg-gishe-charcoal')) {
            console.log(`🎯 پیدا شد: صندلی ${seatText} (شماره ${i + 1} در لیست)`);
            
            // کلیک روی صندلی آزاد
            await seat.click();
            console.log(`✅ صندلی ${seatText} انتخاب شد`);
            
            freeSeatSelected = true;
            selectedSeatNumber = seatText || 'نامشخص';
            
            // صبر برای تأیید انتخاب
            await page.waitForTimeout(1000);
            
            // بررسی تغییر وضعیت صندلی
            const newClasses = await seat.getAttribute('class');
            if (newClasses && newClasses.includes('bg-gishe-red')) {
              console.log('✅ صندلی با موفقیت انتخاب و علامت‌گذاری شد');
            }
            
            break;
          } else {
            console.log(`⛔ صندلی ${seatText} آزاد نیست (کلاس: ${seatClasses?.substring(0, 50)}...)`);
          }
        }
      }
      
      if (freeSeatSelected) break;
      
    } catch (error) {
      console.log(`❌ ${selector} خطا: ${error.message}`);
    }
  }
  
  // ==================== 5. اگر روش‌های بالا کار نکرد ====================
  if (!freeSeatSelected) {
    console.log('\n🔄 استفاده از روش دستی برای پیدا کردن صندلی آزاد...');
    
    try {
      // پیدا کردن همه spanهای قابل کلیک
      const allClickableSpans = await page.locator('span.cursor-pointer').all();
      console.log(`🔢 تعداد کل عناصر قابل کلیک: ${allClickableSpans.length}`);
      
      for (let i = 0; i < allClickableSpans.length; i++) {
        const span = allClickableSpans[i];
        const classes = await span.getAttribute('class');
        const text = await span.textContent();
        
        if (classes) {
          // بررسی اینکه عنصر یک صندلی است (دارای bg-gishe-white و شماره)
          if (classes.includes('bg-gishe-white') && text && text.match(/^\d+$/)) {
            // بررسی اینکه صندلی فروخته/رزرو شده نیست
            if (!classes.includes('bg-gishe-charcoal') && !classes.includes('!bg-gishe-charcoal')) {
              console.log(`🎯 صندلی آزاد پیدا شد: شماره ${text}`);
              await span.click();
              console.log(`✅ صندلی ${text} انتخاب شد`);
              freeSeatSelected = true;
              selectedSeatNumber = text;
              break;
            } else {
              console.log(`⛔ صندلی ${text} فروخته/رزرو شده است`);
            }
          }
        }
      }
    } catch (error) {
      console.error('❌ خطا در روش دستی:', error.message);
    }
  }
  
  if (!freeSeatSelected) {
    console.error('\n❌ هیچ صندلی آزادی پیدا نکردم!');
    await page.screenshot({ path: 'no-free-seats.png', fullPage: true });
    await browser.close();
    return;
  }
  
  console.log(`\n✅ صندلی ${selectedSeatNumber} با موفقیت انتخاب شد`);
  
  // ==================== 6. کلیک روی دکمه "تایید و ادامه خرید" ====================
  console.log('\n🛒 در حال کلیک روی دکمه "تایید و ادامه خرید"...');
  
  // صبر کوتاه برای فعال شدن دکمه
  await page.waitForTimeout(1000);
  
  // چندین روش برای پیدا کردن دکمه
  const buttonSelectors = [
    'span:has-text("تایید و ادامه خرید")',
    'button:has-text("تایید و ادامه خرید")',
    'button[class*="bg-gishe-red"]:has-text("تایید")',
    'text=تایید و ادامه خرید',
    'xpath=//button[contains(., "تایید و ادامه خرید")]'
  ];
  
  let buttonClicked = false;
  
  for (const selector of buttonSelectors) {
    try {
      console.log(`🔍 جستجوی دکمه با: ${selector}`);
      await page.waitForSelector(selector, { timeout: 3000 });
      
      // بررسی فعال بودن دکمه
      const button = page.locator(selector).first();
      const isDisabled = await button.getAttribute('disabled');
      
      if (!isDisabled) {
        console.log(`✅ دکمه پیدا شد و فعال است`);
        
        // اسکرول به دکمه برای اطمینان
        await button.scrollIntoViewIfNeeded();
        await page.waitForTimeout(500);
        
        // کلیک روی دکمه
        await button.click();
        console.log(`✅ دکمه کلیک شد`);
        buttonClicked = true;
        
        // منتظر تغییر صفحه
        await page.waitForTimeout(2000);
        break;
      } else {
        console.log(`⚠️ دکمه غیرفعال است: ${selector}`);
        
        // بررسی دلیل غیرفعال بودن
        console.log('🔍 بررسی وضعیت انتخاب صندلی...');
        const selectedCount = await page.locator('span[class*="bg-gishe-red"]').count();
        console.log(`تعداد صندلی‌های انتخاب شده: ${selectedCount}`);
        
        // اگر صندلی انتخاب نشده، دوباره امتحان می‌کنیم
        if (selectedCount === 0) {
          console.log('🔄 صندلی انتخاب نشده، دوباره امتحان می‌کنم...');
          // پیدا کردن و کلیک روی یک صندلی آزاد دیگر
          const anotherSeat = await page.locator('span.cursor-pointer.bg-gishe-white:not([class*="charcoal"]):first-child');
          if (await anotherSeat.count() > 0) {
            await anotherSeat.click();
            console.log('✅ صندلی دیگر انتخاب شد');
            await page.waitForTimeout(1000);
          }
        }
      }
    } catch (error) {
      console.log(`❌ ${selector} کار نکرد: ${error.message}`);
    }
  }
  
  // ==================== 7. بررسی نتیجه ====================
  if (buttonClicked) {
    console.log('\n🔄 منتظر بارگذاری صفحه پرداخت...');
    
    // منتظر بارگذاری صفحه جدید
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    console.log('🎬 کلیک روی تایید و پرداخت...');
    await page.click('text=تایید و پرداخت');
    await page.waitForTimeout(3000);
    console.log('🎬 کلیک روی دکمه انصراف...');
    await page.click('text=انصراف');
    await page.waitForTimeout(2000);
    
    // بررسی URL جدید
    const currentUrl = page.url();
    console.log(`🔗 آدرس فعلی: ${currentUrl}`);
    
    // بررسی صفحه پرداخت
    if (currentUrl.includes('/book/') || currentUrl.includes('/payment/') || currentUrl.includes('/checkout/')) {
      console.log('✅ موفق! به صفحه پرداخت/تأیید منتقل شدید');
    } else {
      console.log('⚠️ ممکن است به صفحه دیگری منتقل شده باشید');
    }
    
    // اسکرین‌شات نهایی
    await page.screenshot({ 
      path: 'final-page.png',
      fullPage: true 
    });
    console.log('📸 اسکرین‌شات ذخیره شد: final-page.png');
    
    
  } else {
    console.error('\n❌ نتوانستم روی دکمه کلیک کنم');
    
    // بررسی وضعیت صفحه
    await page.screenshot({ 
      path: 'final-debug.png',
      fullPage: true 
    });
    console.log('📸 صفحه برای دیباگ ذخیره شد: final-debug.png');
  }
  
  // ==================== 8. مکث و بستن ====================
  console.log('\n⏳ 10 ثانیه مکث برای مشاهده نتیجه...');
  await page.waitForTimeout(10000);
  
  await browser.close();
  console.log('✅ مرورگر بسته شد - تست کامل شد!');
  
})().catch(error => {
  console.error('🔥 خطای اصلی:', error);
});




