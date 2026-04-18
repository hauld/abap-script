const parser = require('./parser');

// ABAP code to transpile
const abapCode = `
  DATA my_table TYPE TABLE OF INT.
  DATA row TYPE INT.
  my_table = [1, 2, 3, 4, 5].
  LOOP AT my_table INTO row
    row = row * 2.
    WRITE row.
  ENDLOOP
`;

try {
    const jsCode = parser.parse(abapCode);
    console.log("Generated JavaScript:");
    console.log(jsCode);
} catch (err) {
    console.error("Error parsing ABAP code:", err.message);
}
