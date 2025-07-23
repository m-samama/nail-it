# App.js

Purpose:
Entry point for the app. It sets up all global providers (i18n, UserContext, ARContext), configures navigation stacks, manages authentication state routing, and initializes Firebase messaging and Notifee notifications.

🔧 Top-Level Components and Providers
GestureHandlerRootView: Enables gesture handling across the app.

I18nextProvider: Provides internationalization using react-i18next.

UserProvider: Supplies user authentication and state via context.

ARProvider: Manages AR-related state globally across the app.

🚀 Main Features
Dynamic Navigation Flow:

Shows different screen stacks based on authState:

unauthenticated: Welcome, Login, Signup, etc.

incomplete: UserDetailsScreen to complete registration.

authenticated: Full access to MainTabs and feature screens.

Notification Handling (FCM + Notifee):

Sets up a high-importance notification channel on mount.

Listens for foreground messages (onMessage) and displays them using Notifee.

Handles notification interactions both from:

Background/resumed state (onNotificationOpenedApp)

Foreground (onForegroundEvent)

Cold start (getInitialNotification)

Navigation Awareness:

Uses onStateChange in NavigationContainer to detect if user is on the ARScreen and sets it in ARContext.

🧠 Key Hooks and Contexts
UserContext: Supplies authState and user info.

ARContext: Used to track if the current screen is the AR camera.

useEffect: Used to initialize:

Notification channel

FCM listeners

Notifee event handling

🗺️ Screens Included
Auth Flow
WelcomeScreen

LoginScreen

SignUpScreen

ForgotPasswordScreen

WebViewScreen

Onboarding
UserDetailsScreen

Main Authenticated Flow
MainTabs (Tab navigator for Home/Profile/etc.)

InstructionsScreen

ChatRoom, ChatList, NewChat, CreateGroupScreen, EditGroupScreen

MoodboardScreen

UploadPreviewScreen

DesignPickerScreen

📌 Notes
navigationRef allows navigation from outside components (used in FCM handlers).

Repeated screens like WebViewScreen are included in both stacks to avoid errors.

## Spinner is shown while authState is 'loading'.

---

# ARContext.js

Purpose:
Manages global state for the AR (Augmented Reality) camera feature, including screen tracking and pause/resume control for live AR rendering.

🧠 Context Values
Key Type Description
isOnARScreen boolean Tracks if the user is currently on the AR screen.
setIsOnARScreen function Updates the isOnARScreen state.
isPaused boolean Tracks whether the AR overlay is paused (e.g., freeze frame).
setIsPaused function Updates the paused state.
requestPause() function Triggers the pause callback stored in pauseCallbackRef.
requestResume() function Triggers the resume callback stored in resumeCallbackRef.
pauseCallbackRef ref A ref holding a function to pause the AR overlay.
resumeCallbackRef ref A ref holding a function to resume the AR overlay.

🔧 Usage
Used in App.js to detect when ARScreen is active.

Allows components to pause/resume AR overlays externally, such as when switching tabs or capturing freeze-frames.

---

---

# 📄 UserContext.js

Purpose:
Centralizes user authentication state, onboarding flow, language preferences, and Firebase setup. It wraps the entire app to provide global access to user state.

🔐 Authentication Flow
Listens to Firebase Auth state changes using onAuthStateChanged.

Determines:

unauthenticated if no user is logged in

incomplete if user exists but hasn’t finished onboarding

authenticated if fully onboarded

🧠 Context Values
Key Type Description
user object or null The logged-in user's profile data merged with Firebase info.
setUser function Updates the user object.
authState `'loading' 'unauthenticated'
setAuthState function Updates the authState.
onboardingParams object Temp onboarding data (e.g., from Google login before profile is complete).
setOnboardingParams function Updates onboarding parameters.

🌐 Extra Features
Sets app language and RTL layout dynamically based on user preference (i18n, I18nManager).

Calls:

getAndStoreFcmToken(uid) to register push token

updateUserActivity(uid) to log user login timestamp

📌 Notes
If user data exists in Firebase but profile is incomplete and no onboardingParams are present, the app avoids setting authState, logging a warning.

Fully compatible with Firebase email login, Google login, and onboarding flow via UserDetailsScreen.

---

---

# 📄 WelcomeScreen.js

Purpose:
Acts as the entry point for new and returning users. Presents a welcoming UI with two primary actions: log in or sign up.

🎨 UI Overview
Background: Fullscreen image (welcome.png) used as an immersive welcome backdrop.

Buttons:

🔐 Log in: Navigates to the LoginScreen

✍️ Sign up: Navigates to the SignUpScreen

Buttons use consistent styling from generalStyles for global visual coherence.

🚀 Navigation
Uses React Navigation to route users to:

"Login" → LoginScreen

"SignUp" → SignUpScreen

🎛️ Styles Summary
Style Key Purpose
container Ensures full-screen layout
image Stretches background image to fit screen
buttonContainer Aligns buttons to bottom with padding
buttonText, textLogin, textSignup Button text styles
signUp Custom border styling for white sign-up button

🧱 Dependencies
ImageBackground from react-native for the full-screen background image

generalStyles from global styles file for reusable UI consistency

welcome.png from ../assets/images/

📌 Notes
This screen is rendered conditionally in App.js when authState === 'unauthenticated'.

It’s the first thing new users see — should be kept visually polished and fast-loading.

Could be extended later with language toggle or carousel if needed.

---

---

#📄 WebViewScreen.js
Purpose:
Displays external or in-app web content in a fullscreen WebView with a custom in-app header. Commonly used for showing terms, policies, links, or embedded content.

🌐 Functional Overview
Renders a WebView for a given url passed via navigation params.

Displays a custom header with:

🔙 Back button using AppIcon

📄 Title based on the title param (default: "Back")

🧠 Props & Navigation
Param Type Description
url string The URI to load in the WebView. (Required)
title string Optional title displayed in the header. Defaults to "Back".

🧱 UI Structure
SafeAreaView: Ensures content doesn’t overlap with system bars.

Header View: Contains a back button and screen title.

WebView: Renders the given URL with full-screen flexibility.

🎛️ Styles Summary
Style Description
container Root view with white background and full height
header Horizontal bar with padding and bottom border
backButton Tap target for the back arrow icon
headerTitle Truncated title with bold styling
webview Takes up the rest of the screen to display the URL content

🔧 Dependencies
react-native-webview

AppIcon – your custom image/icon component

backIcon.png – located in assets/icons/, used for the back arrow

useNavigation() from React Navigation to go back

📌 Notes
Reused across auth flow and main app to render things like Terms of Use, external links, or embedded widgets.

Navigation-safe due to use of SafeAreaView.

Custom header allows you to maintain app branding/styling versus the default WebView navigation bar.

---

---

#📄 UserProfileScreen.js
Purpose:
Displays another user's public profile. Shows their uploaded designs, moodboards, and viewed content in a tabbed layout. Also includes follow/unfollow functionality, custom header, and dynamic content fetching.

🧠 Core Features
🔄 Dynamic Data Fetching:

Fetches user data (getUserById) and associated content (designs, likes, saved, views, moodboards) on focus.

Fetched in parallel for performance using Promise.all.

📌 Follow/Unfollow Logic:

Uses followUser() and unfollowUser() helpers to manage relationships.

Local isFollowing state toggled based on Firestore updates.

🧭 Navigation Support:

Navigates to:

'SingleDesign' for designs

'SingleMoodboard' for moodboards

'FollowersList' for both followers and following

🌐 i18n Integration:

Fully translated tab labels and placeholders via react-i18next.

📑 Tab System
Custom tab navigation to switch between:

My Views: Designs the user has viewed

My Designs: Uploaded designs by this user

Moodboards: Saved moodboards created by this user

➕ Animated underline:
underlinePosition ref animates the active tab’s underline

📄 UI Sections
Section Description
Header Header component with follow button
Profile Info Avatar, name, bio, Pro badge (if applicable)
Follow Stats Follower & Following count with tap navigation
Tabs Custom tab navigation to switch gallery data
Gallery Grid FlatList with 3-column image layout for designs/moodboards

🧠 State Variables
Name Purpose
profileUser Stores the fetched user data
galleryDesigns Uploaded designs
likedDesigns Designs the user liked (unused in this screen but fetched)
savedDesigns Saved designs (unused here)
viewedDesigns Designs this user viewed
userMoodboards Moodboards created by this user
activeTab Which tab is currently active
isFollowing Whether the current user follows this profile
underlinePosition Animated ref for tab indicator movement

🎛️ Styles Highlights
Full avatar + badge layout

FlatList grid for designs and moodboards

Custom tab bar with animated underline

Moodboards use taller aspect ratio (portrait layout)

🔧 Dependencies
UserContext – Provides current user ID

firestore.js – All user/design/moodboard fetching and follow logic

Header – Custom top header (not included here)

AppIcon – Used for Pro badge icon

i18next, getTextStyle() – For RTL and localized styling

📌 Notes
This is the public-facing profile screen, unlike MyProfile which is for the current user.

Designs are opened with SingleDesign; moodboards with SingleMoodboard.

All data is refreshed on screen focus using useFocusEffect.

Could later include shared content, mutual followers, or badges.

---

---

# 📄 UserDetailsScreen.js

Purpose:
Final step in the onboarding flow for new users (especially social login users). Collects missing profile data (account type, username, country) and creates a Firestore user document with the necessary structure to proceed as an authenticated user.

🧠 Core Features
📋 Collects Required Info:

User type (personal / professional)

Username (must be unique and formatted a-z, 0-9, \_)

Country (autodetected using react-native-localize)

🔐 User Creation Logic:

Reserves the username using createUsername()

Builds and stores the full user document via createUserDocument()

On success, updates global UserContext and transitions to authenticated state

🧼 Input Validation:

Ensures all fields are filled

Validates username format (^[a-z0-9_]+$)

Handles retries if auth().currentUser isn’t immediately available

🧭 Navigation Behavior
If onboardingParams are missing, it:

Alerts the user

Signs out and resets navigation stack to the Welcome screen

After signup success, it:

Updates UserContext with final user data

Changes authState to 'authenticated'

🔧 Context & Helpers
Source Purpose
UserContext Supplies onboardingParams and context methods (setUser, setAuthState)
createUsername() Reserves a unique username using Firestore rules
createUserDocument() Writes full profile info to Firestore under users/{uid}
RNLocalize.getCountry() Gets default country (e.g., "IL")

🧱 UI Sections
Section Description
type selector Two-button toggle for personal/professional account type
username input Text field for choosing a unique username
Sign Up button Triggers handleSignUp(); shows spinner if loading

🔤 onboardingParams Structure
Passed from previous auth screen (social login or signup flow):

js
Copy
Edit
{
name: string,
email: string,
password: string | null,
profileImage: string,
uid: string,
isSocial: boolean
}
🛡️ Error Handling
Invalid/missing fields trigger alert messages

Sign-up failures (e.g., username taken, Firebase errors) are logged and alerted

Uses try/catch/finally to ensure the loading state is properly reset

🔧 Dependencies
firebase.js: Firebase Auth instance

firestore.js: Custom Firestore helpers for creating users and usernames

react-native-localize: For country auto-detection

generalStyles: Reusable button and title styles

📌 Notes
This screen is only shown when authState === 'incomplete' (from App.js)

Will likely need RTL support updates if supporting Hebrew/Arabic fully

Could later be extended with profile image upload or language selection

---

---

# 📄 UploadPreviewScreen.js

Purpose:
Handles the post-capture upload flow for nail design images. Allows users to preview their captured image, add a title and tags, and upload the design to Firebase Storage and Firestore. Acts as the final step before a new design goes public.

🧠 Core Features
🖼️ Image Preview:
Displays the image passed via navigation (imageUri) in a responsive preview block.

✍️ Design Metadata Input:

Title (required)

Optional tags (space-separated, auto-trimmed + lowercased)

☁️ Upload Flow:

Uploads image to Firebase Storage via uploadImageToStorage()

Creates Firestore entry via createDesign()

Navigates back to 'Main' tab on success with navigation.reset()

💬 Localized UI:
Uses react-i18next for all strings (title prompts, buttons, loading indicators)

✅ UX Enhancements:

Modal-based title + tag input before upload

Animated spinner with "Uploading..." or "Downloading..." message

Dismisses keyboard when needed

💡 Upload Flow Logic
js
Copy
Edit
await uploadImageToStorage(imageUri, userId);
await createDesign({
title,
imageUrl,
creatorId,
tags,
...
});
Tags are cleaned and deduplicated using:

js
Copy
Edit
tagsInput
.trim()
.split(/\s+/)
.map(tag => tag.toLowerCase())
.filter(tag => tag.length > 0)
⚙️ State Variables
State Purpose
imageUri Passed via useRoute() param – the image to upload
designTitle Title input from modal
tagsInput Raw user input for tags
modalVisible Whether the modal is open
uploading Shows loading UI while uploading design
downloading Reserved (not actively used in current flow)

🧭 Navigation
navigation.reset() is used post-upload to return to 'Main' screen cleanly.

navigation.goBack() is triggered by cancel action.

🧱 UI Structure
Section Description
Image Preview Uses Image with resizeMode: cover
Buttons Share to inspirations, cancel (styled using generalStyles)
Modal Input form for title and tags with styled submit and cancel buttons
Loading Overlay Spinner + message while uploading/downloading

🔧 Dependencies
Module Purpose
uploadImageToStorage() Firebase Storage upload (from utils/storage.js)
createDesign() Firestore document creation (from utils/firestore.js)
UserContext Provides user.id, user.name, user.country
useSafeAreaInsets() Ensures bottom buttons don’t collide with system bars
getTextStyle() Applies RTL/locale-aware text style

📌 Notes
Upload is skipped if title is missing — enforced via alert.

Upload result alerts user of success or failure.

Could be extended with:

Caption or description field

Draft-saving feature

AI-generated tag suggestions (just sayin’ 😏)

---

---

# 📄 SingleMoodboardScreen.js

Purpose:
Displays a full-screen view of a single moodboard. If the viewer is the creator, they can edit or replace individual images, update the title, or delete the moodboard entirely. Integrates editing, Firebase updates, and moodboard rendering via EarthyEleganceDisplay.

🎨 Main Features
🖼️ Moodboard Display:

Renders moodboard using EarthyEleganceDisplay

Images are shown in a fixed aspect ratio (360×540)

Image tap opens image picker (creator only)

✍️ Edit Options (creator only):

Title editing

Replace any of the 5 images

Delete moodboard

Navigates to full EditMoodboard screen

🔧 Firestore Integration:

Updates moodboard document with new title or images

Deletes moodboard from Firestore

Image uploads to Storage under moodboards/{id}/img{index}.jpg

👤 User Permissions
Creator is determined via:

js
Copy
Edit
const isCreator = user?.id === moodboard?.userId;
Only the creator can:

See the edit button

Replace images via tap

Edit or delete in the modal

📦 Data Dependencies
Source Purpose
moodboard (from route.params) Moodboard data passed from previous screen
UserContext Determines if user is the creator
storage() Uploads new images
firestore() Updates/deletes moodboard data

🧱 UI Structure
Section Description
Header Standard app header at the top
Moodboard Preview Renders moodboard using fixed dimensions
Edit Button Top-right floating button if creator
Modal Inline editor for title and control buttons (save/delete/cancel)

🔄 Functions
Function Description
updateMoodboard() Updates the moodboard title and images in Firestore
deleteMoodboard() Deletes the moodboard doc with confirmation dialog
replaceImage(index) Uploads new image to Storage and updates local state

📌 Notes
Image replacement uploads directly to Firebase Storage and updates the live image list.

EditMoodboard screen provides a more advanced editor; this screen allows lightweight inline edits.

Uses native launchImageLibrary() (no custom UI picker).

Could be extended to:

Support other templates (currently hardcoded to EarthyEleganceDisplay)

Add caption or notes field per image

🔧 Dependencies
Module Purpose
EarthyEleganceDisplay Displays the structured layout of the moodboard
Header App-level header
react-native-image-picker Used for replacing moodboard images
@react-native-firebase/firestore Update/delete moodboard document
@react-native-firebase/storage Upload and retrieve image URLs

---

---

# 📄 SingleDesignScreen.js

Purpose:
Displays a full-page view of a single nail design. Users can view, like, share, download, try on in AR, and view related designs. If the design belongs to the current user, they can edit or delete it inline.

🧠 Core Features
🖼️ Main Design View

Displays full-size image using ImageBackground

Includes animated double-tap heart for liking

Shows metadata: title, creator, country, like count, and time ago

❤️ Like Functionality

Double-tap detection (handleDoubleTap) triggers like + heart animation

State and Firestore update via toggleLikeDesign

✍️ Owner Actions

Users can edit title/tags inline via modal (editModalVisible)

Can delete the design with confirmation dialog

Edit button appears only if creatorId === user.id

🚀 Sharing + Saving

Share sheet opens with formatted message and design info

Save image to gallery using saveImageToGallery()

🎯 AR Integration

"Try it on" button and camera icon launch AR screen with selected design

📚 Related Designs

getDesigns() fetches other public designs

Excludes the current one

Tappable grid renders up to 6 related items

🔃 Data Lifecycle
Tries to use initialDesign from route.

If not available, fetches design by designId.

Saves to viewedDesigns subcollection in Firestore.

Fetches related designs.

Prefetches all images to improve performance.

🧠 State Variables
State Description
currentDesign Design object shown on screen
relatedDesigns Array of up to 6 related, public designs
likesCount Real-time like count
isLiked Whether current user has liked this design
editModalVisible Whether the edit modal is open
editTitle, editTags Form values for editing
downloading Shows loading overlay when saving image
heart\* refs Animated heart overlay on like

🧭 Navigation
ARScreen – To try on design via camera

MyProfile / UserProfile – Opens profile of creator

NewChat – Opens chat with shared design as context

💾 Firestore/Storage Integration
getDesignById() – Fetches design details

getDesigns() – Fetches all public designs

toggleLikeDesign() – Toggles like on Firestore

saveViewedDesign() – Adds viewed design to user history

Inline Firestore update on save/delete

💡 UX Details
Tapping share/download/like icons gives instant response

Full RTL/i18n support via getTextStyle() and react-i18next

Design metadata is structured and tappable

Animation for double-tap like is subtle and satisfying

🔧 Dependencies
Module Purpose
AppIcon Renders icons in consistent style
AdModal Conditionally displays promoted content on design
saveImageToGallery() Downloads image with permission handling
Header App-level header component
Spinner Loading state UI
firestore.js Design management
helpers.js Time and download utility
generalStyles.js Reusable buttons and layout styling

📌 Notes
If design.creatorId === 'admin', profile navigation is disabled (readonly)

Edit modal allows updating both title and comma-separated tags

Navigation is deep-linked and supports sharing across chats and external

---

---

# 📄 SignUpScreen.js

Purpose:
Provides the main sign-up interface for new users. Supports email/password registration and social login via Google (with Facebook and Apple UI placeholders). Handles onboarding transition to UserDetailsScreen for incomplete profiles.

🧠 Core Features
📩 Email + Password Sign-Up:

Validates email format

Enforces strong password policy (min 6 chars, uppercase, number, special char)

Requires re-entering password for confirmation

🌐 Google Sign-In:

Uses loginWithGoogle() from utils/auth.js

If Firestore profile is incomplete (!userDoc.userName || !country), user is redirected to UserDetailsScreen

Updates app language and RTL settings based on userDoc.language

📜 Terms Agreement Checkbox:

Required to proceed

Links to hosted T&C page via embedded WebView

🚧 Field Validation Rules
Field Rule
Email Must match standard email regex
Password Must include uppercase, number, and symbol
Repeat Password Must match password
Name Cannot be empty
Agreement Must be accepted to proceed

🔐 On Success (Email):
Creates Firebase Auth user

Stores onboarding params in UserContext

Redirects to UserDetailsScreen (authState = 'incomplete')

🌐 On Success (Google):
Retrieves user from Firebase + Firestore

If userDoc exists and complete → skip onboarding

If incomplete → stores onboarding params and redirects

🧭 Navigation Flow
navigation.goBack() → returns to previous screen

navigation.navigate('WebView') → opens terms and conditions

setAuthState('incomplete') → triggers onboarding screen (UserDetailsScreen)

setUser(...) → sets full user context if login is complete

🧱 UI Structure
Section Description
Social Buttons Google active, Facebook/Apple visual only
Name/Email/Password Inputs Custom icons with validation
Terms & Conditions Checkbox with dynamic navigation
Submit Button Shows loading spinner if submitting

🔧 Dependencies
Module Purpose
@react-native-firebase/auth Handles Firebase Auth logic
UserContext Provides authState, onboarding, setUser
loginWithGoogle() Encapsulated Google login flow
KeyboardAwareScrollView Improves mobile keyboard UX
AppIcon Custom icon wrapper
generalStyles Consistent button/input styling
i18n + I18nManager Multilingual + RTL layout support

📌 Notes
Supports Google login across platforms

Apple sign-up button is UI-only (non-functional)

Password strength enforced in code, not just UI

Could be extended with phone sign-up or OTP auth

Detects and handles re-auth attempts cleanly (via Firebase errors)

---

---

# 📄 SavedScreen.js

Location: screens/SavedScreen.js
Type: React Native screen component
Purpose: Displays a grid of designs the user has liked ("saved") and allows navigation to the SingleDesign view.

🧠 Description
This screen fetches and displays the list of designs the user has previously liked using getLikedDesigns(user.id). If no liked designs are available, it shows a fallback message. The screen also includes:

A custom Header component at the top.

Two icons (camera and heart) overlaid on each design image.

Uses Firebase Firestore to fetch liked design data.

Translates the empty state message via react-i18next.

⚙️ Key Functionality
fetchLikedDesigns() (inside useCallback): Retrieves liked designs using Firestore helper.

useEffect: Automatically fetches liked designs on mount.

FlatList: Renders the designs in two columns using renderItem.

📦 Dependencies
UserContext: For accessing logged-in user info.

getLikedDesigns: Firestore function from utils/firestore.js.

Header, AppIcon, Spinner: Custom components.

react-i18next: For translation and RTL support.

cameraIcon, heartIcon: Design overlay icons.

🔐 Uses Context
js
Copy
Edit
const { user } = useContext(UserContext);
🖼️ UI Elements
Each design is shown as a card:

Image with two floating icons:

📸 Camera (bottom-right)

❤️ Heart (above camera)

Tappable to navigate to SingleDesign screen with navigation.navigate('SingleDesign', { design: item }).

🧪 Edge Cases
If no designs are liked: displays a translated fallback message.

While loading: shows a Spinner.

📁 Related Files
utils/firestore.js → getLikedDesigns

components/Header.js

components/AppIcon.js

components/Spinner.js

---

---

# 📄 ProfileScreen.js

Location: screens/ProfileScreen.js
Type: React Native screen component
Purpose: Serves as the user’s personal profile screen, showing uploaded designs, viewed content, moodboards, and social data (followers, following, group chats).

🧠 Description
This screen is the central hub for any user's profile data. It dynamically renders:

Account info (personal or professional)

User bio and profile image

Navigation to edit profile, calendar, and moodboard screen

Followers, following, and group chats

Tabbed content showing either:

My Views → Viewed designs

My Designs → Uploaded designs

Moodboards → User's saved/created moodboards

Tabs are animated with an underline indicator.

⚙️ Key Functionality
fetchAllData():

Loads user data from Firestore (uploaded, liked, viewed, moodboards)

Loads group chat data

Loads follower user data for displaying group cards

useFocusEffect:

Ensures data is fetched fresh on every screen focus

Animated:

Smooth underline indicator below the active tab

FlatList:

Renders profile header and tab content

Dynamically shows moodboards or design cards depending on active tab

📦 Dependencies
Contexts:

UserContext for accessing the logged-in user's data

Firebase helpers:

getUserUploadedDesigns, getUserGroupChats, getUserById, getLikedDesigns, getViewedDesigns, getUserMoodboardsList

UI Components:

AppIcon, icons (palette, edit, scheduler, star, etc.)

Localization:

react-i18next for translations

getTextStyle() for RTL language handling

🔄 State Management
State Purpose
activeTab Tracks current selected tab
galleryDesigns User's uploaded designs
likedDesigns Designs liked by user
viewedDesigns Designs the user viewed
myMoodboards Moodboards created by user
groupChats Chat groups the user is part of
followersData Fetched user objects for following list

🖼️ UI Sections
Top Bar (Edit Profile, Moodboard, Calendar buttons)

Avatar + Bio (Includes Pro badge if applicable)

Followers/Following counts (Navigates to list screen)

My Nail Art Crew section (Shows group chats user is in)

Tab navigation (My Views, My Designs, Moodboards)

Tab content grid:

Moodboards: Tall thumbnails + a create new card

Designs/Views: Standard 3-column square grid

🧪 Edge Cases & UX
Shows “Loading…” until user is ready

Fallback empty message when a tab has no data

Uses dynamic translation (t) for all texts and messages

📁 Related Files
File Purpose
utils/firestore.js Firestore logic for fetching content
components/AppIcon.js Renders icons
assets/icons/ All icons used in buttons
FollowersListScreen.js Navigation target for follower screens
SingleDesign.js Detail screen for a design
SingleMoodboard.js Detail screen for a moodboard

---

---

# 📄 NewChat.js

Location: screens/NewChat.js
Type: React Native screen component
Purpose: Allows the current user to start a 1-on-1 chat with users they follow or are followed by (a.k.a. "Nail Crew"). Also handles sharing a design directly into a new chat.

🧠 Description
This screen serves as a smart contact picker. The user is presented with:

A searchable list of mutual connections (followers + following)

A SearchBar to look up any user by username

Ability to click on any user and start a chat with them

Optional behavior to share a design directly into the chat if a sharedDesign is passed via route.params

⚙️ Key Functionalities
Initial Load (useEffect):

Merges nailCrewFollowers + nailCrewFollowing IDs into a Set

Fetches user details for each ID using getUserById()

handleUserPress:

Opens (or creates) a chat between the current user and selected user

Navigates to ChatRoom with chatId and chatName

Sends a design message if sharedDesign is in route.params

SearchBar:

Allows searching by username and starts chat on select

Supports the same design-sharing flow if active

FlatList:

Displays mutual connections with avatar, name, and account type (Pro/Personal)

Empty state if no connections exist

🔄 Props & State
Name Type Description
users array Fetched user objects of mutual connections
user object Current logged-in user from UserContext
sharedDesign object Optional param to send a design in chat
route object Navigation route, includes sharedDesign param
navigation object React Navigation handler

🧪 Behavior Notes
If sharedDesign is passed, it’s inserted into the new chat as a message of type design with designId, imageUrl, and timestamp.

Safe fallback is used for missing profile images (via.placeholder.com).

Uses getTextStyle() for RTL language compatibility.

Renders both recent followers and following, merging duplicates cleanly with a Set.

📁 Related Files
File Purpose
UserContext.js Provides current user info
chatService.js createOrGetSingleChat() function logic
SearchBar.js Reusable search component
Header.js Top navigation header
firestore.js For getUserById()
firebase.js Exposes configured Firebase instance
ChatRoom.js Screen to which we navigate after selection

✨ Example UX Flow
User selects “New Chat” from ChatList or other entry point

User sees a list of mutual connections (Nail Crew)

Optionally searches for a user using the SearchBar

On selecting a user:

Chat is created (or reused)

Shared design is sent (if passed)

Navigates to the ChatRoom with selected user

---

---

# 📄 MoodboardScreen.js

Location: screens/MoodboardScreen.js
Type: React Native screen component
Purpose: Allows users to create and save a custom moodboard using the Earthy Elegance layout. Includes image selection, title input, color swatch configuration, and saving to Firebase Storage and Firestore.

🧠 Description
MoodboardScreen is the main screen for composing moodboards. It uses the reusable EarthyElegance component to visually display the layout and supports:

Adding exactly 5 images

Selecting up to 4 color swatches

Entering a moodboard title

Capturing the entire layout using ViewShot

Uploading the captured image to Firebase Storage

Saving moodboard metadata to Firestore

⚙️ Key Functionalities
Feature Description
Image Capture Uses react-native-view-shot to capture a snapshot of the moodboard layout.
Cloud Upload Uploads the snapshot to Firebase Storage under path: moodboards/{uid}/{timestamp}.jpg.
Firestore Record Stores layout metadata, colors, selected images, title, and user info in the moodboards collection.
Error Handling Validates title and image count before saving. Displays appropriate errors if conditions fail.
Live Preview Dynamically updates the moodboard as user selects images/colors or edits the title.

🧪 Validation Rules
✅ Must be logged in

✅ Title must not be empty

✅ Must provide 5 images

❌ Otherwise, Alert is shown and save is aborted

🧬 State Variables
Name Type Purpose
title string User-entered title for the moodboard
selectedImages array Array of image URIs for the 5 layout images
colorSwatches array Array of selected color values
colorPickerIndex int/null Index of the currently active color slot
layoutData object Captured layout dimensions from EarthyElegance
uploading bool Flag to disable save button while uploading
error string Displays any validation or upload issues

🔄 Props Passed to EarthyElegance
images, setImages

title, setTitle

colors, setColors

colorPickerIndex, setColorPickerIndex

setLayoutData → used to collect bounding boxes or coordinates during layout

📁 Related Files
File Purpose
EarthyElegance.js Moodboard layout component
Header.js Top navigation/header bar
UserContext.js Provides current user ID, name, and country
firebase.js Firebase app instance setup
auth.js Firebase auth instance (auth().currentUser)
storage.js Used for Firebase Storage access (via @react-native-firebase/storage)

🖼️ Example Firestore Document
js
Copy
Edit
{
userId: 'abc123',
creatorName: 'Jane Doe',
creatorCountry: 'USA',
title: 'Summer Vibes',
imageUrl: 'https://firebasestorage.googleapis.com/...',
colors: ['#FFDBDB', '#A3D8F4'],
templateName: 'Earthy Elegance',
layout: {...}, // bounding boxes or positions
images: [...], // local URIs or references
createdAt: Timestamp
}
💡 UX Flow
User opens the screen

Adds 5 images and up to 4 colors

Fills in a title

Presses “Save to Profile”

Snapshot is captured, uploaded, and metadata saved

User receives success alert and the form resets

---

---

# 📄 LoginScreen.js

Location: screens/LoginScreen.js
Type: React Native screen component
Purpose: Handles user authentication via email/password or social login (Google, Facebook, Apple). Includes support for onboarding flow, RTL layout adjustments, and i18n.

🧠 Description
LoginScreen presents the login UI and logic for signing in a user using Firebase Authentication. It supports:

Email/password login

Google sign-in (fully implemented)

Facebook and Apple login buttons (partially implemented/stubbed)

User onboarding detection (missing username/country triggers onboarding)

Automatic language and layout direction setup based on stored user language

⚙️ Key Functionalities
Feature Description
Email/Password Login Authenticates using Firebase Auth and fetches user document.
Google Login Uses loginWithGoogle() helper to authenticate via Google and sync Firestore data.
User Validation Checks if userName and country exist in the Firestore user doc; if not, routes to onboarding.
i18n Integration Changes app language and RTL layout dynamically based on stored language (he triggers RTL).
Keyboard-Aware Scroll Ensures fields are not blocked by the keyboard on both platforms.
Forgot Password Navigation link to ForgotPassword screen.

📲 UI Overview
🔙 Back Button → Top left (returns using navigation.goBack())

📱 Social Logins:

Google (✅)

Facebook (🟡 Stub)

Apple (🟡 iOS-only, disabled)

✉️ Email Input → With hash icon

🔒 Password Input → With lock icon

🔘 Login Button → Trigger email/password flow

🔗 Forgot Password → Text link

🧬 State & Context
Variable Type Purpose
email string User's input email address
password string User's input password
loading bool Disables UI buttons during async actions
passwordInputRef ref Moves focus to password field after email input
UserContext context Access to setUser, setAuthState, and setOnboardingParams

🧩 Key Imports & Utilities
Import Purpose
auth() Firebase Auth module
getUserDocument Retrieves Firestore document for the user
loginWithGoogle() Google Auth helper (returns Firebase user + Firestore doc)
I18nManager Controls RTL layout direction
i18n.changeLanguage Switches app language (e.g., 'en', 'he')

🔁 Onboarding Logic
If the logged-in user has no userName or country in their Firestore document:

Sets onboarding parameters

Triggers onboarding flow by setting authState to "incomplete"

js
Copy
Edit
setOnboardingParams({
name: authUser.displayName || '',
email: authUser.email,
profileImage: authUser.photoURL || '',
isSocial: true/false,
uid: authUser.uid,
});
🌐 Language and Layout Logic
js
Copy
Edit
const lang = userDoc.language || 'en';
i18n.changeLanguage(lang);

const shouldBeRTL = lang === 'he';
if (I18nManager.isRTL !== shouldBeRTL) {
I18nManager.allowRTL(shouldBeRTL);
I18nManager.forceRTL(shouldBeRTL);
}
📁 Related Files
File Purpose
auth.js Contains loginWithGoogle() logic
firestore.js Defines getUserDocument()
UserContext.js Manages global auth and onboarding state
AppIcon.js Renders icon + social button icons
generalStyles.js Shared styling for inputs, buttons, etc.
i18n/i18n.js i18n instance setup and supported languages

🚨 Notes
Facebook login button exists but isn’t wired (onPress is missing)

Apple login is rendered but always disabled

If layout direction is changed (e.g., switching to Hebrew), it may require app reload for full effect

---

---

# 📄 InstructionsScreen.js

Location: screens/InstructionsScreen.js
Type: React Native screen component
Purpose: Displays an onboarding walkthrough (3-step instructions) for new users before entering the main app.

🧠 Description
InstructionsScreen presents a series of instructional slides to educate the user on how to use the app. It uses local images and translations for titles, and updates Firestore when completed so the user won't see it again.

⚙️ Key Functionalities
Feature Description
Step-Based Walkthrough Displays 3 instruction slides with image + title
Translation Support Titles are dynamically translated using react-i18next
Firestore Sync On final step, sets hasSeenInstructions = true in Firestore
Context Update Updates global user state with hasSeenInstructions: true
Redirect on Completion Navigates to 'Main' tab stack after walkthrough

🧩 State & Context
Variable Type Purpose
currentStep number Index of the current instruction screen
user object User data from UserContext
setUser function Updates user in global context
setCurrentStep function Advances step when tapping "Next"
t() function Translation function from react-i18next

🔁 Walkthrough Logic
Step Image Title Key
0 instructions1.png 'Instructions.get_inspired'
1 instructions2.png 'Instructions.see_a_look'
2 instructions3.png 'Instructions.come_back'

🧬 Key Imports
Module Purpose
UserContext Provides global user state
updateUserHasSeenInstructions Marks user as having seen the instructions
i18next / useTranslation Enables internationalization
getTextStyle() Applies RTL/LTR text direction styling

🎨 UI Overview
Element Content
🖼️ Top Half Full-screen instructional image
📝 Bottom Half Translated step title + black button
➡️ Button Advances to next step or finalizes onboarding with "Let’s Begin" text

🔗 Navigation Behavior
On final step:

Calls updateUserHasSeenInstructions(user.id)

Updates context: setUser(..., hasSeenInstructions: true)

Redirects: navigation.replace('Main')

📁 Related Files
File Purpose
firestore.js Defines updateUserHasSeenInstructions logic
generalStyles.js Provides shared button and text styles
locale.js Contains RTL/LTR logic for text direction
assets/images/instructionsX.png Instruction walkthrough images

✅ i18n Keys Required
In your translation files (en.json, he.json, etc.) make sure to define:

json
Copy
Edit
"Instructions": {
"get_inspired": "Get inspired by real designs",
"see_a_look": "See how it looks on you",
"come_back": "Come back and try more",
"next": "Next",
"lets_begin": "Let’s Begin"
}

---

---

# HomeScreen.js

Purpose
Displays the main home feed of the app, combining nail designs and moodboards in a grid. Supports filtering, searching, refreshing, and includes onboarding logic.

Key Features
Feed Composition:

Pulls both designs (getDesigns) and moodboards (getAllMoodboards) from Firestore.

Merges and sorts them by createdAt.

Tab Filtering:

Toggle between:

"all": shows everything.

"following": shows content only from users the logged-in user follows.

Search Functionality:

Tag-based search via Firestore .where('tags', 'array-contains', tag).

Displays #tag header and empty state if no results.

Ad Injection:

Injects a static ad object every 7 items in the feed.

UI Logic:

Uses Animated.Value to slide an underline between "For You" and "Following".

Custom DesignCard with conditional buttons (AR & Like).

Onboarding:

Detects if the user has seen instructions (user.hasSeenInstructions) and navigates to the Instructions screen once after login.

Components Used
Header, SearchBar, AppIcon, Spinner, DesignCard

Firestore methods from ../utils/firestore

Navigation
SingleDesign, SingleMoodboard, ARScreen, and Instructions via react-navigation

Dependencies
react-native, @react-native-firebase/firestore, @react-navigation/native

react-i18next for translations

Custom context: UserContext

---

---

# ForgotPasswordScreen.js

Purpose
Allows users to reset their password by submitting their email address. Sends a password reset email using Firebase Authentication.

Key Features
Password Reset:

Takes the user's email input.

Uses sendPasswordResetEmail() from Firebase Auth to trigger the reset process.

On success, shows an alert and navigates to the Login screen.

On failure, displays an error alert.

Keyboard Handling:

Wrapped with KeyboardAvoidingView and TouchableWithoutFeedback for a smooth mobile typing experience (especially on iOS).

UI Elements:

Top banner image (forgotPass.png) as visual context.

Custom AppIcon used for the back button and input field icon.

Styled email input and button using generalStyles.

Components Used
AppIcon (custom icon renderer)

generalStyles for consistent layout and theming

Firebase auth module for password reset

Navigation
Uses useNavigation() from React Navigation to handle:

Going back via the back icon

Navigating to Login screen after reset

Firebase
Uses Firebase Auth’s sendPasswordResetEmail(auth, email)

---

---

# FollowersListScreen.js

Purpose
Displays a list of users or group chats based on mode:

followers: People who follow the current or target user

following: People the current or target user is following

groups: Group chats the target user is a member of

Features
Mode Switching
Dynamically switches between:

followers

following

groups
Based on route.params.mode

Group Mode

Queries Firestore chats collection for groups containing the user.

Displays group name and avatar, tapping navigates to ChatRoom.

User Mode (followers / following)

Fetches user IDs from Firestore user doc.

Calls getUserById on each.

Adds .isFollowing flag to determine UI state (follow/unfollow).

Follow/Unfollow Logic

Only visible if viewing your own profile.

Clicking toggles follow state with Firestore and UI update.

Also updates UserContext.

Components & Helpers
AppIcon: Used for rendering the three-dot icon

Header: Top-level app header

getUserById, followUser, unfollowUser: Utility functions from firestore.js

UserContext: To get current user and update following list

getTextStyle: RTL-aware text styling

useTranslation: For i18n text

Navigation
Tapping a user opens:

MyProfile if it's the logged-in user

UserProfile for other users

Tapping a group opens:

ChatRoom screen with group ID and name

UI Elements
Avatar: User or group image

Name: Display name or group name

Follow Button: Conditional for personal profile

Three Dots Icon: Placeholder for future options

Edge Cases
If nailCrewFollowers or nailCrewFollowing arrays are empty or missing → fallback to [].

Empty list shows ListEmptyComponent with localized "no items found" message.

---

---

# 📄 EditProfileScreen.js

Purpose:
Allows users to update their profile: name, country, bio, and profile image.

Context Used:

UserContext: for accessing current user and updating state post-edit

Key Features:

Profile image selection with react-native-image-picker

Image uploads via Firebase Storage (uploadProfileImage)

Bio limited to MAX_BIO_LENGTH (50 chars)

Country dropdown via react-native-dropdown-picker

Language dropdown exists (commented out for now)

Restart logic for language switch (commented out for now)

Functions:

handleImagePick: Opens image picker

handleBioChange: Updates bio with length check

handleSave: Uploads image (if changed), updates Firestore, updates context, shows alert

Notes:

RTL logic and restart flow for language change is present but commented

Uses FlatList with dummy data to enable scrolling

---

---

# 📄 EditMoodboardScreen.js

Purpose:
Allows users to edit an existing moodboard: update title, images, colors, or delete the entire moodboard. Uses the EarthyElegance layout component for the moodboard UI.

Props:

route.params.moodboard: the moodboard object to be edited (contains id, title, images, colors)

navigation: React Navigation object

Context Used:

UserContext: to get the current user ID for image path storage and moodboard ownership

Key Features:

Image Uploading:
Iterates through images, uploads new images to Firebase Storage, retains URLs for existing ones.

New local images (uri not starting with http) are uploaded under moodboards/{userId}/img{index}.jpg.

Final image array is updated in Firestore.

Moodboard Update:
Updates title, images, and colors in Firestore under the same moodboard document.

Delete Logic:

Prompts user for confirmation.

Deletes all images from Firebase Storage.

Deletes the moodboard document from Firestore.

Navigates back to the Profile screen.

Child Component Used:

EarthyElegance: handles the layout and editing of moodboard data (title, images, colors, etc.)

Functions:

handleSave():

Uploads new images if needed

Updates Firestore document

Navigates to SingleMoodboard with updated data

handleDelete():

Deletes all moodboard images from Firebase Storage

Deletes the Firestore moodboard document

Navigates back to Profile

UI Elements:

ScrollView wrapping entire content

Save Moodboard button (black)

Delete Moodboard button (red)

---

---

# 📄 EditGroupScreen.js

Purpose:
Allows a group admin to manage a community chat group:

Rename the group

Add/remove members

Change the group image

Clear all messages in the group

Route Params:

chatId: the ID of the group chat to be edited

Context Used:

UserContext: for accessing the current user's ID and connections (followers/following)

🧠 Logic Overview
🔄 useEffect
fetchGroup():

Loads group data from Firestore.

Ensures the current user is the admin — otherwise shows an alert and navigates back.

Loads members' full user data.

fetchConnections():

Loads the user’s entire nail crew (followers + following) to use as possible members.

🧪 toggleMember(user)
Adds or removes a user from the member list (unless it's the admin — can’t remove self).

🔍 addMemberFromSearch(userId)
Used by SearchBar to add/remove a searched user.

💾 updateGroup()
Saves the new group name and member list to Firestore.

Navigates back after update.

🖼 handleImageChange()
Opens image picker.

Uploads selected image to Firebase Storage under group_images/{chatId}.

Updates the group image URL using updateGroupImage() from chatService.js.

💥 clearMessages()
Prompts for confirmation.

Deletes all messages under chats/{chatId}/messages using Firestore batch deletion.

🧩 Components Used
Header: Top screen header.

SearchBar: Used to add users via text search (mode="user").

Spinner: Shown while uploading.

TextInput: For renaming the group.

FlatList: Lists possible members, supports selection.

🧠 memoizedConnections
Combines nail crew and existing members, filters out the current user.

Ensures all potential users are displayed, including those not in followers/following.

🧪 Conditional Rendering
If uploading is true, shows Spinner and "Uploading..." text until upload is complete.

✏️ UI Features
Group name input

Search bar to add members

Toggle buttons for each user

Buttons:

Change Community Image

Save Changes

Clear All Messages

---

---

# 📄 DesignPickerScreen.js

Purpose:
A screen that displays a grid of design images pulled from Firestore so the user can pick one and return the image URL to the previous screen.

Used In:
Any screen that needs to let the user choose a design image from existing uploaded designs — e.g., moodboard creation, design editor, etc.

🧠 Logic Overview
🔄 useEffect
fetchDesigns():

Queries the designs collection in Firestore.

Sorts by createdAt descending.

Limits to the 100 most recent designs.

Extracts and stores each design’s id and imageUrl.

✅ handleSelect(imageUrl)
If the parent screen passed an onSelect callback via route params, it calls it with the selected imageUrl.

Then navigates back to the previous screen.

🎯 Route Params
onSelect: a callback function passed from the parent screen to handle the selected image.
Example usage:

js
Copy
Edit
navigation.navigate('DesignPickerScreen', {
onSelect: (imageUrl) => setSelectedImage(imageUrl)
});
🖼 UI Behavior
ActivityIndicator
Shown while designs are loading.

Empty State
If no designs are found, displays “No designs found.”.

Grid Display
Uses a 3-column FlatList to show images in a grid format.

Each item is:

Touchable

Rounded with consistent aspect ratio

Pulled from Firestore

🧩 Components Used
FlatList – for image grid.

ActivityIndicator – while fetching.

TouchableOpacity + Image – for interactive selection.

Text – empty state message.

🔐 Firestore Dependency
Must have a designs collection.

Each document must have at least an imageUrl and optionally createdAt.

---

---

# 📄 CreateGroupScreen.js

Purpose:
Allows a user to create a new group chat (aka "Nail Art Crew") by selecting a group name, inviting followers/following, and assigning a random default group image.

Used In:
Chat system → Entry point for creating group chats.

🧠 Logic Overview
🔃 useEffect()
Loads all connected users (from nailCrewFollowers and nailCrewFollowing).

Fetches full user data using getUserById and stores them in users.

➕ addUserFromSearch(userId)
Used by the SearchBar to add users not already in the loaded list.

If found, adds them to users and selectedUsers.

🔁 toggleSelectUser(userId)
Toggles selection of a user in the list.

Updates selectedUsers array for group inclusion.

✅ handleCreateGroup()
Validates group name.

Picks a random image from groupImages.

Calls createGroupChat() to generate Firestore chat.

Navigates to the new ChatRoom.

🧩 Components Used
Header: displays the screen header.

TextInput: input for the group name.

SearchBar: reusable component to search for users.

FlatList: shows connected users as selectable chat items.

TouchableOpacity: wraps each user and the "Create" button.

📦 Dependencies
🔧 Firebase:
Firestore (getUserById, createGroupChat)

Firebase Storage (for default group images)

🌍 i18n:
useTranslation + t(...) keys like CreateGroupScreen.create_community

🎯 Route/Navigation
Navigates to ChatRoom with:

js
Copy
Edit
navigation.replace('ChatRoom', {
chatId,
chatName: groupName,
groupImage: randomImage,
});
🖼 UI Behavior
Group Name Input
Top of the screen, styled with borders and padding.

Search Bar
Lets you search for users to add, even if not initially loaded.

User List
Displays followers and following as rounded bubbles.

Clicking toggles selection state (highlighted with pink border/background).

Create Button
Bottom of the screen.

Calls handleCreateGroup.

🧠 Design Decisions
💾 Random Group Image: picked from predefined URLs in groupImages.

🧩 User Merging Logic: follows and followers are combined via a Set to prevent duplicates.

🌍 i18n-ready: placeholders and button texts support localization.

⚡ Performance: useCallback and useMemo used to optimize re-renders.

---

---

# 📄 ChatRoom.js

Purpose:
The core screen for displaying and sending messages in both 1-on-1 and group chats. Includes message history, group/user info modals, and support for image preview.

Used In:
Messenger system → opened when tapping a chat from ChatList or after creating a group.

🧠 Logic Overview
🔄 useEffect 1: listenToMessages(chatId, setMessages)
Subscribes to real-time message updates.

Unsubscribed on unmount.

🔄 useEffect 2: markMessagesAsRead(chatId, user.id)
Marks all unseen messages as read for the current user.

🔄 useEffect 3: firestore().collection('chats').doc(chatId).onSnapshot(...)
Subscribes to real-time updates for chat metadata.

Loads either:

For group chat: All member profiles and admin ID.

For 1-on-1 chat: The other user’s profile.

💬 Message Rendering
MessageBubble Component
Receives:

message → the chat message.

isOwn → whether it's the sender's message.

chatId / isGroup / adminId

Displays messages with proper alignment and bubble styling.

Supports image viewing via selectedImage modal.

MessageInput Component
Rendered at the bottom via KeyboardAvoidingView.

Takes chatId and sends messages to Firestore.

👥 Header
Group:
Displays groupImage and groupName.

1-on-1:
Displays otherUser.profileImage and otherUser.name.

Both cases:

Image + name are clickable → opens showModal.

🧾 User/Group Modal
Group Chat:
Shows:

Group name

Group image

List of members

Current user labeled with “• Me”

Admin labeled with “• Admin”

If user is admin → "Edit Community" button navigates to EditGroup

1-on-1 Chat:
Shows:

User’s profile image, name, country, account type

“Go to Profile” button → navigates to UserProfile or MyProfile

Shared:
Closes on tap outside or ✕ icon

All text is internationalized using t() + getTextStyle() for RTL

🖼 Fullscreen Image Modal
When tapping an image inside a message → selectedImage is set.

Modal opens in full-screen view.

Tapping again closes it.

📦 Dependencies
🧠 Context
UserContext to access current user info

🔧 Firebase
Firestore for:

Chat metadata subscription

Message listener via chatService

🔤 i18n
useTranslation() for translating modal labels and badges

getTextStyle() ensures correct RTL styling

📱 Navigation
Uses useNavigation() from React Navigation

Routes:

MyProfile

UserProfile

EditGroup

🧩 Component Structure
SafeAreaView: Top-level wrapper

FlatList: Renders all messages (bottom-aligned)

MessageInput: For composing and sending

Modal: Two types:

User/Group info

Image preview

Header: With avatar, title, and back button

🎯 Smart Logic Details
Feature Logic
isGroupChat Boolean flag from chat.isGroup
isOwnMessage(senderId) Memoized function → compares with user.id
renderHeader useMemo() optimized header block
selectedImage Modal toggle for message image preview

🧠 Design Considerations
✅ RTL/localization ready via t() and getTextStyle()

💬 Messages displayed in reverse (latest at bottom)

📸 Full-screen image viewer for sent media

🧑 Modal system feels like WhatsApp: tap header → see user/group info

📍 Smart profile navigation via navigation.navigate('Main', {...})

---

---

# 📄 ChatList.js

Purpose:
Displays a list of all chats (both 1-on-1 and group) the current user is a part of. Supports real-time updates, unread badges, and a modal to start a new chat or community.

Used In:
Messenger system → entry point for navigating to existing conversations or starting new ones.

🧠 Logic Overview
🔁 useEffect:
Subscribes to Firestore collection chats:

Filters by members array containing current user's ID.

Orders by updatedAt (recent chats at the top).

For each chat:

If 1-on-1 → fetch the other user’s profile.

If group → use group name and image.

Prefetches images to improve UI performance.

Tracks unread message count (unreadCounts[user.id]).

Cleans up on unmount.

⚙️ Functional Flow
✅ On Load:
Shows list of chats.

Each item displays:

Avatar (user or group)

Title (name or groupName)

Last message preview (or “No messages yet”)

Unread badge (if applicable)

➕ Start Chat Modal:
Tapping plusIcon opens modal.

Modal options:

"Chat with someone" → navigates to NewChat

"Create a community" → navigates to CreateGroup

"Cancel" → closes modal

📲 Tap on Chat:
Navigates to ChatRoom screen with chatId and chatName

🗑️ Long Press:
Prompts delete confirmation (via Alert)

On confirm, calls deleteChat(chatId)

📦 Dependencies
Tool Usage
firestore() Real-time subscriptions to chats collection
UserContext Access current user
getUserById Fetches other user info for 1-on-1 chats
deleteChat Utility to delete chat
AppIcon Custom icon rendering
i18next Full translation support
getTextStyle() RTL styling support

🧩 UI Components
🧠 MemoizedChatItem
Optimized with React.memo to avoid unnecessary re-renders.

Shows:

Profile image

Chat title

Last message

Unread badge if unreadCount > 0

Handles:

Tap → open chat

Long press → prompt delete

📱 FlatList
Renders chat list.

Empty list fallback → “No chats yet” message.

🧾 Modal (plusIcon)
Full-screen modal that slides up.

Shows options to start a new chat or create a group.

👤 Header:
Left: Back button → navigation.navigate('Main')

Center: Current user’s avatar and name

Right: + button → open modal

🎨 Styling Notes
Clean, rounded design

#F4EAEA chat bubble background

#C85D7C used for buttons and badges

Badges show unread counts clearly

Uses SafeAreaView for notch-safe layout

🔥 Performance/UX
Optimization Method
Image preload Image.prefetch() for profile images
List re-renders React.memo for individual chat items
Real-time updates Firestore .onSnapshot() subscription
i18n support useTranslation(), getTextStyle()
Modal control Via useState(modalVisible) toggle

🧠 Design Considerations
❗ Unread counts persist across sessions

✅ Supports group and 1-on-1 chats seamlessly

🌍 Fully localizable and RTL-ready

📱 Tightly integrated with ChatRoom, NewChat, CreateGroup

---

---

# 📄 CalendarScreen.js

Purpose:
This screen lets users log and track their latest nail appointment on a calendar UI. Users can:

Select a date

Choose (or skip) a nail artist

Save this info to their Firestore profile

It supports both personal and professional users, but is tailored more toward personal users marking their last nail appointment.

🧠 Logic Breakdown
🔍 User Context:
Uses UserContext to access the current user.

Pre-fills the last selected appointment (lastNailAppointment) and artist (lastNailMaker) if available.

📆 Date Selection:
Uses react-native-calendars to render a tappable calendar.

When a date is selected, opens a modal asking who did your nails.

👩 Nail Artist Picker Modal:
Contains a SearchBar component to find a user by name.

When a user is selected:

Saves both the selected date and the artist (user object) to Firestore.

Sets a local reminder state.

If no users are found:

Option to "Save Without Artist" which stores the date and null as maker.

🔁 Firestore Writes:
updateUserProfile(user.id, { lastNailAppointment, lastNailMaker })

If lastNailMaker is null, it’s skipped gracefully.

🖼️ UI Components
Component Description
<Calendar /> Interactive calendar from react-native-calendars. Highlights selected date
<SearchBar /> Embedded modal input for selecting the nail artist (user)
<Modal /> Appears when a date is tapped; allows choosing artist

<Header />	Top app header
<Text>	Displays last saved date and artist if set
<TouchableOpacity>	Used for navigation, saving, canceling, etc.

⚙️ Functional Highlights
✅ Displays last appointment and artist (if available)

💅 Sets reminders by selecting date + user

❌ Allows saving without artist (with fallback message)

🔔 Shows confirmation alerts after saving

🌍 i18n + RTL Support
All visible text uses t('CalendarScreen.\*') keys from translation files

All text styles are wrapped with getTextStyle() for RTL awareness

🔗 Navigation
Action Destination
Tapping artist name Navigates to UserProfile screen for that user
After saving Stays on current screen with success alert

---

---

# Camera screen

Overview

The CameraScreen is the AR-enabled camera interface for capturing and overlaying nail design filters in real time. It leverages react-native-vision-camera to enable native camera functionality and MediaPipe-powered AR overlays. It supports design injection, design selection, filter selection, image freezing, and upload handling.

Core Features

Camera control: Uses VisionCamera to initialize and manage camera devices.

Filter menu: Allows selection between tabs: Inspiration, Color, and Element.

Design injection: Displays a specific design passed from navigation.

Freeze frame: Captures a snapshot and shows it instead of the camera for preview and upload.

Upload flow: Lets the user upload the frozen frame via UploadModal.

AR awareness: Tied into ARContext to handle screen state.

Ad display: Shows ad modal when selecting ad-based filters.

Context Usage

ARContext

isPaused, setIsPaused: Controls whether the camera is frozen.

setIsOnARScreen: Flag for whether the camera screen is active.

pauseCallbackRef, resumeCallbackRef: Refs for external camera control.

State Variables

hasPermission: Tracks if camera permission is granted.

selectedDevice: Currently active camera.

activeTab: Currently opened filter menu tab.

filters: Loaded filters (designs/colors/elements) for current tab.

adModalVisible, currentAd: Tracks ad modal visibility and content.

uploadModalVisible: Visibility for frozen image upload.

injectedDesign, selectedFilterId: Tracks selected or injected design.

frozenFrameUri: Path to frozen frame snapshot.

canCapture: Allows freezing once the camera is initialized.

cameraReady: Ensures camera image is drawn before hiding overlays.

Permissions

Requests camera access on both iOS and Android platforms with fallback for denied access.

Navigation Params

design: A passed-in design object to show immediately.

designImage: Legacy param for design image injection (deprecated).

Camera Device Handling

Defaults to devices[0].

On iOS, allows switching to devices[5] for ultrawide.

Camera becomes active only if !isPaused.

Camera UI Behavior

Uses <Camera> component full screen.

When paused:

Shows frozen image.

Displays upload button.

When active:

Shows live feed.

Displays loading overlay until fully initialized.

Bottom Filter Menu

3 filter tabs: Inspiration, Color, Element.

Expands or collapses depending on selected tab.

Displays filter thumbnails in a FlatList.

Clicking on a filter can open ad modal (if ad-based).

Upload Flow

Clicking the freeze/upload button after freezing opens UploadModal with the captured frame.

Upload modal can be dismissed.

Ads

Filters with adUrl and adImage open AdModal.

Modal positioned above menu for non-intrusive experience.

Utilities Used

getFiltersByType(type) - Fetches filters for color/element.

getDesignFilters() - Fetches inspiration (design) filters.

getTextStyle() - Handles RTL/locale-specific styles.

Styling

Uses StyleSheet.create for layout.

Rounded zoom toggle buttons (0.5X / 1X) for iOS.

Floating upload button styled with pink accent.

Menu expands upwards with dynamic height.

Selected filters are outlined in pink.

Dependencies

react-native-vision-camera

@react-navigation/native

react-native-reanimated

react-native-safe-area-context

i18next + useTranslation

Custom components: AdModal, UploadModal

Notes

Frame capture uses cameraRef.current.takePhoto() with flash off.

Image prefetch used to prevent flickering.

useFocusEffect ensures screen state is tracked properly in ARContext.
