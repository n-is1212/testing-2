//==Settings (to be edited)==//
//Wedding date and time. Format: YYYY-MM-DD HH:MM:SS
const WEDDING_DATE = new Date("2028-11-12T16:00:00")
const RSVP_URL = "https://script.google.com/macros/library/d/1LIPTwkbMOPU4A8pBzLR69MLEPLjRNdv-3qyyQmrtt3agb1RIsaYvDpCC/2https://script.google.com/macros/s/AKfycbzUyrWSik3w2_vv2cwSurQM91wlUHcQuo2mwCZQ8wzpqsrOm5SnNUg0rVVeO8KDoM55/exec"

//==Switching screens==//
//A function is a reusable set of steps. This one shows one screen and hides the rest
function showScreen(id) {
    //Find every element with class "screen" and remove "active" from each
    document.querySelectorAll(".screen").forEach(function(screen) {
        screen.classList.remove("active");
    });
    //Add "active" to the one we want (CSS then makes it visible)
    document.getElementById(id).classList.add("active"); 
    window.scrollTo(0, 0); //jump back to the top of the page
}

//Every element with a data-go attribute becomes a "go to that screen" button.
//So <button data-go="rsvp"> opens the screen with id="rsvp". No extra code per button.
document.querySelectorAll("[data-go]").forEach(function (button) {
    button.addEventListener("click", function () {
        showScreen(button.dataset.go);
    });
});

//Photo booth reveal
const booth = document.querySelector(".booth");
const revealBtn = document.getElementById("revealBtn");
const openBtn = document.getElementById("openBtn");

revealBtn.addEventListener("click", function () {
    booth.classList.add("open"); //css slides the photo strip out of the slot
    revealBtn.classList.add("hidden"); //hide the first button
    openBtn.classList.remove("hidden"); //show the second one
});

//countdown==
function updateCountdown() {
    const now = new Date();
    let diff = WEDDING_DATE - now; //difference in milliseconds
    if (diff < 0)diff =0;  //after the wedding, stay at zero

    //Convert milliseconds into days, hours, minutes, seconds.
    //Math, floor rounds down. %(modulo) gives the remainder, e.g. 70% 60 = 10.
    const days = Math.floor(diff / (1000 * 60 * 24));
    const hours = Math.floor(diff / (1000 * 60 * 60)) % 24;
    const mins = Math.floor(diff / (1000 * 60)) % 60;
    const secs = Math.floor(diff / 1000) % 60; 

    //padStart adds a leading zero so 5 shows as "05"
    const two = (n) => String(n).padStart(2, "0");
    document.getElementById("cd-days").textContent = two(days);
    document.getElementById("cd-hours").textContent = two(hours);
    document.getElementById("cd-mins").textContent = two(mins);
    document.getElementById("cd-secs").textContent = two(secs); 
}
updateCountdown();   //run once straight away
setInterval(updateCountdown, 1000); //then repeat every 1000 ms (1 second)

//==RSVP FORM==
const form = document.getElementById("rsvpForm");
const formMsg = document.getElementById("formMsg");

// "async" lets us wait for the internet request with "await"
form.addEventListener("submit", async function (event) {
  event.preventDefault();                 // stop the page from reloading

  const data = new FormData(form);        // collect everything typed in the form
  formMsg.textContent = "Sending...";

  try {
    // Send the data to your Google Sheet.
    // "no-cors" is needed for Apps Script. The side effect is that we can't
    // read its reply, so we assume it worked if there was no network error.
    await fetch(RSVP_URL, {
      method: "POST",
      mode: "no-cors",
      body: new URLSearchParams(data)
    });
    formMsg.textContent = "Thank you, " + data.get("name") + ". Your reply has been sent.";
    form.reset();
  } catch (error) {
    // This runs if there was no internet or the URL is wrong
    formMsg.textContent = "Sorry, something went wrong. Please try again.";
    console.error(error);
  }
});