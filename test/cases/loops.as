DATA numbers TYPE TABLE OF INT.
DATA item TYPE INT.
DATA counter TYPE INT.

numbers = [1, 2, 3, 4, 5].

LOOP AT numbers INTO item
  item = item * 2.
  WRITE item.
ENDLOOP

LOOP counter FROM 1 TO 3
  WRITE counter.
ENDLOOP