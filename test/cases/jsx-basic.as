DATA myDiv TYPE STRING.
DATA myHeader TYPE STRING.
DATA title TYPE STRING.

title = 'Test Title'.

myDiv = <div />.
myHeader = <h1>{title}</h1>.

WRITE myDiv.
WRITE myHeader.