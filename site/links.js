// Send each link to the app that will open it on this device. Apple devices (iPhone, iPad, Mac)
// get Apple Maps and the .ics invite, which opens straight in Calendar. Everyone else gets
// Google Maps and a Google Calendar event. Without JavaScript the HTML defaults stand: Google
// Maps, and the .ics file, which any calendar app can open.
//
// The RSVP number is an sms: link (Messages, so iMessage, on iPhone and Mac; the default messaging
// app elsewhere) with SMS_BODY already typed in. The HTML uses the standard form, sms:NUMBER?body=,
// which Android follows; Apple's Messages reads sms:NUMBER&body=, so Apple devices get that. The
// email is a plain mailto: link.

const EVENT = {
  title: 'Basic.Space Los Angeles',
  // February 25 to 28, 2027, 11am to 7pm Los Angeles time, every day: one 11am-7pm event
  // repeated four times.
  start: '20270225T110000',
  end: '20270225T190000',
  zone: 'America/Los_Angeles',
  recur: 'RRULE:FREQ=DAILY;COUNT=4',
  location: 'Melrose Hill, Los Angeles, CA',
  details: 'February 25–28, 2027, 11am–7pm. Melrose Hill, exact address TBA. Text 213-248-1532 or email amanda@basic.space to RSVP.',
};
const MAP_QUERY = 'Melrose Hill, Los Angeles, CA';
const SMS_NUMBER = '+12132481532';
const SMS_BODY = 'Hey! RSVP for Basic.Space LA 2027';

// iPadOS reports itself as a Mac, so the Macintosh test covers it too.
const apple = /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent);

const q = (params) => new URLSearchParams(params).toString().replace(/\+/g, '%20');

const address = document.getElementById('address');
const date = document.getElementById('date');
const sms = document.getElementById('sms');

sms.href = `sms:${SMS_NUMBER}${apple ? '&' : '?'}body=${encodeURIComponent(SMS_BODY)}`;

if (apple) {
  address.href = `https://maps.apple.com/?${q({ q: MAP_QUERY })}`;
  // date keeps the .ics invite from the HTML.
} else {
  address.href = `https://www.google.com/maps/search/?${q({ api: 1, query: MAP_QUERY })}`;
  date.href = `https://calendar.google.com/calendar/render?${q({
    action: 'TEMPLATE',
    text: EVENT.title,
    dates: `${EVENT.start}/${EVENT.end}`,
    ctz: EVENT.zone,
    recur: EVENT.recur,
    location: EVENT.location,
    details: EVENT.details,
  })}`;
  date.target = '_blank';
  date.rel = 'noopener';
}
