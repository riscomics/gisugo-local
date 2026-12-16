# Chats rollout

> Status: **Page notice is in place.** Signed-in visitors to `messages.html` see the future-feature screen and the chat does not start. Firestore rules and Storage rules are unchanged. The Business launch list below is not started.

`messages.html` is hidden from the menu and still opens by address. Signed-out visitors are sent to login. Signed-in visitors get the old three-tab page: Alerts, Chats, and Support. The Chats composer writes `chat_threads` and `chat_messages`.

Alerts now lives on `alerts.html`. Support lives on `support.html`. Those pages have their own scripts. They load `messages.css`. They do not load `messages.js`.

`messages.js` is loaded only by `messages.html`. It still starts the Alerts tab on page load (`initializeWorkerAlertsTab` from `DOMContentLoaded`).

## Now — shut the page off

Do this when Peter assigns it. Do not remove the Alerts or Support tabs in this pass.

- On `messages.html`, after the existing signed-out redirect, show one full-screen notice. The words: chat is a future feature and is not available yet. One button, to `index.html`.
- Do not start the chat composer, thread loading, or send. `sendMessage` and the thread helpers stay in the files.
- Leave the Alerts and Support markup in `messages.html`. Leave their functions in `messages.js`.
- Do not edit `messages.css`. `alerts.html` and `support.html` use it.
- Do not edit `firestore.rules` or `storage.rules`.
- Do not delete `messages.js` or `messages.html`.

A person who opens `https://gisugo.com/messages.html` while signed in sees the notice and cannot use the page. A direct database write can still create a chat. That door stays until a later, separate decision.

## Later — open Chats for Business accounts

Do not start this until Peter assigns a Business chat launch. Remove the notice from the "now" list in the same pass.

`alerts.html` and `support.html` stay as they are. Removing tabs from `messages.html` does not change those pages. `messages.js` is the file that still expects the tabs, so the markup and that script change together.

- Remove the Alerts and Support tab buttons for both Worker and Customer (`workerAlertsTab`, `customerAlertsTab`, `unifiedMessagesTab`, `unifiedMessagesTabWorker`).
- Remove their panels (`worker-alerts-content`, `customer-alerts-content`, `unified-messages-content`, and the worker support panel).
- Stop the startup path that loads Alerts: `initializeWorkerAlertsTab`, `initializeCustomerAlertsTab`, `initializeUnifiedMessagesTab`, `initializeCustomerMessagesTab`, `initializeWorkerMessagesTab`, `initializeAlertsLanguageTabs`, `initializeAlertsInfiniteScroll`, and the default tab `worker-alerts`.
- Leave the Chats panels (`worker-chats`, `customer-interviews`) as the only tab.
- Put Messages back in the menu only if Peter wants it visible. The switches that stay off until then are `MENU_CHAT_UNREAD_ENABLED` in `public/js/shared-menu.js` and `HOME_CHAT_UNREAD_ENABLED` in `index.html`.
- Who may create a thread is a separate decision. Database rules and storage rules are not part of this file. Do not change them while opening the page unless Peter assigns that rules pass by itself.

The contact-send function in `public/js/jobs.js` (`handleSendContactMessage`) can open `messages.html`. Nothing on the Gigs Manager page calls it. Leave it until the Business launch, then point it at Chats only if that button is meant to return.
