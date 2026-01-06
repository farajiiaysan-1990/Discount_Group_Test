const xlsx = require('xlsx');

function readExcel(filePath, sheetName = null) {
  const workbook = xlsx.readFile(filePath);
  const sheet = sheetName || workbook.SheetNames[0];
  const data = xlsx.utils.sheet_to_json(workbook.Sheets[sheet]);
  return data;
}

module.exports = readExcel;

