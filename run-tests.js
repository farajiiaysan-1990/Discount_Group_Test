// const { chromium } = require('playwright');
// const fs = require('fs');
// const readExcel = require('./readExcel');
// const runGroupDiscountTest = require('./runGroupDiscountTest');

// (async () => {
//   const browser = await chromium.launch({ 
//     headless: false, 
//     slowMo: 200  // برای دیدن بهتر فرآیند
//   });
//   const context = await browser.newContext();

//   // Load cookies
//   const cookies = JSON.parse(fs.readFileSync('admin-cookies.json', 'utf-8'));
//   await context.addCookies(cookies);

//   const page = await context.newPage();

//   // Load test cases from Excel
//   const testCases = readExcel('test-cases.xlsx', 'Sheet1');

//   console.log(`📄 ${testCases.length} تست کیس پیدا شد.\n`);

//   let passed = 0;
//   let failed = 0;

//   for (let i = 0; i < testCases.length; i++) {
//     const testData = testCases[i];
    
//     console.log(`\n${'='.repeat(50)}`);
//     console.log(`🚀 اجرای تست ${i+1}/${testCases.length}: ${testData.name}`);
//     console.log(`${'='.repeat(50)}`);

//     try {
//       const result = await runGroupDiscountTest(page, testData);
      
//       // مقایسه نتیجه
//       if (result.success === testData.expectedSuccess) {
//         console.log(`✅ ${testData.name}: نتیجه صحیح بود`);
//         passed++;
//       } else {
//         console.log(`❌ ${testData.name}: نتیجه اشتباه بود`);
//         console.log(`   انتظار: ${testData.expectedSuccess}, دریافت: ${result.success}`);
//         if (result.reason) {
//           console.log(`   دلیل: ${result.reason}`);
//         }
//         failed++;
//       }
//     } catch (error) {
//       console.log(`🔥 ${testData.name}: خطا در اجرا`);
//       console.log(`   ${error.message}`);
//       failed++;
//     }
    
//     // صبر بین تست‌ها
//     await page.waitForTimeout(2000);
//   }

//   console.log(`\n${'='.repeat(50)}`);
//   console.log(`📊 نتیجه نهایی:`);
//   console.log(`✅ موفق: ${passed}`);
//   console.log(`❌ ناموفق: ${failed}`);
//   console.log(`${'='.repeat(50)}`);

//   await browser.close();
// })();


const { chromium } = require('playwright');
const fs = require('fs');
const readExcel = require('./readExcel');
const runGroupDiscountTest = require('./runGroupDiscountTest');

(async () => {
  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext();
  const cookies = JSON.parse(fs.readFileSync('admin-cookies.json', 'utf-8'));
  await context.addCookies(cookies);
  const page = await context.newPage();

  const testCases = readExcel('test-cases.xlsx', 'Sheet1');
  const results = [];
  
  console.log('\n🎯 شروع اجرای تست‌ها...\n');

  for (const testData of testCases) {
    const result = await runGroupDiscountTest(page, testData);
    const passed = result.success === testData.expectedSuccess;
    const status = passed ? '✅ موفق' : '❌ ناموفق';
    
    console.log(`${status} - ${testData.name}`);
    results.push(`${testData.name}: ${status}`);
  }

  // ذخیره در فایل متنی ساده
  const timestamp = new Date().toLocaleString('fa-IR');
  const report = `
نتایج تست - ${timestamp}
${'='.repeat(30)}
${results.join('\n')}
${'='.repeat(30)}
تعداد کل: ${testCases.length}
موفق: ${results.filter(r => r.includes('✅')).length}
ناموفق: ${results.filter(r => r.includes('❌')).length}
  `;

  fs.writeFileSync('test-results.txt', report);
  console.log('\n📄 نتایج در فایل test-results.txt ذخیره شد');
  
  await browser.close();
})();
