console.log("Hello World");
console.log("Welcome to FSD Lab 1");

let name = "Arisha";
console.log("My name is", name);

// 1. console.log("Hello World");
// console is an object provided by the runtime.
// log() prints information.
// "Hello World" is a string.

// 2. let name = "Arisha";
// let declares a variable.
// name is the variable name.
// "Arisha" is its value.

// 3. let age = 20;
// Stores the number 20 in the variable age.

// 4. console.log("Name:", name);
// Prints the text Name: followed by the value stored in name.

// write a function to take two number and return
// their sum

function sum(a, b) {
  return a + b;
}

const add = (a, b) => {
  return a + b;
};
const add2 = (a, b) => a + b;

console.log(sum(20, 10));
console.log(add(20, 10));
console.log(add2(20, 10));