DATA text TYPE STRING.
DATA number_text TYPE STRING.
DATA count TYPE INT.
DATA words TYPE TABLE OF STRING.

text = 'Hello World Programming'.
number_text = '123'.

WRITE text.
WRITE LEN(text).

CONDENSE text.
WRITE text.

TRANSLATE text TO UPPER CASE.
WRITE text.

TRANSLATE text TO LOWER CASE.
WRITE text.

REPLACE 'world' WITH 'universe' IN text.
WRITE text.

SPLIT text AT ' ' INTO TABLE words.
LOOP AT words INTO text
  WRITE text.
ENDLOOP

APPEND 'new' TO words.
WRITE LINES(words).

count = LEN(number_text).
WRITE count.