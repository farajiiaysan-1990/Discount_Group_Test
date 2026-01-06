// const { chromium } = require('playwright');
// const fs = require('fs');

// (async () => {
//   const browser = await chromium.launch({ headless: false });
//   const context = await browser.newContext();
//   const page = await context.newPage();

//   // دستی لاگین کن در admin.gi7.ir
//   await page.goto('https://admin.gi7.ir/login/');
//   console.log('دستی لاگین کن...');
//   console.log('1. شماره: 09143723576');
//   console.log('2. رمز: password');
//   console.log('3. کد پیامک وارد کن');
//   console.log('4. روی ورود کلیک کن');
  
//   // منتظر 2 دقیقه
//   await page.waitForTimeout(120000);
  
//   // ذخیره کوکی‌های ادمین
//   const adminCookies = await context.cookies();
//   fs.writeFileSync('admin-cookies.json', JSON.stringify(adminCookies, null, 2));
  
//   console.log(`✅ ${adminCookies.length} کوکی ادمین ذخیره شد`);
  
//   await browser.close();
// })();



const { chromium } = require('playwright');
const fs = require('fs');

(async () => {
  const browser = await chromium.launch({ headless: false, slowMo: 300 });
  const context = await browser.newContext();
  
  // بارگذاری کوکی
  const cookies = JSON.parse(fs.readFileSync('admin-cookies.json', 'utf-8'));
  await context.addCookies(cookies);
  
  const page = await context.newPage();
  
  try {
    // مراحل قبلی
    await page.goto('https://admin.gi7.ir/reserves');
    await page.waitForTimeout(1000);
    
    await page.click('text=تخفیف ها');
    await page.waitForTimeout(1000);
    
    await page.click('text=تخفیف های گروهی');
    await page.waitForTimeout(2000);
    
    await page.click('a[href="/add-group-discount"]');
    await page.waitForTimeout(2000);
    
    // پر کردن فیلدهای قبلی
    await page.fill('input[name="title"], input[placeholder*="عنوان"]', 'تست اتوماتیک');
    await page.waitForTimeout(500);
    
    await page.fill('input[name*="prefix"], input[name*="code"], input[placeholder*="پیشوند"]', 'azq');
    await page.waitForTimeout(500);
    
    console.log('✅ فیلدهای اولیه پر شد');
    
    // ===== 1. انتخاب از ant-select "دسته بندی کدتخفیف" =====
    console.log('\n📂 انتخاب "دسته بندی کدتخفیف"...');
    
    // روش مستقیم: پیدا کردن ant-select بعد از label
    const categoryLabel = page.locator('label:has-text("دسته بندی کدتخفیف")');
    if (await categoryLabel.count() > 0) {
      console.log('✅ برچسب دسته بندی پیدا شد');
      
      // پیدا کردن ant-select نزدیک آن
      const antSelect = categoryLabel.locator('xpath=following::div[contains(@class, "ant-select")][1]');
      
      if (await antSelect.count() > 0) {
        console.log('✅ ant-select دسته بندی پیدا شد');
        
        await antSelect.click();
        await page.waitForTimeout(1500);
        
        // منتظر باز شدن dropdown
        await page.waitForSelector('.ant-select-dropdown:visible', { timeout: 3000 });
        
        // انتخاب گزینه "test"
        const testOption = page.locator('.ant-select-item:has-text("test"):visible').first();
        if (await testOption.count() > 0) {
          await testOption.click();
          console.log('✅ گزینه "test" انتخاب شد');
          await page.waitForTimeout(1000);
        } else {
          console.log('⚠️ گزینه test پیدا نشد، لیست گزینه‌ها:');
          
          // نمایش همه گزینه‌های موجود
          const allOptions = await page.locator('.ant-select-item:visible').all();
          for (let i = 0; i < Math.min(allOptions.length, 10); i++) {
            const text = await allOptions[i].textContent();
            console.log(`  ${i + 1}. "${text?.trim()}"`);
          }
          
          await page.keyboard.press('Escape');
        }
      }
    }
    
    // ===== 2. انتخاب از ant-select "نوع کد تخفیف" =====
    console.log('\n🎯 انتخاب "نوع کد تخفیف"...');
    
    const typeLabel = page.locator('label:has-text("نوع کد تخفیف")');
    if (await typeLabel.count() > 0) {
      console.log('✅ برچسب نوع کد تخفیف پیدا شد');
      
      // پیدا کردن ant-select نزدیک آن
      const antSelect = typeLabel.locator('xpath=following::div[contains(@class, "ant-select")][1]');
      
      if (await antSelect.count() > 0) {
        console.log('✅ ant-select نوع کد تخفیف پیدا شد');
        
        await antSelect.click();
        await page.waitForTimeout(1500);
        
        // منتظر باز شدن dropdown
        await page.waitForSelector('.ant-select-dropdown:visible', { timeout: 3000 });
        
        // روش 1: جستجوی گزینه "عمومی"
        const publicOption = page.locator('.ant-select-item:has-text("عمومی"):visible').first();
        
        if (await publicOption.count() > 0) {
          await publicOption.click();
          console.log('✅ گزینه "عمومی" انتخاب شد');
          await page.waitForTimeout(1000);
        } else {
          // روش 2: جستجوی گزینه‌های مشابه
          console.log('⚠️ گزینه "عمومی" پیدا نشد، جستجوی گزینه‌های مشابه...');
          
          const similarOptions = [
            'عمومی',
            'public',
            'general',
            'همگانی',
            'عام'
          ];
          
          let optionSelected = false;
          for (const optionText of similarOptions) {
            const option = page.locator(`.ant-select-item:has-text("${optionText}"):visible`).first();
            if (await option.count() > 0) {
              await option.click();
              console.log(`✅ گزینه "${optionText}" انتخاب شد`);
              optionSelected = true;
              await page.waitForTimeout(1000);
              break;
            }
          }
          
          if (!optionSelected) {
            // نمایش همه گزینه‌های موجود
            const allOptions = await page.locator('.ant-select-item:visible').all();
            console.log(`🔢 تعداد گزینه‌های موجود: ${allOptions.length}`);
            
            for (let i = 0; i < Math.min(allOptions.length, 15); i++) {
              const text = await allOptions[i].textContent();
              console.log(`  ${i + 1}. "${text?.trim()}"`);
            }
            
            // انتخاب اولین گزینه به عنوان جایگزین
            if (allOptions.length > 0) {
              await allOptions[0].click();
              console.log('⚠️ اولین گزینه انتخاب شد (به عنوان جایگزین)');
            }
            
            await page.keyboard.press('Escape');
          }
        }
      }
    }
    
    // ===== 3. بررسی انتخاب شده بودن گزینه‌ها =====
    console.log('\n🔍 بررسی انتخاب‌های انجام شده...');
    
    // بررسی ant-select دسته بندی
    const categorySelectValue = page.locator('label:has-text("دسته بندی کدتخفیف") + .ant-select .ant-select-selection-item');
    if (await categorySelectValue.count() > 0) {
      const value = await categorySelectValue.textContent();
      console.log(`  دسته بندی انتخاب شده: "${value?.trim()}"`);
    }
    
    // بررسی ant-select نوع کد تخفیف
    const typeSelectValue = page.locator('label:has-text("نوع کد تخفیف") + .ant-select .ant-select-selection-item');
    if (await typeSelectValue.count() > 0) {
      const value = await typeSelectValue.textContent();
      console.log(`  نوع کد تخفیف انتخاب شده: "${value?.trim()}"`);
    }
    
    // ===== 4. پر کردن فیلدهای عددی =====
    console.log('\n🔢 پر کردن فیلدهای عددی...');
    
    const fillNumericField = async (name, placeholderPart, value) => {
      const selector = `input[name="${name}"], input[placeholder*="${placeholderPart}"]`;
      const input = page.locator(selector).first();
      
      if (await input.count() > 0) {
        await input.clear();
        await input.fill(value.toString());
        console.log(`✅ ${placeholderPart}: ${value}`);
        await page.waitForTimeout(300);
      } else {
        console.log(`⚠️ فیلد ${placeholderPart} پیدا نشد`);
      }
    };
    
    await fillNumericField('discountPercentage', 'درصد تخفیف', 100);
    await fillNumericField('quantity', 'تعداد کد تخفیف', 3);
    await fillNumericField('filmOwnerPercentage', 'درصد سهم صاحب فیلم', 50);
    await fillNumericField('cinemaOwnerPortion', 'درصد سهم صاحب سینما', 50);
    
    // ===== 5. پر کردن فیلدهای تاریخ =====
    console.log('\n📅 پر کردن فیلدهای تاریخ...');
    
    // پیدا کردن کانتینر تاریخ‌ها
    const dateContainer = page.locator('div.flex.justify-between:has(input[placeholder="از"])').first();
    
    if (await dateContainer.count() > 0) {
      console.log('✅ کانتینر تاریخ پیدا شد');
      
      const startDateInput = dateContainer.locator('input[placeholder="از"]').first();
      const endDateInput = dateContainer.locator('input[placeholder="تا"]').first();
      
      if (await startDateInput.count() > 0) {
        await startDateInput.clear();
        await startDateInput.fill('۱۴۰۴/۱۰/۰۸');
        console.log('✅ تاریخ شروع: ۱۴۰۴/۱۰/۰۸');
        await page.waitForTimeout(500);
      }
      
      if (await endDateInput.count() > 0) {
        await endDateInput.clear();
        await endDateInput.fill('۱۴۰۴/۱۰/۱۵');
        console.log('✅ تاریخ پایان: ۱۴۰۴/۱۰/۱۵');
        await page.waitForTimeout(500);
      }
    }
    
    // ===== 6. اسکرین‌شات قبل از ارسال =====
    await page.screenshot({ path: 'form-before-submit.png' });
    console.log('\n📸 فرم قبل از ارسال: form-before-submit.png');
    
    // ===== 7. کلیک روی دکمه "ایجاد تخفیف" =====
    console.log('\n🚀 کلیک روی دکمه "ایجاد تخفیف"...');
    
    // روش‌های مختلف برای پیدا کردن دکمه
    const buttonSelectors = [
      'button:has-text("ایجاد تخفیف")',
      'button[type="submit"]:has-text("ایجاد تخفیف")',
      'button.ant-btn-primary:has-text("ایجاد تخفیف")',
      'button:has-text("ایجاد")',
      'button[type="submit"]'
    ];
    
    let buttonClicked = false;
    
    for (const selector of buttonSelectors) {
      const button = page.locator(selector);
      
      if (await button.count() > 0) {
        const isVisible = await button.isVisible();
        const isEnabled = await button.isEnabled();
        
        console.log(`🔍 دکمه با selector "${selector}" پیدا شد`);
        console.log(`   قابل مشاهده: ${isVisible}`);
        console.log(`   فعال: ${isEnabled}`);
        
        if (isVisible && isEnabled) {
          // اسکرین‌شات قبل از کلیک
          await page.screenshot({ path: 'before-button-click.png' });
          
          console.log(`✅ کلیک روی دکمه "${selector}"...`);
          
          // استفاده از کلیک با waitFor
          await button.waitFor({ state: 'visible' });
          await button.scrollIntoViewIfNeeded();
          
          // کلیک با موقعیت‌های مختلف
          try {
            await button.click({ force: true });
            console.log('✅ کلیک موفقیت‌آمیز بود');
          } catch (clickError) {
            console.log(`⚠️ خطا در کلیک اول: ${clickError.message}`);
            
            // روش جایگزین: کلیک با mouse
            const box = await button.boundingBox();
            if (box) {
              await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
              console.log('✅ کلیک با mouse انجام شد');
            }
          }
          
          buttonClicked = true;
          await page.waitForTimeout(3000);
          
          // بررسی موفقیت‌آمیز بودن
          await checkSuccess(page);
          break;
        }
      }
    }
    
    if (!buttonClicked) {
      console.log('⚠️ نتوانست دکمه "ایجاد تخفیف" را پیدا کند');
      
      // نمایش همه دکمه‌های صفحه
      const allButtons = await page.locator('button').all();
      console.log(`🔢 تعداد کل دکمه‌ها: ${allButtons.length}`);
      
      for (let i = 0; i < Math.min(allButtons.length, 10); i++) {
        const button = allButtons[i];
        const text = await button.textContent();
        const isVisible = await button.isVisible();
        const isEnabled = await button.isEnabled();
        
        console.log(`  دکمه ${i}: "${text?.trim()}" - قابل مشاهده: ${isVisible} - فعال: ${isEnabled}`);
        
        // اگر دکمه "ایجاد تخفیف" را پیدا کنیم
        if (text && text.includes('ایجاد')) {
          console.log(`🎯 دکمه احتمالی پیدا شد: "${text.trim()}"`);
          
          try {
            await button.click();
            console.log('✅ روی دکمه احتمالی کلیک شد');
            buttonClicked = true;
            await page.waitForTimeout(3000);
            await checkSuccess(page);
            break;
          } catch (error) {
            console.log(`⚠️ خطا در کلیک روی دکمه احتمالی: ${error.message}`);
          }
        }
      }
    }
    
    // ===== 8. بررسی نتیجه =====
    console.log('\n🔍 بررسی نتیجه ارسال فرم...');
    
    // صبر برای لود صفحه جدید یا نمایش پیام
    await page.waitForTimeout(5000);
    
    // بررسی URL تغییر کرده است یا نه
    const currentUrl = page.url();
    console.log(`🌐 URL فعلی: ${currentUrl}`);
    
    if (currentUrl.includes('/add-group-discount')) {
      console.log('⚠️ هنوز در صفحه فرم هستیم');
      
      // بررسی خطاها
      const errorMessages = page.locator('.ant-form-item-explain-error, .text-red-600, .error-message');
      if (await errorMessages.count() > 0) {
        const errors = await errorMessages.all();
        console.log('❌ خطاهای فرم:');
        for (const error of errors) {
          const text = await error.textContent();
          console.log(`  - ${text?.trim()}`);
        }
      }
    } else {
      console.log('✅ صفحه تغییر کرد، احتمالاً فرم ارسال شده است');
    }
    
    // اسکرین‌شات نهایی
    await page.screenshot({ path: 'final-result.png' });
    console.log('\n📸 نتیجه نهایی: final-result.png');
    
    // ===== 9. صبر نهایی =====
    console.log('\n⏰ 3 ثانیه صبر نهایی...');
    await page.waitForTimeout(3000);
    
  } catch (error) {
    console.error('🔥 خطای اصلی:', error.message);
    console.error(error.stack);
    
    try {
      await page.screenshot({ path: 'critical-error.png' });
      console.log('📸 اسکرین‌شات از خطا: critical-error.png');
    } catch (e) {
      console.log('❌ نتوانست اسکرین‌شات بگیرد');
    }
  }
  
  await browser.close();
  console.log('✅ اسکریپت کامل شد');
})();

// تابع برای بررسی موفقیت‌آمیز بودن
async function checkSuccess(page) {
  console.log('\n🔍 بررسی پیام موفقیت...');
  
  const successSelectors = [
    '.ant-message-success',
    '.ant-alert-success',
    'div:has-text("با موفقیت")',
    'div:has-text("success")',
    'div:has-text("ایجاد شد")',
    '.text-green-600'
  ];
  
  for (const selector of successSelectors) {
    const element = page.locator(selector);
    if (await element.count() > 0) {
      const text = await element.textContent();
      console.log(`🎉 پیام موفقیت: "${text?.trim()}"`);
      await page.screenshot({ path: 'success-message.png' });
      return true;
    }
  }
  
  console.log('⚠️ پیام موفقیت واضحی پیدا نشد');
  return false;
}





