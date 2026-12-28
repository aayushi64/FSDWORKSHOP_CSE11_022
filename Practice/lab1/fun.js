function greet() {
    console.log("Hello Arisha");
}

greet(); 
// function tells JavaScript we're declaring a function.
// greet is the function's name.
// () holds parameters when needed.
// {} contains the instructions to execute.
function hello(name) {
    console.log("Hello", name);
}

hello("Arisha");
hello("Rahul");
hello("Priya");
// Parameter: A variable declared inside the function's parentheses.
// Here, name is a parameter.
// Argument: The actual value passed when calling a function.
// Here, "Arisha" is an argument.
// Remember:
// Parameter = receives the value.
// Argument = supplies the value.

function add(a, b) {
    return a + b;
}

let result = add(10, 20);
console.log(result);
//return sends a value back to the place where the function was called.

//arrow function syntax
const multiply = (a, b) => {
    return a * b;
};
console.log(multiply(5, 4));


