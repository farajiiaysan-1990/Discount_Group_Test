module.exports = async function runGroupDiscountTest(page, data) {
  const log = (...args) => console.log("   ", ...args);

  // -------------------------------------------------------------
  // 1) رفتن به صفحه ایجاد تخفیف گروهی
  // -------------------------------------------------------------
  log("رفتن به صفحه ایجاد کدتخفیف گروهی ...");

  await page.goto("https://admin.gi7.ir/reserves");
  await page.waitForTimeout(1200);

  await page.click('text=تخفیف ها');
  await page.waitForTimeout(700);

  await page.click('text=تخفیف های گروهی');
  await page.waitForTimeout(1500);

  await page.click('a[href="/add-group-discount"]');
  await page.waitForTimeout(1500);


  // -------------------------------------------------------------
  // 2) توابع کمکی
  // -------------------------------------------------------------
  async function fillInput(selector, value) {
    const input = page.locator(selector).first();
    if (await input.count() === 0) return false;

    await input.fill(value?.toString() ?? "");
    return true;
  }

  async function selectAntOption(labelText, optionText) {
    const label = page.locator(`label:has-text("${labelText}")`);
    if (await label.count() === 0) return false;

    const selectBox = label.locator('xpath=following::div[contains(@class,"ant-select")][1]');
    await selectBox.click();
    await page.waitForSelector('.ant-select-dropdown:visible');

    const option = page.locator(`.ant-select-item:has-text("${optionText}")`).first();
    if (await option.count() === 0) return false;

    await option.click();
    return true;
  }


  // -------------------------------------------------------------
  // 3) پر کردن فیلدهای ساده
  // -------------------------------------------------------------
  log("پر کردن فیلدهای متنی ...");

  await fillInput('input[name="title"]', data.title);
  await fillInput('input[name*="prefix"]', data.prefix);


  // -------------------------------------------------------------
  // 4) انتخاب دسته‌بندی
  // -------------------------------------------------------------
  log("انتخاب دسته‌بندی ...");

  if (!(await selectAntOption("دسته بندی کدتخفیف", data.category))) {
    log("⚠ دسته‌بندی پیدا نشد یا انتخاب نشد");
  }


  // -------------------------------------------------------------
  // 5) انتخاب نوع کدتخفیف
  // -------------------------------------------------------------
  log("انتخاب نوع کدتخفیف ...");

  if (!(await selectAntOption("نوع کد تخفیف", data.type))) {
    log("⚠ نوع کدتخفیف پیدا نشد یا انتخاب نشد");
  }


  // -------------------------------------------------------------
  // 6) فیلدهای عددی
  // -------------------------------------------------------------
  log("پر کردن فیلدهای عددی ...");

  await fillInput('input[name="discountPercentage"]', data.discountPercentage);
  await fillInput('input[name="quantity"]', data.quantity);
  await fillInput('input[name="filmOwnerPercentage"]', data.filmOwnerPercentage);
  await fillInput('input[name="cinemaOwnerPortion"]', data.cinemaOwnerPortion);


  // -------------------------------------------------------------
  // 7) فیلدهای تاریخ
  // -------------------------------------------------------------
  log("پر کردن فیلدهای تاریخ ...");

//   const startDate = page.locator('input[placeholder="از"]').first();
//   const endDate = page.locator('input[placeholder="تا"]').first();

//   if (await startDate.count() > 0) await startDate.fill(data.startDate || "");
//   if (await endDate.count() > 0) await endDate.fill(data.endDate || "");
// در فایل runGroupDiscountTest.js بخش مربوط به تاریخ را اصلاح کنید:

// -------------------------------------------------------------
// 7) فیلدهای تاریخ - روش بهبود یافته
// -------------------------------------------------------------
log("پر کردن فیلدهای تاریخ ...");

async function fillPersianDate(inputLocator, persianDate) {
  if (!persianDate || !(await inputLocator.count())) return;
  
  await inputLocator.click();
  await page.waitForTimeout(500);
  
  // پاک کردن مقدار قبلی
  await inputLocator.clear();
  await page.waitForTimeout(200);
  
  // پر کردن تاریخ
  await inputLocator.fill(persianDate);
  await page.waitForTimeout(500);
  
  // کلیک خارج از فیلد برای اعمال تغییرات
  await inputLocator.press('Tab');
  await page.waitForTimeout(300);
}

const startDate = page.locator('input[placeholder="از"]').first();
const endDate = page.locator('input[placeholder="تا"]').first();

// پر کردن تاریخ شروع
await fillPersianDate(startDate, data.startDate);
await page.waitForTimeout(800);

// پر کردن تاریخ پایان
await fillPersianDate(endDate, data.endDate);
await page.waitForTimeout(800);

// بررسی دوباره که تاریخ‌ها پر شده‌اند
if (data.startDate) {
  const startValue = await startDate.inputValue();
  if (!startValue) {
    log("⚠ تاریخ شروع پر نشده، دوباره امتحان می‌کنم...");
    await startDate.fill(data.startDate);
    await startDate.press('Tab');
  }
}

if (data.endDate) {
  const endValue = await endDate.inputValue();
  if (!endValue) {
    log("⚠ تاریخ پایان پر نشده، دوباره امتحان می‌کنم...");
    await endDate.fill(data.endDate);
    await endDate.press('Tab');
  }
}

// کمی صبر برای اعتبارسنجی فرم
    await page.waitForTimeout(1000);


  // -------------------------------------------------------------
  // 8) کلیک روی دکمه ایجاد تخفیف
  // -------------------------------------------------------------
  log("کلیک روی دکمه ایجاد تخفیف ...");

  const btn = page.locator('button:has-text("ایجاد")');
  if (await btn.count() > 0) {
    await btn.click();
  } else {
    log("⚠ دکمه ایجاد پیدا نشد");
  }

  await page.waitForTimeout(2000);


  // -------------------------------------------------------------
  // 9) بررسی پیام موفقیت
  // -------------------------------------------------------------
  log("بررسی پیام موفقیت ...");

  const successMessages = [
    '.ant-message-success',
    '.ant-alert-success',
    'div:has-text("با موفقیت")',
    'div:has-text("ایجاد شد")'
  ];

  for (const sel of successMessages) {
    if (await page.locator(sel).count() > 0) {
      log("🎉 موفقیت ثبت شد");
      return { success: true };
    }
  }


  // -------------------------------------------------------------
  // 10) بررسی خطاهای فرم
  // -------------------------------------------------------------
  log("بررسی خطاهای فرم ...");

  const errors = page.locator(".ant-form-item-explain-error");
  if (await errors.count() > 0) {
    const text = await errors.first().textContent();
    log("❌ خطا:", text?.trim());
  }

  return { success: false };
};

