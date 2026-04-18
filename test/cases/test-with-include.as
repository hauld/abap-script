DATA main_var TYPE STRING.
main_var = 'Main program with includes'.

WRITE main_var.

INCLUDE helper.as.

WRITE 'After include - all done!'.