DATA text TYPE STRING.
DATA words TYPE TABLE OF STRING.

text = 'hello world'.
WRITE text.

TRANSLATE text TO UPPER CASE.
WRITE text.

REPLACE 'WORLD' WITH 'universe' IN text.
WRITE text.

SPLIT text AT ' ' INTO TABLE words.
WRITE LINES(words).