DATA myComponent TYPE STRING.
DATA userName TYPE STRING.

userName = 'John Doe'.

myComponent = <Button {text='Hello World', onClick='handler'} />.
WRITE myComponent.