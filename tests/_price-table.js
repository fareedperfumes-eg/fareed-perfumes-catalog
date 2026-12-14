// reads the shipped price table; the cost per kilo no longer ships at all
const fs = require('fs'), path = require('path');
module.exports = function () {
  return JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'assets/data/price-table.json'), 'utf8'));
};
