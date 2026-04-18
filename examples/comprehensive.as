DATA counter TYPE INT.
DATA message TYPE STRING.
DATA numbers TYPE TABLE OF INT.

counter = 0.
message = 'Hello World'.
numbers = [1, 2, 3, 4, 5].

WRITE message.

FORM calculate_sum USING num1, num2.
  DATA result TYPE INT.
  result = 0.
  ADD num1 TO result.
  ADD num2 TO result.
  WRITE result.
ENDFORM.

LOOP AT numbers INTO counter
  IF counter > 3.
    WRITE 'Large number'.
  ELSE.
    WRITE 'Small number'.
  ENDIF.
ENDLOOP

CASE counter.
  WHEN 1.
    WRITE 'One'.
  WHEN 2.
    WRITE 'Two'.
  OTHERS.
    WRITE 'Other'.
ENDCASE.

PERFORM calculate_sum USING 10, 20.