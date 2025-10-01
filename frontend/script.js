async function Login(event) {
    event.preventDefault();
 
    const email = document.getElementById("email").values
    const senha = document.getElementById("senha").values
 
    try {
        const resposta = await fetch("172.30.0.245:5000/login", {
            method: "POST",
            headers: {"Content=Type": "application/json" },
            body: JSON.stringify({email, senha})
        });
 
        if (resposta.ok) {
            window.alert("Usuario logado");
        } else {
            window.alert("Usuario ou senha inválidos");
        }
    } catch (err) {
        if (err) {
            console.log(err);
        }
    }
}
 