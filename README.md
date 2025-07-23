App.js is the main entry point for our application , we initialize the notifications and permissions , we use the userContext to keep track of the auth state , and the ARContext to keep track of the user location so to change the bottom tab navigator based on the ARScreen situation(if paused or not)

the navigation includes 5 stacks , one for the main tabs that holds all the stacks which build our tab navigator and the stacks themselves to be able to navigate the app from any point.

i18N is our folder for all the contains language specific code, we will want to make the app multi language sooner or later (no need to look at RTL it is worthless for now)

Screens and components :
Chats:
in chats we have the ChatList and ChatRoom NewChat and EditGroupScreen  , which use the Messagebubble and messageInput components and the chatService to control all the logic for chats
the calendar screen - this is where we set the notification reminders for the user to upload a new design they did and to keep track when they last went for a manicure.
CameraScreen - is our AR screen with all the menus and functionality that comes with it 

The WebView for showing websites inside the application

Welcome ,login ,signup and userDetails screens for the auth 

The homescreen holds all the logic for the main entry in the application itself the ability to move to other screens and see the application feed 

Profile screen for the user profile which we can edit and see the types of designs either the user viewed created or their moodboards 

all the firestore logic is located in the firestore.js separated by tags 
the auth.js holds the authentications 
storage.js takes care of the firebase storage 
