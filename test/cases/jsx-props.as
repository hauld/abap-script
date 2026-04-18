DATA myButton TYPE STRING.
DATA className TYPE STRING.

className = 'btn-primary'.

myButton = <button {className=className, type='button'}>
  'Click Me'
</button>.

WRITE myButton.