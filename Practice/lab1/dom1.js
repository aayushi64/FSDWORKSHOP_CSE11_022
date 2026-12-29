const heading = document.getElementById("heading");

const message = document.getElementById("message");

const button = document.getElementById("changeBtn");

button.addEventListener("click", function () {
    heading.textContent = "Welcome, Arisha!";
    message.textContent = "You successfully changed the DOM!";
    heading.style.color = "blue";
});

// The document object represents the webpage loaded in the browser.
// It gives JavaScript access to the page's elements.

//getElementById() : This searches the webpage for an element whose ID is heading.
// in our case, it finds the <h1> element with the ID heading and returns it. -> <h1 id="heading">Welcome, Guest!</h1>
//JavaScript finds this heading.

//const heading = document.getElementById("heading");
//We're storing a reference to the HTML element in a variable named heading.
//We use const because we don't intend to assign a different element to that variable.

//button.addEventListener("click", function () {
// This tells JavaScript:
// "Whenever someone clicks this button, execute the function."
// Here:
// button is the selected HTML button.
// "click" is the event we're listening for.
// function () {} contains the instructions to execute.

//heading.textContent = "Welcome, Arisha!";
// This changes the text inside the heading.

// heading.style.color = "blue";
// This changes the heading's text color to blue.
