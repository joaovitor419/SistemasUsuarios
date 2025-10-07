async function Login(event) {
    event.preventDefault();

    const email = document.getElementById("email").value;
    const senha = document.getElementById("senha").value;

    try {
        const resposta = await fetch("http://172.30.0.245:5000/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, senha })
        });

        if (resposta.ok) {
            window.alert("Usuário logado");
            // Aqui você pode fazer algo após login, como salvar token, redirecionar, etc.
        } else {
            window.alert("Usuário ou senha inválidos");
        }
    } catch (err) {
        console.error(err);
    }
}
