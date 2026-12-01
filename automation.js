const form = document.getElementById("contactForm");

form.addEventListener("submit", async function (event) {

    event.preventDefault();

    const name = (document.getElementById("fullName") || document.getElementById("name")).value;
    const email = document.getElementById("email").value;
    const phone = document.getElementById("phone").value;
    const message = document.getElementById("message").value;

    const data = {
        name: name,
        email: email,
        phone: phone,
        message: message
    };

    try {

        await fetch("https://hook.eu1.make.com/aukfy2mduyln3su775mwnmojn4kxw6wf", {
            method: "POST",
            body: new URLSearchParams(data)
        });

        alert("Message submitted!");

        form.reset();

    } catch (error) {

        console.log(error);
        alert("Something went wrong!");

    }

});