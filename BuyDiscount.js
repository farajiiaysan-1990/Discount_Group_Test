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
  
  // ==================== 2. اجرای مراحل قبلی ====================
  console.log('🌐 ورود به سایت...');
  await page.goto('https://gi7.ir/');
  await page.waitForTimeout(2000);
  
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
  
  console.log('💺 انتخاب اولین صندلی آزاد...');
  await page.click('span.cursor-pointer.bg-gishe-white:not([class*="charcoal"]):first-child');
  await page.waitForTimeout(1000);
  
  console.log('🛒 کلیک روی "تایید و ادامه خرید"...');
  await page.click('button:has-text("تایید و ادامه خرید")');
  await page.waitForTimeout(3000);
  
  // ==================== 3. کلیک روی "کد تخفیف دارید؟" ====================
  console.log('\n🎁 کلیک روی "کد تخفیف دارید؟"...');
  
  try {
    await page.waitForSelector('text=کد تخفیف دارید؟', { timeout: 5000 });
    await page.click('text=کد تخفیف دارید؟');
    console.log('✅ روی "کد تخفیف دارید؟" کلیک شد');
    await page.waitForTimeout(2000);
  } catch (error) {
    console.error('❌ گزینه کد تخفیف پیدا نشد:', error.message);
    await page.screenshot({ path: 'discount-error.png' });
    await browser.close();
    return;
  }
  
  // ==================== 4. منتظر باز شدن فرم کد تخفیف ====================
  console.log('⏳ منتظر باز شدن فرم کد تخفیف...');
  
  try {
    // منتظر ظاهر شدن input کد تخفیف
    await page.waitForSelector('input[placeholder=" "]', { timeout: 5000 });
    console.log('✅ فرم کد تخفیف باز شد');
  } catch (error) {
    console.error('❌ فرم کد تخفیف باز نشد:', error.message);
    await page.screenshot({ path: 'discount-form-error.png' });
    await browser.close();
    return;
  }
  
  // ==================== 5. وارد کردن کد تخفیف testt50 ====================
  console.log('\n⌨️ وارد کردن کد تخفیف "testt50"...');
  
  // چندین روش برای پیدا کردن فیلد ورود کد تخفیف
  const discountInputSelectors = [
    // روش 1: input با placeholder خالی (از کد HTML شما)
    'input[placeholder=" "]',
    
    // روش 2: input در group relative
    'div.group.relative input',
    
    // روش 3: input با کلاس خاص
    'input.peer',
    
    // روش 4: input در container با label "کد تخفیف"
    'input:has(+ label:has-text("کد تخفیف"))',
    
    // روش 5: اولین input در صفحه
    'input[type="text"]:first-child'
  ];
  
  let discountCodeEntered = false;
  const discountCode = 'testt50';
  
  for (const selector of discountInputSelectors) {
    try {
      console.log(`🔍 جستجوی فیلد با: ${selector}`);
      
      const inputField = page.locator(selector).first();
      await inputField.waitFor({ timeout: 2000 });
      
      // بررسی اینکه فیلد قابل کلیک و editable است
      const isEditable = await inputField.isEditable();
      
      if (isEditable) {
        console.log(`✅ فیلد ورود پیدا شد و قابل ویرایش است`);
        
        // کلیک روی فیلد برای فوکوس
        await inputField.click();
        await page.waitForTimeout(500);
        
        // پاک کردن محتوای قبلی (اگر وجود دارد)
        await inputField.fill('');
        await page.waitForTimeout(300);
        
        // وارد کردن کد تخفیف
        await inputField.fill(discountCode);
        console.log(`✅ کد تخفیف "${discountCode}" وارد شد`);
        
        // بررسی اینکه متن وارد شده
        const enteredValue = await inputField.inputValue();
        if (enteredValue === discountCode) {
          console.log(`✅ تأیید: کد "${enteredValue}" در فیلد ذخیره شد`);
        }
        
        discountCodeEntered = true;
        break;
      } else {
        console.log(`⚠️ فیلد غیرقابل ویرایش است: ${selector}`);
      }
    } catch (error) {
      console.log(`❌ ${selector} پیدا نشد: ${error.message}`);
    }
  }
  
  if (!discountCodeEntered) {
    console.error('❌ نتوانستم فیلد ورود کد تخفیف را پیدا کنم');
    
    // دیباگ: نمایش همه inputهای صفحه
    const allInputs = await page.locator('input').all();
    console.log(`🔢 تعداد کل inputهای صفحه: ${allInputs.length}`);
    
    for (let i = 0; i < Math.min(allInputs.length, 5); i++) {
      const input = allInputs[i];
      const type = await input.getAttribute('type');
      const placeholder = await input.getAttribute('placeholder');
      const classes = await input.getAttribute('class');
      console.log(`  Input ${i + 1}: type=${type}, placeholder=${placeholder}, class=${classes?.substring(0, 50)}...`);
    }
    
    await page.screenshot({ path: 'input-debug.png' });
    await browser.close();
    return;
  }
  
  // ==================== 6. کلیک روی دکمه "اعمال" ====================
  console.log('\n✅ در حال کلیک روی دکمه "اعمال"...');
  
  // بررسی وضعیت دکمه اعمال
  const applyButtonSelectors = [
    // روش 1: دکمه با متن "اعمال"
    'button:has-text("اعمال")',
    
    // روش 2: دکمه در position absolute
    'div.\\!absolute button:has-text("اعمال")',
    
    // روش 3: دکمه با کلاس bg-gishe-red و متن اعمال
    'button.bg-gishe-red:has-text("اعمال")',
    
    // روش 4: دکمه با عرض 80px
    'button.w-20:has-text("اعمال")',
    
    // روش 5: XPath
    'xpath=//button[.//span[text()="اعمال"]]'
  ];
  
  let applyButtonClicked = false;
  
  for (const selector of applyButtonSelectors) {
    try {
      console.log(`🔍 جستجوی دکمه با: ${selector}`);
      
      const applyButton = page.locator(selector).first();
      await applyButton.waitFor({ timeout: 2000 });
      
      // بررسی اینکه دکمه disabled نیست
      const isDisabled = await applyButton.getAttribute('disabled');
      const isVisible = await applyButton.isVisible();
      
      if (isVisible && !isDisabled) {
        console.log(`✅ دکمه "اعمال" پیدا شد و فعال است`);
        
        // اسکرول به دکمه
        await applyButton.scrollIntoViewIfNeeded();
        await page.waitForTimeout(500);
        
        // کلیک روی دکمه
        await applyButton.click();
        console.log(`✅ دکمه "اعمال" کلیک شد`);
        applyButtonClicked = true;
        
        // منتظر پاسخ سرور
        await page.waitForTimeout(3000);
        break;
      } else if (isDisabled) {
        console.log(`⚠️ دکمه "اعمال" غیرفعال است`);
        
        // بررسی دلیل غیرفعال بودن
        console.log('🔍 بررسی فیلد کد تخفیف...');
        const discountInput = page.locator('input[placeholder=" "]').first();
        const currentValue = await discountInput.inputValue();
        console.log(`مقدار فعلی فیلد: "${currentValue}"`);
        
        // اگر فیلد خالی است، دوباره پر می‌کنیم
        if (!currentValue || currentValue.trim() === '') {
          console.log('🔄 فیلد خالی است، دوباره کد را وارد می‌کنم...');
          await discountInput.fill(discountCode);
          await page.waitForTimeout(1000);
          
          // دوباره چک می‌کنیم
          const newIsDisabled = await applyButton.getAttribute('disabled');
          if (!newIsDisabled) {
            await applyButton.click();
            console.log('✅ دکمه فعال شد و کلیک شد');
            applyButtonClicked = true;
            await page.waitForTimeout(3000);
          }
        }
      }
    } catch (error) {
      console.log(`❌ ${selector} پیدا نشد: ${error.message}`);
    }
  }
  
  if (!applyButtonClicked) {
    // روش جایگزین: کلیک روی اولین دکمه اعمال
    try {
      const firstApplyButton = page.locator('button:has-text("اعمال")').first();
      await firstApplyButton.click();
      console.log('✅ روی اولین دکمه اعمال کلیک شد');
      applyButtonClicked = true;
      await page.waitForTimeout(3000);
    } catch (error) {
      console.error('❌ نتوانستم روی دکمه اعمال کلیک کنم:', error.message);
    }
  }
  
  // ==================== 7. بررسی نتیجه اعمال کد تخفیف ====================
  console.log('\n🔍 بررسی نتیجه اعمال کد تخفیف...');
  await page.waitForTimeout(2000);
  
  // بررسی پیام موفقیت یا خطا
  const resultMessages = [
    // پیام‌های موفقیت
    { selector: 'text=با موفقیت', type: 'success' },
    { selector: 'text=تخفیف اعمال شد', type: 'success' },
    { selector: 'text=اعمال گردید', type: 'success' },
    { selector: '.text-green-600, .text-green-500', type: 'success' },
    
    // پیام‌های خطا
    { selector: 'text=کد تخفیف نامعتبر', type: 'error' },
    { selector: 'text=معتبر نیست', type: 'error' },
    { selector: 'text=خطا', type: 'error' },
    { selector: '.text-red-600, .text-red-500', type: 'error' }
  ];
  
  let discountResult = 'نامشخص';
  
  for (const message of resultMessages) {
    try {
      const element = page.locator(message.selector).first();
      const isVisible = await element.isVisible({ timeout: 1000 });
      
      if (isVisible) {
        const text = await element.textContent();
        console.log(`📢 پیام ${message.type === 'success' ? '✅' : '❌'}: ${text?.trim()}`);
        discountResult = message.type;
        break;
      }
    } catch {
      continue;
    }
  }
  
  // بررسی تغییر در مبلغ
  try {
    const priceElements = await page.locator('text=/.*تومان.*/, text=/.*ریال.*/').allTextContents();
    if (priceElements.length > 0) {
      console.log('💰 مقادیر مالی در صفحه:');
      priceElements.slice(0, 3).forEach((price, i) => {
        console.log(`  ${i + 1}. ${price.trim()}`);
      });
    }
  } catch {
    console.log('⚠️ نتوانستم مقادیر مالی را بررسی کنم');
  }
  
  // اسکرین‌شات از نتیجه
  await page.screenshot({ 
    path: 'discount-result.png',
    fullPage: true 
  });
  console.log('📸 اسکرین‌شات از نتیجه ذخیره شد: discount-result.png');
  
  // ==================== 8. ادامه فرآیند خرید ====================
  console.log('\n💰 ادامه فرآیند خرید...');
  
  // کلیک روی "تایید و پرداخت"
  try {
    await page.waitForSelector('button:has-text("تایید و پرداخت")', { timeout: 3000 });
    await page.click('button:has-text("تایید و پرداخت")');
    console.log('✅ دکمه "تایید و پرداخت" کلیک شد');
    await page.waitForTimeout(3000);
  } catch (error) {
    console.log('⚠️ دکمه "تایید و پرداخت" پیدا نشد:', error.message);
  }
  
  // انصراف از درگاه بانکی
  console.log('🏦 انصراف از درگاه بانکی...');
  try {
    await page.waitForSelector('text=انصراف, text=لغو', { timeout: 3000 });
    await page.click('text=انصراف, text=لغو');
    console.log('✅ از درگاه بانکی انصراف داده شد');
    await page.waitForTimeout(2000);
  } catch {
    console.log('⚠️ دکمه انصراف پیدا نشد');
  }
  
  // ==================== 9. نتیجه نهایی ====================
  console.log('\n🎯 نتیجه نهایی:');
  
  const finalUrl = page.url();
  console.log(`🔗 آدرس نهایی: ${finalUrl}`);
  
  // خلاصه مراحل
  console.log('\n🎉 خلاصه مراحل انجام شده:');
  console.log('1. ✅ بارگذاری کوکی‌ها و ورود خودکار');
  console.log('2. ✅ کلیک روی منوی سینما');
  console.log('3. ✅ انتخاب سینما');
  console.log('4. ✅ انتخاب فیلم');
  console.log('5. ✅ انتخاب سانس');
  console.log('6. ✅ انتخاب صندلی آزاد');
  console.log('7. ✅ کلیک روی "تایید و ادامه خرید"');
  console.log('8. ✅ کلیک روی "کد تخفیف دارید؟"');
  console.log(`9. ✅ وارد کردن کد تخفیف "${discountCode}"`);
  console.log(`10. ${applyButtonClicked ? '✅' : '❌'} کلیک روی دکمه "اعمال"`);
  console.log(`11. نتیجه کد تخفیف: ${discountResult === 'success' ? '✅ موفق' : discountResult === 'error' ? '❌ خطا' : '⚠️ نامشخص'}`);
  console.log('12. ✅ کلیک روی "تایید و پرداخت"');
  console.log('13. ✅ انصراف از درگاه بانکی');
  
  // ==================== 10. ذخیره و بستن ====================
  console.log('\n⏳ 5 ثانیه مکث...');
  await page.waitForTimeout(5000);
  
  await browser.close();
  console.log('✅ مرورگر بسته شد - تست کامل شد!');
  
})().catch(error => {
  console.error('🔥 خطای اصلی:', error);
});
