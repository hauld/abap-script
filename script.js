let main_var = "";
main_var = 'Main program started';
console.log(main_var);
// Included from examples/utils.as
let helper_text = "";
helper_text = 'Utility function loaded from utils.as (ABAP Script)';
console.log(helper_text);
// Included from examples/config.asx
let app_name = "";
let version = "";
app_name = 'MyABAPApp';
version = '1.0';
console.log('Configuration loaded from config.asx');
const sqlite3 = require('sqlite3').verbose(); const db = new sqlite3.Database(':memory:');
db.all(`SELECT * FROM test_table`, (err, rows) => { if (err) throw err; console.log(rows); });
console.log('All includes processed successfully');