DATA title TYPE STRING.
DATA buttonText TYPE STRING.
DATA count TYPE INT.
DATA items TYPE TABLE OF STRING.
DATA item TYPE STRING.
DATA myDiv TYPE STRING.
DATA myHeader TYPE STRING.
DATA myButton TYPE STRING.
DATA myList TYPE STRING.
DATA listItem TYPE STRING.

title = 'ABAP JSX Demo'.
buttonText = 'Click Me'.
count = 0.
items = ['Apple', 'Banana', 'Cherry'].

myHeader = <h1 {className='title'}>{title}</h1>.

myButton = <button {onClick='handleClick', type='button'}>
  {buttonText}
</button>.

myDiv = <div {className='container'}>
  {myHeader}
  {myButton}
  <p>'Count: ' + count</p>
</div>.

LOOP AT items INTO item
  listItem = <li>{item}</li>.
  WRITE listItem.
ENDLOOP

myList = <ul {className='item-list'}>
  <li>'Apple'</li>
  <li>'Banana'</li>
  <li>'Cherry'</li>
</ul>.

WRITE myDiv.
WRITE myList.