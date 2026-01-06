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
  
  // ==================== 2. ورود به سایت ====================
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
  
  // ==================== 3. کلیک روی سینما ====================
  console.log('🎬 کلیک روی منوی سینما...');
  await page.click('text=سینما');
  await page.waitForTimeout(3000);
  
  // ==================== 4. کلیک روی سینمای انتخاب شده ====================
  console.log('🏛️ کلیک روی سینمای انتخاب شده...');
  await page.click('[class*="content-item"]:first-child');
  await page.waitForTimeout(3000);
  
  // ==================== 5. کلیک روی اولین فیلم ====================
  console.log('🎥 کلیک روی اولین فیلم...');
  await page.click('div[id^="session-card-"]:first-child');
  await page.waitForTimeout(3000);
  
  // ==================== 6. صبر برای بارگذاری لیست سانس‌ها ====================
  console.log('⏳ منتظر بارگذاری لیست سانس‌ها...');
  
  try {
    // منتظر ظاهر شدن اولین سانس
    await page.waitForSelector('a[href*="/book/"]', { timeout: 8000 });
    console.log('✅ لیست سانس‌ها بارگذاری شد');
  } catch (error) {
    console.error('❌ خطا در بارگذاری سانس‌ها:', error.message);
    await page.screenshot({ path: 'sessions-error.png' });
    await browser.close();
    return;
  }
  
  // ==================== 7. کلیک روی اولین سانس ====================
  console.log('🎫 در حال کلیک روی اولین سانس...');
  
  // چندین روش برای کلیک روی اولین سانس:
  const sessionSelectors = [
    // روش 1: اولین لینک با href حاوی /book/
    'a[href*="/book/"]:first-child',
    
    // روش 2: اولین دکمه خرید
    'button:has-text("خرید"):first-child',
    
    // روش 3: سانس 16:00
    // 'text=سانس 16:00',
    
    // روش 4: اولین المنت در اولین سالن
    'div.mt-2 > div:first-child a:first-child',
    
    // روش 5: اولین a با کلاس rounded-md
    'a[class*="rounded-md"]:first-child',
    
    // روش 6: لینک سانس 16:00 مستقیم
    // 'a[href="/book/11736795/"]'
  ];
  
  let sessionClicked = false;
  let usedSelector = '';
  
  for (const selector of sessionSelectors) {
    try {
      console.log(`🔍 امتحان: ${selector}`);
      await page.waitForSelector(selector, { timeout: 2000 });
      await page.click(selector);
      console.log(`✅ کلیک موفق با: ${selector}`);
      sessionClicked = true;
      usedSelector = selector;
      break;
    } catch (error) {
      console.log(`❌ ${selector} کار نکرد: ${error.message}`);
    }
  }
  
  // ==================== 8. منتظر بارگذاری صفحه خرید ====================
  if (sessionClicked) {
    console.log('🔄 منتظر بارگذاری صفحه خرید بلیت...');
    
    // منتظر بارگذاری صفحه جدید
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    
    // بررسی URL فعلی
    const currentUrl = page.url();
    console.log(`🔗 آدرس فعلی: ${currentUrl}`);
    
    // بررسی اینکه آیا در صفحه خرید هستیم
    const urlCheck = currentUrl.includes('/book/');
    console.log(`📋 آیا در صفحه خرید هستیم؟ ${urlCheck ? '✅ بله' : '❌ خیر'}`);
    
    // بررسی عناصر صفحه خرید
    const purchaseSelectors = [
      'text=انتخاب صندلی',
      'text=صندلی',
      'button:has-text("ادامه")',
      'div[class*="seat"]',
      'text=سالن'
    ];
    
    let purchasePageVerified = false;
    for (const selector of purchaseSelectors) {
      try {
        await page.waitForSelector(selector, { timeout: 3000 });
        console.log(`✅ المنت ${selector} یافت شد`);
        purchasePageVerified = true;
      } catch {
        // ادامه بررسی
      }
    }
    
    if (purchasePageVerified) {
      console.log('✅ صفحه خرید بلیت بارگذاری شد');
    } else {
      console.log('⚠️ ممکن است صفحه خرید کامل بارگذاری نشده باشد');
    }
    
    // اسکرین‌شات از صفحه خرید
    await page.screenshot({ 
      path: 'purchase-page.png',
      fullPage: true 
    });
    console.log('📸 اسکرین‌شات ذخیره شد: purchase-page.png');
    
    // خلاصه مراحل
    console.log('\n🎉 خلاصه مراحل انجام شده:');
    console.log('1. ✅ بارگذاری کوکی‌ها');
    console.log('2. ✅ ورود خودکار');
    console.log('3. ✅ کلیک روی منوی سینما');
    console.log('4. ✅ کلیک روی سینمای انتخاب شده');
    console.log('5. ✅ کلیک روی اولین فیلم');
    console.log('6. ✅ کلیک روی اولین سانس');
    console.log(`7. ✅ انتقال به صفحه خرید (با ${usedSelector})`);
    
    // ذخیره اطلاعات صفحه
    const pageTitle = await page.title();
    console.log(`📝 عنوان صفحه: ${pageTitle}`);
    
  } else {
    console.error('\n❌ نتوانستم روی سانس کلیک کنم');
    
    // دیباگ: نمایش تعداد سانس‌های موجود
    const sessionCount = await page.locator('a[href*="/book/"]').count();
    console.log(`🔢 تعداد سانس‌های یافت شده: ${sessionCount}`);
    
    // نمایش چند سانس اول
    for (let i = 0; i < Math.min(sessionCount, 3); i++) {
      const sessionText = await page.locator('a[href*="/book/"]').nth(i).textContent();
      console.log(`سانس ${i + 1}: ${sessionText?.substring(0, 50)}...`);
    }
    
    // ذخیره صفحه برای دیباگ
    await page.screenshot({ 
      path: 'debug-sessions.png',
      fullPage: true 
    });
    console.log('📸 صفحه ذخیره شد: debug-sessions.png');
  }
  
  // ==================== 9. مکث و بستن ====================
  console.log('\n⏳ 10 ثانیه مکث برای مشاهده نتیجه...');
  await page.waitForTimeout(10000);
  
  // ذخیره کوکی‌های جدید (اگر لازم است)
  const newCookies = await context.cookies();
  fs.writeFileSync('cookies-updated.json', JSON.stringify(newCookies, null, 2));
  console.log('💾 کوکی‌های به‌روزرسانی شده ذخیره شد: cookies-updated.json');
  
  await browser.close();
  console.log('✅ مرورگر بسته شد');
  
})().catch(error => {
  console.error('🔥 خطای اصلی:', error);
});




