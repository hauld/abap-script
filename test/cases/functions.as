DATA result TYPE INT.

FORM add_numbers USING a, b.
  DATA sum TYPE INT.
  sum = 0.
  ADD a TO sum.
  ADD b TO sum.
  WRITE sum.
ENDFORM.

PERFORM add_numbers USING 5, 10.