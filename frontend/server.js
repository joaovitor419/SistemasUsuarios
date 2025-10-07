const express = require("express");
const app = express();
const port = 5000;
const mysql = require("mysql2");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const cors = require("cors");
require('dotenv').config();

app.use(cors());
app.use(express.json());

// 🔌 Conexão com o MySQL
const connection = mysql.createConnection({
    host: process.env.HOST,
    user: process.env.USER,
    password: process.env.PASSWORD,
    database: process.env.DATABASE
});

connection.connect((err) => {
    if (err) {
        console.error("Erro ao conectar", err);
    } else {
        console.log("✅ Conectado ao MySQL");
    }
});

// 🔐 Middleware para autenticar token
function autenticarToken(req, res, next) {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];

    if (!token) {
        return res.status(401).json({ erro: "Usuário não autenticado" });
    }

    jwt.verify(token, process.env.CHAVE_PRIVADA, (erro, usuario) => {
        if (erro) {
            return res.status(403).json({ erro: "Token inválido" });
        }
        req.usuario = usuario;
        next();
    });
}

// 👥 Listar usuários
app.get("/usuarios", (req, res) => {
    connection.query("SELECT * FROM Usuarios", (err, results) => {
        if (err) {
            return res.status(500).send("Erro na consulta de usuários");
        }
        res.status(200).json(results);
    });
});

// 👥 Cadastrar usuário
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
                return res.status(500).send("Erro ao cadastrar usuário");
            }
            res.status(201).json({ mensagem: "Usuário cadastrado com sucesso", id: results.insertId });
        });

    } catch (err) {
        res.status(500).json({ erro: "Erro ao criptografar senha" });
    }
});

// 🔐 Login
app.post("/login", (req, res) => {
    const { email, senha } = req.body;

    if (!email || !senha) {
        return res.status(400).json({ erro: "Email ou senha incorretos" });
    }

    const sql = "SELECT * FROM Usuarios WHERE email = ?";
    connection.query(sql, [email], async (err, results) => {
        if (err) return res.status(500).json({ erro: "Erro no login" });

        if (results.length === 0) {
            return res.status(404).json({ erro: "Email não encontrado" });
        }

        const usuario = results[0];
        const isSenhaCorreta = await bcrypt.compare(senha, usuario.senha);

        if (!isSenhaCorreta) {
            return res.status(401).json({ erro: "Senha incorreta" });
        }

        const token = jwt.sign(
            { id: usuario.id, email: usuario.email },
            process.env.CHAVE_PRIVADA,
            { expiresIn: "1h" }
        );

        res.status(200).json({ mensagem: "Login realizado com sucesso", token });
    });
});

// 📦 Cadastrar produto
app.post("/produtos", autenticarToken, (req, res) => {
    const { nome, preco, categoria } = req.body;

    if (!nome || !preco || !categoria) {
        return res.status(400).json({ erro: "Dados do produto incompletos" });
    }

    const sql = "INSERT INTO Produtos (nome, preco, categoria) VALUES (?, ?, ?)";
    const values = [nome, preco, categoria];

    connection.query(sql, values, (err, results) => {
        if (err) {
            return res.status(500).json({ erro: "Erro ao inserir produto", detalhe: err });
        }

        res.status(201).json({ mensagem: "Produto cadastrado com sucesso", id: results.insertId });
    });
});

// 📦 Listar produtos
app.get("/produtos", autenticarToken, (req, res) => {
    const sql = "SELECT * FROM Produtos";

    connection.query(sql, (err, results) => {
        if (err) {
            return res.status(500).json({ erro: "Erro ao buscar produtos" });
        }

        res.status(200).json(results);
    });
});

// 🚀 Iniciar servidor
app.listen(port, () => {
    console.log(`🚀 Aplicação rodando na porta ${port}`);
});
