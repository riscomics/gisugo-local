# Security regression passes

Tester list for the security queue work that is already live, plus the item 5 reversal (that change was written and then fully undone, and it was never deployed).

Each line is one pass. Do the action as a normal user. A pass fails if the page is blank, the action looks successful but the result is missing, or an error is shown for something that should work.

Add new sections at the bottom as later security items land. Do not renumber the passes already listed.

## Item 1 — Cloud Logging

Do the action, then look in the Cloud Logging dashboard for a new line from that action.

- [ ] **1.1** Submit a signup. A signup rate-check log line appears.
- [ ] **1.2** Sign in. A sign-in log line appears.
- [ ] **1.3** Save a face-verification video on your own profile. A face-video function log line appears.
- [ ] **1.4** Post a gig. The gig appears on the site, and a log line from that time can be found.

## Item 2 — Auth and Identity Platform

- [ ] **2.1** Sign in with phone and password. You land in the app, not on an error page.
- [ ] **2.2** Sign in with Google. You land in the app.
- [ ] **2.3** Sign in with Facebook. You land in the app.
- [ ] **2.4** Create a new account and sign in with it.
- [ ] **2.5** While signed in, save a phone number on Edit Profile. The save succeeds.
- [ ] **2.6** While signed out, open Edit Profile. You are sent to login. The phone is not saved.
- [ ] **2.7** While signed in, record and save your own face video. The face-verified state is saved.
- [ ] **2.8** While signed out, open face verification. You cannot save a video for an account.

## Item 3 — Content Security Policy

Open each page while signed out, unless the page itself sends you to login. The page must show its own content. A blank white page or a missing menu is a fail.

- [ ] **3.1** `index.html`
- [ ] **3.2** `login.html`
- [ ] **3.3** `sign-up.html`
- [ ] **3.4** `profile.html`
- [ ] **3.5** `jobs.html`
- [ ] **3.6** `new-post.html`
- [ ] **3.7** `new-post2.html`
- [ ] **3.8** `dynamic-job.html`
- [ ] **3.9** `my-applications.html`
- [ ] **3.10** `alerts.html`
- [ ] **3.11** `support.html`
- [ ] **3.12** `messages.html`
- [ ] **3.13** `forum.html`
- [ ] **3.14** `updates.html`
- [ ] **3.15** `landing.html`
- [ ] **3.16** `privacy.html`
- [ ] **3.17** `termsofservice.html`
- [ ] **3.18** `contacts.html`
- [ ] **3.19** `admin-dashboard.html`
- [ ] **3.20** `404.html`
- [ ] **3.21** `accountant.html`
- [ ] **3.22** `aircon.html`
- [ ] **3.23** `architect.html`
- [ ] **3.24** `artist.html`
- [ ] **3.25** `bantay.html`
- [ ] **3.26** `barber.html`
- [ ] **3.27** `builder.html`
- [ ] **3.28** `carpenter.html`
- [ ] **3.29** `chef.html`
- [ ] **3.30** `clerical.html`
- [ ] **3.31** `consultant.html`
- [ ] **3.32** `creative.html`
- [ ] **3.33** `doctor.html`
- [ ] **3.34** `driver.html`
- [ ] **3.35** `editor.html`
- [ ] **3.36** `electrician.html`
- [ ] **3.37** `engineer.html`
- [ ] **3.38** `gardner.html`
- [ ] **3.39** `hakot.html`
- [ ] **3.40** `handyman.html`
- [ ] **3.41** `hatod.html`
- [ ] **3.42** `hugas.html`
- [ ] **3.43** `ittech.html`
- [ ] **3.44** `kompra.html`
- [ ] **3.45** `laba.html`
- [ ] **3.46** `landscaper.html`
- [ ] **3.47** `lawyer.html`
- [ ] **3.48** `limpyo.html`
- [ ] **3.49** `luto.html`
- [ ] **3.50** `marketer.html`
- [ ] **3.51** `massage.html`
- [ ] **3.52** `mechanic.html`
- [ ] **3.53** `musician.html`
- [ ] **3.54** `nurse.html`
- [ ] **3.55** `painter.html`
- [ ] **3.56** `performer.html`
- [ ] **3.57** `petcare.html`
- [ ] **3.58** `photographer.html`
- [ ] **3.59** `pila.html`
- [ ] **3.60** `plumber.html`
- [ ] **3.61** `programmer.html`
- [ ] **3.62** `realtor.html`
- [ ] **3.63** `reception.html`
- [ ] **3.64** `researcher.html`
- [ ] **3.65** `secretary.html`
- [ ] **3.66** `security.html`
- [ ] **3.67** `social.html`
- [ ] **3.68** `solicitor.html`
- [ ] **3.69** `staff.html`
- [ ] **3.70** `tailor.html`
- [ ] **3.71** `therapist.html`
- [ ] **3.72** `tindera.html`
- [ ] **3.73** `tourguide.html`
- [ ] **3.74** `trainer.html`
- [ ] **3.75** `tutor.html`
- [ ] **3.76** `videographer.html`
- [ ] **3.77** `waiter.html`
- [ ] **3.78** `fix-review-counts.html`
- [ ] **3.79** `temp2.html`
- [ ] **3.80** On a category page such as Hatod, gigs load from Firebase. Cards or the empty state show. The page is not blank.
- [ ] **3.81** On the login page, tap Google sign-in. The Google window opens.
- [ ] **3.82** On the login page, tap Facebook sign-in. The Facebook window opens.
- [ ] **3.83** On the home page and the admin dashboard, body text is visible in the usual type.
- [ ] **3.84** On the home page, press play on the GISUGO video. The YouTube player appears and plays.

## Item 4 — Storage rules

A JPEG through the normal button must show up afterward. A PNG through the normal button must still show up as a photo, because the page converts it before upload. A non-image renamed to end in `.jpg` must show an error, and no photo should appear. A silent success with a blank or broken image is a fail.

- [ ] **4.1** Profile photo: upload a real JPEG. The new photo shows on the profile.
- [ ] **4.2** Profile photo: upload a PNG. A photo still shows. It is not blank.
- [ ] **4.3** Profile photo: upload a text or HTML file renamed to `.jpg`. The page shows an error. The old photo stays, or no new photo appears.
- [ ] **4.4** New gig: add a real JPEG. The gig card and the gig page show it.
- [ ] **4.5** New gig: add a PNG. The gig still shows a photo, not a blank card.
- [ ] **4.6** New gig: add a text or HTML file renamed to `.jpg`. Posting does not pretend the photo saved.
- [ ] **4.7** Edit gig: replace the photo with a real JPEG. The updated photo shows.
- [ ] **4.8** Support request: attach a real JPEG. The photo shows on the ticket.
- [ ] **4.9** Support request: attach a PNG. A photo still shows.
- [ ] **4.10** Support request: attach a text or HTML file renamed to `.jpg`. The page shows an error. The ticket has no broken file.
- [ ] **4.11** Face video: record and save your own face video. The video saves. This folder is not limited to JPEG.

## Item 5 reversal — gig edit must still work

These were the actions the reversed lock would have blocked. Each one must succeed.

- [ ] **5.1** Edit an active gig and change the title. The new title shows on the gig.
- [ ] **5.2** Edit the price. The new price shows.
- [ ] **5.3** Edit the photo. The new photo shows.
- [ ] **5.4** On an expired gig, set the end time to a future time and save. The gig is active again.
- [ ] **5.5** Mark an accepted gig completed and submit customer feedback. The feedback shows on the completed gig.

## Later security items

Add the next item below this line. Keep the next free number.
