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
  
//   // 1. ورود به سایت و صفحه کیف پول
//   await page.goto('https://gi7.ir/');
  
//   try {
//     // 2. کلیک روی پروفایل
//     await page.waitForSelector('text=پروفایل', { timeout: 10000 });
//     await page.click('text=پروفایل');
//     console.log('✅ روی پروفایل کلیک شد.');
    
//     // 3. منتظر منو و کلیک روی کیف پول
//     await page.waitForTimeout(1000);
//     await page.click('text=کیف پول');
//     console.log('✅ روی کیف پول کلیک شد.');
    
//     // 4. منتظر بارگیری صفحه کیف پول
//     await page.waitForTimeout(2000);
    
//     // 5. کلیک روی دکمه "برداشت از کیف پول"
//     const payButtonSelector = 'button:has-text("برداشت از کیف پول")';
//     await page.waitForSelector(payButtonSelector, { timeout: 5000 });
//     await page.click(payButtonSelector);
//     console.log('✅ روی دکمه برداشت از کیف پول کلیک شد.');
    
//     // 6. منتظر باز شدن فرم
//     await page.waitForTimeout(2000);
    
//     // 7. پیدا کردن input بر اساس label "نام و نام‌خانوادگی"
//     try {
//       // روش 1: استفاده از XPath برای پیدا کردن input بعد از label
//       const nameInput = page.locator('xpath=//label[contains(text(), "نام و نام‌خانوادگی")]/following-sibling::input | //label[contains(text(), "نام و نام‌خانوادگی")]/../input');
      
//       // روش 2: اگر روش بالا کار نکرد، این را امتحان کنید
//       // const nameInput = page.locator('label:has-text("نام و نام‌خانوادگی") + input');
      
//       await nameInput.waitFor({ state: 'visible', timeout: 5000 });
//       console.log('✅ فیلد نام پیدا شد.');
      
//       // کلیک و پر کردن فیلد
//       await nameInput.click();
//       await nameInput.fill('علی محمدی');
//       console.log('✅ فیلد نام و نام خانوادگی پر شد: علی محمدی');
      
//       // بررسی مقدار وارد شده
//       const enteredValue = await nameInput.inputValue();
//       console.log(`مقدار وارد شده: ${enteredValue}`);
      
//     } catch (error) {
//       console.log('❌ روش اول جواب نداد، روش جایگزین را امتحان می‌کنم...');
      
//       // روش جایگزین: پیدا کردن بر اساس ساختار کلی
//       // از آنجایی که label و input احتمالاً در یک container هستند
//       const formContainer = page.locator('div:has(> label:has-text("نام و نام‌خانوادگی"))');
      
//       if (await formContainer.count() > 0) {
//         const nameInput = formContainer.locator('input').first();
//         await nameInput.click();
//         await nameInput.fill('علی محمدی');
//         console.log('✅ فیلد نام پر شد (روش جایگزین)');
//       } else {
//         // روش سوم: همه input‌ها را بررسی کن
//         const allInputs = await page.$$('input');
//         console.log(`تعداد input‌های پیدا شده: ${allInputs.length}`);
        
//         // اسکرین‌شات برای دیباگ
//         await page.screenshot({ 
//           path: 'form-debug.png',
//           fullPage: false
//         });
//         console.log('📸 اسکرین‌شات برای دیباگ در form-debug.png ذخیره شد.');
        
//         // اولین input خالی را پیدا کن و پر کن
//         for (let i = 0; i < allInputs.length; i++) {
//           const value = await allInputs[i].inputValue();
//           if (!value) {
//             await allInputs[i].click();
//             await allInputs[i].fill('علی محمدی');
//             console.log(`✅ فیلد شماره ${i + 1} پر شد`);
//             break;
//           }
//         }
//       }
//     }
    
//     // 8. کمی صبر و اسکرین‌شات
//     await page.waitForTimeout(1000);
//     await page.screenshot({ 
//       path: 'withdrawal-form-filled.png',
//       fullPage: true
//     });
//     console.log('📸 اسکرین‌شات فرم در withdrawal-form-filled.png ذخیره شد.');
    
//   } catch (error) {
//     console.error('❌ خطا در فرآیند:', error.message);
    
//     // اسکرین‌شات برای دیباگ
//     await page.screenshot({ 
//       path: 'error-debug.png',
//       fullPage: true
//     });
//     console.log('🔍 اسکرین‌شات خطا در error-debug.png ذخیره شد.');
//   }
  
//   await page.waitForTimeout(3000);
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
    
    // 5. کلیک روی دکمه "برداشت از کیف پول"
    const payButtonSelector = 'button:has-text("برداشت از کیف پول")';
    await page.waitForSelector(payButtonSelector, { timeout: 5000 });
    await page.click(payButtonSelector);
    console.log('✅ روی دکمه برداشت از کیف پول کلیک شد.');
    
    // 6. منتظر باز شدن فرم
    await page.waitForTimeout(2000);
    
    // 7. پر کردن فیلد "نام و نام‌خانوادگی"
    try {
      const nameInput = page.locator('xpath=//label[contains(text(), "نام و نام‌خانوادگی")]/following-sibling::input | //label[contains(text(), "نام و نام‌خانوادگی")]/../input');
      await nameInput.waitFor({ state: 'visible', timeout: 5000 });
      await nameInput.fill('علی محمدی');
      console.log('✅ فیلد نام و نام خانوادگی پر شد: علی محمدی');
    } catch (error) {
      console.log('⚠️ فیلد نام پیدا نشد');
    }
    
    // 8. پر کردن فیلد "مبلغ" - روش قطعی با توجه به ساختار
    console.log('🔍 در حال پیدا کردن فیلد مبلغ...');
    
    // روش 1: پیدا کردن div.group.relative که داخلش "تومان" دارد
    try {
      // container اصلی فیلد مبلغ را پیدا کن
      const amountContainer = page.locator('div.group.relative:has(div.text-gishe-neutral-60:has-text("تومان"))');
      await amountContainer.waitFor({ state: 'visible', timeout: 3000 });
      
      // input داخل این container را پیدا کن
      const amountInput = amountContainer.locator('input');
      await amountInput.click();
      await amountInput.fill('20');
      console.log('✅ فیلد مبلغ پر شد: 20 (با container "تومان")');
      
    } catch (error) {
      console.log('❌ روش 1 جواب نداد، روش 2...');
      
      // روش 2: پیدا کردن label "مبلغ" که در container خاصی است
      try {
        // همه containerهایی که label "مبلغ" دارند
        const containersWithAmountLabel = page.locator('div:has(> label:has-text("مبلغ"))');
        const count = await containersWithAmountLabel.count();
        console.log(`تعداد containerهای با label مبلغ: ${count}`);
        
        // container دوم (احتمالاً فیلد مبلغ) را انتخاب کن
        if (count >= 2) {
          const amountContainer = containersWithAmountLabel.nth(1); // دومی
          const amountInput = amountContainer.locator('input');
          await amountInput.click();
          await amountInput.fill('20');
          console.log('✅ فیلد مبلغ پر شد: 20 (container دوم)');
        }
        
      } catch (error) {
        console.log('❌ روش 2 جواب نداد، روش 3...');
        
        // روش 3: استفاده از JavaScript با توجه به ساختار دقیق
        const filled = await page.evaluate(() => {
          // پیدا کردن div که داخلش "تومان" دارد
          const allDivs = Array.from(document.querySelectorAll('div'));
          const tomanDiv = allDivs.find(div => 
            div.textContent && div.textContent.trim() === 'تومان'
          );
          
          if (tomanDiv) {
            // به parentهای بالا برو تا به container اصلی برسی
            let container = tomanDiv;
            for (let i = 0; i < 5; i++) { // حداکثر 5 level بالا برو
              container = container.parentElement;
              if (!container) break;
              
              // چک کن آیا این container class "group relative" دارد
              if (container.classList && 
                  (container.classList.contains('group') || 
                   container.classList.contains('relative'))) {
                
                // input داخل این container را پیدا کن
                const input = container.querySelector('input');
                if (input) {
                  input.focus();
                  input.value = '20';
                  // trigger events
                  ['input', 'change', 'blur'].forEach(eventType => {
                    input.dispatchEvent(new Event(eventType, { bubbles: true }));
                  });
                  return true;
                }
              }
            }
          }
          
          // اگر با تومان پیدا نشد، با label "مبلغ" پیدا کن
          const labels = Array.from(document.querySelectorAll('label'));
          const amountLabels = labels.filter(label => 
            label.textContent && label.textContent.trim() === 'مبلغ'
          );
          
          // label دوم را بگیر (اولی احتمالاً مربوط به فیلد دیگری است)
          if (amountLabels.length >= 2) {
            const amountLabel = amountLabels[1]; // دومی
            let container = amountLabel.parentElement;
            
            // به بالا برو تا container اصلی
            while (container && !container.querySelector('input')) {
              container = container.parentElement;
            }
            
            if (container) {
              const input = container.querySelector('input');
              if (input) {
                input.focus();
                input.value = '20';
                ['input', 'change', 'blur'].forEach(eventType => {
                  input.dispatchEvent(new Event(eventType, { bubbles: true }));
                });
                return true;
              }
            }
          }
          
          return false;
        });
        
        if (filled) {
          console.log('✅ فیلد مبلغ پر شد: 20 (با JavaScript)');
        } else {
          console.log('❌ هنوز پیدا نشد، روش نهایی...');
          
          // روش نهایی: استفاده از Tab
          await page.keyboard.press('Tab'); // از نام
          await page.waitForTimeout(300);
          await page.keyboard.press('Tab'); // به مبلغ
          await page.waitForTimeout(300);
          await page.keyboard.type('20');
          console.log('✅ با Tab به فیلد مبلغ رفتیم و 20 وارد کردیم');
        }
      }
    }
    
    // 9. پر کردن فیلد "شماره شبا"
    try {
      const shebaInput = page.locator('xpath=//label[contains(text(), "شماره شبا")]/following-sibling::input | //label[contains(text(), "شماره شبا")]/../input');
      await shebaInput.waitFor({ state: 'visible', timeout: 3000 });
      await shebaInput.fill('270690131788602375736001');
      console.log('✅ فیلد شماره شبا پر شد');
    } catch (error) {
      console.log('⚠️ فیلد شماره شبا پیدا نشد');
    }
    
    // 10. پر کردن فیلد "توضیحات کاربر"
    try {
      const descInput = page.locator('xpath=//label[contains(text(), "توضیحات")]/following-sibling::textarea | //label[contains(text(), "توضیحات")]/../textarea | //label[contains(text(), "توضیحات")]/following-sibling::input | //label[contains(text(), "توضیحات")]/../input');
      await descInput.waitFor({ state: 'visible', timeout: 3000 });
      await descInput.fill('درخواست تستی');
      console.log('✅ فیلد توضیحات پر شد: درخواست تستی');
    } catch (error) {
      console.log('⚠️ فیلد توضیحات پیدا نشد');
    }
    
    // 11. اسکرین‌شات برای بررسی
    await page.screenshot({ 
      path: 'before-submit-final.png',
      fullPage: false
    });
    console.log('📸 اسکرین‌شات در before-submit-final.png');
    
    // 12. کلیک روی دکمه "ثبت درخواست"
    await page.waitForTimeout(1000);
    
    const submitButton = page.locator('button:has-text("ثبت درخواست")');
    await submitButton.waitFor({ state: 'visible', timeout: 5000 });
    await submitButton.click();
    console.log('✅ روی دکمه ثبت درخواست کلیک شد.');
    
    // 13. منتظر نتیجه
    await page.waitForTimeout(3000);
    
    // اسکرین‌شات نهایی
    await page.screenshot({ 
      path: 'final-result.png',
      fullPage: true
    });
    console.log('📸 اسکرین‌شات نهایی در final-result.png');
    
    console.log('✅ فرآیند کامل شد!');
    
  } catch (error) {
    console.error('❌ خطا:', error.message);
    
    await page.screenshot({ 
      path: 'error.png',
      fullPage: true
    });
    console.log('📸 اسکرین‌شات خطا در error.png');
  }
  
  await page.waitForTimeout(3000);
  await browser.close();
})();