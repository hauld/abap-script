%lex
%%

\s+                    /* skip whitespace */
"DATA"                 return 'DATA';
"TYPE"                 return 'TYPE';
"TABLE"                return 'TABLE';
"OF"                   return 'OF';
"INT"                  return 'INT';
"STRING"               return 'STRING';
"CHAR"                 return 'CHAR';
"LOOP"                 return 'LOOP';
"AT"                   return 'AT';
"INTO"                 return 'INTO';
"ENDLOOP"              return 'ENDLOOP';
"WRITE"                return 'WRITE';
"IF"                   return 'IF';
"ENDIF"                return 'ENDIF';
"ELSE"                 return 'ELSE';
"ELSEIF"               return 'ELSEIF';
"CASE"                 return 'CASE';
"WHEN"                 return 'WHEN';
"OTHERS"               return 'OTHERS';
"ENDCASE"              return 'ENDCASE';
"PERFORM"              return 'PERFORM';
"FORM"                 return 'FORM';
"ENDFORM"              return 'ENDFORM';
"USING"                return 'USING';
"CHANGING"             return 'CHANGING';
"CALL"                 return 'CALL';
"FUNCTION"             return 'FUNCTION';
"EXPORTING"            return 'EXPORTING';
"IMPORTING"            return 'IMPORTING';
"TABLES"               return 'TABLES';
"EXCEPTIONS"           return 'EXCEPTIONS';
"CLEAR"                return 'CLEAR';
"MOVE"                 return 'MOVE';
"ADD"                  return 'ADD';
"SUBTRACT"             return 'SUBTRACT';
"MULTIPLY"             return 'MULTIPLY';
"DIVIDE"               return 'DIVIDE';
"BY"                   return 'BY';
"LEN"                  return 'LEN';
"STRLEN"               return 'STRLEN';
"LINES"                return 'LINES';
"CONDENSE"             return 'CONDENSE';
"TRANSLATE"            return 'TRANSLATE';
"UPPER"                return 'UPPER';
"LOWER"                return 'LOWER';
"REPLACE"              return 'REPLACE';
"WITH"                 return 'WITH';
"ALL"                  return 'ALL';
"OCCURRENCES"          return 'OCCURRENCES';
"SPLIT"                return 'SPLIT';
"CONCATENATE"          return 'CONCATENATE';
"SEPARATED"            return 'SEPARATED';
"FIND"                 return 'FIND';
"IN"                   return 'IN';
"APPEND"               return 'APPEND';
"INSERT"               return 'INSERT';
"UPDATE"               return 'UPDATE';
"DELETE"               return 'DELETE';
"MODIFY"               return 'MODIFY';
"READ"                 return 'READ';
"INDEX"                return 'INDEX';
"SELECT"               return 'SELECT';
"DISTINCT"             return 'DISTINCT';
"COUNT"                return 'COUNT';
"SUM"                  return 'SUM';
"AVG"                  return 'AVG';
"MAX"                  return 'MAX';
"MIN"                  return 'MIN';
"VALUES"               return 'VALUES';
"SET"                  return 'SET';
"WHERE"                return 'WHERE';
"ORDER"                return 'ORDER';
"GROUP"                return 'GROUP';
"HAVING"               return 'HAVING';
"LIMIT"                return 'LIMIT';
"JOIN"                 return 'JOIN';
"LEFT"                 return 'LEFT';
"RIGHT"                return 'RIGHT';
"INNER"                return 'INNER';
"OUTER"                return 'OUTER';
"ON"                   return 'ON';
"AS"                   return 'AS';
"ASC"                  return 'ASC';
"DESC"                 return 'DESC';
"IS"                   return 'IS';
"NULL"                 return 'NULL';
"LIKE"                 return 'LIKE';
"BETWEEN"              return 'BETWEEN';
"EXISTS"               return 'EXISTS';
"UNION"                return 'UNION';
"INTERSECT"            return 'INTERSECT';
"EXCEPT"               return 'EXCEPT';
"INCLUDE"              return 'INCLUDE';
"SQLITE"               return 'SQLITE';
"RENDER"               return 'RENDER';
"JSX"                  return 'JSX';
"PROPS"                return 'PROPS';
"STATE"                return 'STATE';
"ONCLICK"              return 'ONCLICK';
"ONCHANGE"             return 'ONCHANGE';
"CLASSNAME"            return 'CLASSNAME';
"STYLE"                return 'STYLE';
"CHILDREN"             return 'CHILDREN';
"END"                  return 'END';
"ATTRIBUTES"           return 'ATTRIBUTES';
"="                    return 'EQUALS';
"</"                   return 'JSX_CLOSE_START';
"/>"                   return 'JSX_SELF_CLOSE';
"<>"                   return 'NE';
"<="                   return 'LE';
">="                   return 'GE';
"<"                    return 'LT';
">"                    return 'GT';
"EQ"                   return 'EQ';
"NE"                   return 'NE_OP';
"LT"                   return 'LT_OP';
"GT"                   return 'GT_OP';
"LE"                   return 'LE_OP';
"GE"                   return 'GE_OP';
"AND"                  return 'AND';
"OR"                   return 'OR';
"NOT"                  return 'NOT';
"+"                    return 'PLUS';
"-"                    return 'MINUS';
"*"                    return 'MULT';
"ASTERISK"             return 'ASTERISK';
"/"                    return 'DIV';
";"                    return 'SEMICOLON';
"."                    return 'DOT';
","                    return 'COMMA';
"("                    return 'LPAREN';
")"                    return 'RPAREN';
"["                    return 'LBRACKET';
"]"                    return 'RBRACKET';
"FROM"                 return 'FROM';
"TO"                   return 'TO';
"{"                    return 'LBRACE';
"}"                    return 'RBRACE';
"'"([^']|'')*"'"       return 'QUOTED_STRING';
[a-zA-Z_./][a-zA-Z_0-9./]*\.(as|asx)\b return 'FILENAME';
[0-9]+                 return 'NUMBER';
[a-zA-Z_][a-zA-Z_0-9]* return 'IDENTIFIER';

<<EOF>>                return 'EOF';

/lex

%start program

%%

program
    : statements EOF
        { 
          if ($1 === undefined) {
              throw new Error("Statements parsed as undefined!");
          }
          return $1.join('\n'); 
        }
    ;

statements
    : statement
        { 
          if ($1 === undefined) {
              throw new Error("Single statement parsed as undefined!");
          }
          $$ = [$1]; 
        }
    | statements statement
        { 
          if ($1 === undefined || $2 === undefined) {
              throw new Error("One or more statements parsed as undefined!");
          }
          $$ = $1.concat($2); 
        }
    ;

statement
    : data_declaration DOT
        { $$ = $1; }
    | table_declaration DOT
        { $$ = $1; }
    | assignment DOT
        { $$ = $1; }
    | loop_statement
        { $$ = $1; }
    | write_statement DOT
        { $$ = $1; }
    | render_statement DOT
        { $$ = $1; }
    | if_statement
        { $$ = $1; }
    | case_statement
        { $$ = $1; }
    | perform_statement DOT
        { $$ = $1; }
    | form_definition
        { $$ = $1; }
    | clear_statement DOT
        { $$ = $1; }
    | move_statement DOT
        { $$ = $1; }
    | arithmetic_statement DOT
        { $$ = $1; }
    | builtin_statement DOT
        { $$ = $1; }
    | string_statement DOT
        { $$ = $1; }
    | table_statement DOT
        { $$ = $1; }
    | sql_statement DOT
        { $$ = $1; }
    | include_statement DOT
        { $$ = $1; }
    ;

data_declaration
    : 'DATA' IDENTIFIER 'TYPE' data_type
        { $$ = `let ${$2} = ${$4};`; }
    ;

data_type
    : INT
        { $$ = '0'; }
    | STRING
        { $$ = '""'; }
    | CHAR
        { $$ = '""'; }
    ;

table_declaration
    : 'DATA' IDENTIFIER 'TYPE' 'TABLE' 'OF' data_type
        { $$ = `let ${$2} = [];`; }
    ;

assignment
    : IDENTIFIER EQUALS expression
        { $$ = `${$1} = ${$3};`; }
    ;

write_statement
    : 'WRITE' expression
        { $$ = `console.log(${ $2 });`; } // Transpile WRITE to console.log
    ;

render_statement
    : 'RENDER' expression 'TO' QUOTED_STRING
        { $$ = `const root = ReactDOM.createRoot(document.getElementById(${ $4 })); root.render(${ $2 });`; }
    ;

expression
    : logical_expression
    ;

logical_expression
    : comparison_expression
    | logical_expression AND comparison_expression
        { $$ = `${$1} && ${$3}`; }
    | logical_expression OR comparison_expression
        { $$ = `${$1} || ${$3}`; }
    ;

comparison_expression
    : arithmetic_expression
    | arithmetic_expression comparison_op arithmetic_expression
        { $$ = `${$1} ${$2} ${$3}`; }
    ;

comparison_op
    : EQUALS { $$ = '==='; }
    | NE { $$ = '!=='; }
    | LT { $$ = '<'; }
    | GT { $$ = '>'; }
    | LE { $$ = '<='; }
    | GE { $$ = '>='; }
    | EQ { $$ = '==='; }
    | NE_OP { $$ = '!=='; }
    | LT_OP { $$ = '<'; }
    | GT_OP { $$ = '>'; }
    | LE_OP { $$ = '<='; }
    | GE_OP { $$ = '>='; }
    ;

arithmetic_expression
    : term
    | arithmetic_expression PLUS term
        { $$ = `${$1} + ${$3}`; }
    | arithmetic_expression MINUS term
        { $$ = `${$1} - ${$3}`; }
    | arithmetic_expression MULT term
        { $$ = `${$1} * ${$3}`; }
    | arithmetic_expression DIV term
        { $$ = `${$1} / ${$3}`; }
    ;

term
    : IDENTIFIER
    | NUMBER
    | QUOTED_STRING
    | MINUS NUMBER
        { $$ = `-${$2}`; }
    | LPAREN expression RPAREN
        { $$ = `(${$2})`; }
    | LBRACKET array_elements RBRACKET
        { $$ = `[${$2}]`; }
    | function_call
    | jsx_element
    ;

function_call
    : 'LEN' LPAREN expression RPAREN
        { $$ = `${$3}.length`; }
    | 'STRLEN' LPAREN expression RPAREN
        { $$ = `${$3}.length`; }
    | 'LINES' LPAREN expression RPAREN
        { $$ = `${$3}.length`; }
    ;

array_elements
    : /* empty */
        { $$ = ''; }
    | expression
        { $$ = $1; }
    | array_elements COMMA expression
        { $$ = `${$1}, ${$3}`; }
    ;

loop_statement
    : 'LOOP' 'AT' IDENTIFIER 'INTO' IDENTIFIER statements 'ENDLOOP'
        { 
          if ($6 === undefined || !Array.isArray($6)) {
              console.log('Parsed statements for loop:', $6);
              throw new Error("Loop body parsed as undefined or not an array!");
          }
          $$ = `for (let ${$5} of ${$3}) {\n${$6.join('\n')}\n}`; 
        }
    | 'LOOP' IDENTIFIER 'FROM' NUMBER 'TO' NUMBER statements 'ENDLOOP'
        { 
          if ($7 === undefined || !Array.isArray($7)) {
              console.log('Parsed statements for loop:', $7);
              throw new Error("Loop statements parsed as undefined or not an array!");
          }
          $$ = `for (let ${$2} = ${$4}; ${$2} <= ${$6}; ${$2}++) {\n${$7.join('\n')}\n}`; 
        }
    ;

if_statement
    : 'IF' expression DOT statements 'ENDIF' DOT
        { $$ = `if (${$2}) {\n${$4.join('\n')}\n}`; }
    | 'IF' expression DOT statements 'ELSE' DOT statements 'ENDIF' DOT
        { $$ = `if (${$2}) {\n${$4.join('\n')}\n} else {\n${$7.join('\n')}\n}`; }
    | 'IF' expression DOT statements elseif_clauses 'ENDIF' DOT
        { $$ = `if (${$2}) {\n${$4.join('\n')}\n}${$5}`; }
    | 'IF' expression DOT statements elseif_clauses 'ELSE' DOT statements 'ENDIF' DOT
        { $$ = `if (${$2}) {\n${$4.join('\n')}\n}${$5} else {\n${$8.join('\n')}\n}`; }
    ;

elseif_clauses
    : elseif_clause
        { $$ = $1; }
    | elseif_clauses elseif_clause
        { $$ = $1 + $2; }
    ;

elseif_clause
    : 'ELSEIF' expression DOT statements
        { $$ = ` else if (${$2}) {\n${$4.join('\n')}\n}`; }
    ;

case_statement
    : 'CASE' IDENTIFIER DOT when_clauses 'ENDCASE' DOT
        { $$ = `switch (${$2}) {\n${$4}\n}`; }
    | 'CASE' IDENTIFIER DOT when_clauses others_clause 'ENDCASE' DOT
        { $$ = `switch (${$2}) {\n${$4}${$5}\n}`; }
    ;

when_clauses
    : when_clause
        { $$ = $1; }
    | when_clauses when_clause
        { $$ = $1 + $2; }
    ;

when_clause
    : 'WHEN' expression DOT statements
        { $$ = `case ${$2}:\n${$4.join('\n')}\nbreak;\n`; }
    ;

others_clause
    : 'OTHERS' DOT statements
        { $$ = `default:\n${$3.join('\n')}\nbreak;\n`; }
    ;

perform_statement
    : 'PERFORM' IDENTIFIER
        { $$ = `${$2}();`; }
    | 'PERFORM' IDENTIFIER 'USING' parameter_list
        { $$ = `${$2}(${$4});`; }
    ;

parameter_list
    : expression
        { $$ = $1; }
    | parameter_list COMMA expression
        { $$ = `${$1}, ${$3}`; }
    ;

form_definition
    : 'FORM' IDENTIFIER DOT statements 'ENDFORM' DOT
        { $$ = `function ${$2}() {\n${$4.join('\n')}\n}`; }
    | 'FORM' IDENTIFIER 'USING' parameter_list DOT statements 'ENDFORM' DOT
        { $$ = `function ${$2}(${$4}) {\n${$6.join('\n')}\n}`; }
    ;

clear_statement
    : 'CLEAR' IDENTIFIER
        { $$ = `${$2} = null;`; }
    ;

move_statement
    : 'MOVE' expression 'TO' IDENTIFIER
        { $$ = `${$4} = ${$2};`; }
    ;

arithmetic_statement
    : 'ADD' expression 'TO' IDENTIFIER
        { $$ = `${$4} += ${$2};`; }
    | 'SUBTRACT' expression 'FROM' IDENTIFIER
        { $$ = `${$4} -= ${$2};`; }
    | 'MULTIPLY' IDENTIFIER 'BY' expression
        { $$ = `${$2} *= ${$4};`; }
    | 'DIVIDE' IDENTIFIER 'BY' expression
        { $$ = `${$2} /= ${$4};`; }
    ;

builtin_statement
    : 'CONDENSE' IDENTIFIER
        { $$ = `${$2} = ${$2}.replace(/\\s+/g, ' ').trim();`; }
    ;

string_statement
    : 'TRANSLATE' IDENTIFIER 'TO' 'UPPER' 'CASE'
        { $$ = `${$2} = ${$2}.toUpperCase();`; }
    | 'TRANSLATE' IDENTIFIER 'TO' 'LOWER' 'CASE'
        { $$ = `${$2} = ${$2}.toLowerCase();`; }
    | 'REPLACE' expression 'WITH' expression 'IN' IDENTIFIER
        { $$ = `${$6} = ${$6}.replace(${$2}, ${$4});`; }
    | 'REPLACE' 'ALL' expression 'WITH' expression 'IN' IDENTIFIER
        { $$ = `${$7} = ${$7}.replaceAll(${$3}, ${$5});`; }
    | 'CONCATENATE' expression_list 'INTO' IDENTIFIER
        { $$ = `${$4} = [${$2}].join('');`; }
    | 'CONCATENATE' expression_list 'INTO' IDENTIFIER 'SEPARATED' 'BY' expression
        { $$ = `${$4} = [${$2}].join(${$7});`; }
    | 'SPLIT' IDENTIFIER 'AT' expression 'INTO' 'TABLE' IDENTIFIER
        { $$ = `${$7} = ${$2}.split(${$4});`; }
    ;

expression_list
    : expression
        { $$ = $1; }
    | expression_list expression
        { $$ = `${$1}, ${$2}`; }
    ;

table_statement
    : 'APPEND' expression 'TO' IDENTIFIER
        { $$ = `${$4}.push(${$2});`; }
    | 'INSERT' expression 'INTO' 'TABLE' IDENTIFIER
        { $$ = `${$5}.push(${$2});`; }
    | 'DELETE' 'TABLE' IDENTIFIER 'INDEX' expression
        { $$ = `${$3}.splice(${$5} - 1, 1);`; }
    ;

include_statement
    : INCLUDE SQLITE
        { $$ = `const sqlite3 = require('sqlite3').verbose(); const db = new sqlite3.Database(':memory:');`; }
    | INCLUDE FILENAME
        {
          const filename = $2;
          const ext = filename.split('.').pop();
          if (ext === 'as' || ext === 'asx') {
            $$ = `// INCLUDE_PLACEHOLDER:${filename}`;
          }
        }
    ;

sql_statement
    : select_statement
        { $$ = $1; }
    | insert_statement
        { $$ = $1; }
    | update_statement
        { $$ = $1; }
    | delete_statement
        { $$ = $1; }
    ;

select_statement
    : SELECT select_list FROM IDENTIFIER
        { $$ = `db.all(\`SELECT ${$2} FROM ${$4}\`, (err, rows) => { if (err) throw err; console.log(rows); });`; }
    | SELECT select_list FROM IDENTIFIER WHERE where_condition
        { $$ = `db.all(\`SELECT ${$2} FROM ${$4} WHERE ${$6}\`, (err, rows) => { if (err) throw err; console.log(rows); });`; }
    | SELECT select_list FROM IDENTIFIER ORDER BY order_list
        { $$ = `db.all(\`SELECT ${$2} FROM ${$4} ORDER BY ${$7}\`, (err, rows) => { if (err) throw err; console.log(rows); });`; }
    | SELECT select_list FROM IDENTIFIER WHERE where_condition ORDER BY order_list
        { $$ = `db.all(\`SELECT ${$2} FROM ${$4} WHERE ${$6} ORDER BY ${$9}\`, (err, rows) => { if (err) throw err; console.log(rows); });`; }
    ;

select_list
    : MULT
        { $$ = '*'; }
    | column_list
        { $$ = $1; }
    | DISTINCT column_list
        { $$ = `DISTINCT ${$2}`; }
    | aggregate_function
        { $$ = $1; }
    ;

column_list
    : IDENTIFIER
        { $$ = $1; }
    | column_list COMMA IDENTIFIER
        { $$ = `${$1}, ${$3}`; }
    | IDENTIFIER AS IDENTIFIER
        { $$ = `${$1} AS ${$3}`; }
    | column_list COMMA IDENTIFIER AS IDENTIFIER
        { $$ = `${$1}, ${$3} AS ${$5}`; }
    ;

aggregate_function
    : COUNT LPAREN MULT RPAREN
        { $$ = 'COUNT(*)'; }
    | COUNT LPAREN IDENTIFIER RPAREN
        { $$ = `COUNT(${$3})`; }
    | SUM LPAREN IDENTIFIER RPAREN
        { $$ = `SUM(${$3})`; }
    | AVG LPAREN IDENTIFIER RPAREN
        { $$ = `AVG(${$3})`; }
    | MAX LPAREN IDENTIFIER RPAREN
        { $$ = `MAX(${$3})`; }
    | MIN LPAREN IDENTIFIER RPAREN
        { $$ = `MIN(${$3})`; }
    ;

where_condition
    : condition
        { $$ = $1; }
    | where_condition AND condition
        { $$ = `${$1} AND ${$3}`; }
    | where_condition OR condition
        { $$ = `${$1} OR ${$3}`; }
    ;

condition
    : IDENTIFIER comparison_op expression
        { $$ = `${$1} ${$2} ${$3}`; }
    | IDENTIFIER IS NULL
        { $$ = `${$1} IS NULL`; }
    | IDENTIFIER IS NOT NULL
        { $$ = `${$1} IS NOT NULL`; }
    | IDENTIFIER LIKE QUOTED_STRING
        { $$ = `${$1} LIKE ${$3}`; }
    | IDENTIFIER IN LPAREN value_list RPAREN
        { $$ = `${$1} IN (${$4})`; }
    | IDENTIFIER BETWEEN expression AND expression
        { $$ = `${$1} BETWEEN ${$3} AND ${$5}`; }
    ;

value_list
    : expression
        { $$ = $1; }
    | value_list COMMA expression
        { $$ = `${$1}, ${$3}`; }
    ;

order_list
    : order_item
        { $$ = $1; }
    | order_list COMMA order_item
        { $$ = `${$1}, ${$3}`; }
    ;

order_item
    : IDENTIFIER
        { $$ = $1; }
    | IDENTIFIER ASC
        { $$ = `${$1} ASC`; }
    | IDENTIFIER DESC
        { $$ = `${$1} DESC`; }
    ;

insert_statement
    : INSERT INTO IDENTIFIER VALUES LPAREN value_list RPAREN
        { $$ = `db.run(\`INSERT INTO ${$3} VALUES (${$6})\`, (err) => { if (err) throw err; });`; }
    | INSERT INTO IDENTIFIER LPAREN column_list RPAREN VALUES LPAREN value_list RPAREN
        { $$ = `db.run(\`INSERT INTO ${$3} (${$5}) VALUES (${$9})\`, (err) => { if (err) throw err; });`; }
    ;

update_statement
    : UPDATE IDENTIFIER SET update_list
        { $$ = `db.run(\`UPDATE ${$2} SET ${$4}\`, (err) => { if (err) throw err; });`; }
    | UPDATE IDENTIFIER SET update_list WHERE where_condition
        { $$ = `db.run(\`UPDATE ${$2} SET ${$4} WHERE ${$6}\`, (err) => { if (err) throw err; });`; }
    ;

update_list
    : update_item
        { $$ = $1; }
    | update_list COMMA update_item
        { $$ = `${$1}, ${$3}`; }
    ;

update_item
    : IDENTIFIER EQUALS expression
        { $$ = `${$1} = ${$3}`; }
    ;

delete_statement
    : DELETE FROM IDENTIFIER
        { $$ = `db.run(\`DELETE FROM ${$3}\`, (err) => { if (err) throw err; });`; }
    | DELETE FROM IDENTIFIER WHERE where_condition
        { $$ = `db.run(\`DELETE FROM ${$3} WHERE ${$5}\`, (err) => { if (err) throw err; });`; }
    ;


jsx_element
    : LT IDENTIFIER jsx_attributes GT jsx_children JSX_CLOSE_START IDENTIFIER GT
        { $$ = `React.createElement('${$2}', ${$3}, ${$5})`; }
    | LT IDENTIFIER jsx_attributes JSX_SELF_CLOSE
        { $$ = `React.createElement('${$2}', ${$3})`; }
    | LT IDENTIFIER GT jsx_children JSX_CLOSE_START IDENTIFIER GT
        { $$ = `React.createElement('${$2}', null, ${$4})`; }
    | LT IDENTIFIER JSX_SELF_CLOSE
        { $$ = `React.createElement('${$2}', null)`; }
    ;

jsx_attributes
    : LBRACE jsx_attribute_list RBRACE
        { $$ = `{${$2}}`; }
    | /* empty */
        { $$ = 'null'; }
    ;

jsx_attribute_list
    : jsx_attribute
        { $$ = $1; }
    | jsx_attribute_list COMMA jsx_attribute
        { $$ = `${$1}, ${$3}`; }
    ;

jsx_attribute
    : IDENTIFIER EQUALS jsx_attribute_value
        { $$ = `${$1}: ${$3}`; }
    ;

jsx_attribute_value
    : QUOTED_STRING
        { $$ = $1; }
    | LBRACE expression RBRACE
        { $$ = $2; }
    ;

jsx_children
    : jsx_child_list
        { $$ = $1; }
    | /* empty */
        { $$ = ''; }
    ;

jsx_child_list
    : jsx_child
        { $$ = $1; }
    | jsx_child_list jsx_child
        { $$ = `${$1}, ${$2}`; }
    ;

jsx_child
    : jsx_element
        { $$ = $1; }
    | jsx_text
        { $$ = $1; }
    | LBRACE expression RBRACE
        { $$ = $2; }
    ;

jsx_text
    : IDENTIFIER
        { $$ = `'${$1}'`; }
    | QUOTED_STRING
        { $$ = $1; }
    ;

