DATA numbers TYPE TABLE OF INT.
DATA item TYPE INT.

numbers = [1, 2, 3].

LOOP AT numbers INTO item
  WRITE item.
ENDLOOP

WRITE LINES(numbers).