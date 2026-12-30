const input = document.getElementById("username");

const button = document.getElementById("submitBtn");

const result = document.getElementById("result");

button.addEventListener("click", function () {

    let name = input.value.trim();

    if (name === "") {
        result.textContent = "Please enter your name";
    } else {
        result.textContent = "Welcome, " + name + "!";
    }

});

// const input = document.getElementById("username");
// We're telling JavaScript:
//     Find the HTML element whose ID is username.


// What is .value?
// It reads the current value of an input field.
// If the user enters Arisha, then:
//     input.value
//     returns:
//     Arisha

// What is .trim()?
// It removes whitespace from the beginning and end of a string.

//=== checks strict equality.
// "" represents an empty string.

