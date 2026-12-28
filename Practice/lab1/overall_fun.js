function calculateBill(roomPrice, nights) {
    let total = roomPrice * nights;
    return total;
}

function displayBooking(customerName, roomPrice, nights) {
    let totalBill = calculateBill(roomPrice, nights);

    console.log("Customer:", customerName);
    console.log("Room Price:", roomPrice);
    console.log("Number of Nights:", nights);
    console.log("Total Bill:", totalBill);
}

displayBooking("Arisha", 2500, 3);

// Function 1: calculateBill()
// Responsible for calculating the total amount.
// Function 2: displayBooking()
// Responsible for displaying the booking details.
// Notice that displayBooking() calls calculateBill().

// waf to take any digit (0-9) and
// return its in word
// 0 - One
//5 - Five

const toWords = (digit)=>{
    const words = ["Zero","One","Two","Three","Four"
        ,"Five","Six","Seven","Eight","Nine"];
    return words[digit];
}
console.log(toWords(5));
console.log(toWords(3));
console.log(toWords(6));