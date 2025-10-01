const express = require("express");
const app = express();
const port = 5000;
const mysql = require("mysql2");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

app.use(express.json());

const connection = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "Norb@2025",
    database: "SistemaUsuarios"
});

connection.connect((err) => {
    if (err) {
        console.error("Erro ao conectar", err);
    } else {
        console.log("Conectado ao MySQL");
    }
});

// Obter todos os usuários
app.get("/usuarios", (req, res) => {
    connection.query("SELECT * FROM Usuarios", (err, results) => {
        if (err) {
            res.status(500).send("Erro na consulta");
        } else {
            res.status(200).json(results);
        }
    });
});

// Criar novo usuário
app.post("/usuarios", async (req, res) => {
    const { nome, email, senha } = req.body;

    if (!nome || !email || !senha) {
        return res.status(400).json({ erro: "Informações inválidas" });
    }

    try {
        const saltRounds = 8;
        const hash = await bcrypt.hash(senha, saltRounds);
        const sql = "INSERT INTO Usuarios (nome, email, senha) VALUES (?, ?, ?)";
        const values = [nome, email, hash];

        connection.query(sql, values, (err, results) => {
            if (err) {
                res.status(500).send("Erro ao cadastrar usuário");
            } else {
                res.status(201).json({ mensagem: "Usuário criado com sucesso" });
            }
        });
    } catch (err) {
        res.status(500).json({ erro: "Erro no bcrypt" });
    }
});

// Login de usuário
app.post("/login", (req, res) => {
    const { email, senha } = req.body;

    if (!email || !senha) {
        return res.status(400).json({ erro: "Email ou senha não informados" });
    }

    const sql = "SELECT * FROM Usuarios WHERE email = ?";
    connection.query(sql, [email], async (err, results) => {
        if (err) {
            return res.status(500).json({ erro: "Erro no login" });
        }

        if (results.length === 0) {
            return res.status(404).json({ erro: "Email não encontrado" });
        }

        const usuario = results[0];
        const senhaCorreta = await bcrypt.compare(senha, usuario.senha);

        if (senhaCorreta) {
            const token = jwt.sign(
                { id: usuario.id, email: usuario.email },
                "meu-segredo",
                { expiresIn: "1h" }
            );

            return res.status(200).json({
                mensagem: "Login realizado com sucesso",
                token
            });
        } else {
            return res.status(401).json({ erro: "Senha incorreta" });
        }
    });
});

// Deletar usuário por ID
app.delete("/usuarios/:id", (req, res) => {
    const { id } = req.params;
    const sql = "DELETE FROM Usuarios WHERE id = ?";

    connection.query(sql, [id], (err, results) => {
        if (err) {
            res.status(500).json({ erro: "Erro ao deletar usuário" });
        } else {
            if (results.affectedRows > 0) {
                res.status(200).json({ mensagem: "Usuário deletado com sucesso" });
            } else {
                res.status(404).json({ erro: "Usuário não encontrado" });
            }
        }
    });
});''

app.listen(port, () => {
    console.log(`Servidor rodando na porta ${port}`);
});
