DATA welcome TYPE STRING.
DATA userName TYPE STRING.
DATA userCard TYPE STRING.
DATA profilePic TYPE STRING.
DATA button TYPE STRING.

welcome = 'Welcome to the app'.
userName = 'John Doe'.

profilePic = <Avatar {src='/profile.jpg', alt={userName}} />.

userCard = <div {className='user-card'}>
  {profilePic}
  <h2>{welcome}</h2>
</div>.

button = <button {className='btn-primary', onClick='logout'}>
  'Logout'
</button>.

WRITE welcome.
WRITE userCard. 
WRITE button.